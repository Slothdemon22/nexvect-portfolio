import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { enquiryTypes, interests } from '@/content/site';
import { contactSchema } from '@/lib/contact-schema';

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

/**
 * Best-effort rate limit: a few messages per address per window. It lives in
 * memory, so on serverless hosting it is per instance. It stops casual abuse;
 * it is not a substitute for a WAF.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [key, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
  return false;
}

export async function POST(req: Request) {
  try {
    const raw = await req.json().catch(() => null);

    // Honeypot filled: accept silently so bots get no signal, send nothing.
    if (raw && typeof raw === 'object' && typeof raw.website === 'string' && raw.website.length > 0) {
      return NextResponse.json({ ok: true });
    }

    if (rateLimited(req)) {
      return fail('Too many messages from this connection. Please try again in a few minutes, or write to info@nexvect.com.', 429);
    }

    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Some fields need attention.', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { name, email, company, message, jobTitle, phone } = parsed.data;
    const enquiry = enquiryTypes.find((e) => e.id === parsed.data.enquiry)?.label ?? parsed.data.enquiry;
    const picked = parsed.data.interests
      .map((id) => interests.find((i) => i.id === id)?.label)
      .filter(Boolean)
      .join(', ');

    const {
      RESEND_SECRET_KEY,
      SMTP_HOST,
      SMTP_PORT,
      SMTP_USER,
      SMTP_PASS,
      CONTACT_TO_EMAIL = 'info@nexvect.com',
      CONTACT_FROM_EMAIL,
    } = process.env;

    const subject = `Website enquiry (${enquiry}): ${name}, ${company}`;
    const text = [
      `About: ${enquiry}`,
      `Name: ${name}`,
      `Job title: ${jobTitle || 'not given'}`,
      `Company: ${company}`,
      `Email: ${email}`,
      `Phone: ${phone || 'not given'}`,
      `Interested in: ${picked || 'not specified'}`,
      '',
      'Message:',
      message,
    ].join('\n');

    // Prefer Resend when configured.
    if (RESEND_SECRET_KEY) {
      if (!CONTACT_FROM_EMAIL) {
        console.error('Contact form: CONTACT_FROM_EMAIL is not set');
        return fail('Email is not set up on this site yet. Please write to info@nexvect.com.', 500);
      }

      const resend = new Resend(RESEND_SECRET_KEY);
      const { error } = await resend.emails.send({
        from: `Nexvect Website <${CONTACT_FROM_EMAIL}>`,
        to: [CONTACT_TO_EMAIL],
        replyTo: `${name} <${email}>`,
        subject,
        text,
      });

      if (error) {
        console.error('Contact form: Resend send failed', error);
        return fail('The message could not be sent. Please try again or write to info@nexvect.com.', 502);
      }

      return NextResponse.json({ ok: true });
    }

    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
      console.error('Contact form: no email provider configured (RESEND_SECRET_KEY or SMTP_*)');
      return fail('Email is not set up on this site yet. Please write to info@nexvect.com.', 500);
    }

    const port = Number(SMTP_PORT);
    if (!Number.isFinite(port)) {
      console.error('Contact form: SMTP_PORT is not a number');
      return fail('Email is not set up on this site yet. Please write to info@nexvect.com.', 500);
    }

    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });

    await transporter.sendMail({
      // Many SMTP providers require the authenticated user as the sender.
      from: `Nexvect Website <${CONTACT_FROM_EMAIL ?? SMTP_USER}>`,
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject,
      text,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Contact form: unexpected failure', error);
    return fail('The message could not be sent. Please try again or write to info@nexvect.com.', 500);
  }
}

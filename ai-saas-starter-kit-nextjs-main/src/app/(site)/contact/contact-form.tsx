'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { buttonClass } from '@/components/ui/button';
import { Check } from '@/components/ui/icons';
import { enquiryTypes, interests, site, type EnquiryId, type InterestId } from '@/content/site';
import { contactSchema, type ContactInput } from '@/lib/contact-schema';
import { cn } from '@/lib/utils';

const inputClass =
  'mt-2 block w-full rounded-[4px] border border-ink/30 bg-sheet px-4 py-3 text-ink placeholder:text-mute/70 transition-colors hover:border-ink/60 focus:border-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal aria-[invalid=true]:border-alert-deep';

function Field({
  label,
  optional = false,
  error,
  children,
  className,
}: {
  label: string;
  optional?: boolean;
  error?: string;
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => React.ReactNode;
  className?: string;
}) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={className}>
      <label htmlFor={id} className="text-[0.9375rem] font-medium">
        {label}
        {optional && <span className="ml-2 font-normal text-mute">Optional</span>}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? errorId : undefined })}
      {error && (
        <p id={errorId} className="mt-2 text-sm font-medium text-alert-deep">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ContactForm({
  initialInterest,
  initialEnquiry = 'demo',
}: {
  initialInterest?: InterestId;
  initialEnquiry?: EnquiryId;
}) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      enquiry: initialEnquiry,
      jobTitle: '',
      phone: '',
      name: '',
      email: '',
      company: '',
      interests: initialInterest ? [initialInterest] : [],
      message: '',
      website: '',
    },
  });

  const picked = watch('interests');

  async function onSubmit(values: ContactInput) {
    setServerError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setServerError(data?.error ?? `The message could not be sent. Please write to ${site.email}.`);
        return;
      }
      setSentTo(values.email);
      reset();
    } catch {
      setServerError(`No connection. Check your network and try again, or write to ${site.email}.`);
    }
  }

  if (sentTo) {
    return (
      <div role="status" className="border border-ink/25 bg-sheet p-8 sm:p-12">
        <span className="flex size-12 items-center justify-center bg-signal text-hull">
          <Check className="size-6" />
        </span>
        <h2 className="display mt-8 text-d3">Message sent.</h2>
        <p className="mt-4 max-w-[46ch] text-mute">
          We will reply to <span className="font-medium text-ink">{sentTo}</span> within one business day.
        </p>
        <button type="button" onClick={() => setSentTo(null)} className={buttonClass('outline-ink', 'mt-8')}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="border border-ink/25 bg-sheet p-6 sm:p-10">
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field label="What is this about?" error={errors.enquiry?.message} className="sm:col-span-2">
          {(a) => (
            // The chevron takes the text colour, so it shows in both themes.
            <div className="relative mt-2">
              <select {...a} {...register('enquiry')} className={cn(inputClass, 'mt-0 appearance-none pr-10')}>
                {enquiryTypes.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.label}
                  </option>
                ))}
              </select>
              <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} className="pointer-events-none absolute top-1/2 right-4 size-3.5 -translate-y-1/2 text-ink">
                <path d="m5 8 5 5 5-5" />
              </svg>
            </div>
          )}
        </Field>
        <Field label="Your name" error={errors.name?.message}>
          {(a) => <input {...a} {...register('name')} autoComplete="name" className={inputClass} />}
        </Field>
        <Field label="Work email" error={errors.email?.message}>
          {(a) => (
            <input {...a} {...register('email')} type="email" autoComplete="email" placeholder="name@company.com" className={inputClass} />
          )}
        </Field>
        <Field label="Company" error={errors.company?.message}>
          {(a) => <input {...a} {...register('company')} autoComplete="organization" className={inputClass} />}
        </Field>
        <Field label="Job title" optional error={errors.jobTitle?.message}>
          {(a) => <input {...a} {...register('jobTitle')} autoComplete="organization-title" className={inputClass} />}
        </Field>
        <Field label="Phone" optional error={errors.phone?.message} className="sm:col-span-2">
          {(a) => <input {...a} {...register('phone')} type="tel" autoComplete="tel" className={inputClass} />}
        </Field>

        <fieldset className="sm:col-span-2">
          <legend className="text-[0.9375rem] font-medium">
            What do you want to look at? <span className="font-normal text-mute">Pick any that apply.</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {interests.map((item) => {
              const on = picked?.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={cn(
                    'flex h-10 cursor-pointer items-center gap-2 rounded-[4px] border px-3.5 text-[0.9375rem] font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-signal',
                    // Selected: the ink fill with the page colour on it, so the label reads in both themes.
                    on ? 'border-ink bg-ink text-paper' : 'border-ink/30 hover:border-ink'
                  )}
                >
                  <input type="checkbox" value={item.id} {...register('interests')} className="sr-only" />
                  {on && <Check className="size-4" />}
                  {item.label}
                </label>
              );
            })}
          </div>
        </fieldset>

        <Field label="Message" error={errors.message?.message} className="sm:col-span-2">
          {(a) => (
            <textarea
              {...a}
              {...register('message')}
              rows={6}
              placeholder="For example: we want PPE detection and SOP compliance on Line 2. We have 12 cameras and PLC data."
              className={cn(inputClass, 'resize-y')}
            />
          )}
        </Field>

        {/* Honeypot: hidden from people and assistive tech */}
        <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
          <label>
            Website
            <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
          </label>
        </div>
      </div>

      {serverError && (
        <p role="alert" className="mt-6 border-l-4 border-alert bg-alert/10 px-4 py-3 text-[0.9375rem] font-medium text-alert-deep">
          {serverError}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[40ch] text-sm text-mute">We only use your details to reply to this message.</p>
        <button type="submit" disabled={isSubmitting} className={buttonClass('ink', 'min-w-44 disabled:cursor-wait disabled:opacity-60')}>
          {isSubmitting ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  );
}

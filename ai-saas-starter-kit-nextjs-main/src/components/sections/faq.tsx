'use client';

/* Questions people ask before a pilot: an accordion with one answer open at a time.

   - Height runs on grid rows (0fr to 1fr, 380 ms, expo-out): the one layout
     animation the motion rules allow.
   - Switching: the open answer's text fades first (120 ms), then both
     heights move together. The question you clicked stays where it is on
     screen, even when the answer closing above it shrinks: the page scroll
     is compensated while it does.
   - The opening answer's lines fade and rise 6 px, 80 ms after it starts, 40 ms apart.
   - Three answers carry a small drawing (content/faqs.ts `visual`).
   - Each question has a link (#faq-...): the address follows the open item
     (replaceState), and loading with one opens it and scrolls to it.
   - Keyboard: arrow keys, Home and End move between questions. Closed answers
     stay in the HTML but are inert.
   - Reduced motion: everything is instant. */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { FaqVisualView } from '@/components/faq/visuals';
import { useRowClock } from '@/components/industries/clock';
import { DrawLine } from '@/components/motion/draw-line';
import { Reveal } from '@/components/motion/reveal';
import { Plus } from '@/components/ui/icons';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import { TextLink } from '@/components/ui/text-link';
import { faqs, type Faq as FaqItem } from '@/content/faqs';
import { useReducedMotionSafe } from '@/lib/use-reduced';
import { cn } from '@/lib/utils';

const FADE_OUT_MS = 120;
const HEIGHT_MS = 380;
const slug = (q: string) =>
  `faq-${q
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;

/** The answer, laid out as measured lines so each can fade and rise in turn. */
function AnswerLines({ text, shown }: { text: string; shown: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(/\s+/);
  const [lines, setLines] = useState<string[] | null>(null);
  const width = useRef(0);

  useLayoutEffect(() => {
    if (lines !== null || !ref.current) return;
    const spans = ref.current.querySelectorAll<HTMLElement>('[data-w]');
    const out: string[] = [];
    let top = -Infinity;
    spans.forEach((s, i) => {
      if (s.offsetTop > top + 2) {
        out.push(words[i]);
        top = s.offsetTop;
      } else out[out.length - 1] += ` ${words[i]}`;
    });
    if (out.length) setLines(out);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, text]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    width.current = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (Math.abs(el.clientWidth - width.current) < 1) return;
      width.current = el.clientWidth;
      setLines(null);
    });
    ro.observe(el);
    document.fonts?.ready.then(() => setLines(null));
    return () => ro.disconnect();
  }, []);

  return (
    <p ref={ref} className="faq-text max-w-[70ch] text-mute" data-shown={shown || undefined}>
      {lines
        ? lines.map((l, i) => (
            <span key={`${i}-${l}`} className="faq-line" style={{ '--i': i } as CSSProperties}>
              {l}{' '}
            </span>
          ))
        : words.map((w, i) => (
            <span key={i} data-w>
              {w}{' '}
            </span>
          ))}
    </p>
  );
}

function Item({
  item,
  i,
  open,
  textShown,
  reduced,
  onToggle,
  onKey,
  setButton,
}: {
  item: FaqItem;
  i: number;
  open: boolean;
  textShown: boolean;
  reduced: boolean;
  onToggle: () => void;
  onKey: (e: KeyboardEvent<HTMLButtonElement>) => void;
  setButton: (el: HTMLButtonElement | null) => void;
}) {
  const id = slug(item.q);
  const t = useRowClock(textShown, reduced, 0.08);
  return (
    <li id={id} className="group/faq relative scroll-mt-36">
      {/* the open row's 2px blue line, drawn down the left edge */}
      <span aria-hidden className="faq-rail absolute top-0 bottom-0 -left-4 w-0.5 bg-signal" data-open={open || undefined} />
      <h3>
        <button
          ref={setButton}
          type="button"
          id={`${id}-q`}
          aria-expanded={open}
          aria-controls={`${id}-a`}
          onClick={onToggle}
          onKeyDown={onKey}
          className="flex w-full items-center justify-between gap-6 py-6 text-left text-[1.1875rem] leading-snug font-medium"
        >
          <Reveal as="span" self delay={0.1 + i * 0.06} className="block">
            <span className={cn('faq-q block', open && 'is-open')}>{item.q}</span>
          </Reveal>
          <span className="relative flex size-9 shrink-0 items-center justify-center">
            <span aria-hidden className={cn('faq-dot absolute inset-0 rounded-full bg-ink/[0.06]', open && 'is-open')} />
            <Plus className={cn('relative transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-expo)]', open && 'rotate-45')} />
          </span>
        </button>
      </h3>
      <div
        id={`${id}-a`}
        role="region"
        aria-labelledby={`${id}-q`}
        inert={!open}
        className="grid"
        style={{
          gridTemplateRows: open ? '1fr' : '0fr',
          transition: reduced ? 'none' : `grid-template-rows ${HEIGHT_MS}ms var(--ease-out-expo)`,
        }}
      >
        <div className="overflow-hidden">
          <div className="pb-7">
            <AnswerLines text={item.a} shown={textShown} />
            {item.visual && (
              <div className="faq-visual mt-5" data-shown={textShown || undefined}>
                <FaqVisualView kind={item.visual} t={t} />
              </div>
            )}
          </div>
        </div>
      </div>
      <DrawLine self delay={i * 0.06} className={cn('faq-divider absolute inset-x-0 bottom-0 h-px', open ? 'bg-ink/60' : 'bg-ink/20 group-hover/faq:bg-ink/45')} />
    </li>
  );
}

export default function Faq() {
  const reduced = useReducedMotionSafe();
  const [open, setOpen] = useState<number | null>(0);
  const [fading, setFading] = useState<number | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const anchor = useRef<{ i: number; top: number; until: number } | null>(null);
  const ids = faqs.map((f) => slug(f.q));

  // Keep the clicked question still on screen while the heights change.
  const holdAnchor = () => {
    const step = () => {
      const a = anchor.current;
      const el = a && buttons.current[a.i];
      if (!a || !el) return;
      const delta = el.getBoundingClientRect().top - a.top;
      if (Math.abs(delta) > 0.5) window.scrollBy(0, delta);
      if (performance.now() < a.until) requestAnimationFrame(step);
      else anchor.current = null;
    };
    requestAnimationFrame(step);
  };

  const select = (i: number) => {
    const next = open === i ? null : i;
    const btn = buttons.current[i];
    if (btn) anchor.current = { i, top: btn.getBoundingClientRect().top, until: performance.now() + FADE_OUT_MS + HEIGHT_MS + 120 };
    holdAnchor();
    if (open !== null && !reduced) {
      // The open answer's text fades first, then both heights move together.
      setFading(open);
      window.setTimeout(() => {
        setFading(null);
        setOpen(next);
      }, FADE_OUT_MS);
    } else setOpen(next);
    const url = next === null ? `${location.pathname}${location.search}` : `#${ids[next]}`;
    history.replaceState(null, '', url);
  };

  // Arriving with a question's link: open it and glide to it.
  useEffect(() => {
    const openFromHash = () => {
      const i = ids.indexOf(location.hash.slice(1));
      if (i < 0) return;
      setOpen(i);
      requestAnimationFrame(() =>
        document.getElementById(ids[i])?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
      );
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onKey = (i: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    const n = faqs.length;
    const to = e.key === 'ArrowDown' ? (i + 1) % n : e.key === 'ArrowUp' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    buttons.current[to]?.focus();
  };

  return (
    <Section id="faq" name="Questions" tone="sheet">
      <SectionHeader
        title="What people ask before a pilot."
        lead="Something else on your mind? We will help scope the right solution."
        action={<TextLink href="/contact">Ask us directly</TextLink>}
      />

      <ul className="relative">
        <DrawLine self className="absolute inset-x-0 top-0 h-px bg-ink/20" />
        {faqs.map((item, i) => (
          <Item
            key={item.q}
            item={item}
            i={i}
            open={open === i}
            textShown={open === i && fading !== i}
            reduced={reduced}
            onToggle={() => select(i)}
            onKey={onKey(i)}
            setButton={(el) => {
              buttons.current[i] = el;
            }}
          />
        ))}
      </ul>
    </Section>
  );
}

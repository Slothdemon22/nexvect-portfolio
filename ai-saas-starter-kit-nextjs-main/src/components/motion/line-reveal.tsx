'use client';

import { Children, isValidElement, useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { sectionTiming } from '@/lib/motion';
import { useShown } from './use-shown';

/** Plain text inside the heading, or null if it holds anything richer. */
function textOf(children: ReactNode): string | null {
  let out = '';
  let plain = true;
  Children.forEach(children, (c) => {
    if (typeof c === 'string' || typeof c === 'number') out += String(c);
    else if (c === null || c === undefined || typeof c === 'boolean') return;
    else if (isValidElement(c)) plain = false;
  });
  return plain ? out : null;
}

/**
 * A heading whose lines rise one after another out of a mask. It stays one
 * real heading element (good for search and screen readers); only the line
 * wrappers are added. Lines are found by measuring where the browser broke
 * the text, so `text-wrap: balance` still decides the breaks, and they are
 * measured again when the width changes or the fonts finish loading.
 * Headings that hold more than plain text reveal as one block.
 */
export function LineReveal({
  as: Tag = 'h2',
  delay = sectionTiming.heading,
  self = false,
  className,
  children,
  id,
}: {
  as?: ElementType;
  delay?: number;
  self?: boolean;
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const shown = useShown(ref, { self });
  const text = textOf(children);
  const words = text ? text.trim().split(/\s+/) : null;
  // null = measuring (words laid out inline); otherwise the lines, as word ranges.
  const [lines, setLines] = useState<string[] | null>(null);
  const width = useRef(0);

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el || !words) return;
    const spans = el.querySelectorAll<HTMLElement>('[data-w]');
    if (!spans.length) return;
    const out: string[] = [];
    let top = -Infinity;
    spans.forEach((s, i) => {
      const t = s.offsetTop;
      if (t > top + 2) {
        out.push(words[i]);
        top = t;
      } else out[out.length - 1] += ` ${words[i]}`;
    });
    setLines(out);
    // `words` is rebuilt every render from the same text; the text is what matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  // Measure once laid out as inline words, before paint.
  useLayoutEffect(() => {
    if (lines === null) measure();
  }, [lines, measure]);

  // Width changes and late fonts change the breaks: lay out as words again and re-measure.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !words) return;
    width.current = el.clientWidth;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      if (Math.abs(w - width.current) < 1) return;
      width.current = w;
      setLines(null);
    });
    ro.observe(el);
    let alive = true;
    document.fonts?.ready.then(() => alive && setLines(null));
    return () => {
      alive = false;
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const style = { '--d': `${delay}s` } as CSSProperties;

  // Rich content: one block rising out of one mask.
  if (!words) {
    return (
      <Tag ref={ref} id={id} className={className} style={style} data-lr data-lr-ready data-shown={shown || undefined}>
        <span className="lr-line">
          <span className="lr-inner">{children}</span>
        </span>
      </Tag>
    );
  }

  return (
    <Tag ref={ref} id={id} className={className} style={style} data-lr data-lr-ready={lines ? '' : undefined} data-shown={shown || undefined}>
      {lines
        ? lines.map((line, i) => (
            <span key={`${i}-${line}`} className="lr-line">
              <span className="lr-inner" style={{ '--i': i } as CSSProperties}>
                {line}
              </span>
              {i < lines.length - 1 ? ' ' : null}
            </span>
          ))
        : words.map((w, i) => (
            <span key={i} data-w>
              {w}
              {i < words.length - 1 ? ' ' : null}
            </span>
          ))}
    </Tag>
  );
}

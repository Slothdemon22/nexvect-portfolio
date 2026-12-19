/* SVG odometer: each digit rolls to the next as the value changes. */
import { useId } from 'react';

export function SvgOdo({ text, x, y, size, fill, weight = 700, anchor = 'start' }: { text: string; x: number; y: number; size: number; fill: string; weight?: number; anchor?: 'start' | 'end' }) {
  const id = useId().replace(/:/g, '');
  const cw = size * 0.6;
  const w = text.length * cw;
  const x0 = anchor === 'end' ? x - w : x;
  return (
    <g>
      <clipPath id={`o${id}`}>
        <rect x={x0 - 2} y={y - size * 0.95} width={w + 4} height={size * 1.2} />
      </clipPath>
      <g clipPath={`url(#o${id})`} fontFamily="var(--font-mono)" fontSize={size} fontWeight={weight} fill={fill} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {text.split('').map((ch, i) => (
          <text key={i} x={x0 + i * cw} y={y}>
            {ch}
          </text>
        ))}
      </g>
    </g>
  );
}

/** A value counting from `from` to `to` with progress p, shown with fixed decimals. */
export const countText = (from: number, to: number, p: number, decimals = 1, unit = '°C') => {
  if (p <= 0) return `--.-${unit}`;
  const v = from + (to - from) * Math.min(1, p);
  return `${v.toFixed(decimals)}${unit}`;
};

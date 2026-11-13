import { cn } from '@/lib/utils';

const SIGNAL = '#19b6d9';

const tags: { kind: 'worker' | 'asset' | 'env'; x: number; y: number }[] = [
  { kind: 'worker', x: 420, y: 196 },
  { kind: 'worker', x: 178, y: 372 },
  { kind: 'worker', x: 468, y: 404 },
  { kind: 'asset', x: 238, y: 150 },
  { kind: 'asset', x: 126, y: 248 },
  { kind: 'asset', x: 372, y: 492 },
  { kind: 'asset', x: 520, y: 290 },
  { kind: 'env', x: 300, y: 82 },
  { kind: 'env', x: 244, y: 478 },
];

/**
 * Decorative art for page openings: a gateway at the centre, its range rings,
 * and the tags it hears. The same vocabulary as the product visuals.
 */
export function SignalField({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 600" aria-hidden className={cn('pointer-events-none', className)}>
      <defs>
        <radialGradient id="signal-field-fade">
          <stop offset="0.35" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="signal-field-mask">
          <rect width="600" height="600" fill="url(#signal-field-fade)" />
        </mask>
      </defs>
      <g mask="url(#signal-field-mask)">
        {[70, 130, 190, 250, 298].map((r, i) => (
          <circle key={r} cx={300} cy={300} r={r} fill="none" stroke={SIGNAL} strokeOpacity={0.5 - i * 0.08} />
        ))}
        <circle cx={300} cy={300} r={100} fill="none" stroke={SIGNAL} strokeWidth={1.5} className="pulse-ring" />
        {tags.map((t) => (
          <line
            key={`l-${t.x}-${t.y}`}
            className="dash-flow"
            x1={t.x}
            y1={t.y}
            x2={300}
            y2={300}
            stroke={SIGNAL}
            strokeOpacity={0.4}
            strokeDasharray="3 7"
          />
        ))}
        {tags.map((t) =>
          t.kind === 'worker' ? (
            <circle key={`${t.x}-${t.y}`} cx={t.x} cy={t.y} r={6} fill={SIGNAL} />
          ) : t.kind === 'asset' ? (
            <rect key={`${t.x}-${t.y}`} x={t.x - 5.5} y={t.y - 5.5} width={11} height={11} fill="#081126" stroke={SIGNAL} strokeWidth={2} />
          ) : (
            <path key={`${t.x}-${t.y}`} d={`M${t.x},${t.y - 7} L${t.x + 7},${t.y + 6} H${t.x - 7} Z`} fill={SIGNAL} />
          )
        )}
        <rect x={290} y={290} width={20} height={20} transform="rotate(45 300 300)" fill="#081126" stroke="#fff" strokeWidth={2} />
      </g>
    </svg>
  );
}

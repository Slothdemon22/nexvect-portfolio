'use client';

import type { ReactNode } from 'react';
import { Eyebrow as MotionEyebrow } from '@/components/motion/eyebrow';

/** "Core platform" / "Modules": the shared Eyebrow, watching itself (these sit deep inside their section). */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <MotionEyebrow self>{children}</MotionEyebrow>;
}

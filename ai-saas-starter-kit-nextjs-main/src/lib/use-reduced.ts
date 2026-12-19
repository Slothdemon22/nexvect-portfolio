'use client';

import { useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

/** Reduced-motion preference that matches the server on the first render, so hydration never disagrees. */
export function useReducedMotionSafe() {
  const pref = useReducedMotion() ?? false;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && pref;
}

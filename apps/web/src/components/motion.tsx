'use client';

import { MotionConfig, type Transition } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';

// Strong custom curves from the motion standard. Do not replace with built-in ease-in/out.
export const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.77, 0, 0.175, 1];
export const EASE_DRAWER: [number, number, number, number] = [0.32, 0.72, 0, 1];

export const SPRING_SIDEBAR: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 40,
  mass: 0.8,
};
export const SPRING_SOFT: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 28,
  mass: 0.7,
};
export const SPRING_PRESS: Transition = {
  type: 'spring',
  stiffness: 520,
  damping: 34,
  mass: 0.6,
};

export const FAST: Transition = { duration: 0.16, ease: EASE_OUT };
export const QUICK: Transition = { duration: 0.2, ease: EASE_OUT };
export const DRAWER: Transition = { duration: 0.28, ease: EASE_DRAWER };

/** True only for mouse/trackpad pointers, so touch taps never stick in a hover state. */
export function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFine(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return fine;
}

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

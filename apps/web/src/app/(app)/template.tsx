'use client';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { QUICK } from '@/components/motion';

export default function AppTemplate({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={QUICK}>
      {children}
    </motion.div>
  );
}

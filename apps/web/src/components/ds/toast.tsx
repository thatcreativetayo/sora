'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { Button, panelClass } from './core';
import { QUICK } from '../motion';

export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div role="status" className="fixed inset-x-4 bottom-4 z-20 sm:left-auto">
      <AnimatePresence>
        {message && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={QUICK}
            className={`${panelClass} flex items-center gap-4 py-2 text-sm shadow-overlay`}
          >
            {message}
            <Button variant="quiet" onClick={onClose}>
              Dismiss
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

'use client';
import { Button, panelClass } from './core';

export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div role="status" className="fixed inset-x-4 bottom-4 z-20 sm:left-auto">
      {message && (
        <div className={`${panelClass} flex items-center gap-4 py-2 text-sm shadow-overlay`}>
          {message}
          <Button variant="quiet" onClick={onClose}>
            Dismiss
          </Button>
        </div>
      )}
    </div>
  );
}

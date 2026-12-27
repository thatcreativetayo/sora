'use client';
export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div role="status" className="fixed inset-x-4 bottom-4 z-20 sm:left-auto">
      {message && (
        <div className="panel flex items-center gap-4 py-2 text-sm shadow-overlay">
          {message}
          <button type="button" className="btn btn-quiet" onClick={onClose}>
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}

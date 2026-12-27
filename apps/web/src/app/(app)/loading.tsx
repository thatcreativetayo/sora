import { Skeleton } from '@/components/ds/core';
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-3">
      <Skeleton className="h-8 w-48" />
      <Skeleton />
      <Skeleton />
      <Skeleton />
    </div>
  );
}

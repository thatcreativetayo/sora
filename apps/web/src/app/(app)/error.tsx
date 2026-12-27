'use client';
import { Button, EmptyState } from '@/components/ds/core';
export default function PageError({ reset }: { reset: () => void }) {
  return (
    <EmptyState title="This page did not load">
      <Button onClick={reset}>Reload page</Button>
    </EmptyState>
  );
}

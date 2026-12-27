'use client';
import { Button } from './ds/core';

export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const dark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try {
      localStorage.setItem('sora:theme', root.dataset.theme);
    } catch {}
  }
  return (
    <Button variant="quiet" onClick={toggle}>
      Switch theme
    </Button>
  );
}

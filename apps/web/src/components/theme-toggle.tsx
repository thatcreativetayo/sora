'use client';

import { useSyncExternalStore } from 'react';
import { Button, Switch } from './ds/core';

type Theme = 'light' | 'dark';

const THEME_EVENT = 'sora:theme-change';

function currentTheme(): Theme {
  const saved = document.documentElement.dataset.theme;
  if (saved === 'light' || saved === 'dark') return saved;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('sora:theme', theme);
  } catch {}
  window.dispatchEvent(new Event(THEME_EVENT));
}

function subscribe(onChange: () => void) {
  const media = matchMedia('(prefers-color-scheme: dark)');
  const onStorage = (event: StorageEvent) => {
    if (event.key !== 'sora:theme') return;
    const root = document.documentElement;
    if (event.newValue === 'light' || event.newValue === 'dark') {
      root.dataset.theme = event.newValue;
    } else {
      delete root.dataset.theme;
    }
    onChange();
  };
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  media.addEventListener('change', onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
    media.removeEventListener('change', onChange);
  };
}

function useTheme() {
  return useSyncExternalStore(subscribe, currentTheme, () => 'light' as const);
}

export function ThemeToggle() {
  const theme = useTheme();
  return (
    <Button variant="quiet" onClick={() => applyTheme(theme === 'dark' ? 'light' : 'dark')}>
      Switch theme
    </Button>
  );
}

export function ThemeSwitch() {
  const theme = useTheme();
  return (
    <Switch
      label="Dark mode"
      checked={theme === 'dark'}
      onChange={(event) => applyTheme(event.target.checked ? 'dark' : 'light')}
    />
  );
}

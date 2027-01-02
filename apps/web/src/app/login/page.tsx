'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button, TextField, TextLink } from '@/components/ds/core';
import { AuthShell, apiUrl, FormError } from '@/components/auth-shell';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${apiUrl}/v1/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message ?? 'We could not sign you in.');
      }

      const workspacesResponse = await fetch(`${apiUrl}/v1/workspaces`, {
        credentials: 'include',
      });
      const workspacesResult = await workspacesResponse.json();

      if (!workspacesResponse.ok) {
        throw new Error(workspacesResult.error?.message ?? 'We could not load your workspaces.');
      }

      const workspace = workspacesResult.workspaces[0];
      if (workspace) {
        window.localStorage.setItem('sora:workspace', workspace.id);
        router.replace('/overview');
      } else {
        router.replace('/onboarding');
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Sign in">
      <form onSubmit={login} className="space-y-4">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <TextField
          label="Password"
          type={show ? 'text' : 'password'}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-accent"
            checked={show}
            onChange={(e) => setShow(e.target.checked)}
          />
          Show password
        </label>
        <FormError>{error}</FormError>
        <Button type="submit" loading={loading} className="w-full">
          Sign in
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        No account?{' '}
        <TextLink href="/signup" className="text-ink underline underline-offset-4">
          Create one
        </TextLink>
      </p>
    </AuthShell>
  );
}

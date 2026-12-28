'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button, panelClass, TextField, TextLink } from '@/components/ds/core';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-12">
      <a href="/" className="mb-10 text-sm font-semibold text-ink">
        Sora
      </a>
      <div className={panelClass}>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Welcome back</h1>
        <p className="mt-2 text-sm text-muted">Sign in to manage your business phone agents.</p>
        <form onSubmit={login} className="mt-6 space-y-4">
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error && (
            <p
              role="alert"
              className="rounded-control border border-control bg-sunken p-3 text-sm text-ink"
            >
              {error}
            </p>
          )}
          <Button
            type="submit"
            loading={loading}
            disabled={!email.trim() || !password}
            className="w-full"
          >
            Sign in
          </Button>
        </form>
        <p className="mt-5 text-sm text-muted">
          New to Sora?{' '}
          <TextLink href="/signup" className="text-ink underline underline-offset-4">
            Create an account
          </TextLink>
        </p>
      </div>
    </main>
  );
}

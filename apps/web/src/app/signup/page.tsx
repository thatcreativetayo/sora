'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button, panelClass, TextField, TextLink } from '@/components/ds/core';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function SignupPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function signup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${apiUrl}/v1/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ displayName, email, password }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message ?? 'We could not create your account.');
      }

      router.replace('/onboarding');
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
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Create your account</h1>
        <p className="mt-2 text-sm text-muted">Start setting up your business phone agent.</p>
        <form onSubmit={signup} className="mt-6 space-y-4">
          <TextField
            label="Your name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            required
            minLength={2}
            maxLength={80}
          />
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
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={12}
            maxLength={128}
            required
          />
          <p className="text-xs text-muted">Use at least 12 characters.</p>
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
            disabled={
              !displayName.trim() ||\n              !email.trim() ||\n              password.length < 12
            }
            className="w-full"
          >
            Create account
          </Button>
        </form>
        <p className="mt-5 text-sm text-muted">
          Already have an account?{' '}
          <TextLink href="/login" className="text-ink underline underline-offset-4">
            Sign in
          </TextLink>
        </p>
      </div>
    </main>
  );
}

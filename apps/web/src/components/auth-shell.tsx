import type { ReactNode } from 'react';
import { TextLink } from './ds/core';
import { Transcript } from './ds/product';

export const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function api(path: string, body?: object) {
  const response = await fetch(`${apiUrl}${path}`, {
    method: body ? 'POST' : 'GET',
    credentials: 'include',
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new Error('Cannot reach Sora. Check your connection and try again.');
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok)
    throw Object.assign(new Error(result.error?.message ?? 'Request failed. Try again.'), {
      status: response.status,
    });
  return result;
}

export function FormError({ children }: { children: string }) {
  return children ? (
    <p role="alert" className="border-l-2 border-ink pl-3 text-sm">
      {children}
    </p>
  ) : null;
}

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-6 py-6 sm:px-12 [&_input]:border-track [&_select]:border-track">
        <TextLink href="/" className="self-start py-2 font-semibold">
          Sora
        </TextLink>
        <div className="m-auto w-full max-w-sm py-10">
          <h1 className="mb-8 text-3xl font-semibold tracking-tight">{title}</h1>
          {children}
        </div>
      </div>
      <aside
        aria-label="Example call"
        className="m-3 hidden items-center justify-center rounded-panel bg-surface p-12 lg:flex"
      >
        <div className="w-full max-w-md">
          <Transcript
            turns={[
              { speaker: 'Caller', text: 'Can I get a table for four on Saturday?' },
              { speaker: 'Agent', text: 'I can take the request. What time would you like?' },
              { speaker: 'Caller', text: 'Seven. Actually, make it half past.' },
              { speaker: 'Agent', text: 'Half past seven, four people. The team will confirm it.' },
            ]}
          />
        </div>
      </aside>
    </main>
  );
}

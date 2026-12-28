import { ButtonLink, TextLink } from '@/components/ds/core';

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-6">
      <p className="font-semibold">Sora</p>
      <h1 className="mt-8 text-5xl font-semibold tracking-tight sm:text-7xl">
        Your phone, answered at any hour.
      </h1>
      <p className="mt-6 max-w-lg text-lg text-muted">
        Set up an AI agent that answers questions, takes down leads and passes callers to your team.
      </p>
      <div className="mt-10 flex items-center gap-5">
        <ButtonLink href="/signup">Set up your business</ButtonLink>
        <TextLink href="/login" className="text-sm text-muted underline underline-offset-4">
          Sign in
        </TextLink>
      </div>
    </main>
  );
}

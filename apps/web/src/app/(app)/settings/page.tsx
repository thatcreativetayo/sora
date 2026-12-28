import { ThemeSwitch } from '@/components/theme-toggle';
import { Table } from '@/components/ui';
import { sections } from '@/lib/data';

export default function Settings() {
  const roles = sections.settings!;
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Settings</h1>
      <section className="mt-6 max-w-xl rounded-panel border border-line bg-surface p-5">
        <h2 className="font-semibold text-ink">Appearance</h2>
        <p className="mt-1 mb-3 text-sm text-muted">Choose how Sora looks in this browser.</p>
        <ThemeSwitch />
      </section>
      <section className="mt-10">
        <h2 className="mb-3 font-semibold text-ink">Roles</h2>
        <Table columns={roles.columns} rows={roles.rows} empty={roles.empty} />
      </section>
    </>
  );
}

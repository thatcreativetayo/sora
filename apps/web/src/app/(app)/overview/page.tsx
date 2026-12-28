import { TextLink } from '@/components/ds/core';
import { Table } from '@/components/ui';
import { calls, sections } from '@/lib/data';

const stats = [
  ['Calls', '4'],
  ['Leads captured', '1'],
  ['Escalated', '1'],
  ['Unresolved', '1'],
];

export default function Overview() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
      <dl className="mt-6 grid grid-cols-2 border-y border-line sm:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="py-5">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-3xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10 mb-2 flex justify-between">
        <h2 className="font-semibold">Recent calls</h2>
        <TextLink href="/calls" className="text-sm underline underline-offset-4">
          All calls
        </TextLink>
      </div>
      <Table columns={sections.calls!.columns} rows={calls} empty={sections.calls!.empty} />
    </>
  );
}

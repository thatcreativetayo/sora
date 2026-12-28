import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buttonClass } from '@/components/ds/core';
import { Table } from '@/components/ui';
import { sections } from '@/lib/data';

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(sections).map((section) => ({ section }));

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const data = sections[section];
  if (!data) notFound();
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{data.title}</h1>
        {section === 'agents' && (
          <Link href="/agents/new" className={buttonClass('primary')}>
            Create agent
          </Link>
        )}
      </div>
      <Table columns={data.columns} rows={data.rows} empty={data.empty} />
    </>
  );
}

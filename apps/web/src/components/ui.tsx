'use client';
import { useEffect, useState } from 'react';
import { fieldClass } from './ds/core';

export function Table({
  columns,
  rows,
  empty,
}: {
  columns: string[];
  rows: string[][];
  empty: string;
}) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState({ col: 0, dir: 1 });
  useEffect(() => setQuery(new URLSearchParams(location.search).get('q') ?? ''), []);
  function search(q: string) {
    setQuery(q);
    const url = new URL(location.href);
    if (q) url.searchParams.set('q', q);
    else url.searchParams.delete('q');
    history.replaceState(null, '', url);
  }
  if (!rows.length)
    return (
      <p className="rounded-panel border border-dashed border-control p-10 text-center text-sm text-muted">
        {empty}
      </p>
    );
  const shown = rows
    .filter((r) => r.join(' ').toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort.dir * a[sort.col]!.localeCompare(b[sort.col]!));
  const hide = (i: number) => (i > 1 ? 'hidden lg:table-cell' : '');
  return (
    <div>
      <div className="mb-2 flex items-center gap-3">
        <input
          type="search"
          aria-label="Search this list"
          placeholder="Search"
          value={query}
          onChange={(e) => search(e.target.value)}
          className={`${fieldClass} mt-0 max-w-64`}
        />
        <p role="status" className="text-sm text-muted">
          {shown.length} of {rows.length}
        </p>
      </div>
      <table className="w-full text-left text-sm">
        <thead className="border-b border-control text-muted">
          <tr>
            {columns.map((c, i) => (
              <th
                key={c}
                aria-sort={sort.col === i ? (sort.dir > 0 ? 'ascending' : 'descending') : undefined}
                className={`pr-4 ${hide(i)}`}
              >
                <button
                  type="button"
                  className="min-h-11 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50"
                  onClick={() => setSort({ col: i, dir: sort.col === i ? -sort.dir : 1 })}
                >
                  {c} {sort.col === i && <span aria-hidden>{sort.dir > 0 ? '↑' : '↓'}</span>}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {shown.map((row) => (
            <tr key={row.join()}>
              {row.map((cell, i) => (
                <td
                  key={i}
                  className={`py-3.5 pr-4 ${hide(i)} ${i ? 'text-muted' : 'font-medium text-ink'}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!shown.length && (
        <p className="py-6 text-center text-sm text-ink">
          No matches for “{query}”.{' '}
          <button type="button" className="font-medium underline" onClick={() => search('')}>
            Reset search
          </button>
        </p>
      )}
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { fieldClass } from './ds/core';
import { FAST, SPRING_SOFT, useFinePointer } from './motion';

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
  const fine = useFinePointer();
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
        <motion.input
          type="search"
          aria-label="Search this list"
          placeholder="Search"
          value={query}
          onChange={(e) => search(e.target.value)}
          whileHover={fine ? { y: -0.5 } : undefined}
          whileFocus={{ y: -1 }}
          transition={FAST}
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
                <motion.button
                  type="button"
                  className="min-h-11 cursor-pointer font-medium transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50"
                  whileHover={fine ? { y: -1 } : undefined}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SOFT}
                  onClick={() => setSort({ col: i, dir: sort.col === i ? -sort.dir : 1 })}
                >
                  {c}{' '}
                  {sort.col === i && (
                    <motion.span
                      aria-hidden
                      initial={false}
                      animate={{ rotate: sort.dir > 0 ? 0 : 180 }}
                      transition={FAST}
                      className="inline-block"
                    >
                      ↑
                    </motion.span>
                  )}
                </motion.button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          <AnimatePresence initial={false}>
            {shown.map((row) => (
              <motion.tr
                key={row.join()}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={FAST}
                className="transition-colors duration-200 hover:bg-sunken/50"
              >
                {row.map((cell, i) => (
                  <td
                    key={i}
                    className={`py-3.5 pr-4 ${hide(i)} ${i ? 'text-muted' : 'font-medium text-ink'}`}
                  >
                    {cell}
                  </td>
                ))}
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
      {!shown.length && (
        <p className="py-6 text-center text-sm text-ink">
          No matches for “{query}”.{' '}
          <motion.button
            type="button"
            className="cursor-pointer font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50"
            whileHover={fine ? { x: 1 } : undefined}
            whileTap={{ scale: 0.96 }}
            transition={FAST}
            onClick={() => search('')}
          >
            Reset search
          </motion.button>
        </p>
      )}
    </div>
  );
}

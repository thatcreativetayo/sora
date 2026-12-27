export function Table({
  columns,
  rows,
  empty,
}: {
  columns: string[];
  rows: string[][];
  empty: string;
}) {
  if (!rows.length)
    return (
      <p className="rounded-lg border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-600">
        {empty}
      </p>
    );
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="border-b border-neutral-300 text-neutral-500">
          <tr>
            {columns.map((c) => (
              <th key={c} className="py-2.5 pr-6 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {rows.map((row) => (
            <tr key={row.join()}>
              {row.map((cell, i) => (
                <td key={i} className={`py-3.5 pr-6 ${i ? 'text-neutral-600' : 'font-medium'}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

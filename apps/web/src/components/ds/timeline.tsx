export function Timeline({ events }: { events: { time: string; title: string }[] }) {
  return (
    <ol aria-label="Call activity" className="border-l border-control text-sm">
      {events.map((e) => (
        <li key={e.time} className="py-2 pl-4">
          <time className="mr-3 text-muted tabular-nums">{e.time}</time>
          {e.title}
        </li>
      ))}
    </ol>
  );
}

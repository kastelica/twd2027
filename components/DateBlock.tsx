import { nightDateParts } from "@/lib/format";

export function DateBlock({ iso, city }: { iso: string; city: string }) {
  const parts = nightDateParts(iso, city);
  return (
    <div className="date-block">
      <span className="date-month">{parts.month}</span>
      <span className="date-day">{parts.day}</span>
      <span className="date-meta">
        {parts.weekday} · {parts.time}
      </span>
    </div>
  );
}

export function timeZoneForCity(city?: string): string {
  return city === "Phoenix" ? "America/Phoenix" : "America/Los_Angeles";
}

export function formatNightWhen(iso: string | Date, city?: string): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timeZoneForCity(city),
  }).format(date);
}

export function formatNightDate(iso: string | Date, city?: string): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: timeZoneForCity(city),
  }).format(date);
}

export function formatNightTime(iso: string | Date, city?: string): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: timeZoneForCity(city),
  }).format(date);
}

export function nightDateParts(iso: string | Date, city?: string) {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  const zone = timeZoneForCity(city);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", { ...options, timeZone: zone }).format(date);
  return {
    weekday: part({ weekday: "short" }),
    month: part({ month: "short" }),
    day: part({ day: "numeric" }),
    time: part({ hour: "numeric", minute: "2-digit" }),
  };
}

export function formatNextNightLabel(iso: string | Date, city?: string): string {
  const parts = nightDateParts(iso, city);
  const time = parts.time.replace(":00", "").replace(" ", " ");
  return `Next session · ${parts.weekday}, ${parts.month} ${parts.day} · ${time}`;
}

export function nightHours(iso: string, city: string): string {
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: timeZoneForCity(city),
  }).format(new Date(iso));
  return weekday === "Sunday" ? "2 to 4 PM" : "7 to 9 PM";
}

export function venueShortName(venueName: string | null): string {
  if (!venueName) return "";
  const match = venueName.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  return (match ? match[1] : venueName).trim();
}

export function formatRsvpSessionLine(input: {
  startsAt: string;
  city: string;
  title: string;
  venueName: string | null;
}): string {
  const parts = nightDateParts(input.startsAt, input.city);
  const bits = [
    `${parts.weekday}, ${parts.month} ${parts.day}`,
    nightHours(input.startsAt, input.city),
    input.title.trim(),
    venueShortName(input.venueName),
  ].filter(Boolean);
  return bits.join(" · ");
}

export function formatNightShort(iso: string | Date, city?: string): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timeZoneForCity(city),
  }).format(date);
}

export function toDatetimeLocal(iso: string, city?: string): string {
  return formatLocal(new Date(iso), timeZoneForCity(city));
}

export function fromDatetimeLocal(value: string, city?: string): string {
  const zone = timeZoneForCity(city);
  const offsets = zone === "America/Phoenix" ? ["-07:00"] : ["-08:00", "-07:00"];
  for (const offset of offsets) {
    const guess = new Date(`${value}:00${offset}`);
    if (formatLocal(guess, zone) === value) return guess.toISOString();
  }
  return new Date(`${value}:00${offsets[0]}`).toISOString();
}

function formatLocal(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

export function formatVenuePlace(venueName: string | null, city: string): string {
  if (!venueName) {
    return city ? `Venue to be announced, ${city}` : "Venue to be announced";
  }
  const match = venueName.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (match) return `${match[1]} · ${match[2]}, ${city}`;
  return city ? `${venueName}, ${city}` : venueName;
}

export function parseOptions(raw: string): string[] {
  try {
    const value = JSON.parse(raw) as unknown;
    if (Array.isArray(value)) return value.map((item) => String(item));
  } catch {
    return raw
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }
  return [];
}

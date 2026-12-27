import { formatVenuePlace } from "@/lib/format";

export function VenueLine({
  venueName,
  city,
  venueTbc,
}: {
  venueName: string | null;
  city: string;
  venueTbc: boolean;
}) {
  return (
    <p className="venue-line">
      {formatVenuePlace(venueName, city)}
      {venueTbc ? <span className="muted"> venue to be confirmed</span> : null}
    </p>
  );
}

export const PUBLIC_CITIES = ["San Diego"] as const;

export function isPublicCity(city: string): boolean {
  return (PUBLIC_CITIES as readonly string[]).includes(city);
}

export function isPublicNight(night: { city: string; is_trial: boolean }): boolean {
  return !night.is_trial && isPublicCity(night.city);
}

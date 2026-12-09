export function formatCoordinates(latitude: number, longitude: number): string {
  return `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
}

export function formatLocationHeader(name: string, region?: string, country?: string): string {
  const area = [region, country].filter(Boolean).join(', ');

  return area ? `${name} // ${area}` : name;
}

export type GeocodingResult = {
  placeId: number;
  latitude: number;
  longitude: number;
  displayName: string;
  name: string;
};

export const DEFAULT_MAP_CENTER = {
  longitude: 10.7522,
  latitude: 59.9139,
};

export const DEFAULT_MAP_ZOOM = 4;
export const FOCUSED_MAP_ZOOM = 13;

export const OPEN_STREET_MAP_STYLE =
  "https://api.maptiler.com/maps/base-v4/style.json?key=MZCjtFvEvhy0zEdhtmhp";

export function getOpenStreetMapLink(latitude: number, longitude: number) {
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;
}

"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import {
  Map,
  Marker,
  NavigationControl,
  type MapLayerMouseEvent,
  type ViewState,
} from "@vis.gl/react-maplibre";

import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  FOCUSED_MAP_ZOOM,
  type GeocodingResult,
  OPEN_STREET_MAP_STYLE,
} from "@/lib/maps";

type Coordinates = {
  latitude: number;
  longitude: number;
};

type LocationPickerMapProps = {
  latitudeName: string;
  longitudeName: string;
  initialLatitude?: number | null;
  initialLongitude?: number | null;
  addressInputId?: string;
  nameInputId?: string;
};

export function LocationPickerMap({
  latitudeName,
  longitudeName,
  initialLatitude,
  initialLongitude,
  addressInputId,
  nameInputId,
}: LocationPickerMapProps) {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(
    initialLatitude != null && initialLongitude != null
      ? { latitude: initialLatitude, longitude: initialLongitude }
      : null,
  );
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const initialViewState = useMemo<ViewState>(
    () => ({
      longitude: coordinates?.longitude ?? DEFAULT_MAP_CENTER.longitude,
      latitude: coordinates?.latitude ?? DEFAULT_MAP_CENTER.latitude,
      zoom: coordinates ? FOCUSED_MAP_ZOOM : DEFAULT_MAP_ZOOM,
      bearing: 0,
      pitch: 0,
      padding: { top: 0, bottom: 0, left: 0, right: 0 },
    }),
    [coordinates],
  );
  const [viewState, setViewState] = useState(initialViewState);

  function updateCoordinates(
    longitude: number,
    latitude: number,
    options?: { centerMap?: boolean },
  ) {
    const nextCoordinates = {
      latitude: Number(latitude.toFixed(6)),
      longitude: Number(longitude.toFixed(6)),
    };

    setCoordinates(nextCoordinates);

    if (options?.centerMap) {
      setViewState((current) => ({
        ...current,
        latitude: nextCoordinates.latitude,
        longitude: nextCoordinates.longitude,
        zoom: Math.max(current.zoom ?? DEFAULT_MAP_ZOOM, FOCUSED_MAP_ZOOM),
      }));
    }
  }

  function setInputValue(inputId: string | undefined, value: string, onlyWhenEmpty = false) {
    if (!inputId) {
      return;
    }

    const input = document.getElementById(inputId) as HTMLInputElement | null;

    if (!input) {
      return;
    }

    if (onlyWhenEmpty && input.value.trim().length > 0) {
      return;
    }

    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  async function handleSearchSubmit() {
    if (query.trim().length < 3) {
      setSearchError("Enter at least 3 characters to search.");
      setResults([]);
      return;
    }

    setIsSearching(true);
    setSearchError(null);

    try {
      const response = await fetch(
        `/api/geocode/nominatim?q=${encodeURIComponent(query.trim())}`,
      );

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(payload?.error ?? "Address search failed.");
      }

      const payload = (await response.json()) as GeocodingResult[];
      setResults(payload);

      if (payload.length === 0) {
        setSearchError("No addresses found.");
      }
    } catch (error) {
      setResults([]);
      setSearchError(
        error instanceof Error ? error.message : "Address search failed.",
      );
    } finally {
      setIsSearching(false);
    }
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      void handleSearchSubmit();
    }
  }

  function handleSearchResultSelect(result: GeocodingResult) {
    updateCoordinates(result.longitude, result.latitude, { centerMap: true });
    setResults([]);
    setSearchError(null);
    setQuery(result.displayName);
    setInputValue(addressInputId, result.displayName);
    setInputValue(nameInputId, result.name, true);
  }

  function handleMapClick(event: MapLayerMouseEvent) {
    updateCoordinates(event.lngLat.lng, event.lngLat.lat);
  }

  return (
    <div className="space-y-3 md:col-span-2">
      <div className="flex items-center justify-between gap-3">
        <div>
          <label className="text-sm font-medium text-slate-700">Map location</label>
          <p className="text-xs text-slate-500">
            Search with OpenStreetMap Nominatim, click the map, or drag the marker.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCoordinates(null);
            setResults([]);
            setSearchError(null);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Clear marker
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleSearchKeyDown}
          placeholder="Search address, harbour, beach, or clubhouse"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => void handleSearchSubmit()}
          disabled={isSearching}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          {isSearching ? "Searching..." : "Search address"}
        </button>
      </div>

      {searchError ? (
        <p className="text-sm text-rose-600">{searchError}</p>
      ) : null}

      {results.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-200">
            {results.map((result) => (
              <li key={result.placeId}>
                <button
                  type="button"
                  onClick={() => handleSearchResultSelect(result)}
                  className="flex w-full flex-col gap-1 px-4 py-3 text-left hover:bg-slate-50"
                >
                  <span className="font-medium text-slate-900">{result.name}</span>
                  <span className="text-sm text-slate-600">{result.displayName}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <input name={latitudeName} type="hidden" value={coordinates?.latitude ?? ""} readOnly />
      <input name={longitudeName} type="hidden" value={coordinates?.longitude ?? ""} readOnly />

      <div className="overflow-hidden rounded-2xl border border-slate-200">
        <Map
          {...viewState}
          onMove={(event) => setViewState(event.viewState)}
          style={{ width: "100%", height: 320 }}
          mapStyle={OPEN_STREET_MAP_STYLE}
          onClick={handleMapClick}
        >
          <NavigationControl position="top-right" showCompass={false} />
          {coordinates ? (
            <Marker
              longitude={coordinates.longitude}
              latitude={coordinates.latitude}
              draggable
              color="#0284c7"
              onDragEnd={(event) => {
                const lngLat = event.target.getLngLat();
                updateCoordinates(lngLat.lng, lngLat.lat);
              }}
            />
          ) : null}
        </Map>
      </div>

      <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
        {coordinates ? (
          <span>
            Latitude <span className="font-medium text-slate-900">{coordinates.latitude}</span>, longitude{" "}
            <span className="font-medium text-slate-900">{coordinates.longitude}</span>
          </span>
        ) : (
          <span>No coordinates selected yet.</span>
        )}
      </div>
    </div>
  );
}

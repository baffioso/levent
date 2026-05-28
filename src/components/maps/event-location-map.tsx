"use client";

import { Map, Marker, NavigationControl } from "@vis.gl/react-maplibre";

import { FOCUSED_MAP_ZOOM, OPEN_STREET_MAP_STYLE } from "@/lib/maps";

type EventLocationMapProps = {
  latitude: number;
  longitude: number;
};

export function EventLocationMap({ latitude, longitude }: EventLocationMapProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200">
      <Map
        initialViewState={{
          latitude,
          longitude,
          zoom: FOCUSED_MAP_ZOOM,
        }}
        style={{ width: "100%", height: 320 }}
        mapStyle={OPEN_STREET_MAP_STYLE}
        dragPan={false}
        scrollZoom={false}
        touchZoomRotate={false}
        doubleClickZoom={false}
      >
        <NavigationControl position="top-right" showCompass={false} />
        <Marker longitude={longitude} latitude={latitude} color="#0284c7" />
      </Map>
    </div>
  );
}

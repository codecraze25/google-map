"use client";

import { Map } from "@vis.gl/react-google-maps";
import { FormEvent, useState } from "react";

type MapViewProps = {
  onCapture: (imageUrl: string, address: string) => void;
};

const DEFAULT_CENTER = { lat: 40.7128, lng: -74.006 };

function toStaticMapType(mapTypeId: string | undefined) {
  switch (mapTypeId) {
    case "satellite":
      return "satellite";
    case "hybrid":
      return "hybrid";
    case "terrain":
      return "terrain";
    default:
      return "roadmap";
  }
}

export default function MapView({ onCapture }: MapViewProps) {
  const [address, setAddress] = useState("350 5th Ave, New York, NY");
  const [resolvedAddress, setResolvedAddress] = useState(
    "350 5th Ave, New York, NY",
  );
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [zoom, setZoom] = useState(15);
  const [mapType, setMapType] = useState("roadmap");
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = (event?: FormEvent) => {
    event?.preventDefault();
    if (!address.trim()) return;

    setSearching(true);
    setError(null);

    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address }, (results, status) => {
      setSearching(false);

      if (status === "OK" && results?.[0]) {
        const location = results[0].geometry.location;
        setCenter({ lat: location.lat(), lng: location.lng() });
        setZoom(17);
        const formatted = results[0].formatted_address ?? address;
        setResolvedAddress(formatted);
        setAddress(formatted);
        return;
      }

      setError("Address not found. Try a more specific search.");
    });
  };

  const handleCapture = () => {
    const params = new URLSearchParams({
      center: `${center.lat},${center.lng}`,
      zoom: String(zoom),
      maptype: toStaticMapType(mapType),
    });

    onCapture(`/api/static-map?${params.toString()}`, resolvedAddress);
  };

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter an address..."
            className="min-w-[240px] flex-1 rounded-lg border border-zinc-300 px-4 py-2 text-sm outline-none ring-blue-500 focus:ring-2"
          />
          <button
            type="submit"
            disabled={searching}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {searching ? "Searching..." : "Go to address"}
          </button>
          <button
            type="button"
            onClick={handleCapture}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-700"
          >
            Capture map
          </button>
        </form>

        {error && <p className="text-sm text-red-600">{error}</p>}
        <p className="text-sm text-zinc-500">
          Pan and zoom to frame the area, then capture to draw on the snapshot.
        </p>
      </div>

      <div className="min-h-[420px] flex-1 overflow-hidden rounded-xl border border-zinc-200 shadow-inner">
        <Map
          center={center}
          zoom={zoom}
          gestureHandling="greedy"
          disableDefaultUI={false}
          mapTypeControl
          fullscreenControl
          className="h-full w-full"
          onCameraChanged={(event) => {
            setCenter(event.detail.center);
            setZoom(event.detail.zoom);
          }}
          onMapTypeIdChanged={(event) => {
            setMapType(event.map.getMapTypeId() ?? "roadmap");
          }}
        />
      </div>
    </div>
  );
}

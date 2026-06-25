"use client";

import { APIProvider } from "@vis.gl/react-google-maps";
import { useState } from "react";
import DrawingCanvas from "./DrawingCanvas";
import MapView from "./MapView";

type Mode = "map" | "draw";

export default function MapDrawerApp() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const [mode, setMode] = useState<Mode>("map");
  const [capturedImageUrl, setCapturedImageUrl] = useState<string | null>(null);
  const [capturedAddress, setCapturedAddress] = useState("");

  if (!apiKey) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
        <h1 className="text-xl font-semibold">Google Maps API key required</h1>
        <p className="text-sm leading-6">
          Create a <code className="rounded bg-amber-100 px-1">.env.local</code>{" "}
          file in the project root with:
        </p>
        <pre className="overflow-x-auto rounded-lg bg-white p-4 text-sm text-zinc-800">
          NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
        </pre>
        <p className="text-sm leading-6">
          Enable these APIs in Google Cloud Console: Maps JavaScript API,
          Geocoding API, and Maps Static API.
        </p>
      </div>
    );
  }

  const handleCapture = (imageUrl: string, address: string) => {
    setCapturedImageUrl(imageUrl);
    setCapturedAddress(address);
    setMode("draw");
  };

  const handleBack = () => {
    setMode("map");
    setCapturedImageUrl(null);
  };

  return (
    <APIProvider apiKey={apiKey}>
      <div className="flex h-full flex-col gap-4">
        <header>
          <h1 className="text-2xl font-semibold text-zinc-900">Map Annotator</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Search an address, capture the map view, draw annotations, and save
            your image.
          </p>
        </header>

        {mode === "map" ? (
          <MapView onCapture={handleCapture} />
        ) : (
          capturedImageUrl && (
            <DrawingCanvas
              imageUrl={capturedImageUrl}
              address={capturedAddress}
              onBack={handleBack}
            />
          )
        )}
      </div>
    </APIProvider>
  );
}

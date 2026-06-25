import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Google Maps API key is not configured." },
      { status: 500 },
    );
  }

  const center = request.nextUrl.searchParams.get("center");
  const zoom = request.nextUrl.searchParams.get("zoom");
  const maptype = request.nextUrl.searchParams.get("maptype") ?? "roadmap";

  if (!center || !zoom) {
    return NextResponse.json(
      { error: "Missing center or zoom parameters." },
      { status: 400 },
    );
  }

  const staticMapUrl = new URL("https://maps.googleapis.com/maps/api/staticmap");
  staticMapUrl.searchParams.set("center", center);
  staticMapUrl.searchParams.set("zoom", zoom);
  staticMapUrl.searchParams.set("size", "640x480");
  staticMapUrl.searchParams.set("scale", "2");
  staticMapUrl.searchParams.set("maptype", maptype);
  staticMapUrl.searchParams.set("key", apiKey);

  const response = await fetch(staticMapUrl.toString(), { cache: "no-store" });

  if (!response.ok) {
    return NextResponse.json(
      { error: "Failed to fetch static map image." },
      { status: response.status },
    );
  }

  const imageBuffer = await response.arrayBuffer();

  return new NextResponse(imageBuffer, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "no-store",
    },
  });
}

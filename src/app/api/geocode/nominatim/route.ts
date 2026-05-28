import { NextResponse } from "next/server";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const USER_AGENT = "PaddleClubEvents/0.1 (self-hosted club scheduling app)";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  if (!query || query.length < 3) {
    return NextResponse.json(
      { error: "Search query must be at least 3 characters long." },
      { status: 400 },
    );
  }

  const nominatimUrl = new URL(NOMINATIM_URL);
  nominatimUrl.searchParams.set("format", "jsonv2");
  nominatimUrl.searchParams.set("limit", "5");
  nominatimUrl.searchParams.set("addressdetails", "1");
  nominatimUrl.searchParams.set("q", query);

  const response = await fetch(nominatimUrl, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
      "Accept-Language": "en",
    },
    next: { revalidate: 60 * 60 },
  });

  if (!response.ok) {
    return NextResponse.json(
      { error: "Nominatim search failed." },
      { status: response.status },
    );
  }

  const data = (await response.json()) as Array<{
    place_id: number;
    lat: string;
    lon: string;
    display_name: string;
    name?: string;
  }>;

  return NextResponse.json(
    data.map((item) => ({
      placeId: item.place_id,
      latitude: Number(item.lat),
      longitude: Number(item.lon),
      displayName: item.display_name,
      name: item.name ?? item.display_name.split(",")[0]?.trim() ?? item.display_name,
    })),
  );
}

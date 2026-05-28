import { NextResponse } from "next/server";

import { databasePath } from "@/db";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "club-events",
    databasePath,
    timestamp: new Date().toISOString(),
  });
}

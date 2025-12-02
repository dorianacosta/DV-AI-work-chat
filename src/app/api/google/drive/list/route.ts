import { NextRequest, NextResponse } from "next/server";
import { listDriveFiles } from "../../../../../lib/google";

const REFRESH_COOKIE = "g_refresh";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refresh) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 });
  }
  try {
    const driveId = process.env.GOOGLE_SHARED_DRIVE_ID; // optional
    const files = await listDriveFiles(origin, refresh, { driveId });
    return NextResponse.json({ files });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "list_failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

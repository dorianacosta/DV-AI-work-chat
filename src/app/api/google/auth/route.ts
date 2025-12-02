import { NextRequest, NextResponse } from "next/server";
import { buildAuthUrl, getOAuthClientForOrigin } from "../../../../lib/google";

export async function GET(request: NextRequest) {
  try {
    const origin = request.nextUrl.origin;
    const oauth = getOAuthClientForOrigin(origin);
    const url = buildAuthUrl(oauth);
    return NextResponse.json({ url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to build auth URL";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

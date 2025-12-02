import { NextRequest, NextResponse } from "next/server";
import { exchangeCode, getOAuthClientForOrigin } from "../../../../lib/google";

const REFRESH_COOKIE = "g_refresh";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const origin = request.nextUrl.origin;

  if (error) {
    return NextResponse.redirect(`${origin}/?driveError=${encodeURIComponent(error)}`);
  }
  if (!code) {
    return NextResponse.redirect(`${origin}/?driveError=missing_code`);
  }

  try {
    const oauth = getOAuthClientForOrigin(origin);
    const tokens = await exchangeCode(oauth, code);
    const refresh = tokens.refresh_token;
    if (!refresh) {
      // If refresh token not returned (already granted), keep existing cookie or ask user to remove and try again
      const res = NextResponse.redirect(`${origin}/?drive=connected_no_refresh`);
      return res;
    }
    const res = NextResponse.redirect(`${origin}/?drive=connected`);
    // Store refresh token in an HttpOnly cookie
    res.cookies.set(REFRESH_COOKIE, refresh, {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });
    return res;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "oauth_failed";
    return NextResponse.redirect(`${origin}/?driveError=${encodeURIComponent(msg)}`);
  }
}

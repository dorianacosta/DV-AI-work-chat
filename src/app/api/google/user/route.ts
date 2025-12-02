import { NextRequest, NextResponse } from "next/server";
import { getUserInfo } from "../../../../lib/google";

const REFRESH_COOKIE = "g_refresh";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  
  if (!refresh) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 });
  }

  try {
    const userInfo = await getUserInfo(origin, refresh);
    
    // Check if this is the expected account
    const expectedEmail = "dorian@dvmlawyers.com";
    const isCorrectAccount = userInfo.email === expectedEmail;
    
    return NextResponse.json({
      user: userInfo,
      isCorrectAccount,
      expectedEmail,
      connected: true
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "user_info_failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
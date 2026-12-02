import { NextResponse } from "next/server";
import { getCurrentUser, signToken } from "@/lib/auth";
import { authorizeUrl } from "@/lib/strava";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url));
  const state = await signToken({ uid: user.id }, "15m");
  return NextResponse.redirect(authorizeUrl(state));
}

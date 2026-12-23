import { NextResponse } from "next/server";
import { allow, clientKey } from "@/lib/rate-limit";
import { isRoomId, readRoom } from "@/lib/rooms";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  if (!isRoomId(code)) {
    return NextResponse.json({ error: "That finder link is not valid." }, { status: 400 });
  }
  if (!allow(`read:${clientKey(request)}`, 120, 60 * 1000)) {
    return NextResponse.json({ error: "Too many refreshes. Wait a moment." }, { status: 429 });
  }
  const browsers = await readRoom(code);
  if (!browsers) {
    return NextResponse.json({ error: "This finder link was not found, or it expired." }, { status: 404 });
  }
  return NextResponse.json({ browsers });
}

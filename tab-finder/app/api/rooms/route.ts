import { NextResponse } from "next/server";
import { allow, clientKey } from "@/lib/rate-limit";
import { createRoom } from "@/lib/rooms";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!allow(`create:${clientKey(request)}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many new finders from this network. Try again later." }, { status: 429 });
  }
  const code = await createRoom();
  return NextResponse.json({ code });
}

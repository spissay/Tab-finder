import { NextResponse } from "next/server";
import { allow, clientKey } from "@/lib/rate-limit";
import { isBrowserKey, isRoomId, parseSnapshot, roomExists, saveSnapshot } from "@/lib/rooms";

export const dynamic = "force-dynamic";

export async function PUT(
  request: Request,
  context: { params: Promise<{ code: string; browserKey: string }> },
) {
  const { code, browserKey } = await context.params;
  if (!isRoomId(code) || !isBrowserKey(browserKey)) {
    return NextResponse.json({ error: "That finder link or browser id is not valid." }, { status: 400 });
  }
  if (!allow(`write:${clientKey(request)}`, 60, 60 * 1000)) {
    return NextResponse.json({ error: "Too many tab updates. Wait a moment." }, { status: 429 });
  }
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > 1_500_000) {
    return NextResponse.json({ error: "That tab list is too large." }, { status: 413 });
  }
  if (!(await roomExists(code))) {
    return NextResponse.json({ error: "This finder link was not found, or it expired." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected JSON." }, { status: 400 });
  }
  const parsed = parseSnapshot(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  await saveSnapshot(code, browserKey, parsed.browserName, parsed.tabs);
  return NextResponse.json({ ok: true, count: parsed.tabs.length });
}

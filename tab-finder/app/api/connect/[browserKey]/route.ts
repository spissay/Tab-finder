import { NextResponse } from "next/server";
import { allow, clientKey } from "@/lib/rate-limit";
import { isBrowserKey, parseSnapshot, roomForConnectKey, saveSnapshot } from "@/lib/rooms";

export const dynamic = "force-dynamic";

export async function PUT(
  request: Request,
  context: { params: Promise<{ browserKey: string }> },
) {
  const { browserKey } = await context.params;
  if (!isBrowserKey(browserKey)) {
    return NextResponse.json({ error: "That browser id is not valid." }, { status: 400 });
  }
  if (!allow(`write:${clientKey(request)}`, 60, 60 * 1000)) {
    return NextResponse.json({ error: "Too many tab updates. Wait a moment." }, { status: 429 });
  }
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > 1_500_000) {
    return NextResponse.json({ error: "That tab list is too large." }, { status: 413 });
  }
  const room = await roomForConnectKey(request.headers.get("x-tab-finder-key") ?? "");
  if (!room) {
    return NextResponse.json({ error: "That connect key was not recognised, or it expired." }, { status: 401 });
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
  await saveSnapshot(room, browserKey, parsed.browserName, parsed.tabs);
  return NextResponse.json({ ok: true, count: parsed.tabs.length });
}

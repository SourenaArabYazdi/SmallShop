import { NextResponse } from "next/server";
import { getReply } from "./botEngine";

export const runtime = "nodejs";

const MAX_CHARS = 500;

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  let body: { messages?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: "messages is required." }, { status: 400 });
  }

  // فقط آخرین پیام کاربر مهم است (بات قانون‌محور حافظه ندارد)
  const lastUser = [...(body.messages as ChatMessage[])]
    .reverse()
    .find((m) => m?.role === "user" && typeof m.content === "string");

  if (!lastUser) {
    return NextResponse.json({ error: "No user message found." }, { status: 400 });
  }

  const reply = getReply(lastUser.content.slice(0, MAX_CHARS));

  // کمی تاخیر تا حالت «در حال تایپ» دیده شود (برای طبیعی‌تر شدن)
  await new Promise((resolve) => setTimeout(resolve, 600));

  return NextResponse.json({ reply });
}

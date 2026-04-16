import { NextResponse } from "next/server";
import { apiFetch, jsonOrThrow } from "@/lib/server-api";
import { setSessionCookie } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const res = await apiFetch("/api/v1/auth/temp-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await jsonOrThrow(res);
    await setSessionCookie({ token: data.token, user: data.user });
    return NextResponse.json({ ok: true, user: data.user });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Falha no login." }, { status: 400 });
  }
}

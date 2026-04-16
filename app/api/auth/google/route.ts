import { NextResponse } from "next/server";
import { apiFetch, jsonOrThrow } from "@/lib/server-api";
import { setSessionCookie } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const credential =
      body?.credential ||
      body?.id_token ||
      body?.idToken ||
      body?.token ||
      null;

    if (!credential) {
      return NextResponse.json(
        { error: "Credencial do Google não informada." },
        { status: 400 }
      );
    }

    const payload = {
      credential,
      id_token: credential,
      idToken: credential,
      token: credential,
    };

    const res = await apiFetch("/api/v1/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await jsonOrThrow(res);

    await setSessionCookie({ token: data.token, user: data.user });

    return NextResponse.json({ ok: true, user: data.user });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Falha no login Google." },
      { status: 400 }
    );
  }
}
import { NextResponse } from "next/server";
import { apiFetch, jsonOrThrow } from "@/lib/server-api";

export async function GET() {
  try {
    const res = await apiFetch("/api/v1/auth/me");
    const data = await jsonOrThrow(res);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Sessão inválida." }, { status: 401 });
  }
}

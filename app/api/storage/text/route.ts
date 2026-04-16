import { NextResponse } from "next/server";
import { getSessionCookie } from "@/lib/session";
import { vectorFetch } from "@/lib/server-api";
import { resolveUserId, stripBom } from "@/lib/utils";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const documentId = searchParams.get("documentId") ?? "";
    const session = await getSessionCookie();
    const userId = resolveUserId(session?.user);
    if (!userId) return NextResponse.json({ error: "Sessão inválida." }, { status: 401 });

    const qs = new URLSearchParams({ userId, documentId, name: "extracted.txt" });
    const res = await vectorFetch(`/file?${qs.toString()}`);
    const text = await res.text();
    if (!res.ok) {
      return NextResponse.json({ error: text || "Falha ao ler preview." }, { status: res.status });
    }
    return NextResponse.json({ text: stripBom(text) });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Falha ao ler preview." }, { status: 400 });
  }
}

import { NextResponse } from "next/server";
import { getSessionCookie } from "@/lib/session";
import { vectorFetch } from "@/lib/server-api";
import { normalizeStorageList, resolveUserId } from "@/lib/utils";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const documentId = searchParams.get("documentId") ?? "";
    const session = await getSessionCookie();
    const userId = resolveUserId(session?.user);
    if (!userId) return NextResponse.json({ error: "Sessão inválida." }, { status: 401 });

    const qs = new URLSearchParams({ userId, documentId });
    const res = await vectorFetch(`/list?${qs.toString()}`);
    const data = await res.json();
    return NextResponse.json(normalizeStorageList(data));
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Falha ao abrir documento." }, { status: 400 });
  }
}

import { NextResponse } from "next/server";
import { getSessionCookie } from "@/lib/session";
import { vectorFetch } from "@/lib/server-api";
import { normalizeStorageList, resolveUserId } from "@/lib/utils";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const collectionId = searchParams.get("collectionId") ?? "";
    const session = await getSessionCookie();
    const userId = resolveUserId(session?.user);
    if (!userId) return NextResponse.json({ error: "Sessão inválida." }, { status: 401 });

    const qs = new URLSearchParams({ userId, collectionId });
    const res = await vectorFetch(`/list?${qs.toString()}`);
    const data = await res.json();
    return NextResponse.json(normalizeStorageList(data));
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Falha ao listar storage." }, { status: 400 });
  }
}

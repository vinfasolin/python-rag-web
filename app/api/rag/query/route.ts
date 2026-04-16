import { NextResponse } from "next/server";
import { apiFetch, jsonOrThrow } from "@/lib/server-api";
import { getSessionCookie } from "@/lib/session";
import { resolveUserId } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const session = await getSessionCookie();
    const userId = resolveUserId(session?.user);

    if (!userId) {
      return NextResponse.json({ error: "Sessão inválida." }, { status: 401 });
    }

    const rawDocumentIds = body.documentIds ?? body.document_ids ?? [];
    const documentIds = Array.isArray(rawDocumentIds)
      ? rawDocumentIds.filter((v: unknown) => typeof v === "string" && v.trim())
      : [];

    const payload = {
      user_id: userId,
      collection_id: body.collectionId ?? body.collection_id ?? undefined,
      document_ids: documentIds,
      query: body.query ?? body.question ?? "",
      openai_api_key: body.openaiApiKey ?? body.openai_api_key ?? undefined,
      top_k: body.topK ?? body.top_k ?? undefined,
    };

    const res = await apiFetch("/api/v1/rag/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await jsonOrThrow(res);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Falha na consulta RAG." },
      { status: 400 }
    );
  }
}
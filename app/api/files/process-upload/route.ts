import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/server-api";

export async function POST(req: Request) {
  try {
    const incoming = await req.formData();

    const file = incoming.get("file");
    const collectionId =
      incoming.get("collectionId")?.toString() ||
      incoming.get("collection_id")?.toString() ||
      "";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Arquivo não informado." },
        { status: 400 }
      );
    }

    const form = new FormData();
    form.set("file", file);

    if (collectionId) {
      form.set("collectionId", collectionId);
      form.set("collection_id", collectionId);
    }

    const res = await apiFetch("/api/v1/files/process-upload", {
      method: "POST",
      body: form,
    });

    const text = await res.text();
    const data = text ? JSON.parse(text) : {};

    if (!res.ok) {
      return NextResponse.json(
        { error: data?.detail || data?.message || data?.error || "Upload falhou." },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Upload falhou." },
      { status: 400 }
    );
  }
}
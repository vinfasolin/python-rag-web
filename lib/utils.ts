import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { StorageFile, User } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function resolveUserId(user?: User | null): string | null {
  return user?.user_id ?? user?.userId ?? user?.id ?? null;
}

export function normalizeStorageList(payload: any) {
  const files: StorageFile[] = Array.isArray(payload?.files)
    ? payload.files.map((item: any) => ({
        name: String(item?.name ?? ""),
        relativePath: String(item?.relativePath ?? item?.relative_path ?? ""),
        size: Number(item?.size ?? item?.size_bytes ?? 0),
        updatedAt: String(item?.updatedAt ?? item?.updated_at ?? ""),
      }))
    : [];

  return {
    ok: Boolean(payload?.ok),
    userId: payload?.userId ?? payload?.user_id ?? null,
    collectionId: payload?.collectionId ?? payload?.collection_id ?? null,
    documentId: payload?.documentId ?? payload?.document_id ?? null,
    files,
  };
}

export function stripBom(text: string) {
  if (!text) return "";
  return text.replace(/^\uFEFF/, "");
}

export function sanitizePreview(text: string) {
  return stripBom(text).replace(/\u0000/g, "").trimStart();
}

export function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`;
}

export function formatDate(iso?: string) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export async function fetchJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new Error(data?.detail || data?.message || data?.error || `Erro ${res.status}`);
  }
  return data as T;
}

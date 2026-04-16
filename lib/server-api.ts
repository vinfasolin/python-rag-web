import { getSessionCookie } from "@/lib/session";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.API_BASE_URL ?? "";
const VECTOR_BASE = process.env.VECTOR_API_BASE_URL ?? "";

function joinUrl(base: string, path: string) {
  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

export async function apiFetch(path: string, init?: RequestInit) {
  if (!API_BASE) throw new Error("NEXT_PUBLIC_API_BASE_URL não configurada.");

  const session = await getSessionCookie();
  const headers = new Headers(init?.headers);
  if (!headers.has("Authorization") && session?.token) {
    headers.set("Authorization", `Bearer ${session.token}`);
  }

  const res = await fetch(joinUrl(API_BASE, path), {
    ...init,
    headers,
    cache: "no-store",
  });

  return res;
}

export async function vectorFetch(path: string, init?: RequestInit) {
  if (!VECTOR_BASE) throw new Error("VECTOR_API_BASE_URL não configurada.");

  return fetch(joinUrl(VECTOR_BASE, path), {
    ...init,
    cache: "no-store",
  });
}

export async function jsonOrThrow(res: Response) {
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new Error(data?.detail || data?.message || data?.error || `Erro ${res.status}`);
  }
  return data;
}

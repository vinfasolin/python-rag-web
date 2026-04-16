"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleLoginButton } from "@/components/google-login-button";
import { Badge, Button, Input, Panel, Shell } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("Usuário");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function doTempLogin() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/temp-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_name: displayName }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || data?.detail || "Falha no login.");
      }

      router.push("/workspace");
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Falha no login.");
    } finally {
      setBusy(false);
    }
  }

  async function doGoogleLogin(credential: string) {
    setBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credential,
          id_token: credential,
          idToken: credential,
          token: credential,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || data?.detail || "Falha no login Google.");
      }

      router.push("/workspace");
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Falha no login Google.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-5xl items-center">
        <div className="grid w-full gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <Panel className="p-8 lg:p-10">
            <Badge className="mb-5">Design simples, caro e refinado</Badge>

            <h1 className="max-w-xl text-4xl font-semibold leading-tight lg:text-5xl">
              Uma única experiência para{" "}
              <span className="text-accent">upload, biblioteca, preview e chat</span>.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
              Front-end React com Next.js, poucas telas e foco total no usuário final.
              Login simples, login Google, normalização de snake_case do storage e
              remoção de BOM para evitar caracteres invisíveis.
            </p>
          </Panel>

          <Panel className="p-6 lg:p-8">
            <h2 className="text-2xl font-semibold">Entrar</h2>
            <p className="mt-2 text-sm text-muted">
              Use login simples temporário ou Google.
            </p>

            <div className="mt-6 space-y-3">
              <label className="text-sm text-muted">Nome para login simples</label>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Seu nome"
              />
              <Button
                onClick={doTempLogin}
                disabled={busy || !displayName.trim()}
                className="w-full"
              >
                {busy ? "Entrando..." : "Entrar agora"}
              </Button>
            </div>

            <div className="my-7 flex items-center gap-3 text-xs uppercase tracking-[0.24em] text-muted">
              <div className="h-px flex-1 bg-line" />
              ou
              <div className="h-px flex-1 bg-line" />
            </div>

            <div className="space-y-3">
              <p className="text-center text-xs uppercase tracking-[0.22em] text-muted">
                Continuar com Google
              </p>
              <GoogleLoginButton onCredential={doGoogleLogin} />
            </div>

            {error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}
          </Panel>
        </div>
      </div>
    </Shell>
  );
}
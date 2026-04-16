"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    google?: any;
  }
}

type GoogleLoginButtonProps = {
  onCredential: (credential: string) => void | Promise<void>;
};

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5"
    >
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C17 3.4 14.7 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12Z"
      />
      <path
        fill="#FBBC05"
        d="M3.6 7.9l3.2 2.4C7.7 8 9.7 6.5 12 6.5c1.9 0 3.2.8 3.9 1.5l2.7-2.6C17 3.4 14.7 2.5 12 2.5c-3.7 0-6.9 2.1-8.4 5.4Z"
      />
      <path
        fill="#34A853"
        d="M12 21.5c2.6 0 4.8-.9 6.4-2.5l-3-2.4c-.8.6-1.9 1-3.4 1-4 0-5.3-2.6-5.5-3.8l-3.2 2.5c1.5 3.3 4.8 5.2 8.3 5.2Z"
      />
      <path
        fill="#4285F4"
        d="M21.1 12.9c.1-.4.1-.8.1-1.3s0-.9-.1-1.3H12v3.9h5.5c-.3 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6 0-.6.1-1.1.2-1.6L3 8c-.4 1.2-.5 2.5-.5 4 0 5.2 4.3 9.5 9.5 9.5 6.9 0 9.1-4.8 9.1-8.6Z"
      />
    </svg>
  );
}

export function GoogleLoginButton({ onCredential }: GoogleLoginButtonProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const initializedRef = useRef(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !ref.current) return;

    const renderGoogleButton = () => {
      if (!window.google || !ref.current || initializedRef.current) return;

      initializedRef.current = true;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: { credential?: string }) => {
          if (response?.credential) {
            await onCredential(response.credential);
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      ref.current.innerHTML = "";

      window.google.accounts.id.renderButton(ref.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        width: 340,
        text: "signin_with",
        logo_alignment: "left",
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    ) as HTMLScriptElement | null;

    if (existingScript) {
      const onLoad = () => renderGoogleButton();
      existingScript.addEventListener("load", onLoad);

      const fallback = window.setInterval(() => {
        if (window.google?.accounts?.id) {
          window.clearInterval(fallback);
          renderGoogleButton();
        }
      }, 200);

      return () => {
        existingScript.removeEventListener("load", onLoad);
        window.clearInterval(fallback);
      };
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => renderGoogleButton();

    document.body.appendChild(script);

    const fallback = window.setInterval(() => {
      if (window.google?.accounts?.id) {
        window.clearInterval(fallback);
        renderGoogleButton();
      }
    }, 200);

    return () => {
      window.clearInterval(fallback);
    };
  }, [clientId, onCredential]);

  if (!clientId) {
    return (
      <p className="text-sm text-muted">
        Defina NEXT_PUBLIC_GOOGLE_CLIENT_ID para habilitar o login Google.
      </p>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-panel2/80 p-3 shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
      <div className="mb-2 text-center text-xs uppercase tracking-[0.22em] text-muted">
        Google
      </div>

      <div className="relative mx-auto w-full max-w-[340px]">
        <div className="pointer-events-none flex h-14 items-center justify-center rounded-full border border-white/10 bg-[#11131a] px-5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_12px_30px_rgba(0,0,0,0.28)] transition">
          <div className="flex w-full items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-full bg-white shadow-sm">
                <GoogleIcon />
              </div>
              <div className="text-left">
                <div className="text-sm font-medium leading-none">
                  Continuar com Google
                </div>
                <div className="mt-1 text-xs text-zinc-400">
                  Login rápido e seguro
                </div>
              </div>
            </div>

            <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">
              Entrar
            </div>
          </div>
        </div>

        <div className="absolute inset-0 overflow-hidden rounded-full opacity-[0.01]">
          <div
            ref={ref}
            className="flex h-full w-full items-center justify-center"
          />
        </div>
      </div>
    </div>
  );
}
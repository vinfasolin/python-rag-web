import * as React from "react";
import { cn } from "@/lib/utils";

export function Shell({ children }: React.PropsWithChildren) {
  return <div className="min-h-screen bg-transparent px-4 py-6 md:px-8">{children}</div>;
}

export function Panel({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-panel/90 shadow-soft backdrop-blur",
        className,
      )}
      {...props}
    />
  );
}

export function Button({ className, variant = "primary", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  const styles = {
    primary: "bg-accent text-black hover:bg-[#f0d8a8]",
    secondary: "bg-panel2 text-text hover:bg-panel2/80",
    ghost: "bg-transparent text-text hover:bg-white/5",
    danger: "bg-danger text-white hover:opacity-90",
  };

  return (
    <button
      className={cn(
        "inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-xl border border-line bg-panel2 px-3 text-sm text-text outline-none placeholder:text-muted focus:border-accent",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-[120px] w-full rounded-xl border border-line bg-panel2 px-3 py-3 text-sm text-text outline-none placeholder:text-muted focus:border-accent",
        className,
      )}
      {...props}
    />
  );
}

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn("inline-flex items-center rounded-full border border-line px-3 py-1 text-xs text-muted", className)} {...props} />
  );
}

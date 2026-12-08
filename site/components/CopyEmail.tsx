"use client";
// Icon button next to the email: copies it, then shows a check for a moment.
import { useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="cb-copy" aria-label={done ? "Email copied" : "Copy email"} title={done ? "Copied" : "Copy email"}
      data-name="Copy email" data-spec="text:--color-text-tertiary|size:--font-size-md"
      onClick={async () => {
        try { await navigator.clipboard.writeText(email); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* the mailto link still works */ }
      }}>
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
        {done ? <path d="M3 8.5l3 3 7-7" /> : <><rect x="5.5" y="5.5" width="8" height="8" /><path d="M10.5 3.5v-1h-8v8h1" /></>}
      </svg>
      <span className="sr-only" aria-live="polite">{done ? "Copied" : ""}</span>
    </button>
  );
}

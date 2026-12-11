"use client";
// Dark mode toggle in the nav. Spec mode and the token lab live in TokenPanel (bottom-left).
import { useEffect, useState } from "react";

const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

export default function SpecControls() {
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => { setDark(store.get("theme") === "dark"); setReady(true); }, []);
  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    store.set("theme", dark ? "dark" : "light");
    window.dispatchEvent(new Event("themechange"));
  }, [dark, ready]);
  return (
    <div className="nav-controls">
      <button className="ib" aria-pressed={dark} aria-label="Dark mode" onClick={() => setDark(!dark)}
        data-name="Dark mode toggle" data-spec="border:--color-border|text:--color-text|radius:--radius-base">◐</button>
    </div>
  );
}

"use client";
// Main nav. Desktop: one row. Mobile (≤700px): name + Menu button; links and
// the theme/Spec toggles open in a panel under the bar.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import SpecControls from "./SpecControls";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);
  const close = () => setOpen(false);
  return (
    <nav className={`nav${open ? " open" : ""}`} aria-label="Main">
      <Link href="/" className="nav-name" data-name="Name" data-spec="text:--color-text|font:--font-family-sans|size:--font-size-md">Verónica De León Hernández</Link>
      <button type="button" className="ib nav-menu" aria-expanded={open} aria-controls="nav-panel" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <div id="nav-panel" className="nav-panel">
        <div className="nav-links">
          <Link href="/#data" onClick={close}>Data Adventures</Link>
          <Link href="/#work" onClick={close}>Work</Link>
          <Link href="/about/" onClick={close}>About</Link>
          <a href="#contact" onClick={close}>Contact</a>
        </div>
        <SpecControls />
      </div>
    </nav>
  );
}

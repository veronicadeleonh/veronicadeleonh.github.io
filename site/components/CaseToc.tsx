"use client";
// "On this page" index. Marks the section currently being read: the last
// heading that has scrolled past the top of the viewport (below the sticky nav).
import { useEffect, useState } from "react";

export default function CaseToc({ headings }: { headings: { id: string; text: string }[] }) {
  const [active, setActive] = useState(headings[0]?.id);
  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const line = 120;
      let cur = els[0]?.id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id;
      // at the very bottom, the last section is the one being read
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) cur = els[els.length - 1]?.id;
      setActive(cur);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, [headings]);
  return (
    <nav className="case-toc" aria-label="On this page" data-name="Section index" data-c="--color-text-secondary" data-spec="text:--color-text-secondary|current:--color-text|label:--color-text-tertiary|rule:--color-border|size:--font-size-sm">
      <p>On this page</p>
      <ol>{headings.map((h) => (
        <li key={h.id}><a href={`#${h.id}`} aria-current={active === h.id ? "true" : undefined}>{h.text}</a></li>
      ))}</ol>
    </nav>
  );
}

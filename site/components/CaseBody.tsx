"use client";
// Renders a case study's HTML and re-runs what Hugo ran on it: the inline
// <script> blocks (before/after sliders) and GLightbox on .lightbox links,
// and mounts the HTML visuals into their [data-visual] slots.
import { useEffect, useRef } from "react";
import { VISUALS } from "./visuals";
import "glightbox/dist/css/glightbox.min.css";

export default function CaseBody({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current!;
    root.querySelectorAll("script").forEach((old) => {
      const s = document.createElement("script");
      s.text = `(function(){${old.textContent}})();`;
      old.replaceWith(s);
    });
    let lb: { destroy: () => void } | undefined;
    if (root.querySelector(".lightbox")) {
      import("glightbox").then(({ default: GLightbox }) => {
        lb = GLightbox({ selector: ".post-content .lightbox", skin: "styled" } as never);
      });
    }
    return () => lb?.destroy();
  }, [html]);
  // Split at the visual slots: markdown HTML chunks (display: contents) with the React visuals between them.
  const parts = html.split(/<div data-visual="([a-z0-9-]+)"><\/div>/);
  return (
    <div className="post-content" ref={ref}>
      {parts.map((part, i) => {
        if (i % 2 === 0) return <div key={i} className="md-chunk" dangerouslySetInnerHTML={{ __html: part }} />;
        const V = VISUALS[part];
        return V ? <V key={i} /> : null;
      })}
    </div>
  );
}

"use client";
// Renders a case study's HTML and re-runs what Hugo ran on it: the inline
// <script> blocks (before/after sliders) and GLightbox on .lightbox links.
import { useEffect, useRef } from "react";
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
  return <div className="post-content" ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}

"use client";
// About: analog photos laid out like a contact sheet. One film strip with
// sprocket holes and edge-printed frame numbers; place and year under each
// frame. Click a frame to see it large (GLightbox, same as the case studies).
import { useEffect } from "react";
import type { Frame } from "@/lib/content";
import "glightbox/dist/css/glightbox.min.css";
import "./contact-sheet.css";

export default function ContactSheet({ frames, source }: { frames: Frame[]; source: string }) {
  useEffect(() => {
    let lb: { destroy: () => void } | undefined;
    import("glightbox").then(({ default: GLightbox }) => {
      lb = GLightbox({ selector: ".sheet .frame", skin: "clean" } as never);
    });
    return () => lb?.destroy();
  }, []);

  return (
    <section className="sheet" aria-labelledby="sheet-title">
      <div className="sheet-head">
        <div>
          <h2 id="sheet-title" data-name="Section title" data-spec="text:--color-text|size:--font-size-lg">Film x Frontend</h2>
          <p>Analog snapshots from my travels, collected over the years.</p>
          <p>
          The full archive of my analog snaps lives on its own site, designed and built with React, Tailwind, Contentful and Vercel before the AI era.</p>
          <p>Click a frame to see it large, or <a href={source} target="_blank" rel="noopener">browse the archive ↗</a>
          </p>
        </div>
      </div>
      <div className="strip" data-name="Film strip" data-c="--color-text-secondary"
        data-spec="frame:--color-text|holes:--color-text-tertiary|caption:--color-text-secondary">
        <ol>
          {frames.map((p, i) => {
            const n = i + 1;
            const place = `${p.city}, ${p.country}`;
            const meta = `${place} · ${p.year}`;
            return (
              <li key={p.path}>
                <span className="edge" aria-hidden="true">{n} <b>▸</b> {n}A</span>
                <a className="frame" href={p.full} data-type="image" data-title={p.caption} data-description={meta} aria-label={`${p.caption}. ${meta}. Open large`}>
                  <img src={p.thumb} alt={`${p.caption}, ${place}`} loading="lazy" />
                </a>
                <span className="cap">{meta}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

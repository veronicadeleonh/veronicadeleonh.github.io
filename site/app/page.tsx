import ContactBand from "@/components/ContactBand";
import Link from "next/link";
import Hero from "@/components/hero/Hero";
import { listCases, listDataProjects } from "@/lib/content";
import { THUMBS } from "@/components/visuals/thumbs";
import { dataThumbFor } from "@/components/data-thumbs";

export default function Home() {
  const data = listDataProjects();
  const cases = listCases();
  return (
    <>
      <Hero />
      <section className="section" id="work" aria-labelledby="spdw">
        <h2 id="spdw" data-name="Section title" data-spec="text:--color-text|size:--font-size-hero">Selected Product Design Work</h2>
        <p className="lede">Case studies from Skoove, Mondly, EyeEm and Basecase.</p>
        <div className="case-grid">
          {cases.map((c) => { const Thumb = THUMBS[c.slug]; return (
            <Link key={c.slug} href={`/${c.slug}/`} className="case-card" data-name="Case card" data-c="--color-text-secondary" data-spec="text:--color-text|meta:--color-text-secondary|border:--color-border|gap:--space-4">
              <div className="case-thumb">{Thumb ? <Thumb /> : c.thumb && <img src={c.thumb} alt="" loading="lazy" />}</div>
              <div className="case-text">
                {c.years && <span className="case-years">{c.years}</span>}
                <h3>{c.title}</h3>
                <p>{c.summary}</p>
              </div>
            </Link>
          ); })}
        </div>
      </section>
      <section className="section" id="data" aria-labelledby="tda">
        <h2 id="tda" data-name="Section title" data-spec="text:--color-text|size:--font-size-hero">Tiny Data Adventures</h2>
        <p className="lede">Complex topics turned into playful apps for curios non-epxerts. AI-assisted, designed and built by me.</p>
        <div className="data-grid">
          {data.map((p) => (
            <article key={p.url} className="data-card" data-name="Data project card" data-c="--color-text-secondary" data-spec="text:--color-text|meta:--color-text-secondary|badge:--color-accent|gap:--space-4">
              {(() => { const DataThumb = dataThumbFor(p.url); return DataThumb ? (
                <div className="dt-wrap"><DataThumb />{p.badge && <span className="badge">{p.badge}</span>}</div>
              ) : (
                <div className="thumb" style={{ backgroundImage: `url(${p.thumbnail})` }}>
                  {p.badge && <span className="badge">{p.badge}</span>}
                </div>
              ); })()}
              <h3><a className="data-card-link" href={p.url} target="_blank" rel="noopener" data-goatcounter-click={`project_click: ${p.title.replace(/^\S+\s/, "")}`}>{p.title} ↗</a></h3>
              <p>{p.description}</p>
              <div className="spec" data-name="Spec sheet" data-c="--color-text-tertiary" data-spec="text:--color-text-tertiary|rule:--color-border|font:--font-family-mono">
                {p.built && <span><span className="sr-only">Built with </span>{p.built}</span>}
                {p.github && (
                  <a className="data-card-gh" href={p.github} target="_blank" rel="noopener" data-goatcounter-click={`github_click: ${p.title.replace(/^\S+\s/, "")}`} aria-label={`${p.title} source on GitHub`}>
                    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
      <ContactBand />
    </>
  );
}

import ContactBand from "@/components/ContactBand";
import Link from "next/link";
import Hero from "@/components/hero/Hero";
import { listCases, listDataProjects } from "@/lib/content";

export default function Home() {
  const data = listDataProjects();
  const cases = listCases();
  return (
    <>
      <Hero />
      {/* Data projects stay above the product work, as on the current site. */}
      <section className="section" id="data" aria-labelledby="tda">
        <h2 id="tda" data-name="Section title" data-spec="text:--color-text|size:--font-size-lg">Tiny Data Adventures</h2>
        <p className="lede">Making big, messy datasets accessible to everyone. AI-assisted, designed and built by me.</p>
        <div className="data-grid">
          {data.map((p) => (
            <a key={p.url} className="data-card" href={p.url} target="_blank" rel="noopener" data-name="Data project card" data-c="--color-text-secondary" data-spec="text:--color-text|meta:--color-text-secondary|badge:--color-accent|gap:--space-4">
              <div className="thumb" style={{ backgroundImage: `url(${p.thumbnail})` }}>
                {p.badge && <span className="badge">{p.badge}</span>}
              </div>
              <h3>{p.title} ↗</h3>
              <p>{p.description}</p>
              <dl className="spec" data-name="Spec sheet" data-c="--color-text-tertiary" data-spec="text:--color-text-tertiary|rule:--color-border|font:--font-family-mono">
                {p.built && <><dt className="sr-only">Built with</dt><dd>{p.built}</dd></>}
                {p.data && <><dt className="sr-only">Data</dt><dd>{p.data}</dd></>}
              </dl>
            </a>
          ))}
        </div>
      </section>
      <section className="section" id="work" aria-labelledby="spdw">
        <h2 id="spdw" data-name="Section title" data-spec="text:--color-text|size:--font-size-lg">Selected Product Design Work</h2>
        <p className="lede">Case studies from Skoove, Mondly, EyeEm and Basecase.</p>
        <div className="case-grid">
          {cases.map((c) => (
            <Link key={c.slug} href={`/${c.slug}/`} className="case-card" data-name="Case card" data-c="--color-text-secondary" data-spec="text:--color-text|meta:--color-text-secondary|border:--color-border|gap:--space-4">
              {c.thumb && <img src={c.thumb} alt="" loading="lazy" />}
              <h3>{c.title}</h3>
              <p>{c.summary}</p>
            </Link>
          ))}
        </div>
      </section>
      <ContactBand />
    </>
  );
}

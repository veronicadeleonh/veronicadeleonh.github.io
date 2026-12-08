import Link from "next/link";
import CaseBody from "@/components/CaseBody";
import CaseToc from "@/components/CaseToc";
import ContactBand from "@/components/ContactBand";
import { getCase, listCases } from "@/lib/content";

// Same URLs as the Hugo site (/skoove, /mondly, /eyeem, /basecase).
export function generateStaticParams() {
  return listCases().map((c) => ({ slug: c.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCase(slug);
  // Previous / next in the same order as the home grid; wraps around at the ends.
  const all = listCases();
  const i = all.findIndex((x) => x.slug === slug);
  const prev = all[(i - 1 + all.length) % all.length];
  const next = all[(i + 1) % all.length];
  return { title: `${c.title} · Verónica De León Hernández`, description: c.summary };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCase(slug);
  // Previous / next in the same order as the home grid; wraps around at the ends.
  const all = listCases();
  const i = all.findIndex((x) => x.slug === slug);
  const prev = all[(i - 1 + all.length) % all.length];
  const next = all[(i + 1) % all.length];
  return (
    <>
    <div className="case-layout">
      <article>
        <header className="case-head">
          <Link className="back" href="/#work">← Selected work</Link>
          <h1 data-name="Case title" data-spec="text:--color-text|size:--font-size-hero">{c.title}</h1>
          <p className="summary">{c.summary}</p>
        </header>
        <CaseBody html={c.html} />
        <nav className="case-pager" aria-label="More case studies">
          <Link href={`/${prev.slug}/`} rel="prev" className="pager-prev" data-name="Previous case" data-spec="label:--color-text-tertiary|text:--color-text|rule:--color-border">
            <span className="pager-label">← Previous</span>
            <span className="pager-title">{prev.title}</span>
          </Link>
          <Link href={`/${next.slug}/`} rel="next" className="pager-next" data-name="Next case" data-spec="label:--color-text-tertiary|text:--color-text|rule:--color-border">
            <span className="pager-label">Next →</span>
            <span className="pager-title">{next.title}</span>
          </Link>
        </nav>
      </article>
      {c.headings.length > 2 && (
        <CaseToc headings={c.headings} />
      )}
    </div>
    <ContactBand />
    </>
  );
}

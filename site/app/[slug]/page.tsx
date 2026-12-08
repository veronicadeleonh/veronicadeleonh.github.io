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
  return { title: `${c.title} · Verónica De León Hernández`, description: c.summary };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCase(slug);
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
      </article>
      {c.headings.length > 2 && (
        <CaseToc headings={c.headings} />
      )}
    </div>
    <ContactBand />
    </>
  );
}

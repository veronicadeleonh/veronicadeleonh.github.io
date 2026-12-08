import ContactBand from "@/components/ContactBand";
import ContactSheet from "@/components/ContactSheet";
import { getAboutData, listPhotos, type Entry } from "@/lib/content";
import "./about.css";

export const metadata = { title: "About · Verónica De León Hernández" };

function Rows({ items }: { items: Entry[] }) {
  return (
    <ol className="ab-rows">
      {items.map((e) => (
        <li key={e.role + e.years}>
          <span className="yr">{e.years}</span>
          <span className="what">
            <b>{e.role}</b>
            {e.href ? <a href={e.href} target="_blank" rel="noopener">{e.org}</a> : <span>{e.org}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function About() {
  const a = getAboutData();
  return (
    <>
      <section className="ab-intro" aria-labelledby="ab-title">
        <div className="ab-text">
          <p className="eb">About</p>
          <h1 id="ab-title" data-name="Page title" data-spec="text:--color-text|size:--font-size-display">{a.headline}</h1>
          <p className="ab-lede">{a.lede}</p>
          {a.bio.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
          <div className="ab-links">
            <a className="ab-cv" href={a.cv} target="_blank" rel="noopener"
              data-name="CV button" data-spec="bg:--color-accent|text:--color-on-accent">Download CV ↓</a>
            {a.links.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noopener">{l.label}</a>)}
          </div>
        </div>
      </section>

      <section className="ab-path" aria-labelledby="ab-path">
        <div className="ab-label">
          <h2 id="ab-path">Path</h2>
          <p>{a.path.intro}</p>
        </div>
        <h3>Work</h3>
        <Rows items={a.path.work} />
        <h3>Education</h3>
        <Rows items={a.path.education} />
      </section>



      <ContactSheet {...listPhotos()} />
      <ContactBand />
    </>
  );
}

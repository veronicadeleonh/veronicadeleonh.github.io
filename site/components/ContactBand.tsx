// Contact band at the end of the home and About: the question on the left,
// a signature (name, email, links) on the right. Content from data/about.yaml.
import { getAboutData } from "@/lib/content";
import CopyEmail from "./CopyEmail";
import "./contact-band.css";

export default function ContactBand() {
  const a = getAboutData();
  return (
    <section id="contact" className="contact-band" aria-labelledby="contact-title">
      <div className="cb-ask">
        <h2 id="contact-title" data-name="Contact title" data-spec="text:--color-text|size:--font-size-lg">{a.contact.title}</h2>
        <p data-name="Availability" data-spec="text:--color-text-secondary|size:--font-size-base">{a.contact.text}</p>
      </div>
      <address className="cb-sign">
        <p className="cb-name">{a.name}</p>
        <div className="cb-mail">
          <a href={`mailto:${a.email}`} data-name="Email" data-spec="text:--color-text|size:--font-size-base">{a.email}</a>
          <CopyEmail email={a.email} />
        </div>
        <div className="cb-links">
          {a.links.filter((l) => l.contact).map((l) => <a key={l.label} href={l.href} target="_blank" rel="noopener">{l.label}</a>)}
          <a href={a.cv} target="_blank" rel="noopener">CV (PDF)</a>
        </div>
      </address>
    </section>
  );
}

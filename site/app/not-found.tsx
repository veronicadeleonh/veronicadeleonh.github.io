import Link from "next/link";
import ContactBand from "@/components/ContactBand";
import "./about/about.css";

export const metadata = { title: "Page not found · Verónica De León Hernández" };

export default function NotFound() {
  return (
    <>
      <section className="ab-intro" aria-labelledby="nf-title">
        <div className="ab-text">
          <p className="eb">404</p>
          <h1 id="nf-title">Page not found</h1>
          <p className="ab-lede">This page doesn’t exist or has moved. Try my <Link href="/#work">work</Link> or the <Link href="/#data">data adventures</Link>.</p>
        </div>
      </section>
      <ContactBand />
    </>
  );
}

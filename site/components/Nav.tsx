import Link from "next/link";
import SpecControls from "./SpecControls";

export default function Nav() {
  return (
    <nav className="nav" aria-label="Main">
      <Link href="/" className="nav-name" data-name="Name" data-spec="text:--color-text|font:--font-family-sans|size:--font-size-md">Verónica De León Hernández</Link>
      <div className="nav-links">
        <Link href="/#work">Work</Link>
        <Link href="/about/">About</Link>
        <a href="https://www.linkedin.com/in/veronicadeleonh/">Contact</a>
      </div>
      <SpecControls />
    </nav>
  );
}

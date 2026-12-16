// Registry of HTML visuals that replace images in the case studies (see lib/content.ts VISUALS).
import SkooveFlow from "./SkooveFlow";
import SkooveReferences from "./SkooveReferences";
import MondlyLto from "./MondlyLto";
import MondlyFlow from "./MondlyFlow";
import MondlyTest from "./MondlyTest";
import EyeemFlow from "./EyeemFlow";
import SkooveThumb from "./thumbs/SkooveThumb";
import MondlyThumb from "./thumbs/MondlyThumb";
import EyeemThumb from "./thumbs/EyeemThumb";
import BasecaseThumb from "./thumbs/BasecaseThumb";
import "./thumbs/thumbs.css";
import "./visuals.css";

// Intro image of each case: the card thumbnail, in colour.
function Intro({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="ct-wrap" role="img" aria-label={label}>{children}</div>;
}

export const VISUALS: Record<string, () => React.ReactElement> = {
  "skoove-flow": SkooveFlow,
  "skoove-references": SkooveReferences,
  "mondly-lto": MondlyLto,
  "mondly-flow": MondlyFlow,
  "mondly-test": MondlyTest,
  "eyeem-flow": EyeemFlow,
  "skoove-thumb": () => <Intro label="From the Skoove Help Center article to the new pricing page"><SkooveThumb lit /></Intro>,
  "mondly-thumb": () => <Intro label="Mondly design system feeding an offer screen and in-app offer banners"><MondlyThumb lit /></Intro>,
  "eyeem-thumb": () => <Intro label="From the EyeEm cart to the redesigned checkout"><EyeemThumb lit /></Intro>,
  "basecase-thumb": () => <Intro label="From the Confluence brief to the Basecase demo app on a tablet"><BasecaseThumb lit /></Intro>,
};

// Registry of HTML visuals that replace images in the case studies (see lib/content.ts VISUALS).
import SkooveFlow from "./SkooveFlow";
import SkooveReferences from "./SkooveReferences";
import MondlyLto from "./MondlyLto";
import MondlyFlow from "./MondlyFlow";
import MondlyTest from "./MondlyTest";
import EyeemFlow from "./EyeemFlow";
import "./visuals.css";

export const VISUALS: Record<string, () => React.ReactElement> = {
  "skoove-flow": SkooveFlow,
  "skoove-references": SkooveReferences,
  "mondly-lto": MondlyLto,
  "mondly-flow": MondlyFlow,
  "mondly-test": MondlyTest,
  "eyeem-flow": EyeemFlow,
};

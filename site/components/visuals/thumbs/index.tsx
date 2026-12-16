// Case-card thumbnails drawn in HTML. A case without one keeps its PNG.
import SkooveThumb from "./SkooveThumb";
import MondlyThumb from "./MondlyThumb";
import EyeemThumb from "./EyeemThumb";
import BasecaseThumb from "./BasecaseThumb";
import "./thumbs.css";

export const THUMBS: Record<string, () => React.ReactElement> = {
  skoove: SkooveThumb,
  mondly: MondlyThumb,
  eyeem: EyeemThumb,
  basecase: BasecaseThumb,
};

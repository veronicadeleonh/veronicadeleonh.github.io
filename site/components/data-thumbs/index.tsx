// Data Adventures card thumbnails drawn in HTML/SVG from each project's own data and
// design language. A project without one keeps its PNG.
import DeepLineagesThumb from "./DeepLineagesThumb";
import VolcanoThumb from "./VolcanoThumb";
import TracingThumb from "./TracingThumb";
import "./dataThumbs.css";

const THUMBS: [string, () => React.ReactElement][] = [
  ["deep-lineages", DeepLineagesThumb],
  ["volcano-explorer", VolcanoThumb],
  ["tracing-origins", TracingThumb],
];
export const dataThumbFor = (url: string) => THUMBS.find(([key]) => url.includes(key))?.[1];

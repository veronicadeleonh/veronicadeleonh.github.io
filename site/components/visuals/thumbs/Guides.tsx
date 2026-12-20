// Construction lines: horizon plus lines to two vanishing points outside the frame.
const Y = 71, ENDS = [-60, -10, 30, 110, 160, 200];

export default function Guides() {
  return (
    <svg className="ct-guides" viewBox="0 0 330 142" preserveAspectRatio="none" aria-hidden="true" data-name="Perspective guides" data-spec="line:--color-border|spec:--color-redline">
      <line x1="0" y1={Y} x2="330" y2={Y} strokeDasharray="3 3" />
      {ENDS.map((e) => <line key={`l${e}`} x1={-60} y1={Y} x2={330} y2={e} />)}
      {ENDS.map((e) => <line key={`r${e}`} x1={390} y1={Y} x2={0} y2={e} />)}
    </svg>
  );
}

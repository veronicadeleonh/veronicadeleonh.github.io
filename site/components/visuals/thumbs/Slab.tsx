// A screen drawn as a slab in two-point perspective: front face, an outline
// of the back face (it draws the back edge of the depth) and two thin sides. Sizes are in "u" (1/330 of the thumb width), so it scales.
// r rounds the front corners and shortens the sides to match. m is how far
// (in u) the slab sits off its place at rest; on hover each one moves back,
// so the layers gather towards the centre independently.
type Props = { w: number; h: number; d: number; x: number; y: number; r?: number; m?: [number, number]; far?: boolean; front?: string; children?: React.ReactNode };

export default function Slab({ w, h, d, x, y, r = 0, m, far, front, children }: Props) {
  const [mx, my] = m ?? (far ? [-3, -2] : [3, 3]);
  const style = { "--w": w, "--h": h, "--d": d, "--r": r, "--mx": mx, "--my": my, left: `calc(var(--u) * ${x})`, top: `calc(var(--u) * ${y})` } as React.CSSProperties;
  return (
    <div className={far ? "ct-slab is-far" : "ct-slab"} style={style}>
      <div className={front ? `ct-front ${front}` : "ct-front"}>{children}</div>
      <div className="ct-back" />
      <div className="ct-side is-l" /><div className="ct-side is-r" />
    </div>
  );
}

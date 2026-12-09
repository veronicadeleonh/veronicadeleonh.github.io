"use client";
// EyeEm: Cart & Checkout flow with the data take-aways. The dashed lane is the
// logged-out detour: after logging in, users landed on the Homepage instead of
// back in their cart. Lines are measured from the boxes, so they follow layout.
import { useLayoutEffect, useRef, useState } from "react";

type Step = { id: string; title: string; items: string[]; bg: "Black" | "White" };
const MAIN: Step[] = [
  { id: "home", title: "Homepage", items: ["Search bar", "Hero", "Collections", "Footer"], bg: "Black" },
  { id: "search", title: "Search result / Collection", items: ["Search bar", "Filters", "Photo grid", "Footer"], bg: "Black" },
  { id: "cart", title: "Cart", items: ["Items preview", "Subtotal", "VAT calculation", "Discount code"], bg: "White" },
  { id: "checkout", title: "Checkout", items: ["Billing information", "Payment method", "In your cart"], bg: "White" },
  { id: "thanks", title: "Thank you", items: ["Image(s) download", "Invoice download"], bg: "White" },
];
const AUTH: Step = { id: "auth", title: "Authentication", items: ["Email", "Google or Facebook"], bg: "Black" };
const NOTES: Record<string, { stat: React.ReactNode; ideas: string[] }> = {
  cart: { stat: <><b>60%+</b> of users didn’t continue</>, ideas: ["Missing EyeEm’s top nav", "One-click discount", "Move tax (VAT) to checkout"] },
  checkout: { stat: <>Only <b>10%</b> reached the Thank you page</>, ideas: ["Pre-saved billing info", "Add licensing input fields"] },
  auth: { stat: <><b>~15%</b> exited on the authentication page. After logging in, the rest landed on the <b>Homepage</b>, not back in their cart</>, ideas: ["Remind users they are logging in to finish a purchase", "Move authentication to a modal", "Quick win: send users back to their cart after login"] },
};

function StepBox({ s, refFn }: { s: Step; refFn: (el: HTMLDivElement | null) => void }) {
  return (
    <div className={`ef-step ef-${s.id}`} data-name="Flow step" data-spec="border:--color-text|chip:--color-surface|title:--color-text">
      <p className="ef-title">{s.title}</p>
      <div className="ef-box" ref={refFn}>
        {s.items.map((it) => <span key={it} className="vf-chip">{it}</span>)}
        <span className={s.bg === "Black" ? "ef-bg is-black" : "ef-bg"}>{s.bg} BG</span>
      </div>
    </div>
  );
}
function Note({ id }: { id: string }) {
  const n = NOTES[id];
  return (
    <aside className={`ef-note ef-note-${id}`} data-name="Annotation" data-spec="stat:--color-annotation|rule:--color-annotation|text:--color-text-secondary">
      <p className="ef-stat">{n.stat}</p>
      <ul>{n.ideas.map((i) => <li key={i}>{i}</li>)}</ul>
    </aside>
  );
}

type Paths = { main: string; detour: string; back: string; again: string; expected: string; w: number; h: number };

export default function EyeemFlow() {
  const wrap = useRef<HTMLElement>(null);
  const boxes = useRef<Record<string, HTMLDivElement | null>>({});
  const [p, setP] = useState<Paths | null>(null);

  useLayoutEffect(() => {
    const el = wrap.current; if (!el) return;
    const draw = () => {
      if (window.innerWidth <= 900) { setP(null); return; }
      const o = el.getBoundingClientRect();
      const r = (k: string) => { const b = boxes.current[k]!.getBoundingClientRect(); return { l: b.left - o.left, r: b.right - o.left, t: b.top - o.top, b: b.bottom - o.top, cx: (b.left + b.right) / 2 - o.left, cy: (b.top + b.bottom) / 2 - o.top }; };
      const home = r("home"), cart = r("cart"), auth = r("auth"), checkout = r("checkout");
      const laneA = cart.r + 40;            // Homepage → Cart, again
      const laneB = o.width - 2;            // Authentication → Homepage
      setP({
        w: o.width, h: o.height,
        main: `M${cart.cx} ${cart.b + 6} V${checkout.t - 40}`,
        detour: `M${cart.cx + 60} ${cart.b + 4} V${cart.b + 24} H${auth.r - 24} V${auth.t - 34}`,
        back: `M${auth.r + 4} ${auth.cy} H${laneB} V${home.cy - 24} H${home.r + 8}`,
        again: `M${home.cx + 60} ${home.b + 4} V${home.b + 24} H${laneA} V${cart.cy} H${cart.r + 8}`,
        expected: `M${auth.l - 4} ${auth.cy} H${checkout.cx + 60} V${checkout.t - 6}`,
      });
    };
    draw();
    const ro = new ResizeObserver(draw); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const set = (k: string) => (n: HTMLDivElement | null) => { boxes.current[k] = n; };
  return (
    <figure className="ef" ref={wrap} aria-label="EyeEm Cart and Checkout flow: Homepage, Search, Cart, Checkout, Thank you. Logged-out users went from Cart to Authentication and, after logging in, were sent back to the Homepage instead of their cart.">
      {MAIN.slice(0, 3).map((s) => <StepBox key={s.id} s={s} refFn={set(s.id)} />)}
      <Note id="cart" />
      <div className="ef-lane">
        <span className="ef-lane-label">Logged-out users</span>
        <StepBox s={AUTH} refFn={set("auth")} />
      </div>
      <Note id="auth" />
      <StepBox s={MAIN[3]} refFn={set("checkout")} />
      <Note id="checkout" />
      <StepBox s={MAIN[4]} refFn={set("thanks")} />
      {p && (
        <svg className="ef-lines" width={p.w} height={p.h} aria-hidden="true">
          <defs>
            <marker id="ef-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 L9 5 L1 9" fill="none" stroke="var(--color-annotation)" strokeWidth="1.5" /></marker>
            <marker id="ef-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 L9 5 L1 9" fill="none" stroke="var(--color-text-tertiary)" strokeWidth="1.5" /></marker>
          </defs>
          <path d={p.main} className="ef-path is-main" />
          <path d={p.expected} className="ef-path is-muted" markerEnd="url(#ef-g)" />
          <path d={p.detour} className="ef-path" markerEnd="url(#ef-a)" />
          <path d={p.back} className="ef-path" markerEnd="url(#ef-a)" />
          <path d={p.again} className="ef-path" markerEnd="url(#ef-a)" />
        </svg>
      )}
    </figure>
  );
}

import type { Metadata } from "next";
import "./tokens.css";
import "./globals.css";
import Nav from "@/components/Nav";
import TokenPanel from "@/components/TokenPanel";

export const metadata: Metadata = {
  title: "Verónica De León Hernández",
  description: "Product Designer in Berlin. I design and build products that make data easy to read.",
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        {/* Analytics, production builds only (npm run dev is not counted). Both cookieless.
            Cloudflare: page views. GoatCounter: page views + click events (data-goatcounter-click). */}
        {process.env.NODE_ENV === "production" && (
          <>
            <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "ea19967b13ce4b0ca5c98885c78c391d"}' />
            <script async data-goatcounter="https://veronicadeleonh.goatcounter.com/count" src="https://gc.zgo.at/count.js" />
          </>
        )}
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Nav />
        <main id="main">{children}</main>
        <footer className="foot">
          <span>© {new Date().getFullYear()} · Designed and built in code</span>
          <a href="/design/" className="foot-ds" data-name="Design system link" data-spec="swatch:--color-text|swatch:--color-highlight-curiosity|swatch:--color-highlight-systems">
            <span className="swatch" aria-hidden="true"><i /><i /><i /></span>Design system
          </a>
          <a href="https://github.com/veronicadeleonh/veronicadeleonh.github.io/tree/main/site" target="_blank" rel="noopener">Source on GitHub</a>
        </footer>
        <TokenPanel />
      </body>
    </html>
  );
}

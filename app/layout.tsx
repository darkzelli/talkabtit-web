import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import {
  SITE_URL,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_DESCRIPTION,
  SUPPORTED_SERVICES,
  OG_IMAGE,
  REDDIT_PIXEL_ID,
} from "@/lib/seo";

// Display face for `.display` headings. Archivo Black ships as a single
// black-weight cut; this is Google Fonts' latin-subset woff2, self-hosted — 10KB.
const displayFont = localFont({
  src: "./fonts/ArchivoBlack-400.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-display",
});

export const metadata: Metadata = {
  // Absolute base for every canonical/OG/Twitter URL derived below.
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    // Sub-pages set `title: "FAQ"` and render as "FAQ — TalkAbtIT".
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "TalkAbtIT",
    "comment section for streaming",
    "browser extension for streaming",
    "Chrome extension",
    "watch together",
    "time-stamped comments",
    "watch party",
    ...SUPPORTED_SERVICES.map((s) => `${s} comments`),
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "entertainment",
  alternates: { canonical: "/" },
  icons: {
    icon: { url: "/mark.svg", type: "image/svg+xml" },
    apple: "/mark.svg",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_US",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

// Site-wide structured data. Organization + WebSite describe the brand.
// There is deliberately no SoftwareApplication node: Google requires an
// aggregateRating or review on that type, and until the Chrome Web Store has
// enough ratings to show, it only produces "missing rating" warnings on every
// route. Re-add it (with the rating) once there are ratings worth marking up.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.svg`,
      email: "support@talkabtit.app",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en-US",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the 404 page's inline script marks join
    // links (/p/<login>) with data-join on <html> before React hydrates.
    // It covers this element's own attributes only, not its children.
    <html lang="en" className={displayFont.variable} suppressHydrationWarning>
      {REDDIT_PIXEL_ID && (
        <head>
          {/* Reddit Ads pixel. A plain inline <script> (not next/script) so it
              sits in the static HTML where Reddit's pixel checker can see it,
              and so window.rdt exists before any click. PageVisit fires here;
              Lead fires from the store-click listener below. OBS stream
              overlays (/overlay/) reload all night inside OBS and are never
              a visit, so the pixel stays off there. */}
          <script
            dangerouslySetInnerHTML={{
              __html: `if(location.pathname.indexOf('/overlay/')!==0){!function(w,d){if(!w.rdt){var p=w.rdt=function(){p.sendEvent?p.sendEvent.apply(p,arguments):p.callQueue.push(arguments)};p.callQueue=[];var t=d.createElement("script");t.src="https://www.redditstatic.com/ads/pixel.js?pixel_id=${REDDIT_PIXEL_ID}",t.async=!0;var s=d.getElementsByTagName("script")[0];s.parentNode.insertBefore(t,s)}}(window,document);rdt('init','${REDDIT_PIXEL_ID}');rdt('track','PageVisit');}`,
            }}
          />
        </head>
      )}
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Google tag (gtag.js) */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-DNQC3PZSS2"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            // OBS stream overlays (/overlay/) are never a page view.
            if (location.pathname.indexOf('/overlay/') !== 0) gtag('config', 'G-DNQC3PZSS2');
            // The site's one conversion: a click through to the Chrome Web
            // Store. Delegated so every store link — current and future — is
            // counted, tagged with which CTA sent it (data-cta on the link).
            document.addEventListener('click', function (e) {
              var el = e.target instanceof Element ? e.target : null;
              var link = el && el.closest('a[href*="chromewebstore.google.com"]');
              if (!link) return;
              gtag('event', 'store_click', {
                cta_location: link.getAttribute('data-cta') || 'untagged'
              });
              // Mirror the conversion to the Reddit pixel (when present) so
              // Reddit Ads can attribute store clicks to the ad that sent them.
              if (window.rdt) window.rdt('track', 'Lead');
            });`}
        </Script>
        {/* Nav dropdowns are exclusive via <details name="nav-dd">; this is
            the fallback for browsers that predate the name attribute (Chrome
            <120, Safari <17.2, Firefox <130). toggle doesn't bubble, so it's
            caught in the capture phase. A click anywhere outside an open
            dropdown (or the phone hamburger menu) closes it. */}
        <Script id="nav-dd-exclusive" strategy="afterInteractive">
          {`document.addEventListener('toggle', function (e) {
              var d = e.target;
              if (!(d instanceof HTMLDetailsElement) || !d.open || !d.classList.contains('nav-dd')) return;
              document.querySelectorAll('details.nav-dd[open]').forEach(function (o) {
                if (o !== d) o.open = false;
              });
            }, true);
            document.addEventListener('click', function (e) {
              var el = e.target instanceof Element ? e.target : null;
              document.querySelectorAll('details.nav-dd[open], details.nav-menu[open]').forEach(function (o) {
                if (!el || !o.contains(el)) o.open = false;
              });
            });`}
        </Script>
      </body>
    </html>
  );
}

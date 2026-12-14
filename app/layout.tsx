import type { Metadata, Viewport } from "next";
import { display, sans, mono } from "@/lib/fonts";
import "./globals.css";

const META_PIXEL_ID = "1614640659743336";
const LEADPIPE_SRC =
  "https://leadpipe.aws53.cloud/p/ae6e8671-549b-4d7b-9445-3b01ce023379.js";
const CLARITY_ID = "yi3brud3l6";
const GOOGLE_ADS_ID = "AW-18440423872";
// GA4 property 528596280, the same one octoglehire.com reports into.
const GA4_ID = "G-XN7RNYYEXN";

export const metadata: Metadata = {
  metadataBase: new URL("https://try.octoglehire.com"),
  title: "Octogle Hire | A full-time engineer embedded in your team, from £1,500/mo",
  description:
    "Full-time engineers embedded in your team, from £1,500 a month. Juniors to seniors at a fraction of a UK hire. Your repo, your ownership. Three profiles in 48 hours, no placement fee.",
  openGraph: {
    title: "Octogle Hire | An embedded engineer from £1,500/mo",
    description:
      "Full-time engineers from £1,500 a month, a fraction of a UK hire. Three profiles in 48 hours, no placement fee.",
    url: "https://try.octoglehire.com",
    siteName: "Octogle Hire",
    locale: "en_GB",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f2f9fa",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en-GB"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <body>
        {children}

        {/* Tracking, deferred (14 Dec 2026): Google (Ads + GA4), the Meta
            pixel, Clarity and Leadpipe used to load before the page became
            interactive on mobile. This one inline script defines the gtag /
            dataLayer, fbq and clarity queue stubs and queues config, init and
            PageView straight away, then loads the real scripts on the first
            pointerdown, keydown, touchstart or scroll, or 2.5s after load,
            whichever comes first. Events fired before then sit in the queues
            and are sent when the scripts arrive, so nothing is lost. */}
        <script
          id="deferred-tracking"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d){
w.dataLayer=w.dataLayer||[];w.gtag=w.gtag||function(){w.dataLayer.push(arguments);};
w.gtag('js',new Date());w.gtag('config','${GOOGLE_ADS_ID}');w.gtag('config','${GA4_ID}');
if(!w.fbq){var n=w.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments);};if(!w._fbq)w._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];}
w.fbq('init','${META_PIXEL_ID}');w.fbq('track','PageView');
w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments);};
var done=false,evs=['pointerdown','keydown','touchstart','scroll'];
function load(){if(done)return;done=true;
evs.forEach(function(e){w.removeEventListener(e,load,{passive:true});});
['https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}','https://connect.facebook.net/en_US/fbevents.js','https://www.clarity.ms/tag/${CLARITY_ID}','${LEADPIPE_SRC}'].forEach(function(src){var t=d.createElement('script');t.async=true;t.src=src;d.head.appendChild(t);});}
evs.forEach(function(e){w.addEventListener(e,load,{passive:true});});
if(d.readyState==='complete'){setTimeout(load,2500);}else{w.addEventListener('load',function(){setTimeout(load,2500);});}
})(window,document);`,
          }}
        />
        <noscript>
          <img
            height="1"
            width="1"
            alt=""
            style={{ display: "none" }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
          />
        </noscript>
      </body>
    </html>
  );
}

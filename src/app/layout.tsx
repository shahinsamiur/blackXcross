import type { Metadata } from "next";
import {
  Space_Grotesk,
  Manrope,
  IBM_Plex_Mono,
  League_Gothic,
  Cinzel,
} from "next/font/google";
import "../styles/globals.css";
import StateWraper from "../state/stateWraper";
import AuthInitializer from "../components/AuthInitializer";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
});

const leagueGothic = League_Gothic({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-league-gothic",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-cinzel",
});

const SITE_NAME = "BlackXCross";
const SITE_URL = "https://blackcross.net";

export const metadata: Metadata = {
  title: SITE_NAME,
  description: "BlackXCross",
  verification: {
    google: "bXkFcS_l_MrKOvFNsBJgLOv9lP538TDJzBzvt-ovbNo",
  },
  openGraph: {
    title: SITE_NAME,
    description: "BlackXCross",
    siteName: SITE_NAME,
    url: SITE_URL,
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: SITE_NAME,
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: "BlackXCross",
    images: ["/og-image.png"],
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${manrope.variable} ${plexMono.variable} ${leagueGothic.variable} ${cinzel.variable}`}
    >
      <body className="font-body antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <StateWraper>
          <AuthInitializer />
          {children}
        </StateWraper>
      </body>
    </html>
  );
}
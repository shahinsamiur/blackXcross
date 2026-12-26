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

const SITE_NAME = "BlackCross";
const SITE_URL = "https://blackcross.net";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "BlackCross | Explore Cases, Investigations & Theories",
    template: "%s | BlackCross",
  },

  description:
    "Explore documented cases, ongoing investigations, community theories, and evidence on BlackCross. Discover cases, share information, and uncover the truth.",

  applicationName: SITE_NAME,
  category: "Community",

  verification: {
    google: "bXkFcS_l_MrKOvFNsBJgLOv9lP538TDJzBzvt-ovbNo",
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

  openGraph: {
    title: "BlackCross | Explore Cases & Investigations",
    description:
      "Discover documented cases, investigations, evidence, and community theories on BlackCross.",
    siteName: SITE_NAME,
    url: SITE_URL,
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "BlackCross — Explore Cases and Investigations",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "BlackCross | Explore Cases & Investigations",
    description:
      "Discover documented cases, investigations, evidence, and community theories.",
    images: ["/og-image.png"],
  },

  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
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
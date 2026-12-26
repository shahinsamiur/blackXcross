import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Dossier",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function MyDossierLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

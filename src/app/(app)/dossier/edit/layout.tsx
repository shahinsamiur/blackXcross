import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit Dossier",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function EditDossierLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

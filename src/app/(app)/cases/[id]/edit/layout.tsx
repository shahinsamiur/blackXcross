import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit Case",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function EditCaseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

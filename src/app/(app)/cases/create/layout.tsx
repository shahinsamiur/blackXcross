import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Case",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function CreateCaseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

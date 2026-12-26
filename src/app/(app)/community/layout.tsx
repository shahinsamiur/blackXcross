import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Community Hub",
  description:
    "Explore the BlackCross community, discover investigation activity, trending theories, and connect with fellow investigators.",
  alternates: {
    canonical: "https://blackcross.net/community",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function CommunityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

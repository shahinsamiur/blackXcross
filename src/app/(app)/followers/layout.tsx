import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Followers",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function FollowersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

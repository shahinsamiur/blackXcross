import Link from "next/link";
import Image from "next/image";
import { FiArrowLeft, FiArchive } from "react-icons/fi";
import GrungeOverlay from "../../components/GrungeOverlay";
import AuthWrapper from "../../components/AuthWrapper";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
};
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthWrapper mode="auth">
      <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-background">
        <GrungeOverlay />
        <header className="relative z-10 flex items-center justify-between border-b border-border px-4 py-3 sm:px-8">
          <Link href="/" aria-label="BLACK×CROSS home">
            <Image
              src="/image/logo.png"
              alt="BLACK×CROSS"
              width={1000}
              height={800}
              className="h-12 w-auto object-contain sm:h-14"
              priority
            />
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/archives"
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground/80 hover:border-primary/40 hover:text-primary sm:text-sm"
            >
              <FiArchive size={14} />
              <span className="hidden sm:inline">Browse cases</span>
              <span className="sm:hidden">Cases</span>
            </Link>
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-medium text-primary hover:bg-primary/20 sm:text-sm"
            >
              <FiArrowLeft size={14} />
              Back to home
            </Link>
          </nav>
        </header>
        <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
          <div className="flex w-full max-w-md flex-col gap-6">{children}</div>
        </div>
      </div>
    </AuthWrapper>
  );
}
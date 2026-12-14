"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { FiLock } from "react-icons/fi";
import type { RootState } from "../state/redux/store";
import { Skeleton } from "./ui/Skeleton";

const ADMIN_ROLE = "ADMIN";

function GuardLoading() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center">
      <Skeleton className="h-8 w-32" />
    </div>
  );
}

function ForbiddenScreen() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary">
        <FiLock size={24} />
      </span>
      <h1 className="text-4xl font-bold text-foreground">403</h1>
      <p className="max-w-sm text-sm text-muted">
        You don&apos;t have permission to access the admin area.
      </p>
      <Link
        href="/"
        className="rounded-lg border border-primary/40 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary hover:bg-primary/20"
      >
        Back to home
      </Link>
    </div>
  );
}

export default function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { status, user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [status, pathname, router]);

  if (status !== "authenticated") return <GuardLoading />;
  if (user?.role !== ADMIN_ROLE) return <ForbiddenScreen />;

  return <>{children}</>;
}
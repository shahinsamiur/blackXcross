
"use client";

import { Suspense, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import type { RootState } from "../state/redux/store";
import { Skeleton } from "./ui/Skeleton";

interface AuthWrapperProps {
  children: React.ReactNode;
  mode: "protected" | "auth";
}

const PUBLIC_ROUTE_PATTERNS: RegExp[] = [
  /^\/$/,
  /^\/archives$/,
  /^\/community$/,
  /^\/cases\/(?!create$|drafts$)[^/]+$/,
];

const isPublicRoute = (pathname: string) =>
  PUBLIC_ROUTE_PATTERNS.some((pattern) => pattern.test(pathname));

function LoadingFallback() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center">
      <Skeleton className="h-8 w-32" />
    </div>
  );
}

function AuthWrapperInner({ children, mode }: AuthWrapperProps) {
  const router = useRouter();
  const pathname = usePathname();

  const status = useSelector(
    (state: RootState) => state.auth.status,
  );

  const isPublic = isPublicRoute(pathname);
  const isPending = status === "idle" || status === "loading";

  useEffect(() => {
    if (
      mode === "protected" &&
      !isPublic &&
      status === "unauthenticated"
    ) {
      router.replace(
        `/auth/login?redirect=${encodeURIComponent(pathname)}`,
      );
    }

    if (mode === "auth" && status === "authenticated") {
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get("redirect") || "/";
      router.replace(redirect);
    }
  }, [status, mode, isPublic, pathname, router]);

  // Public pages must not wait for authentication.
  if (mode === "protected" && isPublic) {
    return <>{children}</>;
  }

  if (isPending) {
    return <LoadingFallback />;
  }

  if (
    mode === "protected" &&
    status !== "authenticated"
  ) {
    return <LoadingFallback />;
  }

  if (mode === "auth" && status === "authenticated") {
    return <LoadingFallback />;
  }

  return <>{children}</>;
}

export default function AuthWrapper(props: AuthWrapperProps) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <AuthWrapperInner {...props} />
    </Suspense>
  );
}

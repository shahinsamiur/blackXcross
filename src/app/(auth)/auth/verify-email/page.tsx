"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import { useVerifyEmailMutation } from "../../../../state/redux/api/auth";

type VerifyStatus = "verifying" | "success" | "error";

const INVALID_LINK_MESSAGE = "This verification link is invalid or incomplete.";
const FALLBACK_ERROR_MESSAGE = "Invalid or expired verification link.";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [verifyEmail] = useVerifyEmailMutation();
  const hasRequested = useRef(false);
  const [status, setStatus] = useState<VerifyStatus>(
    token ? "verifying" : "error",
  );
  const [errorMessage, setErrorMessage] = useState(
    token ? "" : INVALID_LINK_MESSAGE,
  );

  useEffect(() => {
    if (!token || hasRequested.current) return;
    hasRequested.current = true;

    verifyEmail({ token })
      .unwrap()
      .then(() => setStatus("success"))
      .catch((err: { data?: { message?: string } }) => {
        setErrorMessage(err.data?.message || FALLBACK_ERROR_MESSAGE);
        setStatus("error");
      });
  }, [token, verifyEmail]);

  return (
    <div className="flex w-full flex-col items-center gap-5 rounded-xl border border-border bg-card p-6 text-center">
      <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
        Verify Your Email
      </h1>

      {status === "verifying" && (
        <p className="text-sm text-muted">Verifying your email...</p>
      )}

      {status === "success" && (
        <>
          <FiCheckCircle size={32} className="text-primary" />
          <p className="text-sm text-muted">
            Your email has been verified. You can now log in.
          </p>
          <Link
            href="/auth/login"
            className="flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-foreground hover:opacity-90"
          >
            Go to Login
          </Link>
        </>
      )}

      {status === "error" && (
        <>
          <div className="flex w-full items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-left text-sm text-destructive">
            <FiAlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <Link
            href="/auth/login"
            className="text-sm font-medium text-primary hover:opacity-80"
          >
            Back to Login
          </Link>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex w-full items-center justify-center p-6 text-muted">
          Loading...
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
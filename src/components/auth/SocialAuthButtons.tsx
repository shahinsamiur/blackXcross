"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { FiFacebook } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/src/utils/Button";
import {
  useFacebookLoginMutation,
  useGoogleLoginMutation,
  type LoginResponse,
} from "@/src/state/redux/api/auth";
import { setCredentials } from "@/src/state/redux/slices/authSlice";
import type {
  GoogleCredentialResponse,
  SocialWindow,
} from "@/src/types/social";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const FACEBOOK_APP_ID = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
const FACEBOOK_API_VERSION = "v23.0";
const GOOGLE_BUTTON_MAX_WIDTH = 400;
const DEFAULT_ERROR_MESSAGE = "Sign in failed. Please try again.";

const getErrorMessage = (error: unknown): string =>
  (error as { data?: { message?: string } }).data?.message ||
  DEFAULT_ERROR_MESSAGE;

interface SocialAuthButtonsProps {
  redirectPath?: string;
  onError: (message: string) => void;
}

export default function SocialAuthButtons({
  redirectPath = "/",
  onError,
}: SocialAuthButtonsProps) {
  const router = useRouter();
  const dispatch = useDispatch();
  const [googleLogin, { isLoading: isGoogleLoading }] =
    useGoogleLoginMutation();
  const [facebookLogin, { isLoading: isFacebookLoading }] =
    useFacebookLoginMutation();
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const isBusy = isGoogleLoading || isFacebookLoading;

  const completeLogin = (result: LoginResponse) => {
    dispatch(setCredentials({ user: result.user }));
    router.push(redirectPath);
  };

  const handleGoogleCredential = async (response: GoogleCredentialResponse) => {
    if (!response.credential) {
      onError(DEFAULT_ERROR_MESSAGE);
      return;
    }
    try {
      completeLogin(
        await googleLogin({ idToken: response.credential }).unwrap(),
      );
    } catch (error) {
      onError(getErrorMessage(error));
    }
  };

  const googleHandlerRef = useRef(handleGoogleCredential);
  useEffect(() => {
    googleHandlerRef.current = handleGoogleCredential;
  });

  const initGoogle = () => {
    const google = (window as SocialWindow).google;
    const container = googleButtonRef.current;
    if (!google || !container || !GOOGLE_CLIENT_ID) return;

    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (response) => googleHandlerRef.current(response),
    });
    google.accounts.id.renderButton(container, {
      type: "standard",
      size: "large",
      width: Math.min(container.clientWidth, GOOGLE_BUTTON_MAX_WIDTH),
    });
  };

  const initFacebook = () => {
    if (!FACEBOOK_APP_ID) return;
    (window as SocialWindow).FB?.init({
      appId: FACEBOOK_APP_ID,
      cookie: false,
      xfbml: false,
      version: FACEBOOK_API_VERSION,
    });
  };

  const handleFacebookClick = () => {
    const facebook = (window as SocialWindow).FB;
    if (!facebook) {
      onError("Facebook sign-in is still loading. Please try again.");
      return;
    }

    facebook.login(
      (response) => {
        const accessToken = response.authResponse?.accessToken;
        if (!accessToken) return;
        facebookLogin({ accessToken })
          .unwrap()
          .then(completeLogin)
          .catch((error) => onError(getErrorMessage(error)));
      },
      { scope: "public_profile,email" },
    );
  };

  // if (!GOOGLE_CLIENT_ID && !FACEBOOK_APP_ID) return null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-border" />
        or continue with
        <span className="h-px flex-1 bg-border" />
      </div>

      {GOOGLE_CLIENT_ID && (
        <>
          <Script
            src="https://accounts.google.com/gsi/client"
            strategy="afterInteractive"
            onReady={initGoogle}
          />
          <div
            className={`group relative ${
              isBusy ? "pointer-events-none opacity-60" : ""
            }`}
          >
            <div
              aria-hidden="true"
              className="flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors group-hover:border-primary/40"
            >
              <FcGoogle size={16} />
              Continue with Google
            </div>
            <div
              ref={googleButtonRef}
              className="absolute inset-0 flex items-center justify-center overflow-hidden opacity-0"
            />
          </div>
        </>
      )}
      {/*
      {FACEBOOK_APP_ID && (
        <>
          <Script
            src="https://connect.facebook.net/en_US/sdk.js"
            strategy="afterInteractive"
            onReady={initFacebook}
          />
          <Button
            type="button"
            onClick={handleFacebookClick}
            disabled={isBusy}
            className="flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 disabled:opacity-60"
          >
            <FiFacebook size={16} />
            Continue with Facebook
          </Button>
        </>
      )}
        */}
    </div>
  );
}

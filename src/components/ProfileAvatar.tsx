"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import {
  GROUP_AVATAR_CLASS,
  getGroupInitial,
  hasAvatarImage,
} from "../utils/avatar";

export default function ProfileAvatar({
  src,
  alt,
  size = 44,
  fallback,
}: {
  src: string;
  alt: string;
  size?: number;
  fallback?: ReactNode;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!hasAvatarImage(src) || failedSrc === src) {
    return (
      <>
        {fallback ?? (
          <span
            role="img"
            aria-label={alt}
            className={`flex shrink-0 select-none items-center justify-center rounded-full font-semibold ring-1 ring-primary/30 ${GROUP_AVATAR_CLASS}`}
            style={{ width: size, height: size, fontSize: size * 0.45 }}
          >
            {getGroupInitial(alt)}
          </span>
        )}
      </>
    );
  }

  return (
    <span
      className="relative block shrink-0 overflow-hidden rounded-full ring-1 ring-primary/30"
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        sizes={`${size}px`}
        onError={() => setFailedSrc(src)}
        className="object-cover object-[30%_center] grayscale contrast-125"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-primary mix-blend-multiply opacity-70"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle,transparent_35%,var(--background)_115%)] opacity-70"
      />
    </span>
  );
}
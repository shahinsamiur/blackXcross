"use client";

import { useState } from "react";
import { Skeleton } from "../ui/Skeleton";

interface ChatImageProps {
  src: string;
  alt: string;
  showPlaceholder: boolean;
}

export default function ChatImage({
  src,
  alt,
  showPlaceholder,
}: ChatImageProps) {
  const [isLoaded, setIsLoaded] = useState(!showPlaceholder);
  const [hasFailed, setHasFailed] = useState(false);

  if (hasFailed) {
    return (
      <div className="flex h-24 w-48 max-w-full items-center justify-center rounded-xl bg-foreground/10 text-xs text-muted">
        Image unavailable
      </div>
    );
  }

  return (
    <>
      {!isLoaded && <Skeleton className="h-48 w-64 max-w-full rounded-xl" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasFailed(true)}
        className={
          isLoaded
            ? "block max-h-64 max-w-full rounded-xl object-cover"
            : "hidden"
        }
      />
    </>
  );
}
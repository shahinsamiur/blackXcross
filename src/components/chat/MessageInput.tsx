"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FiImage, FiSend, FiX } from "react-icons/fi";
import { getSocket } from "@/src/lib/socket";
import { useSendMessageMutation } from "@/src/state/redux/api/chat";

const TYPING_STOP_DELAY_MS = 2000;
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface PendingImage {
  file: File;
  previewUrl: string;
}

export default function MessageInput({
  conversationId,
}: {
  conversationId: string;
}) {
  const [draft, setDraft] = useState("");
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null);
  const [hasError, setHasError] = useState(false);
  const [imageError, setImageError] = useState("");
  const [sendMessage, { isLoading }] = useSendMessageMutation();
  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTypingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  const stopTyping = useCallback(() => {
    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
    stopTimerRef.current = null;
    if (isTypingRef.current) {
      getSocket().emit("typing:stop", { conversationId });
      isTypingRef.current = false;
    }
  }, [conversationId]);

  useEffect(() => stopTyping, [stopTyping]);

  useEffect(() => {
    previewUrlRef.current = pendingImage?.previewUrl ?? null;
  }, [pendingImage]);

  useEffect(
    () => () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    },
    [],
  );

  const clearImage = () => {
    if (pendingImage) URL.revokeObjectURL(pendingImage.previewUrl);
    setPendingImage(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDraft(e.target.value);
    setHasError(false);

    if (!isTypingRef.current) {
      getSocket().emit("typing:start", { conversationId });
      isTypingRef.current = true;
    }
    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
    stopTimerRef.current = setTimeout(stopTyping, TYPING_STOP_DELAY_MS);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError("Only JPG, PNG or WEBP images are allowed.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setImageError("Image must be 5MB or smaller.");
      return;
    }

    setImageError("");
    setHasError(false);
    if (pendingImage) URL.revokeObjectURL(pendingImage.previewUrl);
    setPendingImage({ file, previewUrl: URL.createObjectURL(file) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    const image = pendingImage?.file;
    if ((!content && !image) || isLoading) return;

    stopTyping();
    setDraft("");
    clearImage();
    try {
      await sendMessage({ conversationId, content, image }).unwrap();
    } catch {
      setDraft(content);
      if (image) {
        setPendingImage({
          file: image,
          previewUrl: URL.createObjectURL(image),
        });
      }
      setHasError(true);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 border-t border-border p-3"
    >
      {hasError && (
        <p className="text-xs text-primary">
          Message failed to send. Try again.
        </p>
      )}
      {imageError && <p className="text-xs text-primary">{imageError}</p>}
      {pendingImage && (
        <div className="relative w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={pendingImage.previewUrl}
            alt="Selected image preview"
            className="h-20 w-20 rounded-lg border border-border object-cover"
          />
          <button
            type="button"
            aria-label="Remove image"
            onClick={clearImage}
            className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-foreground hover:opacity-90"
          >
            <FiX size={12} />
          </button>
        </div>
      )}
      <div className="flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
          className="hidden"
        />
        <button
          type="button"
          aria-label="Attach image"
          disabled={isLoading}
          onClick={() => fileInputRef.current?.click()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border text-muted hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiImage size={18} />
        </button>
        <label htmlFor="chat-message-draft" className="sr-only">
          Write a message
        </label>
        <input
          id="chat-message-draft"
          type="text"
          value={draft}
          onChange={handleChange}
          placeholder={
            pendingImage ? "Add a caption (optional)" : "Write a message"
          }
          className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary/50 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={isLoading || (!draft.trim() && !pendingImage)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiSend size={16} />
        </button>
      </div>
    </form>
  );
}

"use client";

import { useRef } from "react";
import { FiCamera } from "react-icons/fi";
import { validateImageFile } from "@/src/utils/chat";
import GroupAvatar from "../GroupAvatar";

interface GroupAvatarPickerProps {
  src: string | null;
  alt: string;
  name?: string | null;
  size?: number;
  disabled?: boolean;
  onSelect: (file: File) => void;
  onError: (message: string) => void;
}

export default function GroupAvatarPicker({
  src,
  alt,
  name,
  size = 72,
  disabled = false,
  onSelect,
  onError,
}: GroupAvatarPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const error = validateImageFile(file);
    if (error) {
      onError(error);
      return;
    }
    onSelect(file);
  };

  return (
    <div className="relative shrink-0">
      <GroupAvatar src={src} name={name} alt={alt} size={size} />
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        className="hidden"
      />
      <button
        type="button"
        aria-label="Change group picture"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-muted hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FiCamera size={14} />
      </button>
    </div>
  );
}
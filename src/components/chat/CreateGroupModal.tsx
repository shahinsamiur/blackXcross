"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { FiX } from "react-icons/fi";
import type { RootState } from "@/src/state/redux/store";
import { useCreateGroupMutation } from "@/src/state/redux/api/chat";
import type { ChatSearchUser } from "@/src/types/chat";
import { getApiErrorMessage } from "@/src/utils/chat";
import { validateChatGroupName } from "@/src/validations/chatGroup.schema";
import GroupAvatarPicker from "./GroupAvatarPicker";
import MemberPicker from "./MemberPicker";

interface PendingAvatar {
  file: File;
  previewUrl: string;
}

type Visibility = "public" | "private";

const VISIBILITY_HINTS: Record<Visibility, string> = {
  public: "Anyone can find and join this group.",
  private: "Only people you add can see and join this group.",
};

export default function CreateGroupModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const currentUserId = useSelector((state: RootState) => state.auth.user?.id);
  const [createGroup, { isLoading }] = useCreateGroupMutation();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<PendingAvatar | null>(null);
  const [members, setMembers] = useState<ChatSearchUser[]>([]);
  const [visibility, setVisibility] = useState<Visibility | null>(null);
  const [error, setError] = useState("");

  useEffect(
    () => () => {
      if (avatar) URL.revokeObjectURL(avatar.previewUrl);
    },
    [avatar],
  );

  const handleAvatarSelect = (file: File) => {
    setError("");
    setAvatar({ file, previewUrl: URL.createObjectURL(file) });
  };

  const handleToggleMember = (user: ChatSearchUser) => {
    setMembers((prev) =>
      prev.some((member) => member.id === user.id)
        ? prev.filter((member) => member.id !== user.id)
        : [...prev, user],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nameError = validateChatGroupName(name);
    if (nameError) {
      setError(nameError);
      return;
    }
    if (!visibility) {
      setError("Choose public or private.");
      return;
    }
    if (members.length === 0) {
      setError("Select at least one member.");
      return;
    }

    setError("");
    try {
      const group = await createGroup({
        name: name.trim(),
        memberIds: members.map((member) => member.id),
        isPrivate: visibility === "private",
        avatar: avatar?.file,
      }).unwrap();
      onClose();
      router.push(`/messages/${group.id}`);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not create the group."));
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create a new group"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-xl border border-border bg-card p-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">New group</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="text-muted hover:text-primary"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <GroupAvatarPicker
            src={avatar?.previewUrl ?? null}
            alt="Group picture"
            name={name}
            disabled={isLoading}
            onSelect={handleAvatarSelect}
            onError={setError}
          />
          <label className="flex-1">
            <span className="sr-only">Group name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Group name"
              maxLength={60}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-primary/50 focus:outline-none"
            />
          </label>
        </div>

        <fieldset className="flex flex-col gap-2" disabled={isLoading}>
          <legend className="text-sm font-medium text-foreground/80">
            Visibility
          </legend>
          <div className="flex gap-4">
            {(["public", "private"] as const).map((option) => (
              <label
                key={option}
                className="flex items-center gap-2 text-sm text-foreground/80"
              >
                <input
                  type="radio"
                  name="group-visibility"
                  value={option}
                  checked={visibility === option}
                  onChange={() => {
                    setVisibility(option);
                    setError("");
                  }}
                  className="accent-primary"
                />
                <span className="capitalize">{option}</span>
              </label>
            ))}
          </div>
          {visibility && (
            <p className="text-xs text-muted">{VISIBILITY_HINTS[visibility]}</p>
          )}
        </fieldset>

        <MemberPicker
          selected={members}
          excludedIds={currentUserId ? [currentUserId] : []}
          onToggle={handleToggleMember}
        />

        {error && <p className="text-xs text-primary">{error}</p>}

        <button
          type="submit"
          disabled={isLoading}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? "Creating..." : "Create group"}
        </button>
      </form>
    </div>
  );
}
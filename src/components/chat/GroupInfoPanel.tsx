"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { FiGlobe, FiLock, FiX } from "react-icons/fi";
import type { RootState } from "@/src/state/redux/store";
import GroupAvatar from "../GroupAvatar";
import {
  useAddGroupMembersMutation,
  useDeleteGroupChatMutation,
  useLeaveGroupMutation,
  useRemoveGroupMemberMutation,
  useUpdateGroupMutation,
  useUpdateMemberRoleMutation,
} from "@/src/state/redux/api/chat";
import type {
  ChatSearchUser,
  Conversation,
  ParticipantRole,
} from "@/src/types/chat";
import { getApiErrorMessage } from "@/src/utils/chat";
import { validateChatGroupName } from "@/src/validations/chatGroup.schema";
import ConfirmModal from "../ui/ConfirmModal";
import ProfileAvatar from "../ProfileAvatar";
import GroupAvatarPicker from "./GroupAvatarPicker";
import MemberPicker from "./MemberPicker";

interface GroupInfoPanelProps {
  conversation: Conversation;
  onClose: () => void;
}

type PendingAction = "leave" | "delete";

const CONFIRM_COPY: Record<
  PendingAction,
  {
    title: string;
    description: string;
    confirmLabel: string;
    error: string;
  }
> = {
  leave: {
    title: "Leave this group?",
    description:
      "You will no longer see this group's messages. A private group can only be rejoined if an admin adds you again.",
    confirmLabel: "Leave group",
    error: "Could not leave the group.",
  },
  delete: {
    title: "Delete this group?",
    description:
      "This permanently deletes the group and all of its messages for everyone. This can't be undone.",
    confirmLabel: "Delete group",
    error: "Could not delete the group.",
  },
};

const smallButtonClass =
  "rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50";

const sectionTitleClass =
  "text-xs font-semibold uppercase tracking-widest text-muted";

interface SettingToggleProps {
  label: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}

function SettingToggle({
  label,
  description,
  checked,
  disabled,
  onChange,
}: SettingToggleProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3">
      <span className="min-w-0">
        <span className="block text-sm font-medium text-foreground/90">
          {label}
        </span>
        <span className="block text-xs text-muted">{description}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative h-5 w-9 shrink-0 rounded-full bg-border transition-colors peer-checked:bg-primary peer-disabled:opacity-50 peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50 after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-foreground after:transition-transform peer-checked:after:translate-x-4"
      />
    </label>
  );
}

export default function GroupInfoPanel({
  conversation,
  onClose,
}: GroupInfoPanelProps) {
  const router = useRouter();
  const userId = useSelector((state: RootState) => state.auth.user?.id);
  const [updateGroup] = useUpdateGroupMutation();
  const [addGroupMembers] = useAddGroupMembersMutation();
  const [removeGroupMember] = useRemoveGroupMemberMutation();
  const [updateMemberRole] = useUpdateMemberRoleMutation();
  const [leaveGroup] = useLeaveGroupMutation();
  const [deleteGroup] = useDeleteGroupChatMutation();
  const [name, setName] = useState(conversation.name ?? "");
  const [selected, setSelected] = useState<ChatSearchUser[]>([]);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null,
  );

  const conversationId = conversation.id;
  const isAdmin =
    conversation.participants.find((member) => member.id === userId)?.role ===
    "ADMIN";
  const canAddMembers = isAdmin || !conversation.onlyAdminsCanAddMembers;
  const trimmedName = name.trim();
  const isNameChanged = trimmedName !== (conversation.name ?? "");
  const memberCount = conversation.participants.length;

  useEffect(() => {
    if (pendingAction) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pendingAction, onClose]);

  const run = async (action: () => Promise<unknown>, fallback: string) => {
    setError("");
    setIsBusy(true);
    try {
      await action();
    } catch (err) {
      setError(getApiErrorMessage(err, fallback));
    } finally {
      setIsBusy(false);
    }
  };

  const handleSaveName = () => {
    const nameError = validateChatGroupName(name);
    if (nameError) {
      setError(nameError);
      return;
    }
    run(
      () => updateGroup({ conversationId, name: trimmedName }).unwrap(),
      "Could not rename the group.",
    );
  };

  const handleAvatarSelect = (file: File) =>
    run(
      () => updateGroup({ conversationId, avatar: file }).unwrap(),
      "Could not update the group picture.",
    );

  const handleToggleAddPermission = (onlyAdminsCanAddMembers: boolean) =>
    run(
      () => updateGroup({ conversationId, onlyAdminsCanAddMembers }).unwrap(),
      "Could not update the setting.",
    );

  const handleToggleVisibility = (isPrivate: boolean) =>
    run(
      () => updateGroup({ conversationId, isPrivate }).unwrap(),
      "Could not update the visibility.",
    );

  const handleToggleSelected = (user: ChatSearchUser) =>
    setSelected((prev) =>
      prev.some((item) => item.id === user.id)
        ? prev.filter((item) => item.id !== user.id)
        : [...prev, user],
    );

  const handleAddMembers = () =>
    run(async () => {
      await addGroupMembers({
        conversationId,
        memberIds: selected.map((user) => user.id),
      }).unwrap();
      setSelected([]);
    }, "Could not add members.");

  const handleRoleChange = (memberId: string, role: ParticipantRole) =>
    run(
      () => updateMemberRole({ conversationId, userId: memberId, role }).unwrap(),
      "Could not change the role.",
    );

  const handleRemove = (memberId: string) =>
    run(
      () => removeGroupMember({ conversationId, userId: memberId }).unwrap(),
      "Could not remove the member.",
    );

  const handleConfirm = async () => {
    if (!pendingAction) return;
    const action = pendingAction;
    await run(async () => {
      if (action === "leave") await leaveGroup(conversationId).unwrap();
      else await deleteGroup(conversationId).unwrap();
      router.replace("/messages");
    }, CONFIRM_COPY[action].error);
    setPendingAction(null);
  };

  return (
    <>
      <div className="fixed inset-0 z-40 flex justify-end">
        <button
          type="button"
          aria-label="Close group info"
          onClick={onClose}
          className="absolute inset-0 bg-background/70"
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-label="Group info"
          className="relative flex h-dvh w-full flex-col bg-card sm:max-w-md sm:border-l sm:border-border"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3 sm:px-5">
            <h2 className="text-sm font-semibold text-foreground">
              Group info
            </h2>
            <button
              type="button"
              aria-label="Close group info"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-background hover:text-primary"
            >
              <FiX size={18} />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-5 sm:px-5">
            <div className="flex flex-col items-center gap-3 text-center">
              {isAdmin ? (
                <GroupAvatarPicker
                  src={conversation.avatarUrl}
                  alt={conversation.name ?? "Group picture"}
                  name={conversation.name}
                  disabled={isBusy}
                  onSelect={handleAvatarSelect}
                  onError={setError}
                />
              ) : (
                <GroupAvatar
                  src={conversation.avatarUrl}
                  name={conversation.name}
                  alt={conversation.name ?? "Group picture"}
                  size={72}
                />
              )}

              {isAdmin ? (
                <div className="flex w-full flex-col gap-2 sm:flex-row">
                  <label className="min-w-0 flex-1">
                    <span className="sr-only">Group name</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={60}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary/50 focus:outline-none"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={isBusy || !isNameChanged || !trimmedName}
                    onClick={handleSaveName}
                    className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground/80 hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Save name
                  </button>
                </div>
              ) : (
                <h3 className="w-full truncate text-base font-semibold text-foreground">
                  {conversation.name ?? "Group chat"}
                </h3>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted">
                <span>
                  {memberCount} {memberCount === 1 ? "member" : "members"}
                </span>
                <span className="flex items-center gap-1 rounded-full border border-border px-2 py-0.5">
                  {conversation.isPrivate ? (
                    <FiLock size={12} />
                  ) : (
                    <FiGlobe size={12} />
                  )}
                  {conversation.isPrivate ? "Private" : "Public"}
                </span>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-xs text-primary"
              >
                {error}
              </p>
            )}

            {isAdmin && (
              <section className="flex flex-col gap-2">
                <h3 className={sectionTitleClass}>Settings</h3>
                <div className="divide-y divide-border rounded-xl border border-border">
                  <SettingToggle
                    label="Only admins can add members"
                    description="Other members won't see the add members option."
                    checked={conversation.onlyAdminsCanAddMembers}
                    disabled={isBusy}
                    onChange={handleToggleAddPermission}
                  />
                  <SettingToggle
                    label="Private group"
                    description="Hidden from people who haven't joined."
                    checked={conversation.isPrivate}
                    disabled={isBusy}
                    onChange={handleToggleVisibility}
                  />
                </div>
              </section>
            )}

            <section className="flex flex-col gap-2">
              <h3 className={sectionTitleClass}>Members ({memberCount})</h3>
              <ul className="divide-y divide-border rounded-xl border border-border">
                {conversation.participants.map((member) => {
                  const isSelf = member.id === userId;
                  return (
                    <li
                      key={member.id}
                      className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5"
                    >
                      <div className="flex min-w-40 flex-1 items-center gap-3">
                        <ProfileAvatar
                          src={member.avatarUrl ?? ""}
                          alt={member.username}
                          size={36}
                        />
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          <p className="truncate text-sm text-foreground/90">
                            {member.username}
                            {isSelf && " (You)"}
                          </p>
                          {member.role === "ADMIN" && (
                            <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary">
                              Admin
                            </span>
                          )}
                        </div>
                      </div>
                      {isAdmin && !isSelf && (
                        <div className="flex shrink-0 gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleRoleChange(
                                member.id,
                                member.role === "ADMIN" ? "MEMBER" : "ADMIN",
                              )
                            }
                            className={smallButtonClass}
                          >
                            {member.role === "ADMIN"
                              ? "Remove admin"
                              : "Make admin"}
                          </button>
                          {member.role === "MEMBER" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleRemove(member.id)}
                              className={smallButtonClass}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>

            {canAddMembers && (
              <section className="flex flex-col gap-2">
                <h3 className={sectionTitleClass}>Add members</h3>
                <MemberPicker
                  selected={selected}
                  excludedIds={conversation.participants.map(
                    (member) => member.id,
                  )}
                  onToggle={handleToggleSelected}
                />
                {selected.length > 0 && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleAddMembers}
                    className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Add {selected.length}{" "}
                    {selected.length === 1 ? "member" : "members"}
                  </button>
                )}
              </section>
            )}
          </div>

          <div className="flex shrink-0 flex-col gap-2 border-t border-border bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:px-5">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setPendingAction("leave")}
              className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-primary hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
            >
              Leave group
            </button>
            {isAdmin && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setPendingAction("delete")}
                className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Delete group
              </button>
            )}
          </div>
        </div>
      </div>

      {pendingAction && (
        <ConfirmModal
          title={CONFIRM_COPY[pendingAction].title}
          description={CONFIRM_COPY[pendingAction].description}
          confirmLabel={CONFIRM_COPY[pendingAction].confirmLabel}
          isLoading={isBusy}
          onConfirm={handleConfirm}
          onCancel={() => setPendingAction(null)}
        />
      )}
    </>
  );
}
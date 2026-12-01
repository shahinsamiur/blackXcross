"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { FiMessageSquare } from "react-icons/fi";
import type { RootState } from "@/src/state/redux/store";
import { useCreateConversationMutation } from "@/src/state/redux/api/chat";

export default function MessageButton({
  participantId,
}: {
  participantId: string;
}) {
  const router = useRouter();
  const currentUserId = useSelector((state: RootState) => state.auth.user?.id);
  const [createConversation, { isLoading }] = useCreateConversationMutation();
  const [hasError, setHasError] = useState(false);

  if (participantId === currentUserId) return null;

  const handleClick = async () => {
    setHasError(false);
    try {
      const conversation = await createConversation({ participantId }).unwrap();
      router.push(`/messages/${conversation.id}`);
    } catch {
      setHasError(true);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isLoading}
        className="flex items-center justify-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FiMessageSquare size={16} />
        Message
      </button>
      {hasError && (
        <p className="text-xs text-primary">Could not start the conversation.</p>
      )}
    </div>
  );
}
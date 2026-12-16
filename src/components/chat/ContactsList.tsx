"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  useCreateConversationMutation,
  useGetContactsQuery,
} from "@/src/state/redux/api/chat";
import { getSocket } from "@/src/lib/socket";
import type { Contact } from "@/src/types/chat";
import ProfileAvatar from "@/src/components/ProfileAvatar";
import PresenceDot from "@/src/components/chat/PresenceDot";

interface ContactsListProps {
  onNavigate?: () => void;
  query?: string;
}

export default function ContactsList({
  onNavigate,
  query = "",
}: ContactsListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    data: contacts = [],
    isLoading,
    isError,
    refetch,
  } = useGetContactsQuery();
  const [createConversation, { isLoading: isOpening }] =
    useCreateConversationMutation();
  const [hasOpenError, setHasOpenError] = useState(false);

  useEffect(() => {
    const socket = getSocket();
    const handlePresenceChange = () => {
      refetch();
    };

    socket.on("presence:online", handlePresenceChange);
    socket.on("presence:offline", handlePresenceChange);
    return () => {
      socket.off("presence:online", handlePresenceChange);
      socket.off("presence:offline", handlePresenceChange);
    };
  }, [refetch]);

  const openChat = async (contact: Contact) => {
    setHasOpenError(false);
    try {
      const conversationId =
        contact.conversationId ??
        (await createConversation({ participantId: contact.id }).unwrap()).id;
      router.push(`/messages/${conversationId}`);
      onNavigate?.();
    } catch {
      setHasOpenError(true);
    }
  };

  if (isLoading) {
    return <p className="px-1 text-sm text-gray-500">Loading contacts...</p>;
  }

  if (isError) {
    return (
      <p className="px-1 text-sm text-gray-500">Couldn&apos;t load contacts.</p>
    );
  }

  if (contacts.length === 0) {
    return (
      <p className="px-1 text-sm text-gray-500">
        No contacts yet. Start a chat or follow someone.
      </p>
    );
  }

  const normalizedQuery = query.trim().toLowerCase();
  const visibleContacts = normalizedQuery
    ? contacts.filter((contact) =>
        contact.username.toLowerCase().includes(normalizedQuery),
      )
    : contacts;

  if (visibleContacts.length === 0) {
    return <p className="px-1 text-sm text-gray-500">No contacts found.</p>;
  }

  return (
    <>
      <ul className="flex w-full flex-col gap-1">
        {visibleContacts.map((contact) => {
          const isActive =
            contact.conversationId !== null &&
            pathname === `/messages/${contact.conversationId}`;
          return (
            <li key={contact.id} className="w-full">
              <button
                type="button"
                disabled={isOpening}
                onClick={() => openChat(contact)}
                className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors disabled:opacity-60 ${
                  isActive
                    ? "border-transparent border-l-primary bg-[linear-gradient(90deg,rgba(196,30,58,0.25),transparent)] text-red-400"
                    : "border-transparent text-gray-400 hover:bg-primary/10 hover:text-white"
                }`}
              >
                <ProfileAvatar
                  src={contact.avatarUrl ?? ""}
                  alt={contact.username}
                  size={28}
                />
                <span className="truncate">{contact.username}</span>
                <span className="ml-auto shrink-0">
                  <PresenceDot
                    userId={contact.id}
                    initialOnline={contact.isOnline}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {hasOpenError && (
        <p className="px-1 text-xs text-destructive">
          Couldn&apos;t open the chat. Please try again.
        </p>
      )}
    </>
  );
}
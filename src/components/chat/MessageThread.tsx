"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";
import { FiArrowLeft } from "react-icons/fi";
import type { RootState } from "@/src/state/redux/store";
import {
  useGetConversationsQuery,
  useGetMessagesQuery,
  useMarkMessageReadMutation,
} from "@/src/state/redux/api/chat";
import { useTypingIndicator } from "@/src/hooks";
import { formatMessageTime } from "@/src/utils/chat";
import ProfileAvatar from "../ProfileAvatar";
import { ImageLightbox } from "../case/ImageLightbox";
import ChatImage from "./ChatImage";
import PresenceDot from "./PresenceDot";
import MessageInput from "./MessageInput";

const DEFAULT_AVATAR = "/image/default-avatar.svg";

export default function MessageThread() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const userId = useSelector((state: RootState) => state.auth.user?.id);
  const { data: conversations = [] } = useGetConversationsQuery();
  const {
    data: messages = [],
    isLoading,
    isError,
  } = useGetMessagesQuery(conversationId);
  const [markMessageRead] = useMarkMessageReadMutation();
  const typingUserIds = useTypingIndicator(conversationId);
  const endRef = useRef<HTMLDivElement>(null);
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    filename: string;
  } | null>(null);

  const other = conversations
    .find((conversation) => conversation.id === conversationId)
    ?.participants.find((participant) => participant.id !== userId);

  const lastIncomingUnreadId = [...messages]
    .reverse()
    .find((message) => message.senderId !== userId && !message.readAt)?.id;
  const lastOwnMessage = [...messages]
    .reverse()
    .find((message) => message.senderId === userId);
  const isOtherTyping = typingUserIds.some((id) => id !== userId);

  useEffect(() => {
    if (lastIncomingUnreadId) markMessageRead(lastIncomingUnreadId);
  }, [lastIncomingUnreadId, markMessageRead]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isOtherTyping]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b border-border bg-card px-4 py-3">
        <Link
          href="/messages"
          aria-label="Back to conversations"
          className="text-muted hover:text-primary lg:hidden"
        >
          <FiArrowLeft size={18} />
        </Link>
        {other && (
          <Link
            href={`/members/${other.id}`}
            aria-label={`View ${other.username}'s profile`}
            className="group flex min-w-0 items-center gap-3"
          >
            <ProfileAvatar
              src={other.avatarUrl ?? DEFAULT_AVATAR}
              alt={other.username}
              size={36}
            />
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground/90 transition-colors group-hover:text-primary">
                {other.username}
              </h2>
              <PresenceDot
                key={other.id}
                userId={other.id}
                initialOnline={other.isOnline}
              />
            </div>
          </Link>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-4">
        {isLoading && <p className="text-sm text-muted">Loading messages...</p>}
        {isError && (
          <p className="text-sm text-muted">Could not load messages.</p>
        )}
        {!isLoading && !isError && messages.length === 0 && (
          <p className="text-sm text-muted">No messages yet. Say hello.</p>
        )}
        {messages.length > 0 && (
          <ul className="flex w-full flex-col gap-1">
            {messages.map((message, index) => {
              const isOwn = message.senderId === userId;
              const isSending = message.status === "sending";
              const imageUrl =
                message.messageType === "IMAGE" ? message.attachmentUrl : null;
              const nextMessage = messages[index + 1];
              const showTime =
                !nextMessage ||
                nextMessage.senderId !== message.senderId ||
                formatMessageTime(nextMessage.createdAt) !==
                  formatMessageTime(message.createdAt);

              return (
                <li
                  key={message.id}
                  className={`flex w-full ${showTime ? "mb-2" : ""}`}
                >
                  <div
                    className={`flex max-w-[80%] flex-col ${
                      isOwn ? "ml-auto items-end" : "mr-auto items-start"
                    }`}
                  >
                    <div
                      className={`overflow-hidden whitespace-pre-wrap wrap-break-word rounded-2xl text-sm ${
                        imageUrl ? "p-1" : "px-3.5 py-2"
                      } ${isSending ? "opacity-60" : ""} ${
                        isOwn
                          ? "rounded-br-sm bg-primary text-foreground"
                          : "rounded-bl-sm border border-border bg-card text-foreground/90"
                      }`}
                    >
                      {imageUrl && (
                        <button
                          type="button"
                          aria-label="View image"
                          onClick={() =>
                            setLightboxImage({
                              url: imageUrl,
                              filename: "Shared image",
                            })
                          }
                          className="block cursor-zoom-in"
                        >
                          <ChatImage
                            src={imageUrl}
                            alt="Shared image"
                            showPlaceholder={!isOwn}
                          />
                        </button>
                      )}
                      {message.content && (
                        <span
                          className={`block ${imageUrl ? "px-2.5 py-1.5" : ""}`}
                        >
                          {message.content}
                        </span>
                      )}
                    </div>
                    {showTime && (
                      <span className="mt-1 text-xs text-muted">
                        {isSending
                          ? "Sending…"
                          : formatMessageTime(message.createdAt)}
                        {message.id === lastOwnMessage?.id &&
                          message.readAt &&
                          " · Seen"}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {isOtherTyping && (
          <p className="mt-3 text-xs italic text-muted">
            {other?.username ?? "Someone"} is typing...
          </p>
        )}
        <div ref={endRef} />
      </div>

      <div className="shrink-0">
        <MessageInput key={conversationId} conversationId={conversationId} />
      </div>

      {lightboxImage && (
        <ImageLightbox
          image={lightboxImage}
          onClose={() => setLightboxImage(null)}
        />
      )}
    </div>
  );
}

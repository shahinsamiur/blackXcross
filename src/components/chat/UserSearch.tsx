"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { FiSearch } from "react-icons/fi";
import type { RootState } from "@/src/state/redux/store";
import {
  useCreateConversationMutation,
  useSearchChatUsersQuery,
} from "@/src/state/redux/api/chat";
import { useDebounce } from "@/src/hooks";
import ProfileAvatar from "../ProfileAvatar";

const MIN_QUERY_LENGTH = 2;
const SEARCH_DELAY_MS = 400;

export default function UserSearch() {
  const router = useRouter();
  const currentUserId = useSelector((state: RootState) => state.auth.user?.id);
  const [query, setQuery] = useState("");
  const [hasStartError, setHasStartError] = useState(false);
  const debouncedQuery = useDebounce(query.trim(), SEARCH_DELAY_MS);
  const isSearching = debouncedQuery.length >= MIN_QUERY_LENGTH;
  const {
    data: users = [],
    isFetching,
    isError,
  } = useSearchChatUsersQuery(debouncedQuery, { skip: !isSearching });
  const [createConversation, { isLoading: isStarting }] =
    useCreateConversationMutation();

  const results = users.filter((user) => user.id !== currentUserId);

  const handleSelect = async (participantId: string) => {
    setHasStartError(false);
    try {
      const conversation = await createConversation({ participantId }).unwrap();
      setQuery("");
      router.push(`/messages/${conversation.id}`);
    } catch {
      setHasStartError(true);
    }
  };

  return (
    <div className="flex flex-col gap-2 border-b border-border p-3">
      <label className="relative flex items-center">
        <span className="sr-only">Search members to message</span>
        <FiSearch
          className="pointer-events-none absolute left-3 text-muted"
          size={16}
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, username or email"
          className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted focus:border-primary/50 focus:outline-none"
        />
      </label>

      {hasStartError && (
        <p className="text-xs text-primary">Could not start the conversation.</p>
      )}

      {isSearching && (
        <ul className="flex flex-col">
          {isFetching && (
            <li className="px-1 py-2 text-xs text-muted">Searching...</li>
          )}
          {isError && !isFetching && (
            <li className="px-1 py-2 text-xs text-muted">Search failed.</li>
          )}
          {!isFetching && !isError && results.length === 0 && (
            <li className="px-1 py-2 text-xs text-muted">No users found.</li>
          )}
          {!isFetching &&
            results.map((user) => (
              <li key={user.id}>
                <button
                  type="button"
                  disabled={isStarting}
                  onClick={() => handleSelect(user.id)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ProfileAvatar
                    src={user.avatar ?? ""}
                    alt={user.name || user.username}
                    size={32}
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground/90">
                      {user.name || user.username}
                    </span>
                    {user.username && (
                      <span className="block truncate text-xs text-muted">
                        @{user.username}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
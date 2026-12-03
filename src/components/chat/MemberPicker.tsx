"use client";

import { useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import { useSearchChatUsersQuery } from "@/src/state/redux/api/chat";
import { useDebounce } from "@/src/hooks";
import type { ChatSearchUser } from "@/src/types/chat";
import ProfileAvatar from "../ProfileAvatar";

const MIN_QUERY_LENGTH = 2;
const SEARCH_DELAY_MS = 400;

interface MemberPickerProps {
  selected: ChatSearchUser[];
  excludedIds: string[];
  onToggle: (user: ChatSearchUser) => void;
}

export default function MemberPicker({
  selected,
  excludedIds,
  onToggle,
}: MemberPickerProps) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query.trim(), SEARCH_DELAY_MS);
  const isSearching = debouncedQuery.length >= MIN_QUERY_LENGTH;
  const {
    data: users = [],
    isFetching,
    isError,
  } = useSearchChatUsersQuery(debouncedQuery, { skip: !isSearching });

  const selectedIds = selected.map((user) => user.id);
  const results = users.filter(
    (user) => !excludedIds.includes(user.id) && !selectedIds.includes(user.id),
  );

  return (
    <div className="flex flex-col gap-2">
      {selected.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {selected.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                aria-label={`Remove ${user.name || user.username}`}
                onClick={() => onToggle(user)}
                className="flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs text-foreground/90 hover:text-primary"
              >
                {user.name || user.username}
                <FiX size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <label className="relative flex items-center">
        <span className="sr-only">Search members to add</span>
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
                  onClick={() => onToggle(user)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-background"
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
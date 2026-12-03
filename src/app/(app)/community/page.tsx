"use client";

import Link from "next/link";
import { useState } from "react";
import { useSelector } from "react-redux";
import { FiUsers, FiPlus } from "react-icons/fi";
import type { RootState } from "@/src/state/redux/store";
import ActivityFeed from "../../../components/ActivityFeed";
import TrendingTheories from "../../../components/TrendingTheories";
import ProfileAvatar from "../../../components/ProfileAvatar";
import CreateGroupModal from "../../../components/chat/CreateGroupModal";
import {
  useGetCommunityGroupsQuery,
  useJoinGroupMutation,
} from "../../../state/redux/api/chat";
import { useGetDashboardQuery } from "../../../state/redux/api/dashboard";
import { getApiErrorMessage } from "@/src/utils/chat";

const SkeletonGroupItem = () => (
  <li className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-5 animate-pulse">
    <div className="h-16 w-16 rounded-full bg-muted" />
    <div className="h-4 w-1/2 rounded bg-muted" />
    <div className="h-3 w-1/3 rounded bg-muted" />
  </li>
);

export default function CommunityPage() {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const {
    data: groups = [],
    isLoading: isGroupsLoading,
    isError: isGroupsError,
  } = useGetCommunityGroupsQuery(undefined, { skip: !isAuthenticated });
  const [joinGroup] = useJoinGroupMutation();
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [joinError, setJoinError] = useState("");
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);

  const { data: dashboardData, isLoading: isDashboardLoading } =
    useGetDashboardQuery();

  const handleJoin = async (groupId: string) => {
    setJoinError("");
    setJoiningId(groupId);
    try {
      await joinGroup(groupId).unwrap();
    } catch (err) {
      setJoinError(getApiErrorMessage(err, "Could not join the group."));
    } finally {
      setJoiningId(null);
    }
  };

  return (
    <div className="flex w-full flex-col gap-8 px-4 pb-10 sm:px-6 lg:px-8">
      <style>{`
        @keyframes community-reveal {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .community-reveal {
          animation: community-reveal 0.5s ease-out both;
        }
        @media (prefers-reduced-motion: reduce) {
          .community-reveal { animation: none; }
        }
      `}</style>

      <div className="community-reveal flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Community Hub
        </h1>
        <p className="text-sm text-foreground/60">
          Latest activity, theories, and groups from fellow investigators.
        </p>
      </div>

      <div className="community-reveal grid w-full grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <ActivityFeed
            activities={dashboardData?.recentActivity || []}
            isLoading={isDashboardLoading}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <TrendingTheories
            theories={dashboardData?.trendingTheories || []}
            isLoading={isDashboardLoading}
          />
        </div>
      </div>

      <div className="border-t border-border" />

      <section className="community-reveal flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FiUsers size={18} className="text-muted" />
            <h2 className="text-sm font-semibold tracking-widest text-muted uppercase">
              Groups
            </h2>
          </div>
          {isAuthenticated && (
            <button
              type="button"
              aria-label="Create group"
              onClick={() => setIsCreatingGroup(true)}
              className="flex items-center gap-1.5 rounded-full border border-transparent px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:border-primary/40 hover:bg-primary/10"
            >
              <FiPlus size={16} />
              New Group
            </button>
          )}
        </div>

        {joinError && <p className="text-xs text-primary">{joinError}</p>}

        <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {!isAuthenticated ? (
            <li className="col-span-full flex items-center justify-center rounded-lg border border-border bg-card p-4 text-sm text-muted">
              Log in to see and join groups.
            </li>
          ) : isGroupsLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <SkeletonGroupItem key={i} />
            ))
          ) : isGroupsError ? (
            <li className="col-span-full flex items-center justify-center rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
              Failed to load groups. Please try again later.
            </li>
          ) : groups.length > 0 ? (
            groups.map((group) => (
              <li
                key={group.id}
                className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-black/20"
              >
                <ProfileAvatar
                  src={group.avatarUrl ?? ""}
                  alt={group.name}
                  size={64}
                />
                <div className="flex w-full min-w-0 flex-col gap-1">
                  <h3 className="truncate text-sm font-semibold text-foreground/90">
                    {group.name}
                  </h3>
                  <p className="text-xs text-foreground/50">
                    {group.memberCount}{" "}
                    {group.memberCount === 1 ? "member" : "members"} ·{" "}
                    {group.isPrivate ? "Private" : "Public"}
                  </p>
                </div>
                {group.isMember ? (
                  <Link
                    href={`/messages/${group.id}`}
                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground/80 hover:border-primary/40 hover:text-primary"
                  >
                    Check Inbox
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={joiningId === group.id}
                    onClick={() => handleJoin(group.id)}
                    className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {joiningId === group.id ? "Joining..." : "Join Now"}
                  </button>
                )}
              </li>
            ))
          ) : (
            <li className="col-span-full flex items-center justify-center rounded-lg border border-border bg-card p-4 text-sm text-muted">
              No groups found.
            </li>
          )}
        </ul>
      </section>

      {isCreatingGroup && (
        <CreateGroupModal onClose={() => setIsCreatingGroup(false)} />
      )}
    </div>
  );
}

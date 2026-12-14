"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import {
  FiMapPin,
  FiGlobe,
  FiCalendar,
  FiFileText,
  FiAtSign,
  FiUserPlus,
  FiUserCheck,
} from "react-icons/fi";
import CaseCard from "../../../../components/CaseCard";
import ProfileAvatar from "../../../../components/ProfileAvatar";
import MessageButton from "../../../../components/chat/MessageButton";
import type { RootState } from "../../../../state/redux/store";
import { resolveAvatar } from "../../../../utils/avatar";
import {
  useGetUserQuery,
  useGetUserCasesQuery,
  useGetUserFollowersQuery,
  useGetUserFollowingQuery,
  useFollowUserMutation,
  useUnfollowUserMutation,
} from "../../../../state/redux/api/users";

function ProfileDetail({
  icon,
  label,
  value,
  href,
  isEmpty,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  isEmpty?: boolean;
}) {
  const baseClass =
    "group flex w-full min-w-0 items-center justify-start gap-3 self-stretch justify-self-stretch rounded-lg border border-border bg-background/40 p-3 text-left";

  const content = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start text-left">
        <span className="block text-[10px] leading-none font-semibold tracking-widest text-muted uppercase">
          {label}
        </span>
        <span
          className={`mt-1 block w-full truncate text-left text-sm leading-normal font-normal ${
            isEmpty ? "text-muted" : "text-foreground/90"
          }`}
        >
          {value}
        </span>
      </span>
    </>
  );

  if (!href) {
    return <div className={baseClass}>{content}</div>;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${baseClass} transition-colors hover:border-primary/40 hover:bg-primary/5`}
    >
      {content}
    </a>
  );
}

function StatItem({
  label,
  value,
  isLoading,
}: {
  label: string;
  value: number;
  isLoading: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border border-border bg-background/40 px-3 py-4 text-center">
      <span className="text-xl font-semibold text-foreground sm:text-2xl">
        {isLoading ? "–" : value}
      </span>
      <span className="text-[10px] font-semibold tracking-widest text-muted uppercase">
        {label}
      </span>
    </div>
  );
}

export default function MemberProfilePage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { user: authUser, isAuthenticated } = useSelector(
    (state: RootState) => state.auth,
  );
  const authUserId = authUser?.id;
  const isOwnProfile = !!authUserId && authUserId === id;

  const {
    data: user,
    isLoading: isUserLoading,
    isError,
  } = useGetUserQuery(id, { skip: isOwnProfile });
  const { data: casesData, isLoading: isCasesLoading } = useGetUserCasesQuery(
    id,
    { skip: isOwnProfile },
  );
  const { data: followers = [], isLoading: isFollowersLoading } =
    useGetUserFollowersQuery(id, { skip: isOwnProfile });
  const { data: following = [], isLoading: isFollowingLoading } =
    useGetUserFollowingQuery(id, { skip: isOwnProfile });
  const [followUser, { isLoading: isFollowing }] = useFollowUserMutation();
  const [unfollowUser, { isLoading: isUnfollowing }] =
    useUnfollowUserMutation();

  useEffect(() => {
    if (isOwnProfile) router.replace("/my-dossier");
  }, [isOwnProfile, router]);

  if (isOwnProfile) return null;

  if (isUserLoading) {
    return (
      <div className="flex w-full animate-pulse flex-col gap-6 px-4 pb-8 sm:px-6 lg:px-8">
        <div className="h-28 w-full rounded-xl bg-border" />
        <div className="h-24 w-full rounded-xl bg-border" />
        <div className="h-40 w-full rounded-xl bg-border" />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="flex w-full flex-col items-center gap-3 px-4 py-16 text-center sm:px-6 lg:px-8">
        <p className="text-sm text-muted">
          Member not found. They may have deleted their account or the link is
          incorrect.
        </p>
        <button
          type="button"
          onClick={() => router.push("/members")}
          className="text-sm font-semibold text-primary hover:opacity-80"
        >
          Back to Members
        </button>
      </div>
    );
  }

  const publishedCases = (casesData || []).filter(
    (caseFile) => caseFile.publishState === "PUBLISHED",
  );
  const isFollowedByMe = followers.some(
    (follower) => follower.id === authUserId,
  );
  const isFollowBusy = isFollowing || isUnfollowing;

  const handleFollowToggle = async () => {
    try {
      if (isFollowedByMe) {
        await unfollowUser(user.id).unwrap();
      } else {
        await followUser(user.id).unwrap();
      }
    } catch {
      alert("Could not update follow status. Please try again.");
    }
  };

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-6 px-4 pb-8 sm:px-6 lg:px-8">
      <section className="flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <ProfileAvatar
            src={resolveAvatar(user.avatar)}
            alt={user.name || "Member"}
            size={72}
          />
          <div className="flex min-w-0 flex-col items-start gap-1.5">
            <h1 className="max-w-full truncate text-lg font-semibold text-foreground sm:text-2xl">
              {user.name || "Unnamed Investigator"}
            </h1>
            {user.username && (
              <span className="text-sm text-muted">@{user.username}</span>
            )}
            {user.title && (
              <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary">
                {user.title}
              </span>
            )}
          </div>
        </div>
        {isAuthenticated && (
          <div className="flex flex-col gap-2 sm:shrink-0 sm:flex-row">
            <button
              type="button"
              onClick={handleFollowToggle}
              disabled={isFollowBusy || isFollowersLoading}
              className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
                isFollowedByMe
                  ? "border-border text-foreground/80 hover:border-primary/40 hover:text-primary"
                  : "border-primary bg-primary text-foreground hover:opacity-90"
              }`}
            >
              {isFollowedByMe ? (
                <FiUserCheck size={16} />
              ) : (
                <FiUserPlus size={16} />
              )}
              {isFollowedByMe ? "Following" : "Follow"}
            </button>
            <MessageButton participantId={user.id} />
          </div>
        )}
      </section>

      <section className="grid grid-cols-3 gap-3">
        <StatItem
          label="Case Files"
          value={publishedCases.length}
          isLoading={isCasesLoading}
        />
        <StatItem
          label="Followers"
          value={followers.length}
          isLoading={isFollowersLoading}
        />
        <StatItem
          label="Following"
          value={following.length}
          isLoading={isFollowingLoading}
        />
      </section>

      <section className="flex min-w-0 flex-col gap-5 rounded-xl border border-border bg-card p-4 sm:p-6">
        <h2 className="text-sm font-semibold tracking-widest text-muted uppercase">
          About
        </h2>
        <p
          className={`border-l-2 border-primary/40 pl-4 text-sm leading-relaxed ${
            user.bio ? "text-foreground/80" : "text-muted"
          }`}
        >
          {user.bio || "This investigator hasn't written a bio yet."}
        </p>
        <div className="grid grid-cols-1 items-stretch justify-items-stretch gap-3 text-left sm:grid-cols-2">
          <ProfileDetail
            icon={<FiAtSign size={16} />}
            label="Username"
            value={user.username ? `@${user.username}` : "Not set"}
            isEmpty={!user.username}
          />
          <ProfileDetail
            icon={<FiMapPin size={16} />}
            label="Location"
            value={user.location || "Not provided"}
            isEmpty={!user.location}
          />
          <ProfileDetail
            icon={<FiGlobe size={16} />}
            label="Website"
            value={
              user.website
                ? user.website.replace(/^https?:\/\//, "")
                : "Not provided"
            }
            href={user.website || undefined}
            isEmpty={!user.website}
          />
          <ProfileDetail
            icon={<FiCalendar size={16} />}
            label="Joined"
            value={new Date(user.createdAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          />
        </div>
      </section>

      <section className="flex min-w-0 flex-col gap-4">
        <div className="flex items-center gap-2">
          <FiFileText size={18} className="shrink-0 text-muted" />
          <h2 className="text-sm font-semibold tracking-widest text-muted uppercase">
            Case Files
          </h2>
        </div>
        {isCasesLoading ? (
          <p className="text-sm text-muted">Loading case files...</p>
        ) : publishedCases.length > 0 ? (
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {publishedCases.map((caseFile) => (
              <div
                key={caseFile.id}
                className="min-w-0 *:h-full *:w-full *:max-w-full"
              >
                <CaseCard caseFile={caseFile} />
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-border bg-card p-6 text-sm text-muted">
            No published case files yet.
          </p>
        )}
      </section>
    </div>
  );
}

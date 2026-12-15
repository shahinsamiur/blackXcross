"use client";

import Link from "next/link";
import { useSelector } from "react-redux";
import {
  FiEdit3,
  FiUsers,
  FiFileText,
  FiMapPin,
  FiGlobe,
  FiMail,
  FiCalendar,
} from "react-icons/fi";
import CaseCard from "../../../components/CaseCard";
import ProfileAvatar from "../../../components/ProfileAvatar";
import type { RootState } from "../../../state/redux/store";
import { resolveAvatar } from "../../../utils/avatar";
import {
  useGetUserQuery,
  useGetUserCasesQuery,
} from "../../../state/redux/api/users";
import { useGetConversationsQuery } from "../../../state/redux/api/chat";

const SkeletonCaseCard = () => (
  <div className="flex w-full min-w-0 animate-pulse flex-col gap-6 rounded-xl border border-border bg-card p-4 sm:gap-8 sm:p-5">
    <div className="flex items-center justify-between gap-2">
      <div className="h-5 w-20 rounded-md bg-muted" />
      <div className="h-4 w-12 rounded bg-muted" />
    </div>
    <div className="flex flex-col gap-4">
      <div className="h-6 w-3/4 rounded bg-muted" />
      <div className="h-4 w-full rounded bg-muted" />
      <div className="h-4 w-5/6 rounded bg-muted" />
    </div>
    <div className="mt-auto flex items-center justify-between gap-2 pt-2">
      <div className="h-5 w-20 rounded bg-muted" />
      <div className="h-4 w-16 rounded bg-muted" />
    </div>
  </div>
);

function avatarSrc(
  user:
    | {
        avatar?: string | null;
        avatarUrl?: string | null;
        image?: string | null;
        profileImage?: string | null;
      }
    | undefined,
) {
  const src =
    user?.avatar || user?.avatarUrl || user?.image || user?.profileImage || "";
  return src.trim();
}

function ProfileDetail({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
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
        <span className="mt-1 block w-full truncate text-left text-sm leading-normal font-normal text-foreground/90">
          {value}
        </span>
      </span>
    </>
  );

  if (!href) {
    return <div className={baseClass}>{content}</div>;
  }

  const isExternal = href.startsWith("http");

  return (
    <a
      href={href}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`${baseClass} transition-colors hover:border-primary/40 hover:bg-primary/5`}
    >
      {content}
    </a>
  );
}

export default function DossierPage() {
  const userId = useSelector((state: RootState) => state.auth?.user?.id);
  const userEmail = useSelector((state: RootState) => state.auth?.user?.email);

  const { data: user, isLoading: isUserLoading } = useGetUserQuery(
    userId as string,
    { skip: !userId },
  );
  const { data: casesData, isLoading: isCasesLoading } = useGetUserCasesQuery(
    userId as string,
    { skip: !userId },
  );

  const myCaseFiles = casesData || [];
  const photo = avatarSrc(user);
  const {
    data: conversations = [],
    isLoading: isGroupsLoading,
    isError: isGroupsError,
  } = useGetConversationsQuery(undefined, { skip: !userId });
  const myGroups = conversations.filter(
    (conversation) => conversation.type === "GROUP",
  );
  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-6 px-4 pb-8 sm:px-6 lg:px-8">
      <section className="flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          {isUserLoading ? (
            <div className="h-14 w-14 shrink-0 animate-pulse rounded-full bg-muted sm:h-16 sm:w-16" />
          ) : (
            <ProfileAvatar
              key={photo || "no-avatar"}
              src={resolveAvatar(photo)}
              alt={user?.username || "Your profile"}
              size={64}
            />
          )}
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="truncate text-lg font-semibold text-foreground sm:text-2xl">
              {isUserLoading ? (
                <span className="block h-6 w-32 animate-pulse rounded bg-muted" />
              ) : (
                "My Dossier"
              )}
            </h1>
            <p className="text-sm text-muted">
              {myCaseFiles.length} case{" "}
              {myCaseFiles.length === 1 ? "file" : "files"}
            </p>
          </div>
        </div>
        <Link
          href="/dossier/edit"
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary hover:bg-primary/20 sm:w-auto sm:shrink-0"
        >
          <FiEdit3 size={16} />
          Edit Dossier
        </Link>
      </section>

      <section className="flex min-w-0 flex-col gap-5 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/30 sm:p-6">
        {isUserLoading ? (
          <div className="flex animate-pulse flex-col gap-3">
            <div className="h-6 w-48 rounded bg-muted" />
            <div className="h-4 w-32 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
            <div className="h-4 w-3/4 rounded bg-muted" />
          </div>
        ) : (
          <>
            <div className="flex min-w-0 flex-col items-start gap-2">
              <h2 className="max-w-full truncate text-xl font-semibold text-foreground sm:text-2xl">
                {user?.name || "Unnamed Investigator"}
              </h2>
              {user?.title && (
                <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary">
                  {user.title}
                </span>
              )}
            </div>

            {user?.bio && (
              <p className="border-l-2 border-primary/40 pl-4 text-sm leading-relaxed text-foreground/80">
                {user.bio}
              </p>
            )}

            <div className="grid grid-cols-1 items-stretch justify-items-stretch gap-3 text-left sm:grid-cols-2">
              {user?.location && (
                <ProfileDetail
                  icon={<FiMapPin size={16} />}
                  label="Location"
                  value={user.location}
                />
              )}
              {user?.website && (
                <ProfileDetail
                  icon={<FiGlobe size={16} />}
                  label="Website"
                  value={user.website.replace(/^https?:\/\//, "")}
                  href={user.website}
                />
              )}
              {userEmail && (
                <ProfileDetail
                  icon={<FiMail size={16} />}
                  label="Email"
                  value={userEmail}
                  href={`mailto:${userEmail}`}
                />
              )}
              {user?.createdAt && (
                <ProfileDetail
                  icon={<FiCalendar size={16} />}
                  label="Joined"
                  value={new Date(user.createdAt).toLocaleDateString(
                    undefined,
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    },
                  )}
                />
              )}
            </div>
          </>
        )}
      </section>

      <section className="flex min-w-0 flex-col gap-4">
        <div className="flex items-center gap-2">
          <FiFileText size={18} className="shrink-0 text-muted" />
          <h2 className="text-sm font-semibold tracking-widest text-muted uppercase">
            My Case Files
          </h2>
        </div>
        {isCasesLoading ? (
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCaseCard key={i} />
            ))}
          </div>
        ) : myCaseFiles.length > 0 ? (
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {myCaseFiles.map((caseFile) => (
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
            No case files yet.
          </p>
        )}
      </section>

      <section className="flex min-w-0 flex-col gap-3">
        <div className="flex items-center gap-2">
          <FiUsers size={18} className="shrink-0 text-muted" />
          <h2 className="text-sm font-semibold tracking-widest text-muted uppercase">
            My Groups
          </h2>
        </div>
        {isGroupsLoading ? (
          <p className="rounded-lg border border-border bg-card px-4 py-6 text-sm text-muted">
            Loading groups...
          </p>
        ) : isGroupsError ? (
          <p className="rounded-lg border border-border bg-card px-4 py-6 text-sm text-muted">
            Couldn&apos;t load your groups.
          </p>
        ) : myGroups.length > 0 ? (
          <ul className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {myGroups.map((group) => (
              <li
                key={group.id}
                className="w-full min-w-0 justify-self-stretch"
              >
                <Link
                  href={`/messages/${group.id}`}
                  className="group flex h-full w-full flex-col items-center gap-3 rounded-xl border border-border bg-card p-5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-black/20"
                >
                  <ProfileAvatar
                    src={group.avatarUrl ?? ""}
                    alt={group.name ?? "Group"}
                    size={72}
                  />
                  <span className="flex w-full min-w-0 flex-col gap-1">
                    <span className="truncate text-base font-semibold text-foreground">
                      {group.name ?? "Group chat"}
                    </span>
                    <span className="text-xs text-foreground/50">
                      {group.participants.length}{" "}
                      {group.participants.length === 1 ? "member" : "members"} ·{" "}
                      {group.isPrivate ? "Private" : "Public"}
                    </span>
                  </span>
                  <span className="mt-auto rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground/80 transition-colors group-hover:border-primary/40 group-hover:text-primary">
                    Check Inbox
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-border bg-card px-4 py-6 text-sm text-muted">
            You haven&apos;t joined any groups yet.
            <Link
              href="/community"
              className="font-medium text-primary hover:opacity-80"
            >
              Browse the community
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}

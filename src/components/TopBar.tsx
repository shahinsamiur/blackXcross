"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/src/state/redux/store";
import { logout } from "@/src/state/redux/slices/authSlice";
import { useLogoutMutation } from "@/src/state/redux/api/auth";
import {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/src/state/redux/api/notifications";
import Image from "next/image";
import {
  FiBell,
  FiMail,
  FiChevronDown,
  FiUser,
  FiSettings,
  FiLogOut,
  FiLogIn,
} from "react-icons/fi";
import GrungeOverlay from "./GrungeOverlay";
import ProfileAvatar from "./ProfileAvatar";
import NotificationRow from "./notifications/NotificationRow";
import type { NotificationItem } from "@/src/types/notification";

const RECENT_NOTIFICATIONS_LIMIT = 5;

function IconBadge({ count }: { count: number }) {
  if (!count) return null;
  return (
    <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#9b1b30] px-1 text-[11px] font-semibold text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

const MESSAGE_COUNT = 0;
const NOT_AVAILABLE_LABEL = "This functionality is not available yet";

type OpenMenu = "notifications" | "messages" | "profile" | null;

function DropdownPanel({
  title,
  footerHref,
  footerLabel,
  children,
}: {
  title: string;
  footerHref?: string;
  footerLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="absolute right-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] max-h-[calc(100vh-100px)] overflow-hidden rounded-xl border border-border bg-card shadow-xl flex flex-col">
      <div className="flex items-center justify-between border-b border-border px-4 py-3 shrink-0">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <div className="overflow-y-auto flex-1">{children}</div>
      {footerHref && footerLabel && (
        <Link
          href={footerHref}
          className="block border-t border-border px-4 py-2.5 text-center text-xs font-semibold text-primary hover:bg-background shrink-0"
        >
          {footerLabel}
        </Link>
      )}
    </div>
  );
}

function EmptyDropdownState({ label }: { label: string }) {
  return (
    <div className="px-4 py-8 text-center text-xs text-muted">{label}</div>
  );
}

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const isMessagesPage = pathname.startsWith("/messages");
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector(
    (state: RootState) => state.auth,
  );
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [logoutMutation] = useLogoutMutation();
  const { data: unread } = useGetUnreadCountQuery(undefined, {
    skip: !isAuthenticated,
  });
  const { data: recent } = useGetNotificationsQuery(
    { page: 1, limit: RECENT_NOTIFICATIONS_LIMIT },
    { skip: !isAuthenticated || openMenu !== "notifications" },
  );
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  const unreadNotifications = unread?.count ?? 0;
  const recentNotifications = recent?.items ?? [];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const toggleMenu = (menu: OpenMenu) => {
    setOpenMenu((current) => (current === menu ? null : menu));
  };
  const handleOpenNotification = (notification: NotificationItem) => {
    if (!notification.isRead) markRead(notification.id);
    setOpenMenu(null);
  };
  const handleLogout = async () => {
    try {
      await logoutMutation().unwrap();
    } catch (error) {
      console.error("Logout failed", error);
    } finally {
      dispatch(logout());
      router.push("/");
    }
  };
  return (
    <header
      className={`relative bg-background flex-1 ${
        isMessagesPage ? "border-b border-border" : ""
      }`}
    >
      <GrungeOverlay />
      <div
        className={`relative flex flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-start lg:px-10 ${
          isMessagesPage
            ? "py-3 lg:justify-end"
            : "py-6 sm:py-8 lg:justify-between"
        }`}
      >
        <div
          ref={containerRef}
          className="relative sm:static flex items-center justify-end gap-3 lg:order-2 lg:shrink-0"
        >
          {isAuthenticated && (
            <div className="static sm:relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => toggleMenu("notifications")}
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-gray-400 hover:text-white sm:h-10 sm:w-10 cursor-pointer"
              >
                <FiBell size={16} className="sm:hidden" />
                <FiBell size={18} className="hidden sm:block" />
                <IconBadge count={unreadNotifications} />
              </button>

              {openMenu === "notifications" && (
                <DropdownPanel
                  title="Notifications"
                  footerHref="/notifications"
                  footerLabel="View all notifications"
                >
                  {unreadNotifications > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllRead()}
                      className="w-full cursor-pointer border-b border-border px-4 py-2 text-right text-xs font-medium text-primary hover:bg-background"
                    >
                      Mark all as read
                    </button>
                  )}
                  {recentNotifications.length === 0 ? (
                    <EmptyDropdownState label="You're all caught up." />
                  ) : (
                    <ul className="flex flex-col gap-2 p-2">
                      {recentNotifications.map((notification) => (
                        <li key={notification.id}>
                          <NotificationRow
                            notification={notification}
                            onOpen={handleOpenNotification}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </DropdownPanel>
              )}
            </div>
          )}
          {isAuthenticated && (
            <div className="static sm:relative">
              <button
                type="button"
                aria-label="Messages"
                onClick={() => toggleMenu("messages")}
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-gray-400 hover:text-white sm:h-10 sm:w-10 cursor-pointer"
              >
                <FiMail size={16} className="sm:hidden" />
                <FiMail size={18} className="hidden sm:block" />
                <IconBadge count={MESSAGE_COUNT} />
              </button>
              {openMenu === "messages" && (
                <DropdownPanel
                  title="Messages"
                  footerHref="/notifications"
                  footerLabel="View all messages"
                >
                  <EmptyDropdownState label={NOT_AVAILABLE_LABEL} />
                </DropdownPanel>
              )}
            </div>
          )}
          <div className="relative">
            {!isAuthenticated ? (
              <Link
                href="/auth/login"
                className="flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-sm font-medium text-primary hover:bg-primary/20 cursor-pointer"
              >
                <FiLogIn size={16} />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => toggleMenu("profile")}
                  className="flex items-center gap-1.5 text-gray-400 hover:text-white cursor-pointer"
                >
                  {user?.avatarUrl ? (
                    <ProfileAvatar
                      src={user.avatarUrl}
                      alt={user.username || "Profile"}
                      size={40}
                    />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground/80">
                      <FiUser size={20} />
                    </span>
                  )}
                  <FiChevronDown size={16} />
                </button>
                {openMenu === "profile" && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-[min(16rem,calc(100vw-2rem))] max-h-[calc(100vh-100px)] overflow-hidden rounded-xl border border-border bg-card shadow-xl">
                    <ul className="py-1">
                      <li>
                        <Link
                          href="/my-dossier"
                          className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-foreground/80 hover:bg-background hover:text-primary"
                        >
                          <FiUser size={16} />
                          View Profile
                        </Link>
                      </li>
                      <li>
                        <button
                          type="button"
                          className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-foreground/80 hover:bg-background hover:text-primary"
                        >
                          <FiSettings size={16} />
                          Settings
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 border-t border-border px-4 py-2.5 text-left text-sm text-primary hover:bg-background cursor-pointer"
                        >
                          <FiLogOut size={16} />
                          Log Out
                        </button>
                      </li>
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        {!isMessagesPage && (
          <div className="flex min-w-0 flex-col gap-2 lg:order-1 w-full">
            <div className="flex min-w-0 flex-wrap items-center justify-center gap-2 sm:gap-4  w-full">
              <Image
                src="/image/logo.png"
                alt="BLACK×CROSS"
                className="h-24 w-auto object-contain xs:h-28 sm:h-32 md:h-36 lg:h-44"
                width={1000}
                height={800}
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
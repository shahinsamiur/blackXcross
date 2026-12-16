"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/src/state/redux/store";
import { useGetConversationsQuery } from "@/src/state/redux/api/chat";
import {
  FiMenu,
  FiX,
  FiHome,
  FiCalendar,
  FiUsers,
  FiUser,
  FiPlus,
  FiSearch,
  FiMessageSquare,
} from "react-icons/fi";
import { IoBriefcaseSharp } from "react-icons/io5";
import { sidebarNav } from "../_mock/blackxcross";
import RequireAuthModal from "@/src/components/ui/RequireAuthModal";
import CreateGroupModal from "@/src/components/chat/CreateGroupModal";
import GroupAvatar from "@/src/components/GroupAvatar";
import ContactsList from "@/src/components/chat/ContactsList";
import BrandLogo from "@/src/components/ui/BrandLogo";
const navIcons = {
  home: FiHome,
  archives: FiCalendar,
  "community-hub": FiUsers,
  messages: FiMessageSquare,
  "my-dossier": FiUser,
  case: IoBriefcaseSharp,
};

interface SidebarContentProps {
  onNavigate?: () => void;
}

function SidebarContent({ onNavigate }: SidebarContentProps) {
  const pathname = usePathname();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { data: conversations = [] } = useGetConversationsQuery(undefined, {
    skip: !isAuthenticated,
  });
  const unreadMessages = conversations.reduce(
    (total, conversation) => total + conversation.unreadCount,
    0,
  );
  const groups = conversations.filter(
    (conversation) => conversation.type === "GROUP",
  );
  const [authModalTarget, setAuthModalTarget] = useState<string | null>(null);
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [contactQuery, setContactQuery] = useState("");
  const handleNavClick = (e: React.MouseEvent, href: string) => {
    if (!isAuthenticated) {
      e.preventDefault();
      setAuthModalTarget(href);
      return;
    }
    onNavigate?.();
  };
  const handleCreateGroupClick = () => {
    if (!isAuthenticated) {
      setAuthModalTarget("/messages");
      return;
    }
    setIsCreatingGroup(true);
  };

  return (
    <div className="sidebar-scroll flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-6 py-6">
      <nav className="flex flex-col gap-1">
        {sidebarNav.map((item) => {
          const Icon = navIcons[item.id as keyof typeof navIcons];
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "border-transparent border-l-primary bg-[linear-gradient(90deg,rgba(196,30,58,0.25),transparent)] text-red-400"
                  : "border-transparent text-gray-400 hover:bg-primary/10 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {item.label}
              {item.id === "messages" && unreadMessages > 0 && (
                <span className="ml-auto flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-foreground">
                  {unreadMessages > 99 ? "99+" : unreadMessages}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold tracking-widest text-muted uppercase">
            My Groups
          </h2>
          <button
            type="button"
            aria-label="Create group"
            onClick={handleCreateGroupClick}
            className="text-muted hover:text-primary"
          >
            <FiPlus size={16} />
          </button>
        </div>
        {groups.length === 0 ? (
          <p className="px-1 text-sm text-gray-500">
            {isAuthenticated
              ? "You haven't joined any groups yet."
              : "Log in to see your groups."}
          </p>
        ) : (
          <ul className="flex w-full flex-col gap-1">
            {groups.map((group) => {
              const href = `/messages/${group.id}`;
              const isActive = pathname === href;
              return (
                <li key={group.id} className="w-full">
                  <Link
                    href={href}
                    onClick={onNavigate}
                    className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "border-transparent border-l-primary bg-[linear-gradient(90deg,rgba(196,30,58,0.25),transparent)] text-red-400"
                        : "border-transparent text-gray-400 hover:bg-primary/10 hover:text-white"
                    }`}
                  >
                    <GroupAvatar
                      src={group.avatarUrl}
                      name={group.name}
                      alt={group.name ?? "Group"}
                      size={28}
                    />
                    <span className="truncate">
                      {group.name ?? "Group chat"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <label className="relative flex items-center">
          <FiSearch
            className="pointer-events-none absolute left-3 text-muted"
            size={16}
          />
          <input
            type="text"
            value={contactQuery}
            onChange={(e) => setContactQuery(e.target.value)}
            placeholder="Find Contacts"
            disabled={!isAuthenticated}
            className="w-full rounded-lg border border-border bg-[#1a1a1a] py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-gray-600 focus:border-primary/50 focus:outline-none disabled:cursor-not-allowed disabled:text-gray-500"
          />
        </label>
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold tracking-widest text-muted uppercase">
            My Contacts
          </h2>
          <Link
            href="/messages"
            aria-label="Add contact"
            onClick={(e) => handleNavClick(e, "/messages")}
            className="text-muted hover:text-primary"
          >
            <FiPlus size={16} />
          </Link>
        </div>
        {isAuthenticated ? (
          <ContactsList onNavigate={onNavigate} query={contactQuery} />
        ) : (
          <p className="px-1 text-sm text-gray-500">
            Log in to see your contacts.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={handleCreateGroupClick}
        className="flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground/80 hover:border-primary/40 hover:text-primary"
      >
        <FiPlus size={16} />
        Start New Group
      </button>

      <div className="mt-auto rounded-lg border border-[#3d0a12]/20 bg-card p-5">
        <p className="text-sm italic leading-relaxed text-gray-500">
          &ldquo;The truth is out there. The cases are here.&rdquo;
        </p>
        <p className="mt-2 text-xs text-[#9b1b30]">— BLACK×CROSS</p>
      </div>

      {authModalTarget && (
        <RequireAuthModal
          isOpen={true}
          onClose={() => setAuthModalTarget(null)}
          targetPath={authModalTarget}
        />
      )}

      {isCreatingGroup && (
        <CreateGroupModal onClose={() => setIsCreatingGroup(false)} />
      )}
    </div>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
  }

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      <div className="flex h-16 items-center gap-3 border-b border-[#3d0a12]/30 px-4 sm:px-6 lg:hidden">
        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setMobileOpen((v) => !v)}
          className="text-foreground"
        >
          {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
        <BrandLogo className="h-10 w-auto" />
      </div>

      <aside className="hidden w-64 shrink-0 border-r border-[#3d0a12]/40 bg-card lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col xl:w-72">
        <div className="flex h-20 items-center gap-3 border-b border-[#3d0a12]/30 px-6">
          <BrandLogo className="h-14 w-auto" />
        </div>
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/60"
            onClick={closeMobile}
          />
          <aside className="relative z-50 flex h-full w-[85%] max-w-xs flex-col border-r border-[#3d0a12]/40 bg-card sm:w-80 md:w-96">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#3d0a12]/30 px-4 sm:h-20 sm:px-6">
              <BrandLogo className="h-10 w-auto" />
              <button
                type="button"
                aria-label="Close navigation"
                onClick={closeMobile}
                className="flex h-9 w-9 items-center justify-center rounded-full text-foreground/80 hover:bg-card hover:text-primary"
              >
                <FiX size={20} />
              </button>
            </div>
            <SidebarContent onNavigate={closeMobile} />
          </aside>
        </div>
      )}
    </>
  );
}

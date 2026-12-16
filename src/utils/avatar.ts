export const DEFAULT_AVATAR = "/image/default-avatar.svg";

export const resolveAvatar = (src?: string | null): string =>
  src?.trim() || DEFAULT_AVATAR;

const GROUP_AVATAR_COLORS = [
  "bg-primary text-foreground",
  "bg-success text-background",
  "bg-warning text-background",
  "bg-danger text-foreground",
] as const;

export const hasAvatarImage = (src?: string | null): src is string =>
  Boolean(src?.trim()) && src !== DEFAULT_AVATAR;

export const getGroupInitial = (name?: string | null): string =>
  Array.from(name?.trim() ?? "")[0]?.toUpperCase() ?? "?";

export const getGroupAvatarColor = (name?: string | null): string => {
  let hash = 0;
  for (const char of name?.trim() ?? "") {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  }
  return GROUP_AVATAR_COLORS[hash % GROUP_AVATAR_COLORS.length];
};
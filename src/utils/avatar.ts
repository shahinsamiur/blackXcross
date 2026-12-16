export const DEFAULT_AVATAR = "/image/default-avatar.svg";

export const GROUP_AVATAR_CLASS = "bg-primary text-foreground";

export const resolveAvatar = (src?: string | null): string =>
  src?.trim() || DEFAULT_AVATAR;

export const hasAvatarImage = (src?: string | null): src is string =>
  Boolean(src?.trim()) && src !== DEFAULT_AVATAR;

export const getGroupInitial = (name?: string | null): string =>
  Array.from(name?.trim() ?? "")[0]?.toUpperCase() ?? "?";
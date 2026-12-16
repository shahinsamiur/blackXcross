import ProfileAvatar from "./ProfileAvatar";
import {
  getGroupAvatarColor,
  getGroupInitial,
  hasAvatarImage,
} from "../utils/avatar";

interface GroupAvatarProps {
  src?: string | null;
  name?: string | null;
  alt?: string;
  size?: number;
}

export default function GroupAvatar({
  src,
  name,
  alt,
  size = 44,
}: GroupAvatarProps) {
  const label = alt ?? (name?.trim() || "Group");

  const letterAvatar = (
    <span
      role="img"
      aria-label={label}
      className={`flex shrink-0 select-none items-center justify-center rounded-full font-semibold ring-1 ring-primary/30 ${getGroupAvatarColor(name)}`}
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      {getGroupInitial(name)}
    </span>
  );

  if (!hasAvatarImage(src)) return letterAvatar;

  return (
    <ProfileAvatar
      src={src}
      alt={label}
      size={size}
      fallback={letterAvatar}
    />
  );
}
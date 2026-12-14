import Link from "next/link";

interface ErrorScreenProps {
  code: string;
  message: string;
  icon: React.ReactNode;
  actionHref: string;
  actionLabel: string;
}

export default function ErrorScreen({
  code,
  message,
  icon,
  actionHref,
  actionLabel,
}: ErrorScreenProps) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary">
        {icon}
      </span>
      <h1 className="text-4xl font-bold text-foreground">{code}</h1>
      <p className="max-w-sm text-sm text-muted">{message}</p>
      <Link
        href={actionHref}
        className="rounded-lg border border-primary/40 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary hover:bg-primary/20"
      >
        {actionLabel}
      </Link>
    </div>
  );
}
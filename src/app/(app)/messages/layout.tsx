import ConversationList from "../../../components/chat/ConversationList";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Messages",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};
export default function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid h-[calc(100dvh-8.25rem)] min-h-128 grid-rows-[minmax(0,1fr)] overflow-hidden lg:h-[calc(100dvh-4.25rem)] lg:grid-cols-[20rem_1fr]">
      <ConversationList />
      <div className="flex min-h-0 min-w-0 flex-col">{children}</div>
    </div>
  );
}
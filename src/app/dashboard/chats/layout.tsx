import { ChatHinweis } from "@/features/chats/chat-hinweis"
import { ChatsRahmen } from "@/features/chats/chats-rahmen"
import { chatHinweisBestaetigt, meineChats } from "@/features/chats/chats.data"

// PROJ-7: the chat list stays on the left while a chat is opened on the right. Before the chat notice
// is confirmed (AC-35), the whole area shows only the notice.
export default async function ChatsLayout({ children }: { children: React.ReactNode }) {
  if (!(await chatHinweisBestaetigt())) return <ChatHinweis />
  return <ChatsRahmen chats={await meineChats()}>{children}</ChatsRahmen>
}

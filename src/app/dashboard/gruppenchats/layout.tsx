import { ChatHinweis } from "@/features/chats/chat-hinweis"
import { chatHinweisBestaetigt } from "@/features/chats/chats.data"

// PROJ-7 AC-35: group chats, too, open only after the chat notice is confirmed.
export default async function GruppenchatsLayout({ children }: { children: React.ReactNode }) {
  if (!(await chatHinweisBestaetigt())) return <ChatHinweis />
  return children
}

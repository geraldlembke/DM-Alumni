import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { ChatFenster } from "@/features/chats/chat-fenster"
import { chatMitNachrichten } from "@/features/chats/chats.data"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

export const metadata: Metadata = { title: "Chat – Alumni-Netzwerk DHBW Mannheim" }

// AC-2, AC-8: only participants get a chat; anybody else gets "not found".
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect(`/anmelden?weiter=${encodeURIComponent(`/dashboard/chats/${id}`)}`)
  const chat = await chatMitNachrichten(id)
  if (!chat) notFound()
  if (chat.art === "gruppe") redirect(`/dashboard/gruppenchats/${id}`)
  return <ChatFenster key={chat.id} chat={chat} ichId={nutzer.id} zurueck={{ href: "/dashboard/chats", label: "Zurück zu den Chats" }} />
}

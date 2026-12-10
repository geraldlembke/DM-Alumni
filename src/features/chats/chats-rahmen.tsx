"use client"

import { useSelectedLayoutSegment } from "next/navigation"
import { cn } from "@/lib/utils"
import { ChatListe } from "./chat-liste"
import type { ChatEintrag } from "./chats.data"

// AC-13, AC-14: list left, chat right; below md only one of them – the list, or the open chat.
export function ChatsRahmen({ chats, children }: { chats: ChatEintrag[]; children: React.ReactNode }) {
  const offen = useSelectedLayoutSegment()
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 pt-2 md:grid-cols-[minmax(260px,320px)_minmax(0,1fr)]">
      <div className={cn(offen && "hidden md:block")}>
        <ChatListe chats={chats} aktivId={offen ?? undefined} />
      </div>
      <div className={cn(!offen && "hidden md:block")}>{children}</div>
    </div>
  )
}

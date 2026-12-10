"use client"

import * as React from "react"
import { createClient } from "@/lib/supabase/client"
import type { Nachricht } from "./chats.data"

/**
 * AC-4, EC-6: new messages arrive without reloading. Realtime only delivers rows the member may read
 * (row rule on nachrichten). After a dropped connection `nachWiederverbinden` fetches what was missed.
 * Without a chat id it listens to all of the member's chats (for the list).
 */
export function useEchtzeit({
  chatId,
  beiNachricht,
  nachWiederverbinden,
}: {
  chatId?: string
  beiNachricht: (n: Nachricht) => void
  nachWiederverbinden?: () => void
}) {
  // The latest callbacks, without re-subscribing on every render.
  const rueckrufe = React.useRef({ beiNachricht, nachWiederverbinden })
  React.useEffect(() => {
    rueckrufe.current = { beiNachricht, nachWiederverbinden }
  })

  React.useEffect(() => {
    const supabase = createClient()
    let warVerbunden = false
    let unterbrochen = false
    const kanal = supabase
      .channel(chatId ? `chat-${chatId}` : "meine-chats")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "nachrichten", ...(chatId ? { filter: `chat_id=eq.${chatId}` } : {}) },
        (ereignis) => rueckrufe.current.beiNachricht(ereignis.new as Nachricht)
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          if (warVerbunden && unterbrochen) rueckrufe.current.nachWiederverbinden?.()
          warVerbunden = true
          unterbrochen = false
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          unterbrochen = true
        }
      })
    return () => {
      void supabase.removeChannel(kanal)
    }
  }, [chatId])
}

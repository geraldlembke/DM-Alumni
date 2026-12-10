"use client"

import * as React from "react"
import { SendHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useHydriert } from "@/hooks/use-hydriert"
import { cn } from "@/lib/utils"
import { MAX_NACHRICHT, MELDUNGEN_CHAT } from "./chats.schema"

// AC-3, AC-9, AC-38: Enter sends, Shift+Enter starts a new line; empty or too long text is not sent. A
// standing note above the field says what not to share.
export function NachrichtEingabe({ onSenden, vermerk }: { onSenden: (text: string) => void; vermerk?: string }) {
  const hydriert = useHydriert()
  const [text, setText] = React.useState("")
  const [hinweis, setHinweis] = React.useState<string | null>(null)
  const laenge = text.length

  function senden() {
    const sauber = text.trim()
    if (!sauber) return setHinweis(MELDUNGEN_CHAT.leer)
    if (sauber.length > MAX_NACHRICHT) return setHinweis(MELDUNGEN_CHAT.zuLang)
    setHinweis(null)
    onSenden(sauber)
    setText("")
  }

  return (
    // BUG-7: method="post" and a send button that only works after hydration – before that a native
    // submit must never put the message into the URL.
    <form
      method="post"
      className="grid gap-1.5 border-t border-border p-3"
      onSubmit={(e) => {
        e.preventDefault()
        senden()
      }}
    >
      {vermerk && (
        <p id="nachricht-vermerk" className="text-xs text-muted-foreground">
          {vermerk}
        </p>
      )}
      <div className="flex items-end gap-2">
        <label htmlFor="nachricht" className="sr-only">
          Nachricht schreiben
        </label>
        <Textarea
          id="nachricht"
          rows={1}
          value={text}
          placeholder="Nachricht schreiben …"
          aria-describedby={[vermerk && "nachricht-vermerk", hinweis ? "nachricht-hinweis" : laenge > 1800 ? "nachricht-zaehler" : null].filter(Boolean).join(" ") || undefined}
          aria-invalid={Boolean(hinweis)}
          className="max-h-40 min-h-11 resize-none rounded-[22px] border-0 bg-muted px-5 py-3 text-base shadow-none focus-visible:bg-background focus-visible:ring-[1.5px] focus-visible:ring-foreground focus-visible:ring-offset-0"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              senden()
            }
          }}
        />
        <Button type="submit" size="icon" disabled={!hydriert} className="shrink-0 rounded-full">
          <SendHorizontal aria-hidden="true" className="size-5" />
          <span className="sr-only">Senden</span>
        </Button>
      </div>
      {laenge > 1800 && (
        <p id="nachricht-zaehler" className={cn("pl-5 text-xs", laenge > MAX_NACHRICHT ? "font-semibold text-primary-hover" : "text-muted-foreground")}>
          {laenge} / {MAX_NACHRICHT} Zeichen
        </p>
      )}
      {hinweis && (
        <p id="nachricht-hinweis" role="alert" className="pl-5 text-sm font-medium text-primary-hover">
          {hinweis}
        </p>
      )}
    </form>
  )
}

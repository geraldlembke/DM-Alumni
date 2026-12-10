import type { Metadata } from "next"
import { MessageCircle } from "lucide-react"

export const metadata: Metadata = { title: "Chats – Alumni-Netzwerk DHBW Mannheim" }

// Right-hand side before a chat is chosen (only visible from md; on phones the list fills the page).
export default function Page() {
  return (
    <div className="grid min-h-[70vh] place-items-center rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
      <div className="grid justify-items-center gap-3">
        <MessageCircle aria-hidden="true" className="size-8" />
        <p>Wähl links einen Chat oder such nach einer Person, um zu schreiben.</p>
      </div>
    </div>
  )
}

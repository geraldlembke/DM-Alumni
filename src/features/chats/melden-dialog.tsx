"use client"

import * as React from "react"
import { Meldung } from "@/components/formular-teile"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { abgesichert } from "@/lib/server-aktion"
import { personMelden, type ChatZustand } from "./chats.actions"

const personMeldenAbgesichert = abgesichert(personMelden)

// AC-23: report a person with a short reason; the reported person never learns who it was.
export function MeldenDialog({
  offen,
  onOffen,
  chatId,
  gemeldet,
}: {
  offen: boolean
  onOffen: (offen: boolean) => void
  chatId: string
  gemeldet: { id: string; name: string }
}) {
  const [zustand, melden, sendet] = React.useActionState(personMeldenAbgesichert, { status: "leer" } as ChatZustand)
  const fehler = zustand.feldFehler?.grund

  // BUG-5: onSubmit instead of action={} – React resets a form after every action, which emptied the
  // reason after a server error. method="post" stays as the fallback before hydration.
  function absenden(ereignis: React.FormEvent<HTMLFormElement>) {
    ereignis.preventDefault()
    const daten = new FormData(ereignis.currentTarget)
    React.startTransition(() => melden(daten))
  }

  return (
    <Dialog open={offen} onOpenChange={onOffen}>
      <DialogContent>
        <DialogTitle className="pr-12">{gemeldet.name} melden</DialogTitle>
        <DialogDescription>
          Deine Meldung geht vertraulich an unsere Moderation. {gemeldet.name} erfährt nicht, dass sie von dir kommt.
        </DialogDescription>
        {zustand.status === "erfolg" ? (
          <>
            <Meldung art="erfolg">{zustand.meldung}</Meldung>
            <DialogFooter>
              <Button type="button" onClick={() => onOffen(false)}>
                Schließen
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form method="post" onSubmit={absenden} className="grid gap-4">
            <input type="hidden" name="chatId" value={chatId} />
            <input type="hidden" name="gemeldetId" value={gemeldet.id} />
            {zustand.meldung && <Meldung art="fehler">{zustand.meldung}</Meldung>}
            <div className="grid gap-2">
              <Label htmlFor="grund" className="text-xs font-semibold uppercase tracking-wide">
                Was ist passiert?<span className="text-primary" aria-hidden="true"> *</span>
              </Label>
              <Textarea
                id="grund"
                name="grund"
                rows={4}
                required
                minLength={10}
                maxLength={500}
                aria-invalid={Boolean(fehler)}
                aria-describedby={fehler ? "grund-fehler" : undefined}
                placeholder="z. B. Schickt mir trotz Bitte immer wieder Werbung."
                className="rounded-lg border-0 bg-muted px-4 py-3 shadow-none"
              />
              {fehler && (
                <p id="grund-fehler" className="text-sm font-medium text-primary-hover">
                  {fehler}
                </p>
              )}
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => onOffen(false)}>
                Abbrechen
              </Button>
              <Button type="submit" disabled={sendet}>
                {sendet ? "Wird gesendet …" : "Melden"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

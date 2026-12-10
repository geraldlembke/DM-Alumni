"use client"

import * as React from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { feldKlassen } from "@/components/formular-teile"

// Password input with a labelled "show" toggle (AC-19). autoComplete decides whether the browser's
// password manager offers a saved password ("current-password") or a new one ("new-password").
export const PasswortFeld = React.forwardRef<
  HTMLInputElement,
  Omit<React.ComponentProps<"input">, "type"> & { autoComplete: "current-password" | "new-password" }
>(function PasswortFeld({ className, id, ...props }, ref) {
  const [sichtbar, setSichtbar] = React.useState(false)
  return (
    <div className="relative">
      <Input
        ref={ref}
        id={id}
        type={sichtbar ? "text" : "password"}
        className={cn(feldKlassen, "pr-32", className)}
        {...props}
      />
      <button
        type="button"
        aria-controls={id}
        aria-pressed={sichtbar}
        onClick={() => setSichtbar((s) => !s)}
        className="absolute right-1.5 top-1.5 h-9 rounded-full bg-background px-4 text-[11px] font-semibold uppercase tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {sichtbar ? "Verbergen" : "Anzeigen"}
        <span className="sr-only"> (Passwort {sichtbar ? "verbergen" : "anzeigen"})</span>
      </button>
    </div>
  )
})

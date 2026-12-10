import * as React from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

// Shared pieces of the forms (account, profile), styled after docs/design-system.md (pill fields, label above,
// error in red below the field, success as a black message).

export const feldKlassen =
  "h-12 rounded-full border-0 bg-muted px-5 text-base shadow-none focus-visible:bg-background focus-visible:ring-[1.5px] focus-visible:ring-foreground focus-visible:ring-offset-0 aria-invalid:bg-background aria-invalid:ring-[1.5px] aria-invalid:ring-primary"

export function Feld({
  id,
  label,
  pflicht,
  hinweis,
  fehler,
  children,
}: {
  id: string
  label: string
  pflicht?: boolean
  hinweis?: string
  fehler?: string
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide">
        {label}
        {pflicht && (
          <span className="text-primary" aria-hidden="true">
            {" "}*
          </span>
        )}
      </Label>
      {children}
      {hinweis && !fehler && (
        <p id={`${id}-hinweis`} className="pl-5 text-sm text-muted-foreground">
          {hinweis}
        </p>
      )}
      {fehler && (
        <p id={`${id}-fehler`} className="pl-5 text-sm font-medium text-primary-hover">
          {fehler}
        </p>
      )}
    </div>
  )
}

/** aria-describedby for a field: its error if there is one, otherwise its hint. */
export function beschreibung(id: string, fehler?: string, hinweis?: string) {
  if (fehler) return `${id}-fehler`
  return hinweis ? `${id}-hinweis` : undefined
}

export function Meldung({
  art,
  children,
}: {
  art: "erfolg" | "fehler" | "info"
  children: React.ReactNode
}) {
  return (
    <Alert
      role={art === "erfolg" ? "status" : "alert"}
      className={cn(
        "flex items-start gap-3.5 rounded-lg border-0 p-4 text-sm [&>svg]:hidden",
        art === "erfolg" && "bg-muted text-foreground",
        art === "fehler" && "bg-accent text-accent-foreground",
        art === "info" && "bg-muted text-foreground"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold",
          art === "info" ? "bg-foreground text-background" : "bg-primary text-primary-foreground"
        )}
      >
        {art === "erfolg" ? "✓" : art === "fehler" ? "!" : "i"}
      </span>
      <AlertDescription className="text-inherit">{children}</AlertDescription>
    </Alert>
  )
}

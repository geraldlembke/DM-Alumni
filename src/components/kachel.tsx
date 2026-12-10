import * as React from "react"
import { cva } from "class-variance-authority"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export type KachelTon = "grau" | "rot" | "weiss"

// Tile surfaces from docs/design-system.md (no black tiles); exported so a link can wear the same look.
export const kachelVariants = cva("rounded-lg p-[18px] shadow-none", {
  variants: {
    ton: {
      grau: "border-0 bg-muted text-foreground",
      rot: "border-0 bg-primary text-primary-foreground",
      weiss: "border border-border bg-background text-foreground",
    },
  },
  defaultVariants: { ton: "grau" },
})

export function Kachel({
  ton,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { ton?: KachelTon }) {
  return <Card className={cn(kachelVariants({ ton }), className)} {...props} />
}

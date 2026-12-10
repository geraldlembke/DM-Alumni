import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

// The round dot at the right end of a pill button. Purely decorative: the button text carries the meaning.
export function PfeilPunkt({ art = "pfeil", className }: { art?: "pfeil" | "punkt"; className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-art={art}
      className={cn(
        "pfeil-punkt grid size-7 shrink-0 place-items-center rounded-full bg-foreground text-background",
        className
      )}
    >
      {art === "pfeil" ? (
        <ArrowRight className="!size-3.5" strokeWidth={2.5} />
      ) : (
        <span className="size-2.5 rounded-full bg-current" />
      )}
    </span>
  )
}

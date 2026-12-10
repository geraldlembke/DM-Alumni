import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Pill tags from docs/design-system.md. Rendered as <span> so a badge may sit inside running text.
const badgeVariants = cva(
  "inline-flex h-6 items-center whitespace-nowrap rounded-full border px-2.5 text-[11px] font-semibold uppercase leading-none tracking-wide transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground",
        outline: "text-foreground",
        demo: "border-primary bg-primary text-primary-foreground",
        neu: "border-primary bg-primary text-primary-foreground",
        mmk: "border-foreground bg-foreground text-background",
        mpg: "border-foreground bg-transparent text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }

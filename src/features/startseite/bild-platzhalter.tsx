import { cn } from "@/lib/utils"

// Stand-in for a black-and-white photo until real images with cleared rights exist.
// The fixed aspect ratio keeps the layout stable (EC-3); a real photo later keeps the same props.
const flaeche =
  "radial-gradient(circle at 50% 38%, #E8E9EA 0 16%, transparent 16.5%), radial-gradient(ellipse at 50% 100%, #2E3134 0 42%, transparent 42.5%), linear-gradient(160deg, #C7CBCE, #7E868B)"

export function BildPlatzhalter({
  alt,
  verhaeltnis = "4 / 3",
  dekorativ = false,
  rund = false,
  className,
}: {
  alt: string
  verhaeltnis?: string
  dekorativ?: boolean
  rund?: boolean
  className?: string
}) {
  return (
    <div
      {...(dekorativ ? { "aria-hidden": true } : { role: "img", "aria-label": alt })}
      className={cn("relative w-full overflow-hidden bg-grau", rund ? "rounded-lg" : "rounded-[4px]", className)}
      style={{ aspectRatio: verhaeltnis, backgroundImage: flaeche }}
    >
      <span aria-hidden="true" className="meta absolute bottom-1.5 left-2 text-[10px] text-white/85">
        S/W-Foto
      </span>
    </div>
  )
}

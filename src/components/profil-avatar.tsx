import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

// A member's round photo, or their initials when there is none (PROJ-4 AC-11, EC-5).
export function ProfilAvatar({
  fotoAdresse,
  initialen,
  name,
  groesse = "klein",
  className,
}: {
  fotoAdresse: string | null
  initialen: string
  /** Read out instead of the picture; empty when the name is right next to it anyway. */
  name: string
  groesse?: "klein" | "mittel"
  className?: string
}) {
  return (
    <Avatar className={cn(groesse === "mittel" ? "size-16 md:size-20" : "size-10", className)}>
      {fotoAdresse && <AvatarImage src={fotoAdresse} alt={name ? `Profilfoto von ${name}` : ""} className="object-cover" />}
      <AvatarFallback
        aria-hidden={name ? undefined : true}
        aria-label={name ? `Initialen von ${name}` : undefined}
        className={cn("bg-grau font-bold uppercase text-white", groesse === "mittel" ? "text-xl md:text-2xl" : "text-sm")}
      >
        {initialen}
      </AvatarFallback>
    </Avatar>
  )
}

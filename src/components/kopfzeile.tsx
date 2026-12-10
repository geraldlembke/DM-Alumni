import Link from "next/link"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { ProfilLink } from "./profil-link"

// The two header variants (AC-1, AC-2). Pure display, chosen by SiteHeader on the server.
// Logged in there is no main navigation: the dashboard sidebar is the only one (AC-11, AC-18).

// The wordmark: "digital.connect" in Oswald, black, with the dot in DHBW red.
function Logo({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="shrink-0 rounded-sm font-[family-name:var(--font-oswald)] text-[26px] font-medium leading-none tracking-[-0.02em] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
    >
      <span aria-hidden="true">
        digital<span className="text-primary">.</span>connect
      </span>
    </Link>
  )
}

const rahmen = "mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-4 px-4"

export function KopfzeileAusgeloggt() {
  return (
    <header className="border-b bg-background">
      <div className={rahmen}>
        <Logo href="/" label="digital.connect – zur Startseite" />
        <nav aria-label="Konto" className="flex items-center gap-3 sm:gap-5">
          <Button asChild variant="link" className="text-sm">
            <Link href="/anmelden">Anmelden</Link>
          </Button>
          <Button asChild className="h-9 pl-3.5 text-xs sm:h-11 sm:pl-5 sm:text-sm [&_.pfeil-punkt]:size-6 sm:[&_.pfeil-punkt]:size-7">
            <Link href="/registrieren">
              Registrieren
              <PfeilPunkt />
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  )
}

export function KopfzeileEingeloggt({
  email,
  initialen,
  fotoAdresse,
}: {
  email: string
  initialen: string
  fotoAdresse: string | null
}) {
  return (
    <header className="border-b bg-background">
      <div className={rahmen}>
        <Logo href="/dashboard" label="digital.connect – zum Dashboard" />
        <ProfilLink email={email} initialen={initialen} fotoAdresse={fotoAdresse} />
      </div>
    </header>
  )
}

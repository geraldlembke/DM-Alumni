"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, MessageCircle, Newspaper, Users, UsersRound } from "lucide-react"
import { cn } from "@/lib/utils"

// The only navigation between the areas (AC-11 to AC-16): a column on the left from md,
// a row of swipeable tabs above the content below md.
export const BEREICH_PUNKTE = [
  { href: "/dashboard", label: "Übersicht", icon: LayoutDashboard },
  { href: "/dashboard/mitglieder", label: "Mitglieder", icon: Users },
  { href: "/dashboard/chats", label: "Chats", icon: MessageCircle },
  { href: "/dashboard/gruppenchats", label: "Gruppenchats", icon: UsersRound },
  { href: "/dashboard/beitraege", label: "Beiträge", icon: Newspaper },
] as const

/** The overview is only active on itself; the other points also on their sub-pages (e.g. one chat). */
export function istBereichAktiv(pfad: string, href: string) {
  if (href === "/dashboard") return pfad === href
  return pfad === href || pfad.startsWith(href + "/")
}

/** `ungelesen`: chats with unread messages, shown next to "Chats" (PROJ-7 AC-10). */
export function DashboardSeitenleiste({ ungelesen = 0 }: { ungelesen?: number }) {
  const pfad = usePathname()
  const listeRef = useRef<HTMLUListElement>(null)
  const [rand, setRand] = useState({ links: false, rechts: false })

  // Below md the tabs scroll sideways: a fade on each edge that still hides tabs says "swipe".
  const randPruefen = useCallback(() => {
    const liste = listeRef.current
    if (!liste) return
    const links = liste.scrollLeft > 1
    const rechts = liste.scrollLeft + liste.clientWidth < liste.scrollWidth - 1
    setRand((alt) => (alt.links === links && alt.rechts === rechts ? alt : { links, rechts }))
  }, [])

  // Bring the active tab into view on load and on every change (PROJ-3 BUG-8). Only the row's own
  // scrollLeft moves – scrollIntoView would also move the page vertically.
  useEffect(() => {
    const liste = listeRef.current
    const aktiv = liste?.querySelector<HTMLElement>('[aria-current="page"]')
    if (liste && aktiv) {
      const max = liste.scrollWidth - liste.clientWidth
      if (max > 0) {
        const ziel = aktiv.offsetLeft - (liste.clientWidth - aktiv.offsetWidth) / 2
        liste.scrollLeft = Math.max(0, Math.min(max, ziel))
      }
    }
    randPruefen()
  }, [pfad, randPruefen])

  useEffect(() => {
    window.addEventListener("resize", randPruefen)
    return () => window.removeEventListener("resize", randPruefen)
  }, [randPruefen])

  return (
    <nav aria-label="Dashboard-Bereich" className="md:sticky md:top-6 md:self-start">
      <div className="relative -mx-4 md:mx-0">
        <ul
          ref={listeRef}
          onScroll={randPruefen}
          className="relative flex gap-1.5 overflow-x-auto px-4 pb-1 md:grid md:gap-1 md:overflow-visible md:px-0 md:pb-0"
        >
          {BEREICH_PUNKTE.map(({ href, label, icon: Icon }) => {
            const aktiv = istBereichAktiv(pfad, href)
            return (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  aria-current={aktiv ? "page" : undefined}
                  className={cn(
                    "flex h-11 items-center gap-2.5 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:rounded-lg",
                    aktiv ? "bg-accent text-accent-foreground" : "text-foreground hover:bg-muted"
                  )}
                >
                  <Icon aria-hidden="true" className={cn("size-4 shrink-0", aktiv && "text-primary")} />
                  {label}
                  {href === "/dashboard/chats" && ungelesen > 0 && (
                    <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
                      {ungelesen > 99 ? "99+" : ungelesen}
                      <span className="sr-only"> ungelesen</span>
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
        {(["links", "rechts"] as const).map((seite) => (
          <div
            key={seite}
            aria-hidden="true"
            data-wisch-hinweis={seite}
            className={cn(
              "pointer-events-none absolute inset-y-0 w-10 from-background transition-opacity md:hidden",
              seite === "links" ? "left-0 bg-gradient-to-r" : "right-0 bg-gradient-to-l",
              !rand[seite] && "opacity-0"
            )}
          />
        ))}
      </div>
    </nav>
  )
}

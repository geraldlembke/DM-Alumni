import * as React from "react"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

// Page frame shared by all account pages: shell header/footer, display headline left, card right.
export function KontoRahmen({
  titel,
  intro,
  children,
}: {
  titel: string
  intro?: string
  children: React.ReactNode
}) {
  return (
    <>
      <SiteHeader />
      <main id="inhalt" className="mx-auto max-w-[1240px] px-4 pb-24">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 pt-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start md:pt-16">
          <div>
            <h1 className="display text-[clamp(56px,10vw,140px)]">{titel}</h1>
            {intro && <p className="mt-5 max-w-[34ch] text-muted-foreground">{intro}</p>}
          </div>
          <div className="grid gap-5 rounded-lg border border-border bg-background p-5 sm:p-9">{children}</div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}

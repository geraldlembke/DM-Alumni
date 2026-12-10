import * as React from "react"
import type { Block, Dokument, Inline } from "./wissen.dokument.rules"

// AC-12, AC-14, EC-2: renders a checked editor document as React elements – never an HTML string.

function Inhalt({ teile }: { teile?: Inline[] }) {
  return (
    <>
      {(teile ?? []).map((t, i) => {
        if (t.type === "hardBreak") return <br key={i} />
        const link = t.marks?.find((m) => m.type === "link")
        const fett = t.marks?.some((m) => m.type === "bold")
        let inhalt: React.ReactNode = t.text
        if (fett) inhalt = <strong className="font-semibold">{inhalt}</strong>
        if (link && link.type === "link") {
          inhalt = (
            <a href={link.attrs.href} target="_blank" rel="noopener noreferrer nofollow" className="break-words underline underline-offset-4 hover:text-primary">
              {inhalt}
            </a>
          )
        }
        return <React.Fragment key={i}>{inhalt}</React.Fragment>
      })}
    </>
  )
}

// One block, at the top level or inside a list item (BUG-2: a list item holds paragraphs, lists and images).
function BlockAnzeige({ b }: { b: Block }) {
  if (b.type === "heading") {
    return (
      <h2 className="pt-2 text-xl font-semibold">
        <Inhalt teile={b.content} />
      </h2>
    )
  }
  if (b.type === "paragraph") {
    return b.content?.length ? (
      <p>
        <Inhalt teile={b.content} />
      </p>
    ) : null
  }
  if (b.type === "image") {
    // Signed, short-lived address from a private bucket – next/image would cache it beyond its lifetime.
    return b.attrs.src ? (
      // AC-19, AC-20: size and position through the shared .beitrag-bild rule.
      <figure className="beitrag-bild" data-groesse={b.attrs.groesse} data-position={b.attrs.position}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={b.attrs.src} alt={b.attrs.alt} loading="lazy" className="max-h-[560px] w-full rounded-lg bg-muted object-contain" />
      </figure>
    ) : null
  }
  const Liste = b.type === "orderedList" ? "ol" : "ul"
  return (
    <Liste start={b.type === "orderedList" ? b.attrs?.start : undefined} className={b.type === "orderedList" ? "grid list-decimal gap-1 pl-6" : "grid list-disc gap-1 pl-6"}>
      {b.content.map((p, j) => (
        <li key={j} className="space-y-1">
          {p.content.map((kind, k) => (
            <BlockAnzeige key={k} b={kind} />
          ))}
        </li>
      ))}
    </Liste>
  )
}

export function DokumentAnzeige({ dokument }: { dokument: Dokument }) {
  return (
    // Normal flow (not a grid), so text can run next to an image placed left or right (AC-20).
    <div className="flow-root space-y-4 text-[17px] leading-relaxed">
      {dokument.content.map((b, i) => (
        <BlockAnzeige key={i} b={b} />
      ))}
    </div>
  )
}

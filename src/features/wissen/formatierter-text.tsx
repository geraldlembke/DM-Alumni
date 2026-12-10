import * as React from "react"
import { zerlege, type Inline } from "./wissen.rules"

// AC-12, EC-2: builds React elements from the allowed Markdown selection – never an HTML string,
// so whatever HTML somebody types stays visible text.

function Teile({ teile }: { teile: Inline[] }) {
  return (
    <>
      {teile.map((t, i) =>
        t.art === "text" ? (
          <React.Fragment key={i}>{t.text}</React.Fragment>
        ) : t.art === "fett" ? (
          <strong key={i} className="font-semibold">
            <Teile teile={t.teile} />
          </strong>
        ) : (
          <a key={i} href={t.href} target="_blank" rel="noopener noreferrer nofollow" className="break-words underline underline-offset-4 hover:text-primary">
            {t.text}
          </a>
        )
      )}
    </>
  )
}

export function FormatierterText({ text }: { text: string }) {
  return (
    <div className="grid gap-4 text-[17px] leading-relaxed">
      {zerlege(text).map((b, i) =>
        b.art === "ueberschrift" ? (
          <h2 key={i} className="pt-2 text-xl font-semibold">
            <Teile teile={b.teile} />
          </h2>
        ) : b.art === "absatz" ? (
          <p key={i} className="whitespace-pre-line">
            <Teile teile={b.teile} />
          </p>
        ) : b.geordnet ? (
          <ol key={i} className="grid list-decimal gap-1 pl-6">
            {b.punkte.map((p, j) => (
              <li key={j}>
                <Teile teile={p} />
              </li>
            ))}
          </ol>
        ) : (
          <ul key={i} className="grid list-disc gap-1 pl-6">
            {b.punkte.map((p, j) => (
              <li key={j}>
                <Teile teile={p} />
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  )
}

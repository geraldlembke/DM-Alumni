// Pure rules for the posts area ("Beiträge"): topics, the small Markdown selection (AC-12), short texts,
// filters and the toolbar. No framework, no IO (see .dependency-cruiser.cjs → pure-rules).
import type { Thema, WissenFilter } from "./wissen.schema"

export const THEMA_NAMEN: Record<Thema, string> = {
  hochschule: "Hochschule",
  praxis: "Praxis",
  karriere: "Karriere",
  tipps: "Tipps",
  sonstiges: "Sonstiges",
}

// --- Markdown selection → blocks. Only these shapes exist; everything else stays plain text (EC-2).

export type Inline = { art: "text"; text: string } | { art: "fett"; teile: Inline[] } | { art: "link"; text: string; href: string }

export type Block =
  | { art: "ueberschrift"; teile: Inline[] }
  | { art: "absatz"; teile: Inline[] }
  | { art: "liste"; geordnet: boolean; punkte: Inline[][] }

/** Only http(s) addresses become links – no javascript:, data: or the like. */
function sichereAdresse(href: string): string | null {
  try {
    const url = new URL(href)
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null
  } catch {
    return null
  }
}

/**
 * For every position, the first index at or after it whose character `endet` – or the text's length.
 * One backward pass, so each lookup below is constant time.
 */
function naechste(text: string, endet: (zeichen: string) => boolean): Int32Array {
  const ergebnis = new Int32Array(text.length + 1)
  ergebnis[text.length] = text.length
  for (let i = text.length - 1; i >= 0; i--) ergebnis[i] = endet(text[i]!) ? i : ergebnis[i + 1]!
  return ergebnis
}

function schema(text: string, i: number): number {
  if (text.startsWith("https://", i)) return 8
  if (text.startsWith("http://", i)) return 7
  return 0
}

/**
 * "[Text](https://…)", bare addresses and "**fett**", read in one pass from left to right (BUG-19: the
 * earlier regular expressions scanned the rest of the text again from every "[" – a prepared text of
 * 10 000 characters blocked the server for seconds). At each position the same shapes are tried in the
 * same order as before: link, address, bold.
 */
function inline(text: string, mitFett = true): Inline[] {
  const labelEnde = naechste(text, (z) => z === "]" || z === "\n")
  const linkZielEnde = naechste(text, (z) => z === ")" || /\s/.test(z))
  const adresseEnde = naechste(text, (z) => /[\s<>()]/.test(z))
  const fettEnde = naechste(text, (z) => z === "*" || z === "\n")

  const teile: Inline[] = []
  let offen = 0
  const textBis = (i: number) => {
    if (i > offen) teile.push({ art: "text", text: text.slice(offen, i) })
  }

  let i = 0
  while (i < text.length) {
    const zeichen = text[i]
    if (zeichen === "[") {
      // [Text](https://…): text without "]" or a line break, address without blanks or ")".
      const zu = labelEnde[i + 1]!
      const ziel = zu + 2
      const laenge = text[zu] === "]" && text[zu + 1] === "(" ? schema(text, ziel) : 0
      if (zu > i + 1 && laenge) {
        const ende = linkZielEnde[ziel]!
        if (ende > ziel + laenge && text[ende] === ")") {
          textBis(i)
          const ganz = text.slice(i, ende + 1)
          const href = sichereAdresse(text.slice(ziel, ende))
          teile.push(href ? { art: "link", text: text.slice(i + 1, zu), href } : { art: "text", text: ganz })
          i = offen = ende + 1
          continue
        }
      }
    }
    const laenge = zeichen === "h" ? schema(text, i) : 0
    if (laenge) {
      const ende = adresseEnde[i]!
      if (ende > i + laenge) {
        // A sentence's full stop or comma after an address is not part of it – counted back from the end,
        // not with a pattern that retries from every punctuation mark (BUG-24).
        let bis = ende
        while (bis > i && SATZZEICHEN.includes(text[bis - 1]!)) bis--
        const ganz = text.slice(i, bis)
        textBis(i)
        const href = sichereAdresse(ganz)
        teile.push(href ? { art: "link", text: ganz, href } : { art: "text", text: ganz })
        i = offen = i + ganz.length
        continue
      }
    }
    if (mitFett && zeichen === "*" && text[i + 1] === "*") {
      const zu = fettEnde[i + 2]!
      if (zu > i + 2 && text.startsWith("**", zu)) {
        textBis(i)
        teile.push({ art: "fett", teile: inline(text.slice(i + 2, zu), false) })
        i = offen = zu + 2
        continue
      }
    }
    i++
  }
  textBis(text.length)
  return teile
}

const SATZZEICHEN = ".,;:!?"
const LEERRAUM = /\s/

function istLeer(zeichen: string | undefined) {
  return zeichen !== undefined && LEERRAUM.test(zeichen)
}

function ziffern(text: string, ab: number) {
  let i = ab
  while (i < text.length && text[i]! >= "0" && text[i]! <= "9") i++
  return i - ab
}

/**
 * What kind of line this is – heading ("## "), bullet ("- ", "* ") or number ("1. ", "2) ") – and its
 * content. Checked character by character, the same shapes as the earlier patterns, without their
 * backtracking over long runs of blanks (BUG-24).
 */
function zeilenArt(zeile: string): { art: "ueberschrift" | "punkt" | "nummer"; inhalt: string } | null {
  let rauten = 0
  while (rauten < 4 && zeile[rauten] === "#") rauten++
  if (rauten >= 1 && rauten <= 3 && istLeer(zeile[rauten]) && zeile.length - rauten >= 2) {
    return { art: "ueberschrift", inhalt: zeile.slice(rauten).trim() }
  }
  const eingerueckt = zeile.trimStart()
  if ((eingerueckt[0] === "-" || eingerueckt[0] === "*") && istLeer(eingerueckt[1]) && eingerueckt.length >= 3) {
    return { art: "punkt", inhalt: eingerueckt.slice(1).trim() }
  }
  const stellen = ziffern(eingerueckt, 0)
  const zeichen = eingerueckt[stellen]
  if (stellen && (zeichen === "." || zeichen === ")") && istLeer(eingerueckt[stellen + 1]) && eingerueckt.length >= stellen + 3) {
    return { art: "nummer", inhalt: eingerueckt.slice(stellen + 1).trim() }
  }
  return null
}

/** The marker at the start of a line in the short text: heading signs, bullet or number. */
function ohneZeilenzeichen(zeile: string): string {
  let rest = zeile
  let rauten = 0
  while (rauten < 4 && rest[rauten] === "#") rauten++
  if (rauten >= 1 && rauten <= 3 && istLeer(rest[rauten])) rest = rest.slice(rauten)
  const eingerueckt = rest.trimStart()
  if ((eingerueckt[0] === "-" || eingerueckt[0] === "*") && istLeer(eingerueckt[1])) return eingerueckt.slice(1)
  const stellen = ziffern(eingerueckt, 0)
  const zeichen = eingerueckt[stellen]
  if (stellen && (zeichen === "." || zeichen === ")") && istLeer(eingerueckt[stellen + 1])) return eingerueckt.slice(stellen + 1)
  return rest
}

/** The text of the parts, without link targets and bold marks. */
function nurText(teile: Inline[]): string {
  return teile.map((t) => (t.art === "fett" ? nurText(t.teile) : t.text)).join("")
}

/** AC-12: "## Überschrift", "**fett**", "- Punkt", "1. Punkt", "[Text](https://…)", blank line = new paragraph. */
export function zerlege(text: string): Block[] {
  const bloecke: Block[] = []
  let absatz: string[] = []
  let liste: { geordnet: boolean; punkte: Inline[][] } | null = null

  const absatzZu = () => {
    if (absatz.length) bloecke.push({ art: "absatz", teile: inline(absatz.join("\n")) })
    absatz = []
  }
  const listeZu = () => {
    if (liste) bloecke.push({ art: "liste", ...liste })
    liste = null
  }

  for (const zeile of text.replace(/\r\n?/g, "\n").split("\n")) {
    const art = zeilenArt(zeile)
    if (art?.art === "ueberschrift") {
      absatzZu()
      listeZu()
      bloecke.push({ art: "ueberschrift", teile: inline(art.inhalt) })
    } else if (art) {
      absatzZu()
      const geordnet = art.art === "nummer"
      if (!liste || liste.geordnet !== geordnet) {
        listeZu()
        liste = { geordnet, punkte: [] }
      }
      liste.punkte.push(inline(art.inhalt))
    } else if (!zeile.trim()) {
      absatzZu()
      listeZu()
    } else {
      listeZu()
      absatz.push(zeile)
    }
  }
  absatzZu()
  listeZu()
  return bloecke
}

/** AC-1: the start of the text without formatting marks, cut after about 180 characters. */
export function kurztext(text: string, laenge = 180): string {
  // Line by line, and only as many lines as the preview can use – a post padded with blank lines or
  // spaces costs nothing extra (BUG-24).
  const zeilen: string[] = []
  let gesammelt = 0
  for (const zeile of text.split(/\r\n|[\n\r\u2028\u2029]/)) {
    const inhalt = ohneZeilenzeichen(zeile)
    if (!inhalt.trim()) continue
    zeilen.push(inhalt)
    gesammelt += inhalt.length
    if (gesammelt > laenge * 4) break
  }
  // Links become their text through the same one-pass reading as the full post (BUG-19).
  const rein = nurText(inline(zeilen.join("\n"), false))
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim()
  return rein.length > laenge ? `${rein.slice(0, laenge - 1).trimEnd()}…` : rein
}

export type BeitragKurz = {
  id: string
  titel: string
  thema: Thema
  text: string
  erstelltAm: string
}

/** AC-2: topic and search term (title and text) combined. */
export function beitraegeFiltern<T extends BeitragKurz>(beitraege: T[], filter: WissenFilter): T[] {
  const begriff = filter.q.toLocaleLowerCase("de-DE")
  return beitraege.filter(
    (b) =>
      (filter.thema === "alle" || b.thema === filter.thema) &&
      (!begriff || `${b.titel} ${b.text}`.toLocaleLowerCase("de-DE").includes(begriff))
  )
}

export function datum(iso: string): string {
  return new Date(iso).toLocaleDateString("de-DE", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Berlin" })
}

// --- Toolbar (AC-12): puts the marks around the selection and says where the selection is afterwards.

export type Format = "ueberschrift" | "fett" | "liste" | "nummern" | "link"
export type Bearbeitet = { text: string; start: number; ende: number }

function zeilenBereich(text: string, start: number, ende: number) {
  const von = text.lastIndexOf("\n", Math.max(0, start - 1)) + 1
  const bisRoh = text.indexOf("\n", ende)
  return { von: start === 0 ? 0 : von, bis: bisRoh === -1 ? text.length : bisRoh }
}

export function formatEinfuegen(text: string, start: number, ende: number, format: Format): Bearbeitet {
  const auswahl = text.slice(start, ende)
  if (format === "fett") {
    const inhalt = auswahl || "fetter Text"
    return { text: `${text.slice(0, start)}**${inhalt}**${text.slice(ende)}`, start: start + 2, ende: start + 2 + inhalt.length }
  }
  if (format === "link") {
    const beschriftung = auswahl || "Linktext"
    const neu = `[${beschriftung}](https://)`
    const cursor = start + beschriftung.length + 3 + "https://".length
    return { text: `${text.slice(0, start)}${neu}${text.slice(ende)}`, start: cursor, ende: cursor }
  }
  const { von, bis } = zeilenBereich(text, start, ende)
  const zeilen = text.slice(von, bis).split("\n")
  const neu = zeilen
    .map((z, i) => {
      const ohne = z.replace(/^(#{1,3}\s+|\s*[-*]\s+|\s*\d+[.)]\s+)/, "")
      if (format === "ueberschrift") return `## ${ohne || "Zwischenüberschrift"}`
      if (format === "liste") return `- ${ohne}`
      return `${i + 1}. ${ohne}`
    })
    .join("\n")
  return { text: `${text.slice(0, von)}${neu}${text.slice(bis)}`, start: von, ende: von + neu.length }
}

// --- Older posts were written in Markdown; the editor opens them as a document.

type DokInline = { type: "text"; text: string; marks?: ({ type: "bold" } | { type: "link"; attrs: { href: string } })[] }

function alsDokInline(teile: Inline[], fett = false): DokInline[] {
  return teile.flatMap((t): DokInline[] => {
    if (t.art === "fett") return alsDokInline(t.teile, true)
    const marks: DokInline["marks"] = []
    if (fett) marks.push({ type: "bold" })
    if (t.art === "link") marks.push({ type: "link", attrs: { href: t.href } })
    const text = t.text
    return text ? [marks.length ? { type: "text", text, marks } : { type: "text", text }] : []
  })
}

/** The Markdown of an older post as an editor document (same shapes the editor allows). */
export function markdownAlsDokument(text: string) {
  return {
    type: "doc",
    content: zerlege(text).map((b) =>
      b.art === "ueberschrift"
        ? { type: "heading", attrs: { level: 2 }, content: alsDokInline(b.teile) }
        : b.art === "absatz"
          ? { type: "paragraph", content: alsDokInline(b.teile) }
          : {
              type: b.geordnet ? "orderedList" : "bulletList",
              content: b.punkte.map((p) => ({ type: "listItem", content: [{ type: "paragraph", content: alsDokInline(p) }] })),
            }
    ),
  }
}

// The editor document of a post (Tiptap JSON) – checked against a positive list on the server, so only
// paragraphs, level-2 headings, bold, lists, http(s) links and the author's own images get stored
// (PROJ-9 AC-12, AC-14, EC-2). It accepts everything the editor can produce – a list item holds
// `paragraph block*`, so nested lists and images in lists stay (BUG-2). Pure: no framework, no IO.

export const MAX_BILDER = 10
export const MAX_BILDBESCHREIBUNG = 150
/** EC-4: the length limit of a post's text. */
export const MAX_TEXT = 10000
/**
 * Lists nested deeper than this are flattened into the item above – the text stays, only the indent
 * goes. The positive list never walks deeper than this recursively (BUG-1: a document written past the
 * app may be nested thousands of levels deep).
 */
export const MAX_TIEFE = 5
/** BUG-13: start numbers of ordered lists the editor can produce, within reason. */
const MAX_START = 10000

/** What is left to show of a post when reading: text characters and images (BUG-1, EC-4, AC-14). */
type Budget = { zeichen: number; bilder: number }

export type Marke = { type: "bold" } | { type: "link"; attrs: { href: string } }
export type TextKnoten = { type: "text"; text: string; marks?: Marke[] }
export type Umbruch = { type: "hardBreak" }
export type Inline = TextKnoten | Umbruch
export type Absatz = { type: "paragraph"; content?: Inline[] }
export type Ueberschrift = { type: "heading"; attrs: { level: 2 }; content?: Inline[] }
/** Starts with a paragraph, like the editor's list item. */
export type Punkt = { type: "listItem"; content: Block[] }
/** `start` only on ordered lists that do not begin at 1 (BUG-13). */
export type Liste = { type: "bulletList" | "orderedList"; attrs?: { start: number }; content: Punkt[] }
/** AC-19: missing means "Groß" (full text width) – older posts have no size. */
export type BildGroesse = "klein" | "mittel"
/** AC-20: missing means centred; only small and medium images have a position, large ones span the text. */
export type BildPosition = "links" | "rechts"
/** `pfad` is the file in the private bucket; `src` is only filled for display (signed address). */
export type Bild = { type: "image"; attrs: { pfad: string; alt: string; groesse?: BildGroesse; position?: BildPosition; src?: string } }
export type Block = Absatz | Ueberschrift | Liste | Bild
export type Dokument = { type: "doc"; content: Block[] }

type Roh = { type?: unknown; text?: unknown; attrs?: Record<string, unknown>; marks?: unknown; content?: unknown }

function istObjekt(x: unknown): x is Roh {
  return typeof x === "object" && x !== null
}

function liste(x: unknown): unknown[] {
  return Array.isArray(x) ? x : []
}

/** Only http(s) – no javascript:, data: or the like. */
export function sichererLink(href: unknown): string | null {
  if (typeof href !== "string") return null
  try {
    const url = new URL(href)
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null
  } catch {
    return null
  }
}

/** The images a member may use: in their own folder, with the names the upload gives them. */
export function istEigenesBild(nutzerId: string, pfad: unknown): pfad is string {
  return typeof pfad === "string" && new RegExp(`^${nutzerId}/[0-9a-f-]{36}\\.webp$`).test(pfad)
}

function marken(roh: unknown): Marke[] | undefined {
  const ergebnis: Marke[] = []
  for (const m of liste(roh)) {
    if (!istObjekt(m)) continue
    if (m.type === "bold") ergebnis.push({ type: "bold" })
    if (m.type === "link") {
      const href = sichererLink(m.attrs?.href)
      if (href) ergebnis.push({ type: "link", attrs: { href } })
    }
  }
  return ergebnis.length ? ergebnis : undefined
}

function inline(roh: unknown, budget: Budget | null): Inline[] {
  const ergebnis: Inline[] = []
  for (const k of liste(roh)) {
    if (!istObjekt(k)) continue
    if (k.type === "hardBreak") ergebnis.push({ type: "hardBreak" })
    if (k.type === "text" && typeof k.text === "string" && k.text) {
      let text = k.text
      if (budget) {
        if (budget.zeichen <= 0) continue
        text = text.slice(0, budget.zeichen)
        budget.zeichen -= text.length
      }
      const m = marken(k.marks)
      ergebnis.push(m ? { type: "text", text, marks: m } : { type: "text", text })
    }
  }
  return ergebnis
}

/** A block that is not a list: paragraph, heading or the author's own image – or nothing. */
function einzelBlock(b: Roh, nutzerId: string, budget: Budget | null): Block | null {
  if (b.type === "paragraph") {
    const content = inline(b.content, budget)
    return content.length ? { type: "paragraph", content } : { type: "paragraph" }
  }
  if (b.type === "heading") {
    const content = inline(b.content, budget)
    return content.length ? { type: "heading", attrs: { level: 2 }, content } : { type: "heading", attrs: { level: 2 } }
  }
  if (b.type === "image" && istEigenesBild(nutzerId, b.attrs?.pfad)) {
    if (budget) {
      if (budget.bilder <= 0) return null
      budget.bilder -= 1
    }
    const alt = typeof b.attrs?.alt === "string" ? b.attrs.alt.trim().slice(0, MAX_BILDBESCHREIBUNG) : ""
    const groesse = b.attrs?.groesse === "klein" || b.attrs?.groesse === "mittel" ? b.attrs.groesse : undefined
    const position = groesse && (b.attrs?.position === "links" || b.attrs?.position === "rechts") ? b.attrs.position : undefined
    return {
      type: "image",
      attrs: { pfad: b.attrs!.pfad as string, alt: alt || "Bild", ...(groesse ? { groesse } : {}), ...(position ? { position } : {}) },
    }
  }
  return null
}

function istListe(b: Roh) {
  return b.type === "bulletList" || b.type === "orderedList"
}

/**
 * Everything below the deepest allowed level, in reading order and without recursion: lists and list
 * items are unpacked on a stack of our own, so no nesting depth can overflow the call stack (BUG-1).
 */
function flach(roh: unknown, nutzerId: string, budget: Budget | null): Block[] {
  const ergebnis: Block[] = []
  const stapel = [...liste(roh)].reverse()
  while (stapel.length) {
    const k = stapel.pop()
    if (!istObjekt(k)) continue
    if (istListe(k) || k.type === "listItem") {
      const kinder = liste(k.content)
      for (let i = kinder.length - 1; i >= 0; i--) stapel.push(kinder[i])
      continue
    }
    const block = einzelBlock(k, nutzerId, budget)
    if (block) ergebnis.push(block)
  }
  return ergebnis
}

function punkte(roh: unknown, nutzerId: string, tiefe: number, budget: Budget | null): Punkt[] {
  const ergebnis: Punkt[] = []
  for (const p of liste(roh)) {
    if (!istObjekt(p) || p.type !== "listItem") continue
    // At the deepest level nothing is walked recursively any more – deeper lists become plain blocks.
    const inhalt = tiefe >= MAX_TIEFE ? flach(p.content, nutzerId, budget) : bloecke(p.content, nutzerId, tiefe, budget)
    if (inhalt[0]?.type !== "paragraph") inhalt.unshift({ type: "paragraph" })
    ergebnis.push({ type: "listItem", content: inhalt })
  }
  return ergebnis
}

function startNummer(attrs: Record<string, unknown> | undefined): { start: number } | null {
  const start = attrs?.start
  return typeof start === "number" && Number.isInteger(start) && start > 1 && start <= MAX_START ? { start } : null
}

function bloecke(roh: unknown, nutzerId: string, tiefe: number, budget: Budget | null): Block[] {
  const ergebnis: Block[] = []
  for (const b of liste(roh)) {
    if (!istObjekt(b)) continue
    if (b.type === "bulletList" || b.type === "orderedList") {
      const content = punkte(b.content, nutzerId, tiefe + 1, budget)
      const attrs = b.type === "orderedList" ? startNummer(b.attrs) : null
      if (content.length) ergebnis.push(attrs ? { type: b.type, attrs, content } : { type: b.type, content })
      continue
    }
    const block = einzelBlock(b, nutzerId, budget)
    if (block) ergebnis.push(block)
  }
  return ergebnis
}

/**
 * The positive list: everything not named here is dropped. Images must be the author's own. Runs when a
 * post is saved and again when it is read, because the columns can be written past the app (BUG-1).
 * With `grenzen` (reading) it also cuts to the app's limits – text length and number of images – which
 * saving checks instead, so the form can say what is too much (EC-4, AC-14).
 */
export function dokumentBereinigen(roh: unknown, nutzerId: string, optionen: { grenzen?: boolean } = {}): Dokument {
  const rohDok = istObjekt(roh) && roh.type === "doc" ? roh : { content: [] }
  const budget = optionen.grenzen ? { zeichen: MAX_TEXT, bilder: MAX_BILDER } : null
  return { type: "doc", content: bloecke(rohDok.content, nutzerId, 0, budget) }
}

function inlineText(content: Inline[] | undefined): string {
  return (content ?? []).map((k) => (k.type === "text" ? k.text : "\n")).join("")
}

function blockText(b: Block): string {
  if (b.type === "image") return ""
  if (b.type === "bulletList" || b.type === "orderedList") return b.content.map((p) => p.content.map(blockText).filter(Boolean).join("\n")).join("\n")
  return inlineText((b as Absatz | Ueberschrift).content)
}

/** Plain text for search, short text and the length limit (EC-4). */
export function alsText(dok: Dokument): string {
  return dok.content.map(blockText).filter(Boolean).join("\n\n").trim()
}

function bilderInBloecken(bl: Block[]): Bild[] {
  return bl.flatMap((b) => (b.type === "image" ? [b] : b.type === "bulletList" || b.type === "orderedList" ? b.content.flatMap((p) => bilderInBloecken(p.content)) : []))
}

/** The image files a document uses, in reading order – the first one is the cover image (AC-15). */
export function bilderIn(dok: Dokument | null | undefined): string[] {
  return bilderInBloecken(dok?.content ?? []).map((b) => b.attrs.pfad)
}

function bloeckeAnpassen(bl: Block[], anpassen: (b: Bild) => Bild): Block[] {
  return bl.map((b) => {
    if (b.type === "image") return anpassen(b)
    if (b.type === "bulletList" || b.type === "orderedList") return { ...b, content: b.content.map((p) => ({ ...p, content: bloeckeAnpassen(p.content, anpassen) })) }
    return b
  })
}

/** Changes every image of a document, wherever it sits – used to add the signed display addresses. */
export function bilderAnpassen(dok: Dokument, anpassen: (b: Bild) => Bild): Dokument {
  return { ...dok, content: bloeckeAnpassen(dok.content, anpassen) }
}

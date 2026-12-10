"use client"

import * as React from "react"
import Image from "@tiptap/extension-image"
import Cropper, { type Area } from "react-easy-crop"
import { EditorContent, useEditor, useEditorState, type Editor, type JSONContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { Bold, Heading2, ImagePlus, Link2, List, ListOrdered } from "lucide-react"
import { feldKlassen, Meldung } from "@/components/formular-teile"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { ERLAUBTE_BILDTYPEN, MAX_FOTO_BYTES, MELDUNGEN_PROFIL } from "@/features/profil/profil.schema"
import { beitragsbildHochladen } from "./wissen.actions"
import { MAX_BILDBESCHREIBUNG, MAX_BILDER, sichererLink } from "./wissen.dokument.rules"
import { sicherAufrufen } from "@/lib/server-aktion"

// The image node keeps the file path next to the (signed, short-lived) display address.
// AC-19: `groesse` ("klein" | "mittel", none = "Groß") is shown through the shared .beitrag-bild rule.
const BeitragsBild = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      pfad: { default: null },
      groesse: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-groesse"),
        renderHTML: (attrs) => (attrs.groesse ? { "data-groesse": attrs.groesse } : {}),
      },
      position: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-position"),
        renderHTML: (attrs) => (attrs.position ? { "data-position": attrs.position } : {}),
      },
    }
  },
}).configure({ inline: false, allowBase64: false, HTMLAttributes: { class: "beitrag-bild my-2 max-h-[420px] w-auto max-w-full rounded-lg object-contain" } })

const GROESSEN = [
  { name: "Klein", wert: "klein" },
  { name: "Mittel", wert: "mittel" },
  { name: "Groß", wert: null },
] as const

const POSITIONEN = [
  { name: "Links", wert: "links" },
  { name: "Mitte", wert: null },
  { name: "Rechts", wert: "rechts" },
] as const

// Counts images in lists too – the same count the server checks (BUG-2).
/** The editor's building blocks – exported so tests run the same schema. */
export const beitragsErweiterungen = [
  StarterKit.configure({
    heading: { levels: [2] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    italic: false,
    underline: false,
    link: { openOnClick: false, autolink: true, protocols: ["http", "https"], defaultProtocol: "https" },
  }),
  BeitragsBild,
]

/**
 * Inserts an image where the cursor is. An image stays selected for choosing its size and position
 * (AC-19, AC-20) – then the new one goes right after it instead of replacing it (BUG-15).
 */
export function bildEinfuegen(editor: Editor, attrs: { src: string; alt: string; pfad: string }) {
  const bild = { type: "image", attrs }
  const kette = editor.chain().focus()
  return (editor.isActive("image") ? kette.insertContentAt(editor.state.selection.to, bild) : kette.insertContent(bild)).run()
}

function anzahlBilder(dok: JSONContent | undefined): number {
  return (dok?.content ?? []).reduce((n, b) => n + (b.type === "image" ? 1 : anzahlBilder(b)), 0)
}

// AC-12, AC-14, AC-17: formatting is visible while writing; only the allowed shapes exist in this editor.
export function BeitragEditor({
  inhalt,
  onChange,
  beschriebenVon,
  ungueltig,
}: {
  inhalt: JSONContent | string
  onChange: (dok: JSONContent, text: string) => void
  beschriebenVon?: string
  ungueltig?: boolean
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: beitragsErweiterungen,
    content: inhalt,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": "text-label",
        ...(beschriebenVon ? { "aria-describedby": beschriebenVon } : {}),
        ...(ungueltig ? { "aria-invalid": "true" } : {}),
        class:
          "beitrag-editor flow-root min-h-[320px] rounded-lg bg-muted px-5 py-4 text-[17px] leading-relaxed outline-none focus-visible:bg-background focus-visible:ring-[1.5px] focus-visible:ring-foreground [&_h2]:mt-3 [&_h2]:text-xl [&_h2]:font-semibold [&_ol]:flow-root [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:flow-root [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_a]:underline",
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.getJSON(), e.getText()),
  })

  const aktiv = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      ueberschrift: e?.isActive("heading", { level: 2 }) ?? false,
      fett: e?.isActive("bold") ?? false,
      liste: e?.isActive("bulletList") ?? false,
      nummern: e?.isActive("orderedList") ?? false,
      link: e?.isActive("link") ?? false,
      bild: e?.isActive("image") ?? false,
      groesse: (e?.getAttributes("image").groesse as string | null | undefined) ?? null,
      position: (e?.getAttributes("image").position as string | null | undefined) ?? null,
    }),
  })

  const [linkOffen, setLinkOffen] = React.useState(false)
  const [linkAdresse, setLinkAdresse] = React.useState("")
  const [bildOffen, setBildOffen] = React.useState(false)

  function linkSetzen() {
    if (!editor) return
    const href = sichererLink(/^https?:\/\//.test(linkAdresse) ? linkAdresse : `https://${linkAdresse}`)
    if (!href) return
    const kette = editor.chain().focus()
    if (editor.state.selection.empty) kette.insertContent({ type: "text", text: linkAdresse, marks: [{ type: "link", attrs: { href } }] }).run()
    else kette.extendMarkRange("link").setLink({ href }).run()
    setLinkOffen(false)
    setLinkAdresse("")
  }

  const knoepfe = [
    { label: "Zwischenüberschrift", icon: Heading2, an: aktiv?.ueberschrift, tun: () => editor?.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "Fett", icon: Bold, an: aktiv?.fett, tun: () => editor?.chain().focus().toggleBold().run() },
    { label: "Aufzählung", icon: List, an: aktiv?.liste, tun: () => editor?.chain().focus().toggleBulletList().run() },
    { label: "Nummerierte Liste", icon: ListOrdered, an: aktiv?.nummern, tun: () => editor?.chain().focus().toggleOrderedList().run() },
    {
      label: "Link einfügen",
      icon: Link2,
      an: aktiv?.link,
      tun: () => {
        setLinkAdresse(editor?.getAttributes("link").href ?? "")
        setLinkOffen(true)
      },
    },
  ]

  return (
    <div className="grid gap-2">
      <div role="toolbar" aria-label="Text formatieren" className="flex flex-wrap gap-1">
        {knoepfe.map(({ label, icon: Icon, an, tun }) => (
          <Button
            key={label}
            type="button"
            variant="outline"
            size="icon"
            title={label}
            aria-pressed={Boolean(an)}
            className={cn("size-9 rounded-lg", an && "border-foreground bg-foreground text-background hover:bg-foreground/90")}
            onClick={tun}
          >
            <Icon aria-hidden="true" className="size-4" />
            <span className="sr-only">{label}</span>
          </Button>
        ))}
        <Button type="button" variant="outline" className="h-9 rounded-lg px-3" onClick={() => setBildOffen(true)}>
          <ImagePlus aria-hidden="true" className="size-4" />
          Bild einfügen
        </Button>
        {aktiv?.bild && (
          <div role="group" aria-label="Bildgröße" className="flex flex-wrap items-center gap-1 border-l pl-2">
            <span className="text-sm text-muted-foreground" aria-hidden="true">
              Bildgröße:
            </span>
            {GROESSEN.map((g) => (
              <Button
                key={g.name}
                type="button"
                variant="outline"
                aria-pressed={aktiv.groesse === g.wert}
                className={cn("h-9 rounded-lg px-3", aktiv.groesse === g.wert && "border-foreground bg-foreground text-background hover:bg-foreground/90")}
                // The image stays selected, so several sizes can be tried one after the other.
                // "Groß" spans the text, so it has no position (AC-20).
                onClick={() => editor?.chain().focus().updateAttributes("image", g.wert ? { groesse: g.wert } : { groesse: null, position: null }).run()}
              >
                {g.name}
              </Button>
            ))}
          </div>
        )}
        {aktiv?.bild && aktiv.groesse && (
          <div role="group" aria-label="Bildposition" className="flex flex-wrap items-center gap-1 border-l pl-2">
            <span className="text-sm text-muted-foreground" aria-hidden="true">
              Position:
            </span>
            {POSITIONEN.map((p) => (
              <Button
                key={p.name}
                type="button"
                variant="outline"
                aria-pressed={aktiv.position === p.wert}
                className={cn("h-9 rounded-lg px-3", aktiv.position === p.wert && "border-foreground bg-foreground text-background hover:bg-foreground/90")}
                onClick={() => editor?.chain().focus().updateAttributes("image", { position: p.wert }).run()}
              >
                {p.name}
              </Button>
            ))}
          </div>
        )}
      </div>

      <EditorContent editor={editor} />

      <Dialog open={linkOffen} onOpenChange={setLinkOffen}>
        <DialogContent>
          <DialogTitle className="pr-12">Link einfügen</DialogTitle>
          <DialogDescription>Markierter Text wird zum Link. Ohne Markierung wird die Adresse selbst eingefügt.</DialogDescription>
          <div className="grid gap-2">
            <Label htmlFor="link-adresse">Adresse</Label>
            <Input
              id="link-adresse"
              value={linkAdresse}
              onChange={(e) => setLinkAdresse(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  linkSetzen()
                }
              }}
              placeholder="z. B. https://www.dhbw-mannheim.de"
              className={feldKlassen}
            />
          </div>
          <DialogFooter className="gap-2">
            {aktiv?.link && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  editor?.chain().focus().extendMarkRange("link").unsetLink().run()
                  setLinkOffen(false)
                }}
              >
                Link entfernen
              </Button>
            )}
            <Button type="button" onClick={linkSetzen} disabled={!linkAdresse.trim()}>
              Einfügen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BildDialog
        offen={bildOffen}
        onOffen={setBildOffen}
        voll={anzahlBilder(editor?.getJSON()) >= MAX_BILDER}
        onEingefuegt={({ adresse, pfad, alt }) => {
          if (editor) bildEinfuegen(editor, { src: adresse, alt, pfad })
        }}
      />
    </div>
  )
}

const FORMATE = [
  { name: "Original", seiten: null },
  { name: "16:9", seiten: 16 / 9 },
  { name: "4:3", seiten: 4 / 3 },
  { name: "1:1", seiten: 1 },
] as const
type Format = (typeof FORMATE)[number]["name"]

function istErlaubt(datei: File) {
  return datei.size <= MAX_FOTO_BYTES && (ERLAUBTE_BILDTYPEN as readonly string[]).includes(datei.type)
}

// AC-14, AC-17, AC-18, EC-6, EC-8: choose a file, cut it (optional), describe it, upload – then it
// appears where the cursor is. Nothing is uploaded before "Einfügen".
export function BildDialog({
  offen,
  onOffen,
  voll,
  onEingefuegt,
}: {
  offen: boolean
  onOffen: (offen: boolean) => void
  voll: boolean
  onEingefuegt: (bild: { adresse: string; pfad: string; alt: string }) => void
}) {
  const [datei, setDatei] = React.useState<File | null>(null)
  const [alt, setAlt] = React.useState("")
  const [fehler, setFehler] = React.useState<string | null>(null)
  const [laedt, starten] = React.useTransition()
  const [format, setFormat] = React.useState<Format>("Original")
  const [lage, setLage] = React.useState({ x: 0, y: 0 })
  const [zoom, setZoom] = React.useState(1)
  const [bereich, setBereich] = React.useState<Area | null>(null)
  const [originalSeiten, setOriginalSeiten] = React.useState<number | null>(null)

  const vorschau = React.useMemo(() => (datei && istErlaubt(datei) ? URL.createObjectURL(datei) : null), [datei])
  React.useEffect(() => () => void (vorschau && URL.revokeObjectURL(vorschau)), [vorschau])

  const seiten = FORMATE.find((f) => f.name === format)!.seiten ?? originalSeiten ?? 4 / 3
  // Untouched means the whole picture: original shape, no zoom, not moved.
  const veraendert = format !== "Original" || zoom !== 1 || Math.abs(lage.x) > 0.5 || Math.abs(lage.y) > 0.5

  function zuruecksetzen() {
    setDatei(null)
    setAlt("")
    setFehler(null)
    setFormat("Original")
    setLage({ x: 0, y: 0 })
    setZoom(1)
    setBereich(null)
    setOriginalSeiten(null)
  }

  function schliessen(neu: boolean) {
    if (laedt) return
    if (!neu) zuruecksetzen()
    onOffen(neu)
  }

  function formatWaehlen(neu: Format) {
    setFormat(neu)
    setLage({ x: 0, y: 0 })
    setZoom(1)
  }

  function hochladen() {
    if (!datei) return setFehler("Bitte wähl ein Bild aus.")
    if (!istErlaubt(datei)) return setFehler(MELDUNGEN_PROFIL.foto)
    if (!alt.trim()) return setFehler("Bitte beschreib kurz, was auf dem Bild zu sehen ist.")
    setFehler(null)
    const daten = new FormData()
    daten.append("bild", datei)
    if (veraendert && bereich) {
      daten.set("x", String(Math.round(bereich.x)))
      daten.set("y", String(Math.round(bereich.y)))
      daten.set("breite", String(Math.round(bereich.width)))
      daten.set("hoehe", String(Math.round(bereich.height)))
    }
    starten(async () => {
      const antwort = await sicherAufrufen(() => beitragsbildHochladen(daten))
      if (antwort.status === "fehler") return setFehler(antwort.meldung)
      onEingefuegt({ adresse: antwort.adresse, pfad: antwort.pfad, alt: alt.trim() })
      zuruecksetzen()
      onOffen(false)
    })
  }

  return (
    <Dialog open={offen} onOpenChange={schliessen}>
      <DialogContent className="max-h-[92dvh] max-w-[min(92vw,640px)] overflow-y-auto">
        <DialogTitle className="pr-12">Bild einfügen</DialogTitle>
        <DialogDescription>
          Nur Bilder, an denen du die Rechte hast. Personen nur mit ihrem Einverständnis. JPG, PNG oder WebP bis 5 MB. Sehen nur eingeloggte Mitglieder.
        </DialogDescription>
        {voll ? (
          <Meldung art="info">Dieser Beitrag hat schon {MAX_BILDER} Bilder – mehr gehen nicht.</Meldung>
        ) : (
          <div className="grid gap-4">
            {fehler && <Meldung art="fehler">{fehler}</Meldung>}
            <div className="grid gap-2">
              <Label htmlFor="bild-datei">Bild</Label>
              <Input
                id="bild-datei"
                type="file"
                accept={ERLAUBTE_BILDTYPEN.join(",")}
                onChange={(e) => {
                  setFormat("Original")
                  setLage({ x: 0, y: 0 })
                  setZoom(1)
                  setBereich(null)
                  setOriginalSeiten(null)
                  const neu = e.target.files?.[0] ?? null
                  // EC-6: say right away why there is no preview, not only on "Einfügen".
                  setFehler(neu && !istErlaubt(neu) ? MELDUNGEN_PROFIL.foto : null)
                  setDatei(neu)
                }}
                className="h-auto rounded-lg py-2"
              />
            </div>
            {vorschau && (
              <div className="grid gap-3">
                <div role="group" aria-label="Format" className="flex flex-wrap gap-1">
                  {FORMATE.map((f) => (
                    <Button
                      key={f.name}
                      type="button"
                      variant="outline"
                      aria-pressed={format === f.name}
                      className={cn("h-9 rounded-lg px-3", format === f.name && "border-foreground bg-foreground text-background hover:bg-foreground/90")}
                      onClick={() => formatWaehlen(f.name)}
                    >
                      {f.name}
                    </Button>
                  ))}
                </div>
                <div className="relative h-[min(45dvh,320px)] w-full overflow-hidden rounded-lg bg-foreground">
                  <Cropper
                    image={vorschau}
                    crop={lage}
                    zoom={zoom}
                    aspect={seiten}
                    showGrid={false}
                    onCropChange={setLage}
                    onZoomChange={setZoom}
                    onCropComplete={(_, pixel) => setBereich(pixel)}
                    onMediaLoaded={({ naturalWidth, naturalHeight }) => setOriginalSeiten(naturalWidth / naturalHeight)}
                  />
                </div>
                <label className="grid gap-2 text-sm">
                  Zoom
                  <input type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="accent-primary" />
                </label>
                <p className="text-xs text-muted-foreground">Verschieb das Bild und zoom heran. Ohne Änderung wird das ganze Bild eingefügt.</p>
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="bild-beschreibung">
                Bildbeschreibung<span className="text-primary" aria-hidden="true"> *</span>
              </Label>
              <Textarea
                id="bild-beschreibung"
                value={alt}
                maxLength={MAX_BILDBESCHREIBUNG}
                rows={2}
                required
                onChange={(e) => setAlt(e.target.value)}
                placeholder="z. B. Unser Team beim Videodreh auf dem Campus"
                aria-describedby="bild-beschreibung-hinweis"
                className="rounded-lg border-0 bg-muted px-4 py-3 shadow-none"
              />
              <p id="bild-beschreibung-hinweis" className="text-xs text-muted-foreground">
                Für alle, die das Bild nicht sehen können – Screenreader lesen sie vor.
              </p>
            </div>
          </div>
        )}
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={() => schliessen(false)} disabled={laedt}>
            Abbrechen
          </Button>
          {!voll && (
            <Button type="button" onClick={hochladen} disabled={laedt}>
              {laedt ? "Wird hochgeladen …" : "Einfügen"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

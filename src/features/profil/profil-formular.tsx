"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { beschreibung, Feld, feldKlassen, Meldung } from "@/components/formular-teile"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { erkenneStadt, KLEINE_ORTE_RAT, STAEDTE } from "@/lib/staedte.rules"
import { abgesichert } from "@/lib/server-aktion"
import { cn } from "@/lib/utils"
import { useHydriert } from "@/hooks/use-hydriert"
import { FotoFeld, type FotoWert } from "./foto-feld"
import { InteressenFeld } from "./interessen-feld"
import { ProfilKarte } from "./profil-karte"
import { fotoEntwurfVerwerfen, profilSpeichern, type ProfilZustand } from "./profil.actions"
import { interessenBereinigen, jahrgangOptionen, sichtbareFelder, type Profil } from "./profil.rules"
import { profilEingabe, type ProfilDaten, type ProfilFormularWerte } from "./profil.schema"

const MAX_KURZ = 500
// A failed request (offline, expired session) becomes a message; the form keeps its entries (EC-2, EC-8).
const profilSpeichernAbgesichert = abgesichert(profilSpeichern)
// AC-27: every voluntary field says what it brings; the AC-15 note stays at the short intro.
const HINWEIS_KURZ = "Ein paar Sätze über dich machen es leichter, dich anzuschreiben. Bitte keine sensiblen Angaben wie Gesundheit oder Religion."
const HINWEIS_WOHNORT = "Nur die Stadt, keine Adresse – so finden dich Mitglieder in deiner Nähe."
const HINWEIS_INTERESSEN = "Andere sehen sofort, worüber ihr euch austauschen könnt. Mit Enter oder „Hinzufügen“ übernehmen. Bis zu 10 Schlagworte."
// AC-38: MPG-Alumni-Arbeit ist aktuell im Aufbau; das Sternchen neben der Option führt hierher.
const HINWEIS_MPG = "* MPG-Alumni werden aktuell in der Text- und Aufbauphase aufgrund beschränkter Organisationsressourcen noch nicht berücksichtigt."

function startwerte(p: Profil | null): ProfilFormularWerte {
  return {
    vorname: p?.vorname ?? "",
    nachname: p?.nachname ?? "",
    studiengang: (p?.studiengang ?? "") as ProfilFormularWerte["studiengang"],
    anfangsjahr: p?.anfangsjahr ? String(p.anfangsjahr) : "",
    beruf: p?.beruf ?? "",
    stadt: p?.stadt ?? "",
    kurzvorstellung: p?.kurzvorstellung ?? "",
    interessen: p?.interessen ?? [],
    linkedin: p?.linkedin ?? "",
    instagram: p?.instagram ?? "",
    stadtSichtbar: p?.stadtSichtbar ?? false,
    berufSichtbar: p?.berufSichtbar ?? true,
    linkedinSichtbar: p?.linkedinSichtbar ?? true,
    instagramSichtbar: p?.instagramSichtbar ?? true,
  }
}

/** AC-18: the unsaved form as a profile, for the preview. Loose on purpose – nothing is stored from it. */
function alsProfil(w: ProfilFormularWerte, fotoPfad: string | null): Profil {
  const leerZuNull = (t: string | undefined) => (t?.trim() ? t.trim() : null)
  const jahr = Number(w.anfangsjahr)
  return {
    vorname: leerZuNull(w.vorname),
    nachname: leerZuNull(w.nachname),
    studiengang: w.studiengang === "MMK" || w.studiengang === "MPG" ? w.studiengang : null,
    anfangsjahr: Number.isInteger(jahr) && jahr > 0 ? jahr : null,
    beruf: leerZuNull(w.beruf),
    stadt: leerZuNull(w.stadt),
    kurzvorstellung: leerZuNull(w.kurzvorstellung),
    interessen: interessenBereinigen(w.interessen),
    linkedin: leerZuNull(w.linkedin),
    instagram: leerZuNull(w.instagram),
    fotoPfad,
    stadtSichtbar: w.stadtSichtbar,
    berufSichtbar: w.berufSichtbar,
    linkedinSichtbar: w.linkedinSichtbar,
    instagramSichtbar: w.instagramSichtbar,
  }
}

function alsFormData(w: ProfilFormularWerte) {
  const daten = new FormData()
  for (const name of ["vorname", "nachname", "studiengang", "anfangsjahr", "beruf", "stadt", "kurzvorstellung", "linkedin", "instagram"] as const) {
    daten.append(name, String(w[name] ?? ""))
  }
  for (const i of w.interessen) daten.append("interessen", i)
  for (const name of ["stadtSichtbar", "berufSichtbar", "linkedinSichtbar", "instagramSichtbar"] as const) {
    if (w[name]) daten.append(name, "on")
  }
  return daten
}

// The profile form (AC-2 to AC-7, AC-12, AC-15, AC-18, AC-24 to AC-30). Checked while typing, again on the server.
export function ProfilFormular({
  profil,
  fotoAdresse,
  initialen,
  neu = false,
}: {
  profil: Profil | null
  fotoAdresse: string | null
  initialen: string
  /** AC-24: first setup – cancelling means "later" and leads to the overview. */
  neu?: boolean
}) {
  const router = useRouter()
  const [zustand, speichern, speichert] = React.useActionState(profilSpeichernAbgesichert, { status: "leer" } as ProfilZustand)
  const hydriert = useHydriert()
  const [abbrechenFragen, setAbbrechenFragen] = React.useState(false)
  const [vorschau, setVorschau] = React.useState<Profil | null>(null)
  const start = React.useMemo<FotoWert>(() => ({ pfad: profil?.fotoPfad ?? null, adresse: fotoAdresse }), [profil, fotoAdresse])
  const [foto, setFoto] = React.useState<FotoWert>(start)
  const fotoGeaendert = foto.pfad !== start.pfad
  const form = useForm<ProfilFormularWerte, unknown, ProfilDaten>({
    resolver: zodResolver(profilEingabe),
    mode: "onTouched",
    defaultValues: startwerte(profil),
  })
  const { errors, isDirty } = form.formState
  const fehler = (feld: keyof ProfilFormularWerte) => errors[feld]?.message ?? zustand.feldFehler?.[feld]
  const kurzLaenge = useWatch({ control: form.control, name: "kurzvorstellung" })?.length ?? 0
  const wohnort = useWatch({ control: form.control, name: "stadt" })?.trim() ?? ""
  // AC-33: small places are not on the map list – said for the saved place and after leaving the field, not while typing.
  const ortFertig = Boolean(form.formState.touchedFields.stadt) || !form.formState.dirtyFields.stadt
  const ortUnbekannt = ortFertig && wohnort.length >= 2 && !erkenneStadt(wohnort)

  function entwurfWeg(pfad: string | null) {
    // A draft that will not be used is deleted right away; the saved photo is never touched (AC-12).
    if (pfad && pfad !== start.pfad) void fotoEntwurfVerwerfen(pfad)
  }

  function fotoAendern(neu: FotoWert) {
    entwurfWeg(foto.pfad)
    setFoto(neu)
  }

  function verlassen() {
    entwurfWeg(foto.pfad)
    router.push(neu ? "/dashboard" : "/profil")
  }

  function abbrechen() {
    // AC-5: leave without saving; ask first when something was changed – the photo counts too.
    if (isDirty || fotoGeaendert) setAbbrechenFragen(true)
    else verlassen()
  }

  function mitFoto(daten: FormData) {
    daten.append("fotoAktion", !fotoGeaendert ? "behalten" : foto.pfad ? "neu" : "entfernen")
    if (foto.pfad) daten.append("fotoPfad", foto.pfad)
    return daten
  }

  function textfeld(
    name: "vorname" | "nachname" | "beruf" | "stadt" | "linkedin" | "instagram",
    label: string,
    beispiel: string,
    extra: { pflicht?: boolean; hinweis?: string; autoComplete?: string; inputMode?: "numeric" | "url"; vorschlaege?: string; zusatz?: string } = {}
  ) {
    return (
      <Feld id={name} label={label} pflicht={extra.pflicht} hinweis={extra.hinweis} fehler={fehler(name)}>
        <Input
          id={name}
          placeholder={beispiel}
          autoComplete={extra.autoComplete ?? "off"}
          inputMode={extra.inputMode}
          list={extra.vorschlaege}
          aria-required={extra.pflicht || undefined}
          aria-invalid={Boolean(fehler(name))}
          aria-describedby={cn(beschreibung(name, fehler(name), extra.hinweis), extra.zusatz) || undefined}
          className={feldKlassen}
          {...form.register(name)}
        />
      </Feld>
    )
  }

  function sichtbar(
    name: "stadtSichtbar" | "berufSichtbar" | "linkedinSichtbar" | "instagramSichtbar",
    label: string,
    status: { an: string; aus: string } = { an: "Sichtbar für alle eingeloggten Mitglieder", aus: "Nur für dich sichtbar" }
  ) {
    return (
      <Controller
        control={form.control}
        name={name}
        render={({ field }) => (
          <div className="grid gap-1 pl-5">
            <div className="flex items-center gap-2">
              <Switch
                id={name}
                checked={field.value}
                onCheckedChange={field.onChange}
                aria-describedby={`${name}-status`}
              />
              <Label htmlFor={name} className="text-sm font-normal">
                {label}
              </Label>
            </div>
            {/* AC-30: who sees it, in words, switching with the toggle. */}
            <p id={`${name}-status`} aria-live="polite" className="flex items-center gap-1.5 text-xs font-medium">
              {field.value ? <Eye aria-hidden="true" className="size-3.5" /> : <EyeOff aria-hidden="true" className="size-3.5" />}
              {field.value ? status.an : status.aus}
            </p>
          </div>
        )}
      />
    )
  }

  return (
    // method="post": before hydration a native submit must never put the entries into the URL (BUG-4).
    <form
      method="post"
      noValidate
      className="grid gap-6"
      onSubmit={form.handleSubmit(() => {
        React.startTransition(() => speichern(mitFoto(alsFormData(form.getValues()))))
      })}
    >
      {zustand.status === "fehler" && zustand.meldung && <Meldung art="fehler">{zustand.meldung}</Meldung>}
      <FotoFeld wert={foto} initialen={initialen} onChange={fotoAendern} />
      <p className="text-sm text-muted-foreground">
        Pflichtfelder sind mit <span className="text-primary">*</span> markiert.
      </p>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
        {textfeld("vorname", "Vorname", "z. B. Lea", { pflicht: true, autoComplete: "given-name" })}
        {textfeld("nachname", "Nachname", "z. B. Weber", { pflicht: true, autoComplete: "family-name" })}

        <fieldset className="grid gap-2" aria-describedby={fehler("studiengang") ? "studiengang-fehler" : undefined}>
          <legend className="mb-2 text-xs font-semibold uppercase tracking-wide">
            Studiengang<span className="text-primary" aria-hidden="true"> *</span>
          </legend>
          <Controller
            control={form.control}
            name="studiengang"
            render={({ field }) => (
              <RadioGroup
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                aria-required
                aria-describedby="studiengang-mpg-hinweis"
                className="flex gap-2"
              >
                {(["MMK", "MPG"] as const).map((s) => (
                  <Label
                    key={s}
                    htmlFor={`studiengang-${s}`}
                    className={cn(
                      "flex h-12 cursor-pointer items-center gap-2.5 rounded-full bg-muted px-5 text-base font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                      field.value === s && "bg-foreground text-background"
                    )}
                  >
                    <RadioGroupItem id={`studiengang-${s}`} value={s} className="border-current text-current" />
                    {/* AC-38: the asterisk points to the footnote about MPG's limited support right now. */}
                    {s === "MPG" ? "MPG *" : s}
                  </Label>
                ))}
              </RadioGroup>
            )}
          />
          {fehler("studiengang") && (
            <p id="studiengang-fehler" className="pl-5 text-sm font-medium text-primary-hover">
              {fehler("studiengang")}
            </p>
          )}
          <p id="studiengang-mpg-hinweis" className="pl-5 text-xs text-muted-foreground">
            {HINWEIS_MPG}
          </p>
        </fieldset>

        {/* AC-22: a dropdown from 2009 (first MMK/MPG cohort), newest year first; EC-11 keeps an older saved value selectable. */}
        <Controller
          control={form.control}
          name="anfangsjahr"
          render={({ field }) => (
            <Feld
              id="anfangsjahr"
              label="Jahrgang (Studienbeginn)"
              pflicht
              hinweis="Das Jahr, in dem du dein Studium begonnen hast."
              fehler={fehler("anfangsjahr")}
            >
              <select
                id="anfangsjahr"
                aria-required
                aria-invalid={Boolean(fehler("anfangsjahr"))}
                aria-describedby={beschreibung("anfangsjahr", fehler("anfangsjahr"), "Das Jahr, in dem du dein Studium begonnen hast.")}
                className={feldKlassen}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              >
                <option value="" disabled>
                  Bitte wählen
                </option>
                {jahrgangOptionen(profil?.anfangsjahr ?? null).map((jahr) => (
                  <option key={jahr} value={jahr}>
                    {jahr}
                  </option>
                ))}
              </select>
            </Feld>
          )}
        />
      </div>

      {/* AC-26, AC-27: the voluntary details that help the right people find you, set apart by a heading and a rule. */}
      <section aria-labelledby="freiwillig-titel" className="grid gap-5 border-t border-border pt-6">
        <div className="grid gap-1">
          <h2 id="freiwillig-titel" className="text-lg font-semibold">
            Damit dich die Richtigen finden <span className="text-sm font-normal text-muted-foreground">· freiwillig</span>
          </h2>
          <p className="text-sm text-muted-foreground">Mit diesen Angaben finden dich die Leute, die zu dir passen.</p>
        </div>
        <div className="grid content-start gap-2">
          {textfeld("stadt", "Wohnort", "z. B. Mannheim", {
            hinweis: HINWEIS_WOHNORT,
            autoComplete: "address-level2",
            vorschlaege: "stadt-vorschlaege",
            zusatz: ortUnbekannt ? "stadt-unbekannt" : undefined,
          })}
          {/* AC-20: the browser suggests known German cities; other entries stay possible. */}
          <datalist id="stadt-vorschlaege">
            {STAEDTE.map((s) => (
              <option key={s.name} value={s.name} />
            ))}
          </datalist>
          {ortUnbekannt && (
            <p id="stadt-unbekannt" className="pl-5 text-sm text-muted-foreground">
              {KLEINE_ORTE_RAT}
            </p>
          )}
          {/* AC-21, AC-34: the status line also says whether the member shows up on the directory map. */}
          {sichtbar("stadtSichtbar", "Wohnort zeigen", {
            an: "Sichtbar für alle eingeloggten Mitglieder und auf der Karte",
            aus: "Nur für dich sichtbar, nicht auf der Karte",
          })}
        </div>
        <Feld id="interessen" label="Interessen" hinweis={HINWEIS_INTERESSEN} fehler={fehler("interessen")}>
          <Controller
            control={form.control}
            name="interessen"
            render={({ field }) => (
              <InteressenFeld
                id="interessen"
                wert={field.value}
                onChange={field.onChange}
                ungueltig={Boolean(fehler("interessen"))}
                beschriebenVon={beschreibung("interessen", fehler("interessen"), HINWEIS_INTERESSEN)}
              />
            )}
          />
        </Feld>

        <Feld id="kurzvorstellung" label="Kurzvorstellung" hinweis={HINWEIS_KURZ} fehler={fehler("kurzvorstellung")}>
          <Textarea
            id="kurzvorstellung"
            rows={4}
            placeholder="z. B. Ich arbeite im Bereich Social Media und freue mich über Austausch zu Kampagnen."
            aria-invalid={Boolean(fehler("kurzvorstellung"))}
            aria-describedby={cn(beschreibung("kurzvorstellung", fehler("kurzvorstellung"), HINWEIS_KURZ), "kurz-zaehler")}
            className="rounded-lg border-0 bg-muted px-5 py-4 text-base shadow-none focus-visible:bg-background focus-visible:ring-[1.5px] focus-visible:ring-foreground focus-visible:ring-offset-0 aria-invalid:bg-background aria-invalid:ring-[1.5px] aria-invalid:ring-primary"
            {...form.register("kurzvorstellung")}
          />
          {/* EC-3 */}
          <p id="kurz-zaehler" aria-live="polite" className={cn("pl-5 text-xs", kurzLaenge > MAX_KURZ ? "font-semibold text-primary-hover" : "text-muted-foreground")}>
            {kurzLaenge} / {MAX_KURZ} Zeichen
          </p>
        </Feld>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
        <div className="grid content-start gap-2">
          {textfeld("beruf", "Beruf und Unternehmen", "z. B. Social Media Managerin bei Agentur X", { autoComplete: "organization-title" })}
          {sichtbar("berufSichtbar", "Beruf und Unternehmen zeigen")}
        </div>
        <div className="grid content-start gap-2">
          {textfeld("linkedin", "LinkedIn", "z. B. https://www.linkedin.com/in/lea-weber", { inputMode: "url" })}
          {sichtbar("linkedinSichtbar", "LinkedIn zeigen")}
        </div>
        <div className="grid content-start gap-2">
          {textfeld("instagram", "Instagram", "z. B. https://www.instagram.com/lea.weber", { inputMode: "url" })}
          {sichtbar("instagramSichtbar", "Instagram zeigen")}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={speichert || !hydriert}>
          {speichert ? "Wird gespeichert …" : "Speichern"}
          <PfeilPunkt />
        </Button>
        <Button type="button" variant="secondary" onClick={() => setVorschau(alsProfil(form.getValues(), foto.pfad))}>
          Vorschau
        </Button>
        <Button type="button" variant="outline" onClick={abbrechen}>
          {neu ? "Später ausfüllen" : "Abbrechen"}
        </Button>
      </div>

      {/* AC-18: how others would see the profile with the current, unsaved entries. */}
      <Dialog open={Boolean(vorschau)} onOpenChange={(offen) => !offen && setVorschau(null)}>
        <DialogContent className="max-h-[90vh] max-w-[min(94vw,860px)] overflow-y-auto">
          <DialogTitle className="pr-12">Vorschau: so sehen dich andere</DialogTitle>
          <DialogDescription>Noch nicht gespeichert. Felder, die du nicht freigibst, fehlen hier.</DialogDescription>
          {vorschau && <ProfilKarte profil={sichtbareFelder(vorschau)} fotoAdresse={foto.adresse} wohnortVerlinken={false} />}
        </DialogContent>
      </Dialog>

      <AlertDialog open={abbrechenFragen} onOpenChange={setAbbrechenFragen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Änderungen verwerfen?</AlertDialogTitle>
            <AlertDialogDescription>Was du geändert hast, wird nicht gespeichert.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Weiter bearbeiten</AlertDialogCancel>
            <AlertDialogAction onClick={verlassen}>Verwerfen</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  )
}

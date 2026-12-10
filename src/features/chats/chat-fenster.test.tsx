import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { ChatFenster } from "./chat-fenster"
import type { ChatDetail, Nachricht } from "./chats.data"

const m = vi.hoisted(() => ({
  refresh: vi.fn(),
  senden: vi.fn(),
  gelesen: vi.fn(),
  stumm: vi.fn(),
  verlassen: vi.fn(),
  aeltere: vi.fn(),
  melden: vi.fn(),
  profil: vi.fn(),
  chatLoeschen: vi.fn(),
  echtzeit: undefined as undefined | { beiNachricht: (n: Nachricht) => void },
}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: m.refresh }) }))
vi.mock("./use-echtzeit", () => ({ useEchtzeit: (o: { beiNachricht: (n: Nachricht) => void }) => (m.echtzeit = o) }))
vi.mock("@/features/mitglieder/mitglieder.actions", () => ({ mitgliedProfilLaden: m.profil }))
vi.mock("./chats.actions", () => ({
  einzelchatOeffnen: vi.fn(),
  chatLoeschen: m.chatLoeschen,
  zumVerwalterMachen: vi.fn(),
  nachrichtSenden: m.senden,
  alsGelesenMarkieren: m.gelesen,
  stummschalten: m.stumm,
  gruppeVerlassen: m.verlassen,
  aeltereLaden: m.aeltere,
  personMelden: m.melden,
}))

const n = (id: number, absender: string | null, text: string): Nachricht => ({
  id,
  chat_id: "c1",
  absender_id: absender,
  text,
  client_id: `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`,
  erstellt_am: `2026-11-16T10:0${id}:00Z`,
})

const einzel: ChatDetail = {
  id: "c1",
  art: "einzel",
  name: "Lisa Müller",
  kategorie: null,
  beschreibung: null,
  bildAdresse: null,
  partner: { id: "u-2", name: "Lisa Müller", fotoAdresse: null },
  teilnehmer: [{ id: "u-2", name: "Lisa Müller", fotoAdresse: null, verwalter: false }],
  ichBinVerwalter: false,
  stumm: false,
  nachrichten: [n(1, "u-2", "Hey Lea!"), n(2, "u-1", "Hallo Lisa"), n(3, "u-2", "<b>fett?</b>")],
  weitereAeltere: false,
}

function zeige(chat: ChatDetail = einzel) {
  return render(<ChatFenster chat={chat} ichId="u-1" zurueck={{ href: "/dashboard/chats", label: "Zurück zu den Chats" }} />)
}

beforeEach(() => {
  Object.values(m).forEach((f) => typeof f === "function" && f.mockReset())
  m.gelesen.mockResolvedValue(undefined)
})

describe("ChatFenster", () => {
  it("zeigt den Verlauf: eigene rechts, empfangene links, HTML als Text (AC-2, AC-13, EC-7)", () => {
    zeige()
    const verlauf = within(screen.getByRole("list", { name: "Nachrichten" }))
    const eigene = verlauf.getByText("Hallo Lisa").closest("li")!.querySelector(".justify-end")
    expect(eigene).not.toBeNull()
    expect(verlauf.getByText("Hey Lea!").closest("li")!.querySelector(".justify-start")).not.toBeNull()
    expect(verlauf.getByText("<b>fett?</b>")).toBeInTheDocument()
    expect(document.querySelector("b")).toBeNull()
    expect(m.gelesen).toHaveBeenCalledWith("c1")
  })

  it("zeigt bei einem leeren Chat „Schreib die erste Nachricht“ (EC-5)", () => {
    zeige({ ...einzel, nachrichten: [] })
    expect(screen.getByText("Schreib die erste Nachricht.")).toBeInTheDocument()
  })

  it("sendet mit Enter, zeigt die Nachricht sofort und dann bestätigt (AC-3)", async () => {
    let fertig!: (wert: unknown) => void
    m.senden.mockReturnValue(new Promise((r) => (fertig = r)))
    zeige()
    const feld = screen.getByRole("textbox", { name: "Nachricht schreiben" })
    fireEvent.change(feld, { target: { value: "Bis morgen!" } })
    fireEvent.keyDown(feld, { key: "Enter" })
    expect(await screen.findByText("Wird gesendet …")).toBeInTheDocument()
    expect(m.senden.mock.calls[0]![0]).toMatchObject({ chatId: "c1", text: "Bis morgen!" })
    await act(async () => fertig({ status: "gesendet", nachricht: { ...n(4, "u-1", "Bis morgen!"), client_id: m.senden.mock.calls[0]![0].clientId } }))
    expect(screen.queryByText("Wird gesendet …")).toBeNull()
    expect(screen.getAllByText("Bis morgen!")).toHaveLength(1)
  })

  it("sendet nichts Leeres (AC-9)", () => {
    zeige()
    fireEvent.click(screen.getByRole("button", { name: "Senden" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Schreib erst etwas")
    expect(m.senden).not.toHaveBeenCalled()
  })

  it("behält den Text bei einem Fehler und sendet ihn mit derselben ID erneut (EC-1, EC-2)", async () => {
    m.senden.mockRejectedValueOnce(new Error("offline"))
    zeige()
    const feld = screen.getByRole("textbox", { name: "Nachricht schreiben" })
    fireEvent.change(feld, { target: { value: "Bist du da?" } })
    await act(async () => fireEvent.keyDown(feld, { key: "Enter" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Nicht gesendet")
    m.senden.mockResolvedValue({ status: "gesendet", nachricht: { ...n(5, "u-1", "Bist du da?"), client_id: m.senden.mock.calls[0]![0].clientId } })
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "erneut versuchen" })))
    expect(m.senden.mock.calls[1]![0].clientId).toBe(m.senden.mock.calls[0]![0].clientId)
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull())
  })

  it("zeigt neue Nachrichten ohne Neuladen, jede nur einmal (AC-4)", () => {
    zeige()
    act(() => m.echtzeit!.beiNachricht(n(6, "u-2", "Neu aus Echtzeit")))
    act(() => m.echtzeit!.beiNachricht(n(6, "u-2", "Neu aus Echtzeit")))
    expect(screen.getAllByText("Neu aus Echtzeit")).toHaveLength(1)
  })

  it("bietet Stummschalten und Melden im Menü (AC-11, AC-23)", async () => {
    m.stumm.mockResolvedValue({ status: "erfolg" })
    zeige()
    fireEvent.pointerDown(screen.getByRole("button", { name: "Chat-Optionen" }), { button: 0, ctrlKey: false })
    fireEvent.click(await screen.findByRole("menuitem", { name: "Stummschalten" }))
    expect(m.stumm).toHaveBeenCalledWith("c1", true)
    fireEvent.pointerDown(screen.getByRole("button", { name: "Chat-Optionen" }), { button: 0, ctrlKey: false })
    fireEvent.click(await screen.findByRole("menuitem", { name: "Lisa Müller melden" }))
    expect(await screen.findByRole("dialog", { name: "Lisa Müller melden" })).toHaveTextContent("erfährt nicht")
  })

  it("zeigt in Gruppen Absender und „Gruppe verlassen“, gelöschte als „Ehemaliges Mitglied“ (AC-7, AC-12)", async () => {
    zeige({
      ...einzel,
      art: "gruppe",
      name: "MMK 2023",
      partner: null,
      nachrichten: [n(1, "u-2", "Hallo Gruppe"), n(2, null, "Alte Nachricht")],
    })
    expect(screen.getByText("Lisa Müller")).toBeInTheDocument()
    expect(screen.getByText("Ehemaliges Mitglied")).toBeInTheDocument()
    fireEvent.pointerDown(screen.getByRole("button", { name: "Chat-Optionen" }), { button: 0, ctrlKey: false })
    fireEvent.click(await screen.findByRole("menuitem", { name: "Gruppe verlassen" }))
    expect(m.verlassen).toHaveBeenCalledWith("c1")
  })

  it("öffnet im Einzelchat per Klick auf Name oder Bild das Profil (AC-31)", async () => {
    m.profil.mockResolvedValue({ id: "u-2", vorname: "Lisa", nachname: "Müller", studiengang: "MMK", anfangsjahr: 2023, stadt: null, beruf: "Agentur", kurzvorstellung: null, interessen: [], linkedin: null, fotoAdresse: null })
    zeige()
    expect(screen.getByRole("button", { name: "Profil von Lisa Müller ansehen" })).toBeInTheDocument()
    await act(async () => fireEvent.click(within(screen.getByRole("heading", { level: 1 })).getByRole("button", { name: "Lisa Müller" })))
    expect(m.profil).toHaveBeenCalledWith("u-2")
    expect(await screen.findByRole("dialog", { name: "Profil von Lisa Müller" })).toHaveTextContent("Agentur")
  })

  it("zeigt in Gruppen Gruppenbild, klickbare Absender und die Mitgliederliste (AC-25, AC-27, AC-31, EC-15)", async () => {
    zeige({
      ...einzel,
      art: "gruppe",
      name: "MMK 2023",
      partner: null,
      bildAdresse: "https://signiert/g.webp",
      teilnehmer: [
        { id: "u-3", name: "Tom Kurz", fotoAdresse: null, verwalter: true },
        { id: "u-2", name: "Lisa Müller", fotoAdresse: null, verwalter: false },
      ],
      nachrichten: [n(1, "u-2", "Hallo Gruppe"), n(2, "u-9", "Ich bin raus")],
    })
    expect(document.querySelector('header img[src="https://signiert/g.webp"]')).not.toBeNull()
    expect(screen.getByRole("button", { name: "Lisa Müller" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Ehemaliges Mitglied" })).toBeNull()
    fireEvent.pointerDown(screen.getByRole("button", { name: "Chat-Optionen" }), { button: 0, ctrlKey: false })
    fireEvent.click(await screen.findByRole("menuitem", { name: "Mitglieder" }))
    const liste = await screen.findByRole("dialog", { name: "Mitglieder (2)" })
    expect(within(liste).getAllByRole("listitem")[0]).toHaveTextContent("Tom Kurz")
  })

  it("sagt, wenn es die Gruppe nicht mehr gibt, und nimmt das Eingabefeld weg (EC-12)", async () => {
    m.senden.mockResolvedValue({ status: "fehler", meldung: "Diese Gruppe gibt es nicht mehr.", weg: true })
    zeige({ ...einzel, art: "gruppe", name: "MMK 2023", partner: null })
    const feld = screen.getByRole("textbox")
    fireEvent.change(feld, { target: { value: "Hallo?" } })
    await act(async () => fireEvent.keyDown(feld, { key: "Enter" }))
    const hinweis = await screen.findByText(/Diese Gruppe gibt es nicht mehr\./, { selector: "p[role=alert]" })
    expect(within(hinweis).getByRole("link", { name: "Zur Gruppenübersicht" })).toHaveAttribute("href", "/dashboard/gruppenchats")
    expect(screen.queryByRole("textbox")).toBeNull()
  })

  it("bietet im Einzelchat „Chat löschen“ mit Rückfrage an, in Gruppen nicht (AC-32)", async () => {
    zeige()
    fireEvent.pointerDown(screen.getByRole("button", { name: "Chat-Optionen" }), { button: 0, ctrlKey: false })
    fireEvent.click(await screen.findByRole("menuitem", { name: "Chat löschen" }))
    expect(await screen.findByRole("alertdialog", { name: "Chat löschen?" })).toHaveTextContent("Lisa Müller behält ihn")
    expect(m.chatLoeschen).not.toHaveBeenCalled()
  })

  it("hat in Gruppen kein „Chat löschen“", async () => {
    zeige({ ...einzel, art: "gruppe", name: "MMK 2023", partner: null })
    fireEvent.pointerDown(screen.getByRole("button", { name: "Chat-Optionen" }), { button: 0, ctrlKey: false })
    await screen.findByRole("menuitem", { name: "Mitglieder" })
    expect(screen.queryByRole("menuitem", { name: "Chat löschen" })).toBeNull()
  })

  it("zeigt über dem Eingabefeld dauerhaft den Hinweis zu sensiblen Daten (AC-38)", () => {
    zeige()
    expect(screen.getByText("Nicht Ende-zu-Ende verschlüsselt – teil hier keine sensiblen Daten.")).toBeInTheDocument()
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(/Nicht Ende-zu-Ende verschlüsselt/)
  })

  it("lässt in Gruppen eine Person über die Mitgliederliste melden (AC-11, AC-23, BUG-3)", async () => {
    zeige({
      ...einzel,
      art: "gruppe",
      name: "MMK 2023",
      partner: null,
      teilnehmer: [
        { id: "u-3", name: "Tom Kurz", fotoAdresse: null, verwalter: true },
        { id: "u-1", name: "Lea Weber", fotoAdresse: null, verwalter: false },
        { id: "u-2", name: "Lisa Müller", fotoAdresse: null, verwalter: false },
      ],
    })
    fireEvent.pointerDown(screen.getByRole("button", { name: "Chat-Optionen" }), { button: 0, ctrlKey: false })
    fireEvent.click(await screen.findByRole("menuitem", { name: "Person melden" }))
    const liste = await screen.findByRole("dialog", { name: "Mitglieder (3)" })
    expect(within(liste).queryByRole("button", { name: "Lea Weber melden" })).toBeNull()
    fireEvent.click(within(liste).getByRole("button", { name: "Lisa Müller melden" }))
    const dialog = await screen.findByRole("dialog", { name: "Lisa Müller melden" })
    expect(dialog).toHaveTextContent("erfährt nicht")
    expect(dialog.querySelector<HTMLInputElement>('input[name="gemeldetId"]')!.value).toBe("u-2")
    expect(dialog.querySelector<HTMLInputElement>('input[name="chatId"]')!.value).toBe("c1")
  })
})

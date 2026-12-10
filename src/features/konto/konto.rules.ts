// Pure account rules: throttle values, safe redirect targets, messages and how Supabase errors map
// onto them. No framework, no IO (see .dependency-cruiser.cjs → pure-rules).

// Members land on the dashboard after login and confirmation (PROJ-5 AC-9).
export const STANDARD_ZIEL = "/dashboard"

// New members without a profile go to the profile form first (PROJ-4 AC-1).
export const PROFIL_ANLEGEN = "/profil/bearbeiten"

// Pages behind the login. Later features add their paths here.
export const GESCHUETZTE_PFADE = ["/konto", "/dashboard", "/profil", "/netzwerk", "/chats"]

// Pages a logged-in member does not need (app shell: login/sign-up disappear when logged in).
export const NUR_AUSGELOGGT_PFADE = ["/anmelden", "/registrieren", "/passwort-vergessen"]

// Carries the typed e-mail from a failed login to "Passwort vergessen" (AC-23) – sessionStorage, not
// the URL, so the address never reaches a log or the browser history (security rules: no PII in URLs).
export const PASSWORT_VERGESSEN_EMAIL_KEY = "dc.passwort-vergessen-email"

// AC-8 and AC-9. Windows in seconds.
export const THROTTLE = {
  fehlversuche: { art: "anmeldung", grenze: 5, fensterSekunden: 15 * 60 },
  links: { art: "links", grenze: 5, fensterSekunden: 15 * 60 },
  ip: { art: "ip", grenze: 20, fensterSekunden: 60 * 60 },
} as const

export const MELDUNGEN = {
  falscheDaten: "E-Mail oder Passwort stimmt nicht.",
  zuViele: "Zu viele Versuche. Versuch es in 15 Minuten erneut.",
  zuVieleIp: "Von deinem Netzwerk kamen gerade sehr viele Anfragen. Bitte versuch es in einer Stunde erneut.",
  nichtBestaetigt: "Bestätige zuerst deine E-Mail-Adresse. Klick auf den Link in der Mail, die wir dir nach der Registrierung geschickt haben.",
  registriert:
    "Schau in dein Postfach für den Bestätigungslink. Hast du dich schon einmal registriert, kannst du dich direkt anmelden oder „Passwort vergessen“ nutzen.",
  linkGesendet: "Wenn es ein Konto zu dieser Adresse gibt, haben wir dir einen Link geschickt.",
  botSchutz: "Der Bot-Schutz hat nicht geklappt. Bitte lade die Seite neu und versuch es noch einmal.",
  technisch: "Da ist gerade etwas schiefgelaufen. Bitte versuch es gleich noch einmal.",
  linkUngueltig: "Dieser Link ist abgelaufen oder wurde schon benutzt.",
  schwachesPasswort: "Dieses Passwort ist zu unsicher. Bitte wähl ein anderes mit mindestens 8 Zeichen.",
  emailUngueltig: "Bitte gib eine gültige E-Mail-Adresse ein, an die wir dir schreiben können.",
} as const

/** Only internal paths are allowed as return targets, so a login can never forward to a foreign site. */
export function sichererRueckkehrPfad(weiter: string | null | undefined): string {
  if (!weiter || !weiter.startsWith("/") || weiter.startsWith("//") || weiter.includes("\\")) {
    return STANDARD_ZIEL
  }
  if (/[\u0000-\u001f]/.test(weiter)) return STANDARD_ZIEL
  return weiter
}

function liegtUnter(pfad: string, basis: string) {
  return pfad === basis || pfad.startsWith(basis + "/")
}

export type Weiterleitung = { ziel: string } | null

/** What the proxy does with a request: send logged-out visitors to the login, logged-in ones away from it. */
export function entscheideWeiterleitung(pfad: string, suche: string, eingeloggt: boolean): Weiterleitung {
  if (!eingeloggt && GESCHUETZTE_PFADE.some((p) => liegtUnter(pfad, p))) {
    return { ziel: `/anmelden?weiter=${encodeURIComponent(pfad + suche)}` }
  }
  if (eingeloggt && NUR_AUSGELOGGT_PFADE.some((p) => liegtUnter(pfad, p))) {
    return { ziel: STANDARD_ZIEL }
  }
  return null
}

export type AnmeldeFehler = "falscheDaten" | "nichtBestaetigt" | "zuViele" | "botSchutz" | "technisch"

/**
 * Maps a Supabase Auth error onto what the member sees. Everything that could reveal whether an
 * account exists collapses into "falscheDaten" (AC-10). "nichtBestaetigt" only appears after the
 * password was right, so it reveals nothing to someone who does not know it.
 */
export function anmeldeFehler(code: string | undefined, status?: number): AnmeldeFehler {
  switch (code) {
    case "email_not_confirmed":
      return "nichtBestaetigt"
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "zuViele"
    case "captcha_failed":
      return "botSchutz"
    default:
      if (status !== undefined && status >= 500) return "technisch"
      return "falscheDaten"
  }
}

/** Errors from sign-up, resend and password reset: only these change the answer; all else looks like success (AC-10). */
export function linkFehler(
  code: string | undefined,
  status?: number
): "zuViele" | "botSchutz" | "schwachesPasswort" | "emailUngueltig" | "technisch" | null {
  if (code === "over_request_rate_limit") return "zuViele"
  // over_email_send_rate_limit is deliberately not here: Supabase only sends – and so only limits –
  // mails to addresses with an account, so a separate message would reveal that it exists (BUG-6).
  if (code === "captcha_failed") return "botSchutz"
  // These say something about the password or the address itself, never whether an account exists.
  if (code === "weak_password") return "schwachesPasswort"
  if (code === "email_address_invalid") return "emailUngueltig"
  // Supabase's built-in mailer delivers only to team addresses; in production a real SMTP replaces it.
  if (code === "email_address_not_authorized") return "technisch"
  if (status !== undefined && status >= 500) return "technisch"
  return null
}

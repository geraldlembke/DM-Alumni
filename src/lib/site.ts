/**
 * Die öffentliche Basis-Adresse der Seite: `NEXT_PUBLIC_SITE_URL`, sobald sie beim Go-Live gesetzt ist
 * (siehe docs/go-live-uebergabe.md), bis dahin die vorläufige Hostinger-Adresse. Wird für Metadaten,
 * robots.txt, sitemap.xml und strukturierte Daten gebraucht, damit diese schon jetzt stimmen und sich
 * nach dem Setzen der echten Domain von selbst richtig verlinken.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://kinetic-gold-caribou-76.hostingersite.com").replace(
  /\/$/,
  "",
)

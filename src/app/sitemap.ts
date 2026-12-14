import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

// Nur die öffentlich erreichbaren Seiten; der Dashboard- und Profilbereich braucht ein Konto
// und gehört nicht in eine Sitemap (siehe robots.ts).
const OEFFENTLICHE_PFADE = [
  "",
  "/anmelden",
  "/registrieren",
  "/kontakt",
  "/impressum",
  "/datenschutz",
  "/nutzungsbedingungen",
]

export default function sitemap(): MetadataRoute.Sitemap {
  return OEFFENTLICHE_PFADE.map((pfad) => ({
    url: `${SITE_URL}${pfad}`,
    lastModified: new Date(),
  }))
}

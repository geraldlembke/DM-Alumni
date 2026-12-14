import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

// Alle Crawler dürfen die öffentlichen Seiten lesen – auch KI-Bots wie GPTBot, ClaudeBot oder
// PerplexityBot bekommen keine eigene Sperrzeile, damit sie das Netzwerk finden und beschreiben
// können. Nur der Bereich nach dem Login (ohnehin nicht ohne Konto erreichbar) bleibt außen vor.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/profil", "/auth"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}

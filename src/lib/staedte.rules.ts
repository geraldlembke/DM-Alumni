// German cities with their position (named .rules: pure data and rules), for the member map (PROJ-6) and the city suggestions in the
// profile (PROJ-4 AC-20). City level only – never an address. Pure data and rules, no IO.

export type Stadt = { name: string; lat: number; lon: number }

export const STAEDTE: readonly Stadt[] = [
  { name: "Berlin", lat: 52.52, lon: 13.405 },
  { name: "Hamburg", lat: 53.551, lon: 9.994 },
  { name: "München", lat: 48.137, lon: 11.575 },
  { name: "Köln", lat: 50.938, lon: 6.96 },
  { name: "Frankfurt am Main", lat: 50.11, lon: 8.682 },
  { name: "Stuttgart", lat: 48.776, lon: 9.183 },
  { name: "Düsseldorf", lat: 51.227, lon: 6.773 },
  { name: "Leipzig", lat: 51.34, lon: 12.375 },
  { name: "Dortmund", lat: 51.514, lon: 7.468 },
  { name: "Essen", lat: 51.456, lon: 7.012 },
  { name: "Bremen", lat: 53.079, lon: 8.802 },
  { name: "Dresden", lat: 51.05, lon: 13.738 },
  { name: "Hannover", lat: 52.376, lon: 9.732 },
  { name: "Nürnberg", lat: 49.452, lon: 11.077 },
  { name: "Duisburg", lat: 51.435, lon: 6.763 },
  { name: "Bochum", lat: 51.482, lon: 7.216 },
  { name: "Wuppertal", lat: 51.256, lon: 7.151 },
  { name: "Bielefeld", lat: 52.03, lon: 8.532 },
  { name: "Bonn", lat: 50.737, lon: 7.098 },
  { name: "Münster", lat: 51.961, lon: 7.626 },
  { name: "Mannheim", lat: 49.489, lon: 8.467 },
  { name: "Karlsruhe", lat: 49.007, lon: 8.404 },
  { name: "Augsburg", lat: 48.37, lon: 10.898 },
  { name: "Wiesbaden", lat: 50.078, lon: 8.24 },
  { name: "Mönchengladbach", lat: 51.18, lon: 6.443 },
  { name: "Gelsenkirchen", lat: 51.518, lon: 7.086 },
  { name: "Aachen", lat: 50.776, lon: 6.084 },
  { name: "Braunschweig", lat: 52.269, lon: 10.521 },
  { name: "Kiel", lat: 54.323, lon: 10.123 },
  { name: "Chemnitz", lat: 50.833, lon: 12.92 },
  { name: "Halle (Saale)", lat: 51.483, lon: 11.97 },
  { name: "Magdeburg", lat: 52.121, lon: 11.628 },
  { name: "Freiburg im Breisgau", lat: 47.999, lon: 7.842 },
  { name: "Krefeld", lat: 51.339, lon: 6.586 },
  { name: "Mainz", lat: 49.993, lon: 8.247 },
  { name: "Lübeck", lat: 53.866, lon: 10.687 },
  { name: "Erfurt", lat: 50.979, lon: 11.03 },
  { name: "Oberhausen", lat: 51.47, lon: 6.852 },
  { name: "Rostock", lat: 54.092, lon: 12.099 },
  { name: "Kassel", lat: 51.313, lon: 9.481 },
  { name: "Hagen", lat: 51.367, lon: 7.463 },
  { name: "Potsdam", lat: 52.391, lon: 13.063 },
  { name: "Saarbrücken", lat: 49.234, lon: 6.997 },
  { name: "Hamm", lat: 51.681, lon: 7.818 },
  { name: "Ludwigshafen am Rhein", lat: 49.477, lon: 8.445 },
  { name: "Oldenburg", lat: 53.143, lon: 8.214 },
  { name: "Mülheim an der Ruhr", lat: 51.427, lon: 6.882 },
  { name: "Osnabrück", lat: 52.279, lon: 8.047 },
  { name: "Leverkusen", lat: 51.046, lon: 6.984 },
  { name: "Darmstadt", lat: 49.873, lon: 8.651 },
  { name: "Heidelberg", lat: 49.399, lon: 8.672 },
  { name: "Solingen", lat: 51.171, lon: 7.083 },
  { name: "Regensburg", lat: 49.013, lon: 12.102 },
  { name: "Herne", lat: 51.538, lon: 7.22 },
  { name: "Paderborn", lat: 51.718, lon: 8.757 },
  { name: "Neuss", lat: 51.2, lon: 6.692 },
  { name: "Ingolstadt", lat: 48.766, lon: 11.426 },
  { name: "Offenbach am Main", lat: 50.1, lon: 8.766 },
  { name: "Fürth", lat: 49.477, lon: 10.989 },
  { name: "Würzburg", lat: 49.791, lon: 9.953 },
  { name: "Ulm", lat: 48.401, lon: 9.988 },
  { name: "Heilbronn", lat: 49.142, lon: 9.218 },
  { name: "Pforzheim", lat: 48.892, lon: 8.695 },
  { name: "Wolfsburg", lat: 52.423, lon: 10.787 },
  { name: "Göttingen", lat: 51.541, lon: 9.916 },
  { name: "Bottrop", lat: 51.524, lon: 6.929 },
  { name: "Reutlingen", lat: 48.491, lon: 9.211 },
  { name: "Koblenz", lat: 50.356, lon: 7.594 },
  { name: "Bremerhaven", lat: 53.54, lon: 8.581 },
  { name: "Bergisch Gladbach", lat: 50.992, lon: 7.136 },
  { name: "Recklinghausen", lat: 51.614, lon: 7.198 },
  { name: "Erlangen", lat: 49.598, lon: 11.004 },
  { name: "Jena", lat: 50.927, lon: 11.589 },
  { name: "Remscheid", lat: 51.179, lon: 7.19 },
  { name: "Trier", lat: 49.75, lon: 6.637 },
  { name: "Salzgitter", lat: 52.15, lon: 10.333 },
  { name: "Moers", lat: 51.451, lon: 6.626 },
  { name: "Siegen", lat: 50.875, lon: 8.024 },
  { name: "Hildesheim", lat: 52.152, lon: 9.951 },
  { name: "Gütersloh", lat: 51.906, lon: 8.378 },
  { name: "Kaiserslautern", lat: 49.444, lon: 7.769 },
  { name: "Cottbus", lat: 51.756, lon: 14.333 },
  { name: "Schwerin", lat: 53.635, lon: 11.401 },
  { name: "Witten", lat: 51.444, lon: 7.335 },
  { name: "Gera", lat: 50.88, lon: 12.083 },
  { name: "Iserlohn", lat: 51.375, lon: 7.7 },
  { name: "Zwickau", lat: 50.718, lon: 12.496 },
  { name: "Esslingen am Neckar", lat: 48.74, lon: 9.31 },
  { name: "Düren", lat: 50.804, lon: 6.493 },
  { name: "Ratingen", lat: 51.297, lon: 6.85 },
  { name: "Flensburg", lat: 54.794, lon: 9.446 },
  { name: "Lünen", lat: 51.616, lon: 7.528 },
  { name: "Tübingen", lat: 48.522, lon: 9.052 },
  { name: "Ludwigsburg", lat: 48.897, lon: 9.192 },
  { name: "Villingen-Schwenningen", lat: 48.062, lon: 8.493 },
  { name: "Konstanz", lat: 47.66, lon: 9.175 },
  { name: "Marburg", lat: 50.81, lon: 8.771 },
  { name: "Gießen", lat: 50.584, lon: 8.678 },
  { name: "Worms", lat: 49.634, lon: 8.35 },
  { name: "Bamberg", lat: 49.898, lon: 10.902 },
  { name: "Bayreuth", lat: 49.946, lon: 11.578 },
  { name: "Passau", lat: 48.567, lon: 13.431 },
  { name: "Landshut", lat: 48.537, lon: 12.152 },
  { name: "Rosenheim", lat: 47.856, lon: 12.129 },
  { name: "Kempten", lat: 47.726, lon: 10.316 },
  { name: "Friedrichshafen", lat: 47.65, lon: 9.48 },
  { name: "Offenburg", lat: 48.473, lon: 7.944 },
  { name: "Baden-Baden", lat: 48.762, lon: 8.24 },
  { name: "Speyer", lat: 49.317, lon: 8.431 },
  { name: "Weinheim", lat: 49.548, lon: 8.669 },
  { name: "Viernheim", lat: 49.539, lon: 8.578 },
  { name: "Schwetzingen", lat: 49.383, lon: 8.571 },
  { name: "Bensheim", lat: 49.681, lon: 8.618 },
  { name: "Neustadt an der Weinstraße", lat: 49.354, lon: 8.138 },
  { name: "Landau in der Pfalz", lat: 49.199, lon: 8.118 },
  { name: "Frankenthal", lat: 49.535, lon: 8.354 },
  { name: "Mosbach", lat: 49.353, lon: 9.151 },
  { name: "Sinsheim", lat: 49.253, lon: 8.879 },
  { name: "Hanau", lat: 50.133, lon: 8.917 },
  { name: "Fulda", lat: 50.555, lon: 9.68 },
  { name: "Aschaffenburg", lat: 49.976, lon: 9.15 },
  { name: "Schweinfurt", lat: 50.049, lon: 10.221 },
  { name: "Lüneburg", lat: 53.25, lon: 10.414 },
  { name: "Celle", lat: 52.624, lon: 10.081 },
  { name: "Emden", lat: 53.367, lon: 7.206 },
  { name: "Wilhelmshaven", lat: 53.53, lon: 8.106 },
  { name: "Stralsund", lat: 54.315, lon: 13.09 },
  { name: "Greifswald", lat: 54.093, lon: 13.387 },
  { name: "Neubrandenburg", lat: 53.557, lon: 13.261 },
  { name: "Frankfurt (Oder)", lat: 52.342, lon: 14.554 },
  { name: "Dessau-Roßlau", lat: 51.836, lon: 12.246 },
  { name: "Weimar", lat: 50.98, lon: 11.329 },
  { name: "Görlitz", lat: 51.153, lon: 14.987 },
  { name: "Plauen", lat: 50.497, lon: 12.137 },
  { name: "Lörrach", lat: 47.615, lon: 7.661 },
]

/** Lower case, umlauts and ß spelled out, punctuation and extra spaces gone: "Köln" = "koeln" = "KÖLN". */
function schluessel(text: string): string {
  return text
    .toLocaleLowerCase("de-DE")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

// Short forms people actually type.
const ALIASE: Record<string, string> = {
  frankfurt: "Frankfurt am Main",
  "frankfurt a m": "Frankfurt am Main",
  "frankfurt main": "Frankfurt am Main",
  halle: "Halle (Saale)",
  freiburg: "Freiburg im Breisgau",
  ludwigshafen: "Ludwigshafen am Rhein",
  "muelheim": "Mülheim an der Ruhr",
  offenbach: "Offenbach am Main",
  esslingen: "Esslingen am Neckar",
  neustadt: "Neustadt an der Weinstraße",
  landau: "Landau in der Pfalz",
  dessau: "Dessau-Roßlau",
}

const NACH_SCHLUESSEL = new Map(STAEDTE.map((s) => [schluessel(s.name), s]))
for (const [kurz, name] of Object.entries(ALIASE)) {
  const stadt = STAEDTE.find((s) => s.name === name)
  if (stadt) NACH_SCHLUESSEL.set(kurz, stadt)
}

/** PROJ-4 AC-33, AC-36, PROJ-6 EC-1: the one sentence wherever a place is too small for the map. */
export const KLEINE_ORTE = "Kleine Orte kennt die Karte noch nicht."
/** PROJ-4 AC-33, AC-36: in the own profile, with what to do about it. */
export const KLEINE_ORTE_RAT = "Kleine Orte kennt die Karte noch nicht – gib die nächste größere Stadt an."

/** The known city a member typed, or null (then the member is not on the map, PROJ-6 AC-12). */
export function erkenneStadt(eingabe: string | null | undefined): Stadt | null {
  if (!eingabe) return null
  return NACH_SCHLUESSEL.get(schluessel(eingabe)) ?? null
}

/** PROJ-4 AC-20: cities starting with the typed letters first, then those containing them. */
export function stadtVorschlaege(eingabe: string, hoechstens = 8): string[] {
  const s = schluessel(eingabe)
  if (s.length < 2) return []
  const anfang = STAEDTE.filter((st) => schluessel(st.name).startsWith(s))
  const enthalten = STAEDTE.filter((st) => !schluessel(st.name).startsWith(s) && schluessel(st.name).includes(s))
  return [...anfang, ...enthalten].slice(0, hoechstens).map((st) => st.name)
}

/** Cities closer than this belong to one metropolitan area on the map (PROJ-6 AC-5). */
export const REGION_RADIUS_KM = 25

function abstandKm(a: Stadt, b: Stadt): number {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLon = (b.lon - a.lon) * rad * Math.cos(((a.lat + b.lat) / 2) * rad)
  return 6371 * Math.sqrt(dLat * dLat + dLon * dLon)
}

// The list is ordered roughly by size, so the bigger city of an area becomes its centre:
// Heidelberg and Ludwigshafen belong to Mannheim, Offenbach to Frankfurt am Main.
const REGION = new Map<string, Stadt>()
const ZENTREN: Stadt[] = []
for (const stadt of STAEDTE) {
  const zentrum = ZENTREN.find((z) => abstandKm(z, stadt) <= REGION_RADIUS_KM)
  if (zentrum) REGION.set(stadt.name, zentrum)
  else {
    ZENTREN.push(stadt)
    REGION.set(stadt.name, stadt)
  }
}

/** The centre city of the area a known city belongs to, or null for unknown places. */
export function regionVon(eingabe: string | null | undefined): Stadt | null {
  const stadt = erkenneStadt(eingabe)
  return stadt ? (REGION.get(stadt.name) ?? stadt) : null
}

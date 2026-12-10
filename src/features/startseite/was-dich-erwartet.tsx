import { Kachel } from "@/components/kachel"
import { wasDichErwartet } from "./startseite.content"

export function WasDichErwartet() {
  return (
    <section id="was-dich-erwartet" aria-labelledby="erwartet-titel" className="mx-auto max-w-[1240px] scroll-mt-6 px-4 py-20 md:py-24">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <h2 id="erwartet-titel" className="display max-w-[9ch] text-[clamp(64px,11vw,150px)] lg:justify-self-end lg:text-right">
          {wasDichErwartet.titel}
        </h2>
        <div>
          <ol className="grid grid-cols-3 gap-2.5">
            {wasDichErwartet.kacheln.map((k) => (
              <li key={k.nr}>
                <Kachel ton={k.ton} className="flex h-full min-h-[160px] flex-col justify-between">
                  <span className="meta" aria-hidden="true">{k.nr}</span>
                  <b className="block text-sm font-semibold uppercase">{k.titel}</b>
                </Kachel>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

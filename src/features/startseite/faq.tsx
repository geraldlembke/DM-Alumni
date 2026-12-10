import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { faq } from "./startseite.content"

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-titel" className="mx-auto max-w-[1240px] scroll-mt-6 px-4 pb-20 md:pb-24">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <h2 id="faq-titel" className="display text-[clamp(64px,11vw,150px)]">{faq.titel}</h2>
        <Accordion type="single" collapsible className="border-t border-foreground">
          {faq.fragen.map((f, i) => (
            <AccordionItem key={f.frage} value={`frage-${i}`}>
              <AccordionTrigger className="text-left text-base font-semibold hover:no-underline hover:text-primary">
                {f.frage}
              </AccordionTrigger>
              <AccordionContent className="max-w-[60ch] text-[15px] text-muted-foreground">{f.antwort}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}

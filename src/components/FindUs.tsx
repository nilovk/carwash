import { ExternalLink, Mail, MapPin, Phone } from "lucide-react"
import business from "@/data/business.json"
import content from "@/data/content.en-IE.json"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export function FindUs() {
  const address = business.address
  const contact = business.contact

  return (
    <section id="find-us" className="scroll-mt-6 bg-secondary py-10 min-[1024px]:py-12">
      <div className="grove-container grid gap-8 min-[1024px]:grid-cols-2 min-[1024px]:gap-16">
        <div className="min-w-0">
          <p className="text-[13px] leading-5 font-bold tracking-[0.6px] text-primary">
            {content.contact.eyebrow}
          </p>
          <h2 className="mt-2 text-[28px] leading-9 font-bold tracking-[-0.6px] text-foreground">
            {content.contact.heading}
          </h2>
          <p className="mt-3 text-base leading-6 text-muted-foreground">{content.contact.body}</p>
          <div className="mt-5 flex flex-col gap-3">
            <div className="flex items-start gap-2.5 text-base leading-6 text-foreground">
              <MapPin className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <p>
                {address.line1}
                <br />
                {address.line2}
                <br />
                {address.region}, {address.country}
              </p>
            </div>
            <a
              href={contact.phoneHref}
              className="flex min-h-6 items-center gap-2.5 text-base leading-6 text-foreground [overflow-wrap:anywhere]"
            >
              <Phone className="size-5 shrink-0 text-primary" aria-hidden />
              <span className="sr-only">{content.contact.phoneLabel} </span>
              {contact.phoneDisplay}
            </a>
            <a
              href={contact.emailHref}
              className="flex min-h-6 items-center gap-2.5 text-base leading-6 text-foreground [overflow-wrap:anywhere]"
            >
              <Mail className="size-5 shrink-0 text-primary" aria-hidden />
              <span className="sr-only">{content.contact.emailLabel} </span>
              {contact.email}
            </a>
            <a
              href={contact.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-6 items-center gap-2.5 text-base leading-6 text-foreground [overflow-wrap:anywhere]"
            >
              <ExternalLink className="size-[18px] shrink-0 text-primary" aria-hidden />
              <span className="sr-only">{content.contact.facebookLabel} </span>
              {content.contact.facebookText}
              <span className="sr-only"> opens in a new tab</span>
            </a>
          </div>
          <Button asChild variant="outline" className="mt-5 h-12 px-4 shadow-none">
            <a href={contact.directionsUrl} target="_blank" rel="noopener noreferrer">
              {content.contact.directionsCta}
              <span className="sr-only"> opens in a new tab</span>
            </a>
          </Button>
        </div>
        <Card className="h-fit rounded-[16px] border-border bg-white p-6 shadow-none">
          <h3 className="text-xl leading-7 font-semibold text-foreground">
            {content.contact.hoursHeading}
          </h3>
          <ul className="mt-5">
            {business.openingHoursDisplay.map((row) => {
              const closed = row.hours === "Closed"
              return (
                <li
                  key={row.days}
                  className="flex min-h-11 items-center justify-between gap-4 text-base leading-6 text-foreground max-[359px]:min-h-16 max-[359px]:flex-col max-[359px]:items-start max-[359px]:justify-center max-[359px]:gap-1"
                >
                  <span className="max-[359px]:text-sm max-[359px]:leading-5">{row.days}</span>
                  <span className={closed ? "text-muted-foreground" : undefined}>{row.hours}</span>
                </li>
              )
            })}
          </ul>
          <p className="mt-4 text-sm leading-5 text-muted-foreground">{content.contact.hoursNote}</p>
        </Card>
      </div>
    </section>
  )
}

import type { MouseEvent } from "react"
import { Phone } from "lucide-react"
import business from "@/data/business.json"
import content from "@/data/content.en-IE.json"
import { Button } from "@/components/ui/button"
import { BrandLogo } from "@/components/BrandLogo"

function focusBooking(event: MouseEvent<HTMLAnchorElement>) {
  if (window.location.pathname !== "/") return

  event.preventDefault()
  const booking = document.getElementById("booking")
  const firstRadio = document.querySelector<HTMLElement>('#services [role="radio"]')
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

  booking?.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start",
  })
  firstRadio?.focus({ preventScroll: true })

  if (window.location.hash !== "#booking") {
    history.pushState(null, "", "#booking")
  }
}

export function SiteHeader() {
  const isHome = window.location.pathname === "/"

  return (
    <header className="flex h-[88px] items-center border-b border-border bg-white min-[1024px]:h-[104px]">
      <div className="grove-container flex w-full items-center justify-between gap-6">
        <BrandLogo placement="header" />
        <nav className="hidden items-center gap-7 min-[1024px]:flex">
          {content.navigation.items.map((item) => (
            <a
              key={item.href}
              href={isHome ? item.href : `/${item.href}`}
              className="text-sm leading-5 font-medium whitespace-nowrap text-foreground transition-colors duration-[120ms] hover:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-16">
          <a
            href={business.contact.phoneHref}
            aria-label={`${content.navigation.callLabel}, ${business.contact.phoneDisplay}`}
            className="inline-flex size-11 items-center justify-center rounded-md text-foreground min-[1200px]:h-auto min-[1200px]:w-auto min-[1200px]:gap-2"
          >
            <Phone className="size-5" aria-hidden />
            <span className="hidden text-base leading-6 min-[1200px]:inline">
              {business.contact.phoneDisplay}
            </span>
          </a>
          <Button
            asChild
            className="hidden h-11 rounded-md px-4 min-[1024px]:inline-flex"
          >
            <a href={isHome ? "#booking" : "/#booking"} onClick={focusBooking}>
              {content.navigation.cta}
            </a>
          </Button>
        </div>
      </div>
    </header>
  )
}

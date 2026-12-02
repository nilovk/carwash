import content from "@/data/content.en-IE.json"
import { BookingForm } from "@/components/BookingForm"
import { FindUs } from "@/components/FindUs"
import { Hero } from "@/components/Hero"
import { HowItWorks } from "@/components/HowItWorks"
import { NotFound } from "@/components/NotFound"
import { PrivacyRoot } from "@/components/PrivacyDialog"
import { PwaControls, PwaUpdateNotice } from "@/components/PwaControls"
import { SiteFooter } from "@/components/SiteFooter"
import { SiteHeader } from "@/components/SiteHeader"

function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:inline-flex focus:h-11 focus:items-center focus:rounded-md focus:bg-primary focus:px-4 focus:font-semibold focus:text-primary-foreground focus:ring-2 focus:ring-ring focus:ring-offset-3 focus:ring-offset-background focus:outline-none"
      onClick={(event) => {
        event.preventDefault()
        const main = document.getElementById("main-content")
        if (!main) return
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        main.focus()
        main.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        })
      }}
    >
      {content.navigation.skipLink}
    </a>
  )
}

function HomePage() {
  return (
    <>
      <main id="main-content" tabIndex={-1} className="scroll-mt-6 pt-8 pb-12 min-[1024px]:pt-12 min-[1024px]:pb-16">
        <div className="grove-container">
          <div className="mx-auto w-full min-[640px]:max-w-[680px] min-[1024px]:mx-0 min-[1024px]:grid min-[1024px]:max-w-none min-[1024px]:grid-cols-[minmax(0,1fr)_520px] min-[1024px]:items-start min-[1024px]:gap-16">
            <Hero />
            <div className="mt-6 min-w-0 min-[640px]:mx-auto min-[640px]:w-full min-[640px]:max-w-[520px] min-[1024px]:mx-0 min-[1024px]:mt-0 min-[1024px]:max-w-none">
              <BookingForm />
            </div>
          </div>
        </div>
      </main>
      <HowItWorks />
      <FindUs />
    </>
  )
}

export function App() {
  const isHome = window.location.pathname === "/"

  return (
    <PrivacyRoot>
      <PwaControls>
        <SkipLink />
        <div className="flex min-h-dvh flex-col bg-background text-foreground">
          <SiteHeader />
          {isHome ? <HomePage /> : <NotFound />}
          <PwaUpdateNotice />
          <SiteFooter />
        </div>
      </PwaControls>
    </PrivacyRoot>
  )
}

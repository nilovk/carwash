import content from "@/data/content.en-IE.json"
import { BrandLogo } from "@/components/BrandLogo"
import { InstallAppLink } from "@/components/PwaControls"
import { PrivacyTrigger } from "@/components/PrivacyDialog"

function dublinYear(now = new Date()) {
  return new Intl.DateTimeFormat("en-IE", {
    timeZone: "Europe/Dublin",
    year: "numeric",
  }).format(now)
}

export function SiteFooter() {
  const copyright = content.footer.copyright.replaceAll("{year}", dublinYear())

  return (
    <footer className="bg-[var(--grove-dark)] text-white">
      <div className="grove-container py-7">
        <div className="flex flex-col gap-5 min-[640px]:flex-row min-[640px]:items-center min-[640px]:justify-between min-[640px]:gap-6">
          <BrandLogo placement="footer" />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-5 min-[640px]:gap-6">
            <p className="text-base leading-6">{content.footer.location}</p>
            <PrivacyTrigger className="inline-flex h-11 items-center text-base leading-6 text-white hover:underline">
              {content.footer.privacyLink}
            </PrivacyTrigger>
            <InstallAppLink />
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-5 text-[13px] leading-5 text-[var(--grove-dark-muted)] min-[640px]:flex-row min-[640px]:items-start min-[640px]:justify-between min-[640px]:gap-6">
          <p>{copyright}</p>
          <p className="max-w-xl min-[640px]:text-right">{content.footer.photoCredit}</p>
        </div>
      </div>
    </footer>
  )
}

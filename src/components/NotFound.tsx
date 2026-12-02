import content from "@/data/content.en-IE.json"
import { Button } from "@/components/ui/button"

export function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="flex-1 scroll-mt-6">
      <div className="grove-container py-16">
        <h1 className="text-[28px] leading-9 font-bold tracking-[-0.6px] text-foreground">
          {content.system.notFoundHeading}
        </h1>
        <p className="mt-3 max-w-xl text-base leading-6 text-muted-foreground">
          {content.system.notFoundBody}
        </p>
        <Button asChild className="mt-6 h-12 rounded-md px-4">
          <a href="/">{content.system.notFoundCta}</a>
        </Button>
      </div>
    </main>
  )
}

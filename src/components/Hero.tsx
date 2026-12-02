import { CarFront, UserRound, type LucideIcon } from "lucide-react"
import content from "@/data/content.en-IE.json"
import { Separator } from "@/components/ui/separator"

const benefitIcons: Record<string, LucideIcon> = {
  CarFront,
  UserRound,
}

function accentLine(line: string) {
  const accent = content.hero.accentText
  const index = line.indexOf(accent)
  if (index === -1) return line

  return (
    <>
      {line.slice(0, index)}
      <span className="text-primary">{accent}</span>
      {line.slice(index + accent.length)}
    </>
  )
}

export function Hero() {
  return (
    <div>
      <p className="text-[13px] leading-5 font-bold tracking-[0.6px] text-primary">
        {content.hero.eyebrow}
      </p>
      <h1 className="mt-4 text-[34px] leading-[38px] font-extrabold tracking-[-0.8px] text-foreground min-[360px]:text-[40px] min-[360px]:leading-[44px] min-[360px]:tracking-[-1.2px] min-[640px]:text-[52px] min-[640px]:leading-[58px] min-[640px]:tracking-[-1.6px] min-[1024px]:mt-6 min-[1280px]:text-[64px] min-[1280px]:leading-[70px] min-[1280px]:tracking-[-2.2px]">
        {content.hero.desktopHeadingLines.map((line) => (
          <span key={`desktop-${line}`} className="hidden min-[1024px]:block">
            {accentLine(line)}
          </span>
        ))}
        {content.hero.mobileHeadingLines.map((line) => (
          <span key={`mobile-${line}`} className="block min-[1024px]:hidden">
            {accentLine(line)}
          </span>
        ))}
      </h1>
      <p className="mt-5 max-w-[600px] text-base leading-6 text-muted-foreground min-[1024px]:mt-6 min-[1024px]:text-lg min-[1024px]:leading-7">
        {content.hero.body}
      </p>
      <div className="mt-6 overflow-hidden rounded-[16px] bg-secondary">
        <img
          src="/assets/photos/hero-1280.webp"
          srcSet="/assets/photos/hero-640.webp 640w, /assets/photos/hero-1280.webp 1280w, /assets/photos/hero-1536.webp 1536w"
          sizes="(max-width: 359px) calc(100vw - 32px), (max-width: 639px) calc(100vw - 40px), (max-width: 1023px) 680px, calc(min(1280px, 100vw - 80px) - 584px)"
          width={1536}
          height={1024}
          alt={content.hero.imageAlt}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="aspect-video w-full object-cover object-[42%_50%]"
        />
      </div>
      <div className="mt-5 hidden items-center gap-8 min-[1024px]:flex">
        {content.hero.benefits.map((benefit, index) => {
          const Icon = benefitIcons[benefit.icon]
          return (
            <div key={benefit.text} className="flex items-center gap-8">
              {index > 0 ? (
                <div className="flex h-6 items-center" aria-hidden>
                  <Separator orientation="vertical" />
                </div>
              ) : null}
              <span className="flex items-center gap-3 text-sm leading-5 font-medium text-foreground">
                {Icon ? <Icon className="size-6 text-primary" aria-hidden /> : null}
                {benefit.text}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

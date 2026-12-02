import { CalendarDays, CarFront, MessageCircle, type LucideIcon } from "lucide-react"
import content from "@/data/content.en-IE.json"

const stepIcons: Record<string, LucideIcon> = {
  CarFront,
  CalendarDays,
  MessageCircle,
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-6 border-y border-border bg-white py-8">
      <div className="grove-container">
        <div className="min-[1024px]:grid min-[1024px]:grid-cols-[272px_repeat(3,minmax(0,1fr))] min-[1024px]:items-start min-[1024px]:gap-6">
          <h2 className="text-[28px] leading-[34px] font-bold tracking-[-0.6px] text-foreground">
            {content.steps.headingLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>
          <ol className="mt-6 grid gap-6 min-[640px]:grid-cols-3 min-[1024px]:mt-0 min-[1024px]:contents">
            {content.steps.items.map((item) => {
              const Icon = stepIcons[item.icon]
              return (
                <li
                  key={item.title}
                  className="flex items-start gap-4 min-[640px]:flex-col min-[640px]:gap-3 min-[1024px]:flex-row min-[1024px]:border-l min-[1024px]:border-border min-[1024px]:pl-6"
                >
                  {Icon ? (
                    <Icon className="size-7 shrink-0 text-primary" aria-hidden />
                  ) : null}
                  <div className="min-w-0">
                    <p className="text-base leading-[22px] font-semibold text-foreground">
                      {item.title}
                    </p>
                    <p className="text-sm leading-5 text-muted-foreground">{item.body}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}

import type { Ref } from "react"
import { Label } from "@/components/ui/label"
import { RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

type ServiceChoiceProps = {
  service: {
    id: string
    name: string
    description: string
  }
  invalid?: boolean
  inputRef?: Ref<HTMLButtonElement>
}

export function ServiceChoice({ service, invalid = false, inputRef }: ServiceChoiceProps) {
  const id = `service-${service.id}`

  return (
    <Label
      htmlFor={id}
      className={cn(
        "flex min-h-16 w-full cursor-pointer items-center gap-3.5 rounded-[10px] border border-input bg-white px-4 py-[14px] font-normal transition-[color,background-color,border-color,box-shadow] duration-[120ms]",
        "hover:border-muted-foreground hover:bg-secondary",
        "has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent",
        "has-[[data-state=checked]]:hover:border-primary has-[[data-state=checked]]:hover:bg-[var(--grove-primary-tint-hover)]",
        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-3 has-[:focus-visible]:ring-offset-background",
        "has-[[data-disabled]]:border-border has-[[data-disabled]]:bg-secondary has-[[data-disabled]]:opacity-[0.55]",
        invalid && "border-destructive",
      )}
    >
      <RadioGroupItem
        ref={inputRef}
        id={id}
        value={service.id}
        aria-invalid={invalid || undefined}
        className="border-input focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-white data-[state=checked]:[&_svg]:fill-white data-[state=checked]:[&_svg]:text-white"
      />
      <span className="min-w-0">
        <span className="block text-base leading-[22px] font-semibold text-foreground">
          {service.name}
        </span>
        <span className="block text-sm leading-5 font-normal text-muted-foreground">
          {service.description}
        </span>
      </span>
    </Label>
  )
}

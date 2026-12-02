import type { Ref } from "react"
import { Clock3 } from "lucide-react"
import content from "@/data/content.en-IE.json"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type TimeFieldProps = {
  value: string
  options: string[] | null
  invalid?: boolean
  describedBy?: string
  triggerRef?: Ref<HTMLButtonElement>
  onChange: (value: string) => void
}

export function TimeField({
  value,
  options,
  invalid = false,
  describedBy,
  triggerRef,
  onChange,
}: TimeFieldProps) {
  const dateSelected = options !== null
  const hasTimes = (options?.length ?? 0) > 0
  const selected = options?.includes(value) ? value : undefined
  const placeholder = dateSelected
    ? content.form.timePlaceholder
    : content.form.timeNoDate
  const compactPlaceholder = content.form.timePlaceholderCompact

  return (
    <div className="min-w-0">
      <Label id="preferred-time-label" htmlFor="preferred-time" className="sr-only">
        {content.form.timeLabel}
      </Label>
      <Select
        value={selected ?? ""}
        onValueChange={onChange}
        disabled={!dateSelected || !hasTimes}
      >
        <SelectTrigger
          ref={triggerRef}
          id="preferred-time"
          aria-invalid={invalid || undefined}
          aria-labelledby="preferred-time-label preferred-time-value"
          aria-describedby={
            [describedBy, dateSelected && !hasTimes ? "time-help time-empty" : "time-help"]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className="h-12 w-full px-[14px]"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <Clock3 className="size-[18px] shrink-0 text-muted-foreground" aria-hidden />
            <span className="sr-only">
              <SelectValue placeholder="">{selected ?? "\u00a0"}</SelectValue>
            </span>
            <span id="preferred-time-value" className="whitespace-nowrap text-muted-foreground">
              {selected ? (
                <span className="text-foreground">{selected}</span>
              ) : (
                <>
                  <span className="min-[640px]:hidden">{compactPlaceholder}</span>
                  <span className="hidden min-[640px]:inline">{placeholder}</span>
                  {dateSelected ? null : (
                    <span className="sr-only min-[640px]:hidden">
                      {content.form.timeNoDate}
                    </span>
                  )}
                </>
              )}
            </span>
          </span>
        </SelectTrigger>
        <SelectContent>
          {options?.map((time) => (
            <SelectItem key={time} value={time}>
              {time}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

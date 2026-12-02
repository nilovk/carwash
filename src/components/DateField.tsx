import { useState, type Ref } from "react"
import { format } from "date-fns"
import { enIE } from "date-fns/locale/en-IE"
import { CalendarDays } from "lucide-react"
import content from "@/data/content.en-IE.json"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { fromDateKey, toDateKey } from "@/lib/booking-time"
import { cn } from "@/lib/utils"

type DateFieldProps = {
  value: string
  today: Date
  isDateDisabled: (date: Date) => boolean
  invalid?: boolean
  describedBy?: string
  buttonRef?: Ref<HTMLButtonElement>
  onChange: (value: string) => void
  onOpen: () => void
}

function formatDate(value: string, pattern: string) {
  const date = fromDateKey(value)
  if (!date) return ""
  return format(date, pattern, { locale: enIE })
}

export function DateField({
  value,
  today,
  isDateDisabled,
  invalid = false,
  describedBy,
  buttonRef,
  onChange,
  onOpen,
}: DateFieldProps) {
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(today)
  const selected = fromDateKey(value)
  const shortLabel = value ? formatDate(value, "d MMM") : ""
  const longLabel = value ? formatDate(value, "d MMM yyyy") : ""

  return (
    <div className="min-w-0">
      <Label htmlFor="preferred-date" className="sr-only">
        {content.form.dateLabel}
      </Label>
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (next) {
            onOpen()
            setMonth(selected ?? today)
          }
          setOpen(next)
        }}
      >
        <PopoverTrigger asChild>
          <Button
            type="button"
            id="preferred-date"
            ref={buttonRef}
            variant="outline"
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            aria-labelledby="preferred-date-label preferred-date-value"
            className={cn(
              "h-12 w-full justify-start gap-2.5 rounded-md border-input bg-white px-[14px] font-normal shadow-none hover:border-muted-foreground hover:bg-white",
              value ? "text-foreground" : "text-muted-foreground",
            )}
          >
            <CalendarDays className="size-[18px] text-muted-foreground" aria-hidden />
            <span id="preferred-date-label" className="sr-only">
              {content.form.dateLabel}
            </span>
            <span id="preferred-date-value" className="truncate">
              {value ? (
                <>
                  <span className="min-[640px]:hidden" aria-hidden>
                    {shortLabel}
                  </span>
                  <span className="hidden min-[640px]:inline">{longLabel}</span>
                  <span className="sr-only min-[640px]:hidden">{longLabel}</span>
                </>
              ) : (
                <>
                  <span className="min-[640px]:hidden">{content.form.datePlaceholderCompact}</span>
                  <span className="hidden min-[640px]:inline">{content.form.datePlaceholder}</span>
                </>
              )}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-fit p-3">
          <Calendar
            className="bg-transparent p-0"
            month={month}
            onMonthChange={setMonth}
            today={today}
            disabled={isDateDisabled}
            selected={selected}
            onSelect={(date) => {
              if (!date || isDateDisabled(date)) return
              onChange(toDateKey(date))
              setOpen(false)
            }}
            formatters={{
              formatCaption: (month) => format(month, "MMMM yyyy", { locale: enIE }),
              formatWeekdayName: (weekday) =>
                content.form.calendarWeekdays[(weekday.getDay() + 6) % 7] ?? "",
            }}
            labels={{
              labelPrevious: () => content.form.calendarPrevious,
              labelNext: () => content.form.calendarNext,
              labelGrid: () => content.form.calendarCaption,
            }}
            autoFocus
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

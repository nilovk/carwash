import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CircleAlert, MessageCircle, WifiOff } from "lucide-react"
import { Controller, useForm, type Resolver } from "react-hook-form"
import business from "@/data/business.json"
import content from "@/data/content.en-IE.json"
import { DateField } from "@/components/DateField"
import { HandoffPanel } from "@/components/HandoffPanel"
import { PrivacyTrigger } from "@/components/PrivacyDialog"
import { ServiceChoice } from "@/components/ServiceChoice"
import { TimeField } from "@/components/TimeField"
import { useOnline } from "@/hooks/use-online"
import {
  createBookingSchema,
  type BookingDetails,
  type BookingInput,
} from "@/lib/booking-schema"
import {
  createRequestSchedule,
  inspectRequestDate,
  readDublinClock,
  reconcileRequest,
  requestTimes,
  toDateKey,
} from "@/lib/booking-time"
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"

const schedule = createRequestSchedule(business)

type PreparedRequest = {
  message: string
  url: string
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="mt-1.5 text-sm leading-5 text-destructive">
      {message}
    </p>
  )
}

function knownService(value: string) {
  return business.services.some((service) => service.id === value)
}

export function BookingForm() {
  const online = useOnline()
  const [now, setNow] = useState(() => new Date())
  const [prepared, setPrepared] = useState<PreparedRequest | null>(null)
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)
  const [notesFocused, setNotesFocused] = useState(false)
  const clockOverride = useRef<Date | null>(null)
  const submittedRef = useRef(false)
  const resolver = useCallback<Resolver<BookingInput, unknown, BookingDetails>>(
    (values, context, options) => {
      const instant = clockOverride.current ?? new Date()
      return zodResolver(
        createBookingSchema(readDublinClock(instant, schedule.timeZone), schedule),
        undefined,
        { mode: "sync" },
      )(values, context, options)
    },
    [],
  )
  const form = useForm<BookingInput, unknown, BookingDetails>({
    defaultValues: {
      service: business.booking.defaultService,
      preferredDate: "",
      preferredTime: "",
      name: "",
      phone: "",
      notes: "",
    },
    resolver,
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: true,
  })
  const { control, formState, getValues, setError, setValue, trigger, handleSubmit } = form
  const { errors, isSubmitted } = formState
  submittedRef.current = isSubmitted
  const hasErrors = Object.keys(errors).length > 0
  const clock = useMemo(() => readDublinClock(now, schedule.timeZone), [now])
  const today = useMemo(
    () => new Date(clock.year, clock.month - 1, clock.day),
    [clock.year, clock.month, clock.day],
  )
  const preferredDate = form.watch("preferredDate")
  const notes = form.watch("notes")
  const notesCount = Array.from(notes).length
  const times = preferredDate ? requestTimes(preferredDate, clock, schedule) : []
  const isDateDisabled = useCallback(
    (date: Date) => requestTimes(toDateKey(date), clock, schedule).length === 0,
    [clock],
  )

  const dismissHandoff = useCallback(() => {
    setPrepared(null)
    setCopied(false)
    setCopyFailed(false)
  }, [])

  useEffect(() => {
    const update = () => setNow(new Date())
    const timer = window.setInterval(update, 60_000)
    const onVisibility = () => {
      if (document.visibilityState === "visible") update()
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])

  useEffect(() => {
    const selection = {
      preferredDate: getValues("preferredDate"),
      preferredTime: getValues("preferredTime"),
    }
    const next = reconcileRequest(selection, clock, schedule)
    if (!next.dateCleared && !next.timeCleared) return
    if (next.dateCleared) {
      setValue("preferredDate", "")
      setValue("preferredTime", "")
    } else {
      setValue("preferredTime", "")
    }
    dismissHandoff()
    if (!submittedRef.current) return
    if (next.dateCleared) {
      const reason = inspectRequestDate(selection.preferredDate, clock, schedule)
      setError("preferredDate", {
        type: reason,
        message: reason === "closed" ? content.form.errors.closedDate : content.form.errors.invalidDate,
      })
      return
    }
    setError("preferredTime", {
      type: "invalidTime",
      message: content.form.errors.invalidTime,
    })
  }, [clock, dismissHandoff, getValues, setError, setValue])

  function editRequest() {
    const service = getValues("service")
    dismissHandoff()
    window.requestAnimationFrame(() => {
      const target =
        document.getElementById(`service-${service}`) ??
        document.querySelector<HTMLElement>("#services [role='radio']")
      target?.focus()
    })
  }

  async function copyRequest() {
    const instant = new Date()
    const parsed = createBookingSchema(readDublinClock(instant, schedule.timeZone), schedule).safeParse(
      getValues(),
    )
    if (!parsed.success) {
      clockOverride.current = instant
      await trigger(undefined, { shouldFocus: true })
      clockOverride.current = null
      dismissHandoff()
      return
    }
    const message = buildWhatsAppMessage(parsed.data)
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API is unavailable")
      }
      await navigator.clipboard.writeText(message)
      setPrepared((current) => (current ? { message, url: buildWhatsAppUrl(message) } : current))
      setCopied(true)
      setCopyFailed(false)
    } catch {
      setCopied(false)
      setCopyFailed(true)
      setPrepared((current) => (current ? { message, url: buildWhatsAppUrl(message) } : current))
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!navigator.onLine) return

    const instant = new Date()
    const current = getValues()
    const parsed = createBookingSchema(readDublinClock(instant, schedule.timeZone), schedule).safeParse(
      current,
    )
    if (parsed.success) {
      const message = buildWhatsAppMessage(parsed.data)
      const url = buildWhatsAppUrl(message)
      window.open(url, "_blank", "noopener,noreferrer")
      setPrepared({ message, url })
      setCopied(false)
      setCopyFailed(false)
    } else {
      dismissHandoff()
    }

    clockOverride.current = instant
    void handleSubmit(
      () => undefined,
      () => {
        const next = reconcileRequest(
          {
            preferredDate: current.preferredDate,
            preferredTime: current.preferredTime,
          },
          readDublinClock(instant, schedule.timeZone),
          schedule,
        )
        if (next.dateCleared) {
          setValue("preferredDate", "", { shouldValidate: false })
          setValue("preferredTime", "", { shouldValidate: false })
        } else if (next.timeCleared) {
          setValue("preferredTime", "", { shouldValidate: false })
        }
      },
    )(event).finally(() => {
      clockOverride.current = null
    })
  }

  return (
    <Card className="rounded-[16px] border-border bg-white p-5 shadow-[var(--grove-card-shadow)] min-[640px]:p-7">
      {!online ? (
        <Alert variant="offline" className="mb-5 has-[>svg]:grid-cols-[20px_1fr]">
          <WifiOff className="size-5" aria-hidden />
          <AlertDescription className="text-sm leading-5 text-foreground">
            {content.pwa.offlineBanner}
          </AlertDescription>
        </Alert>
      ) : null}
      <form method="post" action="" noValidate onSubmit={onSubmit}>
        <p className="text-[13px] leading-5 font-bold tracking-[0.6px] text-primary">
          {content.form.eyebrow}
        </p>
        <h2
          id="booking"
          className="mt-2 scroll-mt-6 text-[28px] leading-9 font-bold tracking-[-0.6px] text-foreground"
        >
          {content.form.heading}
        </h2>
        <p className="mt-2 text-base leading-6 text-muted-foreground">{content.form.intro}</p>
        {isSubmitted && hasErrors ? (
          <div
            id="form-error-summary"
            role="alert"
            className="mt-6 flex items-center gap-2 text-sm leading-5 text-destructive"
          >
            <CircleAlert className="size-[18px] shrink-0" aria-hidden />
            <p>{content.form.errorSummary}</p>
          </div>
        ) : null}

        <fieldset id="services" className="scroll-mt-6 pt-6">
          <legend className="sr-only">{content.form.serviceLegend}</legend>
          <Controller
            name="service"
            control={control}
            render={({ field, fieldState }) => (
              <RadioGroup
                name="service"
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value)
                  dismissHandoff()
                }}
                onBlur={field.onBlur}
                aria-invalid={fieldState.invalid || undefined}
                aria-describedby={fieldState.error ? "service-error" : undefined}
                aria-label={content.form.serviceLegend}
              >
                {business.services.map((item) => (
                  <ServiceChoice
                    key={item.id}
                    service={item}
                    invalid={fieldState.invalid}
                    inputRef={
                      item.id === field.value ||
                      (!knownService(field.value) && item.id === business.services[0]?.id)
                        ? field.ref
                        : undefined
                    }
                  />
                ))}
              </RadioGroup>
            )}
          />
          <FieldError id="service-error" message={errors.service?.message} />
        </fieldset>

        <fieldset className="pt-6">
          <legend className="text-sm leading-5 font-semibold text-foreground">
            {content.form.dateTimeLegend}
          </legend>
          <div className="mt-2.5 grid grid-cols-2 gap-3">
            <Controller
              name="preferredDate"
              control={control}
              render={({ field, fieldState }) => (
                <div className="min-w-0">
                  <DateField
                    value={field.value}
                    today={today}
                    isDateDisabled={isDateDisabled}
                    invalid={fieldState.invalid}
                    describedBy={fieldState.error ? "preferred-date-error" : undefined}
                    buttonRef={field.ref}
                    onOpen={() => setNow(new Date())}
                    onChange={(next) => {
                      const previous = field.value
                      field.onChange(next)
                      if (next !== previous) {
                        setValue("preferredTime", "", {
                          shouldValidate: isSubmitted,
                          shouldTouch: isSubmitted,
                        })
                      }
                      dismissHandoff()
                    }}
                  />
                  <FieldError id="preferred-date-error" message={fieldState.error?.message} />
                </div>
              )}
            />
            <Controller
              name="preferredTime"
              control={control}
              render={({ field, fieldState }) => (
                <div className="min-w-0">
                  <TimeField
                    value={field.value}
                    options={preferredDate ? times : null}
                    invalid={fieldState.invalid}
                    describedBy={fieldState.error ? "preferred-time-error" : undefined}
                    triggerRef={field.ref}
                    onChange={(next) => {
                      field.onChange(next)
                      dismissHandoff()
                    }}
                  />
                  <FieldError id="preferred-time-error" message={fieldState.error?.message} />
                </div>
              )}
            />
          </div>
          <p id="time-help" className="mt-2 text-sm leading-5 text-muted-foreground">
            {content.form.timeHelp}
          </p>
          {preferredDate && times.length === 0 ? (
            <p id="time-empty" className="mt-2 text-sm leading-5 text-muted-foreground">
              {content.form.timeEmpty}
            </p>
          ) : null}
        </fieldset>

        <fieldset className="pt-6">
          <legend className="text-sm leading-5 font-semibold text-foreground">
            {content.form.detailsLegend}
          </legend>
          <div className="mt-2.5 grid grid-cols-1 gap-3 min-[640px]:grid-cols-2">
            <Controller
              name="name"
              control={control}
              render={({ field, fieldState }) => (
                <div className="min-w-0">
                  <Label htmlFor="customer-name" className="sr-only">
                    {content.form.nameLabel}
                  </Label>
                  <Input
                    {...field}
                    id="customer-name"
                    type="text"
                    autoComplete="name"
                    placeholder={content.form.namePlaceholder}
                    aria-invalid={fieldState.invalid || undefined}
                    aria-describedby={fieldState.error ? "customer-name-error" : undefined}
                    onChange={(event) => {
                      field.onChange(event.target.value)
                      dismissHandoff()
                    }}
                  />
                  <FieldError id="customer-name-error" message={fieldState.error?.message} />
                </div>
              )}
            />
            <Controller
              name="phone"
              control={control}
              render={({ field, fieldState }) => (
                <div className="min-w-0">
                  <Label htmlFor="customer-phone" className="sr-only">
                    {content.form.phoneLabel}
                  </Label>
                  <Input
                    {...field}
                    id="customer-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder={content.form.phonePlaceholder}
                    aria-invalid={fieldState.invalid || undefined}
                    aria-describedby={fieldState.error ? "customer-phone-error" : undefined}
                    onChange={(event) => {
                      field.onChange(event.target.value)
                      dismissHandoff()
                    }}
                  />
                  <FieldError id="customer-phone-error" message={fieldState.error?.message} />
                </div>
              )}
            />
          </div>
          <Controller
            name="notes"
            control={control}
            render={({ field, fieldState }) => (
              <div className="mt-3">
                <Label htmlFor="customer-notes" className="sr-only">
                  {content.form.notesLabel}
                </Label>
                <Textarea
                  {...field}
                  id="customer-notes"
                  placeholder={content.form.notesPlaceholder}
                  aria-invalid={fieldState.invalid || undefined}
                  aria-describedby={
                    fieldState.error ? "notes-help customer-notes-error" : "notes-help"
                  }
                  onChange={(event) => {
                    field.onChange(event.target.value)
                    dismissHandoff()
                  }}
                  onFocus={() => setNotesFocused(true)}
                  onBlur={() => {
                    field.onBlur()
                    setNotesFocused(false)
                  }}
                />
                <div
                  id="notes-help"
                  className={
                    notesFocused
                      ? "mt-2 flex items-start justify-between gap-3 text-sm leading-5 text-muted-foreground"
                      : "sr-only"
                  }
                >
                  <p>{content.form.notesHelp}</p>
                  {notesFocused ? <p className="shrink-0 tabular-nums">{notesCount}/300</p> : null}
                </div>
                <FieldError id="customer-notes-error" message={fieldState.error?.message} />
              </div>
            )}
          />
        </fieldset>

        <Button
          type="submit"
          size="lg"
          className="mt-5 w-full min-w-0 rounded-md max-[319px]:h-auto max-[319px]:min-h-[52px] max-[319px]:whitespace-normal"
          disabled={!online}
        >
          <MessageCircle className="size-5" aria-hidden />
          {online ? content.form.cta : content.pwa.offlineButton}
        </Button>
        <p className="mt-2.5 text-center text-[13px] leading-5 text-muted-foreground">
          {content.form.handoffHelp}
        </p>
        {prepared ? (
          <HandoffPanel
            message={prepared.message}
            url={prepared.url}
            online={online}
            copied={copied}
            copyFailed={copyFailed}
            onCopy={() => {
              void copyRequest()
            }}
            onEdit={editRequest}
          />
        ) : null}
        <div className="mt-2 flex justify-center">
          <PrivacyTrigger className="inline-flex h-11 items-center justify-center text-[13px] leading-5 text-foreground underline underline-offset-2">
            {content.form.privacyLink}
          </PrivacyTrigger>
        </div>
      </form>
    </Card>
  )
}

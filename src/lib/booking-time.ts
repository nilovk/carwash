export type DublinClock = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

export type OpeningWindow = {
  open: string
  close: string
}

export type RequestSchedule = {
  timeZone: string
  openingHours: { [weekday: string]: OpeningWindow | null }
  closedDates: readonly string[]
  timeStepMinutes: number
  minimumLeadMinutes: number
  maximumAdvanceDays: number
  lastRequestedStartMinutesBeforeClose: number
}

const DATE_KEY = /^(\d{4})-(\d{2})-(\d{2})$/
const CLOCK = /^(\d{2}):(\d{2})$/

export function readDublinClock(instant: Date, timeZone = "Europe/Dublin"): DublinClock {
  const parts = new Intl.DateTimeFormat("en-IE", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant)

  const read = (type: Intl.DateTimeFormatPartTypes) => {
    const raw = parts.find((part) => part.type === type)?.value ?? ""
    if (!/^\d+$/.test(raw)) {
      throw new Error(`Dublin clock is missing ${type}`)
    }
    return Number(raw)
  }

  const hour = read("hour")
  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: hour === 24 ? 0 : hour,
    minute: read("minute"),
    second: read("second"),
  }
}

export function toDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function fromDateKey(value: string) {
  const parts = parseDateKey(value)
  if (!parts) return undefined
  return new Date(parts.year, parts.month - 1, parts.day)
}

export function requestTimes(dateKey: string, clock: DublinClock, schedule: RequestSchedule) {
  const date = parseDateKey(dateKey)
  if (!date) return []

  const todayKey = dateKeyFromParts(clock.year, clock.month, clock.day)
  const horizon = addDays(clock.year, clock.month, clock.day, schedule.maximumAdvanceDays)
  const horizonKey = dateKeyFromParts(horizon.year, horizon.month, horizon.day)
  if (dateKey < todayKey || dateKey > horizonKey) return []
  if (schedule.closedDates.includes(dateKey)) return []

  const window = schedule.openingHours[String(weekdayIndex(date.year, date.month, date.day))]
  if (!window) return []

  const earliest =
    dateKey === todayKey
      ? earliestTodayMinutes(clock, schedule.minimumLeadMinutes, schedule.timeStepMinutes)
      : null
  if (dateKey === todayKey && earliest == null) return []

  return listSlots(
    window.open,
    window.close,
    schedule.timeStepMinutes,
    schedule.lastRequestedStartMinutesBeforeClose,
    earliest,
  )
}

export function isRequestDate(dateKey: string, clock: DublinClock, schedule: RequestSchedule) {
  return requestTimes(dateKey, clock, schedule).length > 0
}

export type DateAvailability = "ok" | "invalid" | "closed" | "unavailable"

export function inspectRequestDate(
  dateKey: string,
  clock: DublinClock,
  schedule: RequestSchedule,
): DateAvailability {
  const date = parseDateKey(dateKey)
  if (!date) return "invalid"
  const weekday = weekdayIndex(date.year, date.month, date.day)
  if (weekday === 0 || weekday === 1) return "closed"
  if (!isRequestDate(dateKey, clock, schedule)) return "unavailable"
  return "ok"
}

export type RequestSelection = {
  preferredDate: string
  preferredTime: string
}

export function reconcileRequest(
  selection: RequestSelection,
  clock: DublinClock,
  schedule: RequestSchedule,
) {
  const preferredDate = selection.preferredDate.trim()
  const preferredTime = selection.preferredTime.trim()
  if (!preferredDate) {
    return {
      preferredDate: "",
      preferredTime: "",
      dateCleared: false,
      timeCleared: preferredTime !== "",
    }
  }

  if (!isRequestDate(preferredDate, clock, schedule)) {
    return {
      preferredDate: "",
      preferredTime: "",
      dateCleared: true,
      timeCleared: true,
    }
  }

  if (preferredTime && !requestTimes(preferredDate, clock, schedule).includes(preferredTime)) {
    return {
      preferredDate,
      preferredTime: "",
      dateCleared: false,
      timeCleared: true,
    }
  }

  return {
    preferredDate,
    preferredTime,
    dateCleared: false,
    timeCleared: false,
  }
}

export function instantAtDublin(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone = "Europe/Dublin",
) {
  const guess = new Date(Date.UTC(year, month - 1, day, hour, minute, second))
  const seen = readDublinClock(guess, timeZone)
  const delta =
    Date.UTC(seen.year, seen.month - 1, seen.day, seen.hour, seen.minute, seen.second) -
    Date.UTC(year, month - 1, day, hour, minute, second)
  return new Date(guess.getTime() - delta)
}

export function createRequestSchedule(source: {
  timeZone: string
  openingHours: RequestSchedule["openingHours"]
  booking: {
    closedDates: readonly string[]
    timeStepMinutes: number
    minimumLeadMinutes: number
    maximumAdvanceDays: number
    lastRequestedStartMinutesBeforeClose: number
  }
}): RequestSchedule {
  return {
    timeZone: source.timeZone,
    openingHours: source.openingHours,
    closedDates: source.booking.closedDates,
    timeStepMinutes: source.booking.timeStepMinutes,
    minimumLeadMinutes: source.booking.minimumLeadMinutes,
    maximumAdvanceDays: source.booking.maximumAdvanceDays,
    lastRequestedStartMinutesBeforeClose: source.booking.lastRequestedStartMinutesBeforeClose,
  }
}

function parseDateKey(value: string) {
  const match = DATE_KEY.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const utc = new Date(Date.UTC(year, month - 1, day))
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null
  }
  return { year, month, day }
}

function dateKeyFromParts(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

function addDays(year: number, month: number, day: number, amount: number) {
  const utc = new Date(Date.UTC(year, month - 1, day + amount))
  return {
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
    day: utc.getUTCDate(),
  }
}

function weekdayIndex(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay()
}

function earliestTodayMinutes(clock: DublinClock, leadMinutes: number, stepMinutes: number) {
  let minutes = clock.hour * 60 + clock.minute
  if (clock.second > 0) minutes += 1
  minutes += leadMinutes
  if (minutes >= 24 * 60 || stepMinutes < 1) return null
  const rounded = Math.ceil(minutes / stepMinutes) * stepMinutes
  if (rounded >= 24 * 60) return null
  return rounded
}

function listSlots(
  open: string,
  close: string,
  stepMinutes: number,
  beforeClose: number,
  earliest: number | null,
) {
  const openMinutes = parseClock(open)
  const closeMinutes = parseClock(close)
  if (openMinutes == null || closeMinutes == null || stepMinutes < 1) return []

  const last = closeMinutes - beforeClose
  const floor = earliest == null ? openMinutes : Math.max(openMinutes, earliest)
  const first = openMinutes + Math.ceil((floor - openMinutes) / stepMinutes) * stepMinutes
  const times: string[] = []
  for (let minute = first; minute <= last; minute += stepMinutes) {
    times.push(formatClock(minute))
  }
  return times
}

function parseClock(value: string) {
  const match = CLOCK.exec(value)
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2])
  if (hour > 23 || minute > 59) return null
  return hour * 60 + minute
}

function formatClock(totalMinutes: number) {
  const hour = Math.floor(totalMinutes / 60)
  const minute = totalMinutes % 60
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
}

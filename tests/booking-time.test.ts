import { describe, expect, it } from "vitest"
import business from "@/data/business.json"
import fixtures from "../spec/acceptance-fixtures.json"
import {
  createRequestSchedule,
  inspectRequestDate,
  instantAtDublin,
  readDublinClock,
  reconcileRequest,
  requestTimes,
} from "@/lib/booking-time"

const schedule = createRequestSchedule(business)
const atDublin = instantAtDublin

function timesOn(dateKey: string, instant: Date, rules: RequestSchedule = schedule) {
  return requestTimes(dateKey, readDublinClock(instant, rules.timeZone), rules)
}

function everyHalfHour(first: string, last: string) {
  const slots: string[] = []
  let [hour, minute] = first.split(":").map(Number)
  const [endHour, endMinute] = last.split(":").map(Number)
  while (hour < endHour || (hour === endHour && minute <= endMinute)) {
    slots.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`)
    minute += 30
    if (minute >= 60) {
      hour += 1
      minute -= 60
    }
  }
  return slots
}

describe("request times", () => {
  const morning = atDublin(2026, 12, 8, 9, 0, 0)

  it("reads the same Ireland clock the instant was built for", () => {
    expect(readDublinClock(morning, schedule.timeZone)).toMatchObject({
      year: 2026,
      month: 12,
      day: 8,
      hour: 9,
      minute: 0,
      second: 0,
    })
  })

  it("starts today an hour after an exact minute", () => {
    expect(timesOn("2026-12-08", morning)[0]).toBe("10:00")
  })

  it("rounds a partial minute up to the next half hour after the lead", () => {
    expect(timesOn("2026-12-08", atDublin(2026, 12, 8, 9, 0, 1))[0]).toBe("10:30")
  })

  it("disables today when the lead is past the last start", () => {
    expect(timesOn("2026-12-08", atDublin(2026, 12, 8, 16, 30, 0))).toEqual([])
  })

  it("lists the full working day for a later date", () => {
    const now = atDublin(2026, 12, 1, 10, 0, 0)
    expect(timesOn("2026-12-09", now)).toEqual(everyHalfHour("09:00", "17:00"))
    expect(timesOn("2026-12-11", now)).toEqual(everyHalfHour("09:00", "18:00"))
    expect(timesOn("2026-12-12", now)).toEqual(everyHalfHour("09:00", "16:30"))
    expect(timesOn("2026-12-13", now)).toEqual([])
    expect(timesOn("2026-12-14", now)).toEqual([])
  })

  it("keeps 09:00 Ireland time on both sides of daylight saving", () => {
    const dateKeys = ["2027-03-27", "2027-03-30", "2027-10-23", "2027-10-26"]
    const openings = dateKeys.map((dateKey) => {
      const [year, month, day] = dateKey.split("-").map(Number)
      const prior = new Date(Date.UTC(year, month - 1, day - 7))
      const now = atDublin(prior.getUTCFullYear(), prior.getUTCMonth() + 1, prior.getUTCDate(), 12, 0, 0)
      const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
      const slots = timesOn(dateKey, now)
      if (weekday === 0 || weekday === 1) {
        expect(slots).toEqual([])
      } else {
        expect(slots[0]).toBe("09:00")
      }
      return slots[0]
    })
    expect(openings).toContain("09:00")
    expect(readDublinClock(atDublin(2027, 3, 30, 9, 0, 0), schedule.timeZone).hour).toBe(9)
    expect(readDublinClock(atDublin(2027, 10, 26, 9, 0, 0), schedule.timeZone).hour).toBe(9)
  })

  it("stops at the 90-day horizon and skips a closed date", () => {
    expect(timesOn("2027-03-06", morning).length).toBeGreaterThan(0)
    expect(timesOn("2027-03-10", morning)).toEqual([])
    expect(
      timesOn("2026-12-09", morning, { ...schedule, closedDates: ["2026-12-09"] }),
    ).toEqual([])
  })

  it("follows the acceptance fixture and Europe/Dublin rather than another zone", () => {
    const instant = new Date(fixtures.now)
    const dublin = readDublinClock(instant, schedule.timeZone)
    const losAngeles = new Intl.DateTimeFormat("en-IE", {
      timeZone: "America/Los_Angeles",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(instant)

    expect(dublin).toMatchObject({ year: 2026, month: 12, day: 8, hour: 9, minute: 0, second: 0 })
    expect(losAngeles).toBe("01")
    expect(timesOn("2026-12-08", instant)[0]).toBe(fixtures.todayFirstTimeAtExactMinute)
    expect(timesOn("2026-12-08", atDublin(2026, 12, 8, 9, 0, 1))[0]).toBe(
      fixtures.todayFirstTimeAtOneSecondPastMinute,
    )
    expect(timesOn("2026-12-15", instant).at(-1)).toBe(fixtures.futureTuesdayLastTime)
    expect(timesOn("2026-12-11", instant).at(-1)).toBe(fixtures.futureFridayLastTime)
    expect(timesOn("2026-12-12", instant).at(-1)).toBe(fixtures.futureSaturdayLastTime)
    expect(readDublinClock(new Date("2026-07-08T08:00:00Z"), schedule.timeZone).hour).toBe(9)
  })

  it("includes the 90th calendar day when it is open and excludes the 91st", () => {
    const plus90 = shiftDate("2026-12-08", 90)
    const plus91 = shiftDate("2026-12-08", 91)
    const [year, month, day] = plus90.split("-").map(Number)
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()

    expect(plus91 > plus90).toBe(true)
    if (weekday === 0 || weekday === 1) {
      expect(timesOn(plus90, morning)).toEqual([])
    } else {
      expect(timesOn(plus90, morning)[0]).toBe("09:00")
    }
    expect(timesOn(plus91, morning)).toEqual([])
    expect(inspectRequestDate("2026-12-13", readDublinClock(morning), schedule)).toBe("closed")
    expect(inspectRequestDate("2026-12-14", readDublinClock(morning), schedule)).toBe("closed")
  })

  it("clears a stale time or a date that is no longer in Ireland", () => {
    const morningClock = readDublinClock(morning, schedule.timeZone)
    expect(
      reconcileRequest(
        { preferredDate: "2026-12-08", preferredTime: "10:00" },
        readDublinClock(atDublin(2026, 12, 8, 9, 0, 1), schedule.timeZone),
        schedule,
      ),
    ).toEqual({
      preferredDate: "2026-12-08",
      preferredTime: "",
      dateCleared: false,
      timeCleared: true,
    })
    expect(
      reconcileRequest(
        { preferredDate: "2026-12-10", preferredTime: "10:00" },
        morningClock,
        schedule,
      ),
    ).toMatchObject({ preferredTime: "10:00", timeCleared: false, dateCleared: false })
    expect(
      reconcileRequest(
        { preferredDate: "2026-12-08", preferredTime: "17:00" },
        readDublinClock(atDublin(2026, 12, 9, 9, 0, 0), schedule.timeZone),
        schedule,
      ),
    ).toEqual({
      preferredDate: "",
      preferredTime: "",
      dateCleared: true,
      timeCleared: true,
    })
  })
})

function shiftDate(dateKey: string, days: number) {
  const [year, month, day] = dateKey.split("-").map(Number)
  const utc = new Date(Date.UTC(year, month - 1, day + days))
  return `${utc.getUTCFullYear()}-${String(utc.getUTCMonth() + 1).padStart(2, "0")}-${String(utc.getUTCDate()).padStart(2, "0")}`
}

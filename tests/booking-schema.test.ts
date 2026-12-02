import { describe, expect, it } from "vitest"
import business from "@/data/business.json"
import content from "@/data/content.en-IE.json"
import fixtures from "../spec/acceptance-fixtures.json"
import {
  codePointLength,
  createBookingSchema,
  normalizeNotes,
  type BookingInput,
} from "@/lib/booking-schema"
import { createRequestSchedule, instantAtDublin, readDublinClock } from "@/lib/booking-time"
import { buildWhatsAppMessage } from "@/lib/whatsapp"

const schedule = createRequestSchedule(business)
const errors = content.form.errors
const fixtureClock = readDublinClock(new Date(fixtures.now), schedule.timeZone)
const schema = createBookingSchema(fixtureClock, schedule)

function clockAt(hour: number, minute: number, second: number, day = 8) {
  return readDublinClock(instantAtDublin(2026, 12, day, hour, minute, second), schedule.timeZone)
}

function issues(result: ReturnType<typeof schema.safeParse>) {
  const found = new Map<string, string>()
  if (result.success) return found
  for (const issue of result.error.issues) {
    const field = String(issue.path[0])
    if (!found.has(field)) found.set(field, issue.message)
  }
  return found
}

function parse(values: BookingInput, clock = fixtureClock) {
  return createBookingSchema(clock, schedule).safeParse(values)
}

describe("booking validation", () => {
  const valid = fixtures.validForm

  it("accepts the fixture and keeps the entered phone format", () => {
    const result = parse({ ...valid, phone: "  +353 (86) 074-3323  " })
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.phone).toBe("+353 (86) 074-3323")
    expect(result.data.name).toBe("Test Customer")
    expect(buildWhatsAppMessage(result.data)).toContain("Phone: +353 (86) 074-3323")
  })

  it("checks the current Ireland clock instead of a schema created earlier", () => {
    const today = {
      ...valid,
      preferredDate: "2026-12-08",
      preferredTime: "10:00",
    }
    expect(parse(today, clockAt(9, 0, 0)).success).toBe(true)
    const later = parse(today, clockAt(9, 0, 1))
    expect(issues(later).get("preferredTime")).toBe(errors.invalidTime)
  })

  it("accepts Unicode names and rejects empty, short, and oversized names", () => {
    expect(parse({ ...valid, name: fixtures.encodingFixture.name }).success).toBe(true)
    expect(parse({ ...valid, name: "Иван Петров" }).success).toBe(true)
    expect(parse({ ...valid, name: `И${"ван".repeat(26)}` }).success).toBe(true)
    expect(codePointLength("И".repeat(80))).toBe(80)
    expect(parse({ ...valid, name: "И".repeat(80) }).success).toBe(true)
    expect(issues(parse({ ...valid, name: "   " })).get("name")).toBe(errors.nameRequired)
    expect(issues(parse({ ...valid, name: "A" })).get("name")).toBe(errors.nameLength)
    expect(issues(parse({ ...valid, name: "И".repeat(81) })).get("name")).toBe(errors.nameLength)
    expect(issues(parse({ ...valid, name: "😀" })).get("name")).toBe(errors.nameLength)
    expect(parse({ ...valid, name: "😀A" }).success).toBe(true)
  })

  it("checks phone length and characters without rewriting a local number", () => {
    expect(parse({ ...valid, phone: "1234567" }).success).toBe(true)
    expect(parse({ ...valid, phone: "123456789012345" }).success).toBe(true)
    expect(issues(parse({ ...valid, phone: "" })).get("phone")).toBe(errors.phoneRequired)
    expect(issues(parse({ ...valid, phone: "123456" })).get("phone")).toBe(errors.phoneInvalid)
    expect(issues(parse({ ...valid, phone: "1234567890123456" })).get("phone")).toBe(errors.phoneInvalid)
    expect(issues(parse({ ...valid, phone: "1234567a" })).get("phone")).toBe(errors.phoneInvalid)
    expect(issues(parse({ ...valid, phone: "+353 87 abc 1234" })).get("phone")).toBe(errors.phoneInvalid)
    const local = parse({ ...valid, phone: "086 074 3323" })
    expect(local.success).toBe(true)
    if (local.success) expect(local.data.phone).toBe("086 074 3323")
  })

  it("counts emoji as code points and allows a line break in notes", () => {
    const emoji = "😀"
    expect(emoji.length).toBe(2)
    expect(codePointLength(emoji)).toBe(1)
    expect(parse({ ...valid, notes: emoji.repeat(300) }).success).toBe(true)
    expect(issues(parse({ ...valid, notes: emoji.repeat(301) })).get("notes")).toBe(errors.notesLength)
    expect(issues(parse({ ...valid, notes: "é".repeat(301) })).get("notes")).toBe(errors.notesLength)
    const multiline = parse({ ...valid, notes: "Line\r\nNext" })
    expect(multiline.success).toBe(true)
    if (!multiline.success) return
    expect(multiline.data.notes).toBe("Line\nNext")
    expect(normalizeNotes("\r\n")).toBe("")
    expect(buildWhatsAppMessage({ ...multiline.data, notes: "" })).toContain("Vehicle / notes: Not provided")
  })

  it("rejects control characters and keeps HTML as text", () => {
    expect(issues(parse({ ...valid, name: "Jo\u0000hn" })).get("name")).toBe(errors.controlCharacters)
    expect(issues(parse({ ...valid, name: "Jo\nhn" })).get("name")).toBe(errors.controlCharacters)
    expect(issues(parse({ ...valid, phone: "123\n4567" })).get("phone")).toBe(errors.controlCharacters)
    expect(issues(parse({ ...valid, notes: "Hello\u007F" })).get("notes")).toBe(errors.controlCharacters)
    const markup = "<script>alert(1)</script>"
    const result = parse({ ...valid, notes: markup })
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.notes).toBe(markup)
    expect(buildWhatsAppMessage(result.data)).toContain(markup)
  })

  it("uses the exact date and time messages", () => {
    expect(issues(parse({ ...valid, preferredDate: "", preferredTime: "" })).get("preferredDate")).toBe(
      errors.date,
    )
    expect(issues(parse({ ...valid, preferredDate: "", preferredTime: "" })).get("preferredTime")).toBe(
      errors.time,
    )
    expect(issues(parse({ ...valid, preferredDate: "2026-12-13" })).get("preferredDate")).toBe(
      errors.closedDate,
    )
    expect(issues(parse({ ...valid, preferredDate: "2026-12-14" })).get("preferredDate")).toBe(
      errors.closedDate,
    )
    expect(issues(parse({ ...valid, preferredDate: "2026-02-31" })).get("preferredDate")).toBe(
      errors.invalidDate,
    )
    expect(issues(parse({ ...valid, preferredDate: "2026-12-01" })).get("preferredDate")).toBe(
      errors.invalidDate,
    )
    expect(issues(parse({ ...valid, preferredTime: "08:00" })).get("preferredTime")).toBe(errors.invalidTime)
    expect(issues(parse({ ...valid, preferredTime: "" })).get("preferredTime")).toBe(errors.time)
    expect(issues(parse({ ...valid, service: "detailing" })).get("service")).toBe(errors.service)
  })

  it("does not treat a disabled time as a selected slot", () => {
    const sunday = parse({ ...valid, preferredDate: "2026-12-13", preferredTime: "10:00" })
    expect(issues(sunday).get("preferredDate")).toBe(errors.closedDate)
    expect(issues(sunday).get("preferredTime")).toBe(errors.time)
  })
})

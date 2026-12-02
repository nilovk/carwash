import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import business from "@/data/business.json"
import fixtures from "../spec/acceptance-fixtures.json"
import { createBookingSchema, type BookingDetails } from "@/lib/booking-schema"
import { createRequestSchedule, readDublinClock } from "@/lib/booking-time"
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp"

const schedule = createRequestSchedule(business)
const template = readFileSync("spec/whatsapp-template.txt", "utf8").replace(/\n$/, "")

function details(overrides: Partial<BookingDetails> = {}): BookingDetails {
  const parsed = createBookingSchema(
    readDublinClock(new Date(fixtures.now), schedule.timeZone),
    schedule,
  ).safeParse({ ...fixtures.validForm, ...overrides })
  if (!parsed.success) throw new Error("Fixture did not validate")
  return parsed.data
}

describe("WhatsApp message", () => {
  it("matches the template file and the acceptance fixture", () => {
    const message = buildWhatsAppMessage(details())
    expect(template).toContain("I’d like to request a visit.")
    expect(message).toBe(fixtures.expectedMessage)
    expect(message.endsWith("\n")).toBe(false)
    expect(message).not.toContain("{")
    expect(message).not.toContain("€")
    expect(message).not.toMatch(/Confirmed|Booked|Sent|Request received/)
  })

  it("uses Not provided and preserves unicode, line breaks, and symbols", () => {
    const empty = buildWhatsAppMessage(details({ notes: "   \r\n" }))
    expect(empty).toContain(`Vehicle / notes: ${fixtures.emptyNotesValue}`)

    const encoded = buildWhatsAppMessage(
      details({
        name: fixtures.encodingFixture.name,
        notes: fixtures.encodingFixture.notes,
      }),
    )
    expect(encoded).toContain("Name: Áine O’Neill")
    expect(encoded).toContain("Vehicle / notes: Black car & child seat + mats?\nPlease call first.")
    expect(encoded).toContain("(Ireland time)")

    const literal = buildWhatsAppMessage(details({ notes: "Keep {trimmedName} literal" }))
    expect(literal).toContain("Name: Test Customer")
    expect(literal).toContain("Vehicle / notes: Keep {trimmedName} literal")
  })

  it("names each service from business data", () => {
    for (const service of business.services) {
      const message = buildWhatsAppMessage(details({ service: service.id }))
      expect(message).toContain(`Service: ${service.name}`)
    }
  })

  it("encodes the recipient URL once", () => {
    const message = buildWhatsAppMessage(
      details({
        name: fixtures.encodingFixture.name,
        notes: fixtures.encodingFixture.notes,
      }),
    )
    const url = buildWhatsAppUrl(message)
    const parsed = new URL(url)

    expect(business.contact.whatsAppDigits).toBe("353860743323")
    expect(parsed.origin + parsed.pathname).toBe("https://wa.me/353860743323")
    expect(parsed.searchParams.getAll("text")).toEqual([message])
    expect(url).toBe(`https://wa.me/353860743323?text=${encodeURIComponent(message)}`)
    expect(url).not.toContain("api.whatsapp.com")
    expect(decodeURIComponent(url.split("?text=")[1] ?? "")).toBe(message)
  })
})

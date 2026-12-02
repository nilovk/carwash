import { z } from "zod"
import business from "@/data/business.json"
import content from "@/data/content.en-IE.json"
import {
  inspectRequestDate,
  requestTimes,
  type DublinClock,
  type RequestSchedule,
} from "@/lib/booking-time"

const errors = content.form.errors
const phoneCharacters = /^\+?[0-9 ()-]+$/

export const bookingFieldOrder = [
  "service",
  "preferredDate",
  "preferredTime",
  "name",
  "phone",
  "notes",
] as const

export type BookingField = (typeof bookingFieldOrder)[number]

export type BookingInput = {
  service: string
  preferredDate: string
  preferredTime: string
  name: string
  phone: string
  notes: string
}

export type BookingDetails = {
  service: string
  preferredDate: string
  preferredTime: string
  name: string
  phone: string
  notes: string
}

export function codePointLength(value: string) {
  return Array.from(value).length
}

export function normalizeNewlines(value: string) {
  return value.replace(/\r\n/g, "\n").replace(/\r/g, "\n")
}

export function normalizePlain(value: string) {
  return normalizeNewlines(value).trim()
}

export function normalizeNotes(value: string) {
  return normalizeNewlines(value).trim()
}

export function hasDisallowedControl(value: string, allowLineFeed: boolean) {
  const pattern = allowLineFeed ? /[\u0000-\u0009\u000B-\u001F\u007F]/ : /[\u0000-\u001F\u007F]/
  return pattern.test(value)
}

function issue(field: BookingField, message: string) {
  return { field, message }
}

export function createBookingSchema(clock: DublinClock, schedule: RequestSchedule) {
  return z
    .object({
      service: z.string(),
      preferredDate: z.string(),
      preferredTime: z.string(),
      name: z.string(),
      phone: z.string(),
      notes: z.string(),
    })
    .superRefine((value, ctx) => {
      for (const problem of bookingProblems(value, clock, schedule)) {
        ctx.addIssue({
          code: "custom",
          path: [problem.field],
          message: problem.message,
        })
      }
    })
    .transform((value): BookingDetails => {
      const service = business.services.find((item) => item.id === value.service)
      if (!service) {
        throw new Error("Validated service is missing from business data")
      }
      return {
        service: service.id,
        preferredDate: normalizePlain(value.preferredDate),
        preferredTime: normalizePlain(value.preferredTime),
        name: normalizePlain(value.name),
        phone: normalizePlain(value.phone),
        notes: normalizeNotes(value.notes),
      }
    })
}

function bookingProblems(value: BookingInput, clock: DublinClock, schedule: RequestSchedule) {
  const problems: { field: BookingField; message: string }[] = []
  const service = value.service.trim()
  if (!business.services.some((item) => item.id === service)) {
    problems.push(issue("service", errors.service))
  }

  const date = normalizePlain(value.preferredDate)
  let dateIsOpen = false
  if (hasDisallowedControl(date, false)) {
    problems.push(issue("preferredDate", errors.controlCharacters))
  } else if (date === "") {
    problems.push(issue("preferredDate", errors.date))
  } else {
    const availability = inspectRequestDate(date, clock, schedule)
    dateIsOpen = availability === "ok"
    if (availability === "closed") {
      problems.push(issue("preferredDate", errors.closedDate))
    } else if (availability !== "ok") {
      problems.push(issue("preferredDate", errors.invalidDate))
    }
  }

  const time = normalizePlain(value.preferredTime)
  const slots = dateIsOpen ? requestTimes(date, clock, schedule) : []
  if (hasDisallowedControl(time, false)) {
    problems.push(issue("preferredTime", errors.controlCharacters))
  } else if (slots.length === 0 || time === "") {
    problems.push(issue("preferredTime", errors.time))
  } else if (!slots.includes(time)) {
    problems.push(issue("preferredTime", errors.invalidTime))
  }

  const name = normalizePlain(value.name)
  if (hasDisallowedControl(name, false)) {
    problems.push(issue("name", errors.controlCharacters))
  } else if (name === "") {
    problems.push(issue("name", errors.nameRequired))
  } else if (codePointLength(name) < 2 || codePointLength(name) > 80) {
    problems.push(issue("name", errors.nameLength))
  }

  const phone = normalizePlain(value.phone)
  const digits = phone.replace(/\D/g, "")
  if (hasDisallowedControl(phone, false)) {
    problems.push(issue("phone", errors.controlCharacters))
  } else if (phone === "") {
    problems.push(issue("phone", errors.phoneRequired))
  } else if (!phoneCharacters.test(phone) || digits.length < 7 || digits.length > 15) {
    problems.push(issue("phone", errors.phoneInvalid))
  }

  const notes = normalizeNotes(value.notes)
  if (hasDisallowedControl(notes, true)) {
    problems.push(issue("notes", errors.controlCharacters))
  } else if (codePointLength(notes) > 300) {
    problems.push(issue("notes", errors.notesLength))
  }

  return problems
}

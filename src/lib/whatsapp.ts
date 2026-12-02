import { format } from "date-fns"
import { enIE } from "date-fns/locale/en-IE"
import business from "@/data/business.json"
import templateFile from "../../spec/whatsapp-template.txt?raw"
import { fromDateKey } from "@/lib/booking-time"
import type { BookingDetails } from "@/lib/booking-schema"

const emptyNotes = "Not provided"

function templateBody() {
  return templateFile.endsWith("\n") ? templateFile.slice(0, -1) : templateFile
}

export function buildWhatsAppMessage(details: BookingDetails) {
  const serviceName = business.services.find((item) => item.id === details.service)?.name
  const date = fromDateKey(details.preferredDate)
  if (!serviceName || !date) {
    throw new Error("WhatsApp message requires a known service and date")
  }

  const tokens: Record<string, string> = {
    "{serviceName}": serviceName,
    "{weekday}": format(date, "EEEE", { locale: enIE }),
    "{day}": format(date, "d", { locale: enIE }),
    "{month}": format(date, "MMMM", { locale: enIE }),
    "{year}": format(date, "yyyy", { locale: enIE }),
    "{HH:mm}": details.preferredTime,
    "{trimmedName}": details.name,
    "{trimmedPhone}": details.phone,
    "{trimmedNotesOrNotProvided}": details.notes === "" ? emptyNotes : details.notes,
  }

  return templateBody()
    .split(/(\{[^}]+\})/g)
    .map((part) => tokens[part] ?? part)
    .join("")
}

export function buildWhatsAppUrl(message: string, digits = business.contact.whatsAppDigits) {
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

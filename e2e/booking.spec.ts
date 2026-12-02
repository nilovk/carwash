import { expect, test, type Page } from "@playwright/test"
import content from "../src/data/content.en-IE.json" with { type: "json" }
import fixtures from "../spec/acceptance-fixtures.json" with { type: "json" }

const recipient = "https://wa.me/353860743323"

function decodedMessage(url: string) {
  const parsed = new URL(url)
  expect(`${parsed.origin}${parsed.pathname}`).toBe(recipient)
  const text = parsed.searchParams.get("text")
  expect(text).toBeTruthy()
  expect(url).toBe(`${recipient}?text=${encodeURIComponent(text ?? "")}`)
  return text ?? ""
}

async function openedUrls(page: Page) {
  return page.evaluate(() => (window as unknown as { __groveOpens: string[] }).__groveOpens)
}

async function openApp(page: Page, time = fixtures.now, clipboard?: "deny" | "missing") {
  const external: string[] = []
  const dialogs: string[] = []
  const consoleErrors: string[] = []
  page.on("request", (request) => {
    const url = request.url()
    if (/wa\.me|api\.whatsapp|fonts\.googleapis|google-analytics|facebook\.com|maps\.google/i.test(url)) {
      external.push(url)
    }
  })
  page.on("dialog", (dialog) => {
    dialogs.push(dialog.message())
    void dialog.dismiss()
  })
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text())
  })
  page.on("pageerror", (error) => {
    consoleErrors.push(error.message)
  })
  await page.context().route(/https:\/\/(wa\.me|api\.whatsapp\.com)\//, (route) => {
    external.push(route.request().url())
    return route.abort()
  })
  await page.clock.install({ time: new Date(time) })
  await page.addInitScript((mode) => {
    const opens: string[] = []
    ;(window as unknown as { __groveOpens: string[] }).__groveOpens = opens
    window.open = (url?: string | URL) => {
      opens.push(String(url ?? ""))
      return null
    }
    if (mode === "deny") {
      Object.defineProperty(Navigator.prototype, "clipboard", {
        configurable: true,
        get: () => ({ writeText: () => Promise.reject(new Error("denied")) }),
      })
    }
    if (mode === "missing") {
      Object.defineProperty(Navigator.prototype, "clipboard", {
        configurable: true,
        get: () => undefined,
      })
    }
  }, clipboard)
  await page.goto("/")
  return { external, dialogs, consoleErrors }
}

async function chooseDate(page: Page, name: RegExp) {
  await page.locator("#preferred-date").click()
  await page.getByRole("button", { name }).click()
}

async function chooseTime(page: Page, time: string) {
  await page.locator("#preferred-time").click()
  await page.getByRole("option", { name: time, exact: true }).click()
}

async function fillContact(
  page: Page,
  values: { name: string; phone: string; notes?: string },
) {
  await page.locator("#customer-name").fill(values.name)
  await page.locator("#customer-phone").fill(values.phone)
  if (values.notes !== undefined) await page.locator("#customer-notes").fill(values.notes)
}

async function prepareFixture(page: Page) {
  await chooseDate(page, /Thursday, 10 December 2026/)
  await chooseTime(page, "10:00")
  await fillContact(page, fixtures.validForm)
  await page.getByRole("button", { name: content.form.cta }).click()
}

test("starts with Mini Valet and does not show errors before submit", async ({ page }) => {
  const monitor = await openApp(page)
  await expect(page.locator("#service-mini-valet")).toHaveAttribute("aria-checked", "true")
  await expect(page.locator("#preferred-date")).toContainText("Choose a date")
  await expect(page.locator("#preferred-time")).toBeDisabled()
  await page.locator("#customer-name").fill("A")
  await page.locator("#customer-name").blur()
  await expect(page.getByText(content.form.errors.nameLength)).toHaveCount(0)
  expect(monitor.external).toEqual([])
  expect(monitor.consoleErrors).toEqual([])
})

test("invalid submit stays on the page and focuses the date", async ({ page }) => {
  await openApp(page)
  await page.locator("#preferred-date").click()
  await expect(page.getByRole("button", { name: /Sunday, 13 December 2026/ })).toBeDisabled()
  await expect(page.getByRole("button", { name: /Monday, 14 December 2026/ })).toBeDisabled()
  await page.keyboard.press("Escape")
  await page.getByRole("button", { name: content.form.cta }).click()
  await expect(page.locator("#preferred-date")).toBeFocused()
  await expect(page.getByRole("alert")).toHaveText(content.form.errorSummary)
  await expect(page.getByText(content.form.errors.date)).toBeVisible()
  await expect(page.getByText(content.form.errors.time)).toBeVisible()
  await expect(page.getByText(content.form.errors.nameRequired)).toBeVisible()
  await expect(page.getByText(content.form.errors.phoneRequired)).toBeVisible()
  await expect(page.getByRole("status")).toHaveCount(0)
  expect(await openedUrls(page)).toEqual([])
})

test("prepares the fixture for WhatsApp from a US browser zone without sending it", async ({ page }) => {
  const monitor = await openApp(page)
  await prepareFixture(page)
  const urls = await openedUrls(page)
  expect(urls).toHaveLength(1)
  expect(decodedMessage(urls[0])).toBe(fixtures.expectedMessage)
  await expect(page.getByRole("status")).toContainText(content.form.handoffHeading)
  await expect(page.getByRole("status")).toContainText(content.form.handoffBody)
  const formText = await page.locator("form").innerText()
  expect(formText).not.toMatch(/\bSent\b/)
  expect(formText).not.toMatch(/\bBooked\b/)
  expect(formText).not.toMatch(/\bConfirmed\b/)
  expect(formText).not.toMatch(/Request received/)
  await expect(page.locator("#customer-name")).toHaveValue(fixtures.validForm.name)
  await expect(page.locator("#customer-phone")).toHaveValue(fixtures.validForm.phone)
  await expect(page.locator("#customer-notes")).toHaveValue(fixtures.validForm.notes)
  const retry = page.getByRole("link", { name: content.form.handoffRetry })
  await expect(retry).toHaveAttribute("href", urls[0])
  await expect(retry).toHaveAttribute("rel", /noopener/)
  await expect(retry).toHaveAttribute("rel", /noreferrer/)
  expect(page.url()).toBe("http://127.0.0.1:4174/")
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0)
  expect(monitor.external).toEqual([])
  expect(monitor.dialogs).toEqual([])

  const requested: string[] = []
  await page.context().route(/https:\/\/(wa\.me|api\.whatsapp\.com)\//, (route) => {
    requested.push(route.request().url())
    return route.fulfill({
      status: 200,
      contentType: "text/html",
      body: "<!doctype html><title>intercepted</title>",
    })
  })
  const popupPromise = page.waitForEvent("popup")
  await retry.click()
  const popup = await popupPromise
  expect(requested).toEqual([urls[0]])
  expect(decodedMessage(requested[0] ?? "")).toBe(fixtures.expectedMessage)
  await popup.close()
  expect(monitor.consoleErrors).toEqual([])
})

test("keeps unicode and symbols inside one encoded text parameter", async ({ page }) => {
  await openApp(page)
  await chooseDate(page, /Thursday, 10 December 2026/)
  await chooseTime(page, "10:00")
  await fillContact(page, {
    name: fixtures.encodingFixture.name,
    phone: fixtures.validForm.phone,
    notes: `${fixtures.encodingFixture.notes}\n<script>alert(1)</script>`,
  })
  await page.getByRole("button", { name: content.form.cta }).click()
  const text = decodedMessage((await openedUrls(page))[0] ?? "")
  const raw = ((await openedUrls(page))[0] ?? "").split("?text=")[1] ?? ""
  expect(text).toContain("Name: Áine O’Neill")
  expect(text).toContain("Black car & child seat + mats?\nPlease call first.")
  expect(text).toContain("<script>alert(1)</script>")
  expect(text).toContain("(Ireland time)")
  expect(decodeURIComponent(raw)).toBe(text)
  expect(raw).not.toContain("&")
  expect(raw).not.toContain("?")
  expect(await page.locator("dialog, [role=dialog]").count()).toBe(0)
})

test("editing closes the old handoff and the next message uses the new values", async ({ page }) => {
  await openApp(page)
  await prepareFixture(page)
  await page.getByRole("button", { name: content.form.handoffEdit }).click()
  await expect(page.getByRole("status")).toHaveCount(0)
  await expect(page.locator("#service-mini-valet")).toBeFocused()
  await page.locator("#customer-name").fill("Nia")
  await expect(page.getByRole("status")).toHaveCount(0)
  await page.getByRole("button", { name: content.form.cta }).click()
  const urls = await openedUrls(page)
  expect(urls).toHaveLength(2)
  expect(decodedMessage(urls[1] ?? "")).toContain("Name: Nia")
  expect(decodedMessage(urls[1] ?? "")).not.toContain("Test Customer")
})

test("changing the date clears the time and keeps the contact fields", async ({ page }) => {
  await openApp(page)
  await chooseDate(page, /Thursday, 10 December 2026/)
  await chooseTime(page, "10:00")
  await fillContact(page, fixtures.validForm)
  await chooseDate(page, /Friday, 11 December 2026/)
  await expect(page.locator("#preferred-time")).toContainText(content.form.timePlaceholder)
  await expect(page.locator("#customer-name")).toHaveValue(fixtures.validForm.name)
  await expect(page.locator("#customer-phone")).toHaveValue(fixtures.validForm.phone)
  await expect(page.locator("#customer-notes")).toHaveValue(fixtures.validForm.notes)
})

test("rejects a time that has fallen inside the 60 minute lead", async ({ page }) => {
  await openApp(page)
  await chooseDate(page, /Today, Tuesday, 8 December 2026/)
  await chooseTime(page, "10:00")
  await fillContact(page, { name: fixtures.validForm.name, phone: fixtures.validForm.phone })
  const leadTarget = new Date("2026-12-08T09:00:01Z")
  const clockNow = await page.evaluate(() => Date.now())
  if (clockNow < leadTarget.getTime()) await page.clock.pauseAt(leadTarget)
  else await page.clock.setFixedTime(leadTarget)
  await page.getByRole("button", { name: content.form.cta }).click()
  expect(await openedUrls(page)).toEqual([])
  await expect(page.getByText(content.form.errors.invalidTime)).toBeVisible()
  await expect(page.getByRole("status")).toHaveCount(0)
})

test("drops yesterday after the Ireland date changes", async ({ page }) => {
  await openApp(page, "2026-12-08T16:00:00Z")
  await chooseDate(page, /Today, Tuesday, 8 December 2026/)
  await chooseTime(page, "17:00")
  await fillContact(page, { name: fixtures.validForm.name, phone: fixtures.validForm.phone })
  await page.clock.pauseAt(new Date("2026-12-09T10:00:00Z"))
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")))
  await expect(page.locator("#preferred-date")).toContainText(content.form.datePlaceholder)
  await expect(page.locator("#customer-name")).toHaveValue(fixtures.validForm.name)
  await page.getByRole("button", { name: content.form.cta }).click()
  expect(await openedUrls(page)).toEqual([])
  await expect(page.getByText(content.form.errors.date)).toBeVisible()
})

test("copies the request and keeps the confirmation until a field changes", async ({ page }) => {
  await openApp(page)
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
  await prepareFixture(page)
  await page.evaluate(() => {
    const clipboard = navigator.clipboard
    const original = clipboard.writeText.bind(clipboard)
    const written: string[] = []
    ;(window as unknown as { __written: string[] }).__written = written
    clipboard.writeText = (value: string) => {
      written.push(value)
      return original(value)
    }
  })
  await page.getByRole("button", { name: content.form.copyCta }).click()
  await expect(page.getByText(content.form.copied)).toBeVisible()
  const written = await page.evaluate(() => (window as unknown as { __written: string[] }).__written)
  expect(written).toEqual([fixtures.expectedMessage])
  const readBack = await page.evaluate(() => navigator.clipboard.readText())
  expect(readBack.replace(/\r\n/g, "\n")).toBe(fixtures.expectedMessage)
  await page.locator("#customer-notes").fill("Changed note")
  await expect(page.getByRole("status")).toHaveCount(0)
})

test("shows the message for manual copy when clipboard write is denied", async ({ page }) => {
  await openApp(page, fixtures.now, "deny")
  await prepareFixture(page)
  await page.getByRole("button", { name: content.form.copyCta }).click()
  const manual = page.getByLabel(content.form.manualCopyLabel)
  await expect(manual).toBeFocused()
  await expect(manual).toHaveValue(fixtures.expectedMessage)
  await expect(page.getByText(content.form.copyFailure)).toBeVisible()
  const selected = await manual.evaluate((node) => {
    const field = node as HTMLTextAreaElement
    return field.value.slice(field.selectionStart, field.selectionEnd)
  })
  expect(selected).toBe(fixtures.expectedMessage)
})

test("shows the message for manual copy when clipboard is unavailable", async ({ page }) => {
  await openApp(page, fixtures.now, "missing")
  await prepareFixture(page)
  await page.getByRole("button", { name: content.form.copyCta }).click()
  await expect(page.getByLabel(content.form.manualCopyLabel)).toHaveValue(fixtures.expectedMessage)
})

test("blocks WhatsApp while offline and keeps the typed fields", async ({ page }) => {
  await openApp(page)
  await page.context().setOffline(true)
  await expect(page.getByText(content.pwa.offlineBanner)).toBeVisible()
  const offlineButton = page.getByRole("button", { name: content.pwa.offlineButton })
  await expect(offlineButton).toBeDisabled()
  await page.locator("#customer-name").fill("Still here")
  await expect(page.locator("#customer-name")).toHaveValue("Still here")
  expect(await openedUrls(page)).toEqual([])
  await page.context().setOffline(false)
  await expect(page.getByRole("button", { name: content.form.cta })).toBeEnabled()
  await expect(page.locator("#customer-name")).toHaveValue("Still here")
  expect(await openedUrls(page)).toEqual([])
})

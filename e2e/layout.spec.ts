import { mkdirSync, writeFileSync } from "node:fs"
import { expect, test, type Page } from "@playwright/test"
import content from "../src/data/content.en-IE.json" with { type: "json" }

const widths = [320, 360, 390, 640, 768, 834, 1024, 1280, 1440, 1920]

function near(actual: number, expected: number, tolerance = 2) {
  expect(Math.abs(actual - expected), `expected ${expected} ±${tolerance}, received ${actual}`).toBeLessThanOrEqual(
    tolerance,
  )
}

async function measure(page: Page) {
  return page.evaluate(() => {
    const box = (selector: string) => {
      const node = document.querySelector(selector)
      if (!(node instanceof HTMLElement)) return null
      const rect = node.getBoundingClientRect()
      const style = getComputedStyle(node)
      return {
        x: rect.x,
        y: rect.y + window.scrollY,
        width: rect.width,
        height: rect.height,
        display: style.display,
        fontSize: style.fontSize,
        lineHeight: style.lineHeight,
      }
    }
    const h1 = document.querySelector("h1")
    const visibleLines = h1
      ? [...h1.querySelectorAll(":scope > span")]
          .filter((node) => getComputedStyle(node).display !== "none")
          .map((node) => (node.textContent ?? "").replace(/\s+/g, " ").trim())
      : []
    const rgb = (value: string) => {
      const match = value.match(/rgba?\(([^)]+)\)/)
      if (!match) return value
      return match[1]
        .split(",")
        .slice(0, 3)
        .map((part) => Number(part.trim()))
    }
    return {
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      h1Count: document.querySelectorAll("h1").length,
      h1Lines: visibleLines,
      h1: h1 ? { fontSize: getComputedStyle(h1).fontSize, lineHeight: getComputedStyle(h1).lineHeight } : null,
      header: box("header"),
      logo: box("header a[href='#main-content']"),
      nav: box("header nav"),
      headerCta: box("header a[href='#booking'], header a[href='/#booking']"),
      phoneText: box("header a[href^='tel:'] span"),
      hero: box("main img"),
      benefits: (() => {
        const node = [...document.querySelectorAll("main div")].find(
          (item) =>
            item.className.includes("min-[1024px]:flex") && item.textContent?.includes("Inside & out"),
        )
        return node ? { display: getComputedStyle(node).display } : null
      })(),
      booking: box("main [data-slot='card']"),
      steps: box("#how-it-works"),
      findUs: box("#find-us"),
      colors: {
        ctaBg: rgb(getComputedStyle(document.querySelector("form button[type='submit']") as HTMLElement).backgroundColor),
        ctaFg: rgb(getComputedStyle(document.querySelector("form button[type='submit']") as HTMLElement).color),
        body: rgb(getComputedStyle(document.body).color),
        bodyBg: rgb(getComputedStyle(document.body).backgroundColor),
        inputBorder: rgb(getComputedStyle(document.querySelector("#customer-name") as HTMLElement).borderTopColor),
        muted: rgb(getComputedStyle(document.querySelector("main p") as HTMLElement).color),
      },
    }
  })
}

test("matches the approved widths without horizontal overflow", async ({ page }) => {
  const hosts = new Set<string>()
  page.on("request", (request) => hosts.add(new URL(request.url()).host))
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/")
  await page.evaluate(() => document.fonts.ready)
  const report: Record<string, unknown> = {}

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(() => window.scrollTo(0, 0))
    const metrics = await measure(page)
    report[String(width)] = metrics
    expect(metrics.overflow, `${width}px horizontal overflow`).toBeLessThanOrEqual(1)
    expect(metrics.h1Count).toBe(1)
    if (width >= 1024) {
      expect(metrics.header?.height).toBeGreaterThanOrEqual(104)
      expect(metrics.header?.height).toBeLessThanOrEqual(104.5)
      expect(metrics.nav?.display).not.toBe("none")
      expect(metrics.headerCta?.display).not.toBe("none")
      expect(metrics.benefits?.display).toBe("flex")
      expect(metrics.h1Lines).toEqual(content.hero.desktopHeadingLines)
    } else {
      expect(metrics.header?.height).toBeGreaterThanOrEqual(88)
      expect(metrics.header?.height).toBeLessThanOrEqual(88.5)
      expect(metrics.nav?.display).toBe("none")
      expect(metrics.headerCta?.display).toBe("none")
      expect(metrics.benefits?.display).toBe("none")
      expect(metrics.h1Lines).toEqual(content.hero.mobileHeadingLines)
    }
    if (width >= 1200) expect(metrics.phoneText?.display).not.toBe("none")
    else expect(metrics.phoneText?.display).toBe("none")
  }

  await page.setViewportSize({ width: 1440, height: 900 })
  const desktop = await measure(page)
  near(desktop.logo?.width ?? 0, 200)
  near(desktop.logo?.height ?? 0, 72)
  near(desktop.logo?.x ?? 0, 80)
  near(desktop.hero?.x ?? 0, 80, 1)
  near(desktop.hero?.y ?? 0, 510, 2)
  near(desktop.hero?.width ?? 0, 696, 2)
  near(desktop.hero?.height ?? 0, 391.5, 1)
  near(desktop.booking?.x ?? 0, 840, 2)
  near(desktop.booking?.y ?? 0, 152, 2)
  near(desktop.booking?.width ?? 0, 520, 1)
  expect(desktop.booking?.height ?? 0).toBeGreaterThan(890)
  expect(desktop.h1?.fontSize).toBe("64px")

  await page.setViewportSize({ width: 834, height: 1100 })
  const tablet = await measure(page)
  near(tablet.hero?.x ?? 0, 77, 1)
  near(tablet.hero?.width ?? 0, 680, 1)
  near(tablet.hero?.y ?? 0, 340, 2)
  near(tablet.booking?.x ?? 0, 157, 2)
  near(tablet.booking?.width ?? 0, 520, 1)

  await page.setViewportSize({ width: 390, height: 844 })
  const mobile = await measure(page)
  near(mobile.hero?.x ?? 0, 20, 1)
  near(mobile.hero?.width ?? 0, 350, 1)
  near(mobile.booking?.x ?? 0, 20, 1)
  near(mobile.booking?.width ?? 0, 350, 1)
  expect(mobile.h1Lines).toEqual(["That fresh-car", "feeling."])

  await page.setViewportSize({ width: 1024, height: 900 })
  const at1024 = await measure(page)
  expect(at1024.overflow).toBeLessThanOrEqual(1)
  expect(at1024.h1?.fontSize).toBe("52px")
  expect(at1024.h1?.lineHeight).toBe("58px")
  near(at1024.hero?.width ?? 0, 360, 2)
  near(at1024.booking?.width ?? 0, 520, 1)
  expect((at1024.booking?.x ?? 0) + (at1024.booking?.width ?? 0)).toBeLessThanOrEqual(1024)

  mkdirSync("verification/m5", { recursive: true })
  for (const width of [1440, 834, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.screenshot({
      path: `verification/m5/grove-${width}.png`,
      fullPage: true,
      animations: "disabled",
    })
  }
  report.hosts = [...hosts]
  report.consoleErrors = errors
  writeFileSync("verification/m5/metrics.json", JSON.stringify(report, null, 2))
  expect(errors).toEqual([])
  expect([...hosts].every((host) => host === "127.0.0.1:4174")).toBe(true)
})

test("keeps the date popover inside the viewport", async ({ page }) => {
  await page.goto("/")
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await page.locator("#preferred-date").click()
    const popover = page.locator("[data-slot='popover-content']")
    await expect(popover).toBeVisible()
    const box = await popover.boundingBox()
    expect(box?.x ?? -1).toBeGreaterThanOrEqual(-1)
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width + 1)
    await page.keyboard.press("Escape")
    await expect(popover).toHaveCount(0)
  }
})

test("keeps controls available at 200% zoom and with a larger root font", async ({ page }) => {
  await page.goto("/")
  const cases = [
    { label: "1440 at 200%", width: 720, height: 450 },
    { label: "834 at 200%", width: 417, height: 500 },
    { label: "390 at 200%", width: 195, height: 400 },
  ]
  for (const item of cases) {
    await page.setViewportSize({ width: item.width, height: item.height })
    const state = await page.evaluate(() => {
      const control = (selector: string) => {
        const node = document.querySelector(selector)
        if (!(node instanceof HTMLElement)) return null
        const rect = node.getBoundingClientRect()
        const style = getComputedStyle(node)
        return {
          width: rect.width,
          height: rect.height,
          hidden: style.visibility === "hidden" || style.display === "none",
        }
      }
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        date: control("#preferred-date"),
        name: control("#customer-name"),
        phone: control("#customer-phone"),
        notes: control("#customer-notes"),
        cta: control("form button[type='submit']"),
      }
    })
    expect(state.date?.hidden, item.label).toBe(false)
    expect(state.name?.hidden, item.label).toBe(false)
    expect(state.phone?.hidden, item.label).toBe(false)
    expect(state.notes?.hidden, item.label).toBe(false)
    expect(state.cta?.hidden, item.label).toBe(false)
    expect(state.date?.height ?? 0, item.label).toBeGreaterThanOrEqual(44)
    expect(state.cta?.height ?? 0, item.label).toBeGreaterThanOrEqual(44)
    expect(state.overflow, item.label).toBeLessThanOrEqual(1)
  }

  await page.setViewportSize({ width: 390, height: 800 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  const enlarged = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    scroll: getComputedStyle(document.documentElement).scrollBehavior,
    root: getComputedStyle(document.documentElement).fontSize,
    cta: (document.querySelector("form button[type='submit']") as HTMLElement).getBoundingClientRect().height,
  }))
  expect(enlarged.scroll).toBe("auto")
  expect(enlarged.root).toBe("16px")
  expect(enlarged.cta).toBeGreaterThanOrEqual(44)
  expect(enlarged.overflow).toBeLessThanOrEqual(1)
})

test("exposes one heading, labels, contrast, focus and dialog behaviour", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1)

  const contrast = await page.evaluate(() => {
    const channels = (value: string) =>
      value
        .match(/rgba?\(([^)]+)\)/)?.[1]
        .split(",")
        .slice(0, 3)
        .map((part) => Number(part.trim()) / 255) ?? [0, 0, 0]
    const linear = (channel: number) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    const luminance = (value: string) => {
      const [r, g, b] = channels(value).map(linear)
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const ratio = (foreground: string, background: string) => {
      const lighter = Math.max(luminance(foreground), luminance(background))
      const darker = Math.min(luminance(foreground), luminance(background))
      return (lighter + 0.05) / (darker + 0.05)
    }
    const style = (selector: string) => getComputedStyle(document.querySelector(selector) as HTMLElement)
    const cta = style("form button[type='submit']")
    const body = style("body")
    const input = style("#customer-name")
    return {
      cta: ratio(cta.color, cta.backgroundColor),
      body: ratio(body.color, body.backgroundColor),
      inputBorder: ratio(input.borderTopColor, body.backgroundColor),
      focus: ratio(style("a[href='#main-content']").outlineColor || cta.backgroundColor, body.backgroundColor),
      primary: cta.backgroundColor,
      ctaText: cta.color,
    }
  })
  expect(contrast.cta).toBeGreaterThanOrEqual(4.5)
  expect(contrast.body).toBeGreaterThanOrEqual(4.5)
  expect(contrast.inputBorder).toBeGreaterThanOrEqual(3)
  expect(contrast.primary).toBe("rgb(199, 68, 18)")
  expect(contrast.ctaText).toBe("rgb(255, 255, 255)")

  const date = page.locator("#preferred-date")
  const time = page.locator("#preferred-time")
  await expect(date).toHaveAttribute("aria-labelledby", /preferred-date-label/)
  await expect(time).toHaveAttribute("aria-labelledby", /preferred-time-label/)
  await expect(page.getByRole("textbox", { name: content.form.nameLabel })).toHaveAttribute("id", "customer-name")
  await expect(page.getByRole("textbox", { name: content.form.phoneLabel })).toHaveAttribute("id", "customer-phone")
  await expect(page.getByRole("textbox", { name: content.form.notesLabel })).toHaveAttribute("id", "customer-notes")
  await expect(page.locator("label[for='customer-name']")).toHaveClass(/sr-only/)
  await expect(page.locator("label[for='customer-phone']")).toHaveClass(/sr-only/)
  await expect(page.locator("label[for='customer-notes']")).toHaveClass(/sr-only/)
  expect((await date.boundingBox())?.height).toBeGreaterThanOrEqual(48)
  expect((await time.boundingBox())?.height).toBeGreaterThanOrEqual(48)
  expect((await page.getByRole("button", { name: content.form.cta }).boundingBox())?.height).toBeGreaterThanOrEqual(52)
  await page.setViewportSize({ width: 1024, height: 900 })
  const phoneLink = page.getByRole("link", { name: /Call Grove/ })
  const phoneBox = await phoneLink.boundingBox()
  expect(phoneBox?.width).toBeGreaterThanOrEqual(44)
  expect(phoneBox?.height).toBeGreaterThanOrEqual(44)
  await page.setViewportSize({ width: 1440, height: 900 })

  await page.keyboard.press("Tab")
  await expect(page.getByRole("link", { name: content.navigation.skipLink })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.locator("#main-content")).toBeFocused()

  const selected = await page.evaluate(() => {
    const card = document.querySelector("label[for='service-mini-valet']") as HTMLElement
    return getComputedStyle(card).borderTopColor
  })
  expect(selected).toBe("rgb(199, 68, 18)")

  await page.locator("#service-mini-valet").focus()
  await page.keyboard.press("ArrowUp", { delay: 50 })
  await expect(page.locator("#service-car-wash")).toHaveAttribute("aria-checked", "true")
  await page.keyboard.press("ArrowDown", { delay: 50 })
  await expect(page.locator("#service-mini-valet")).toHaveAttribute("aria-checked", "true")
  await page.keyboard.press("ArrowDown", { delay: 50 })
  await expect(page.locator("#service-full-valet")).toHaveAttribute("aria-checked", "true")
  await page.locator("#service-car-wash").focus()
  await page.keyboard.press("Space", { delay: 50 })
  await expect(page.locator("#service-car-wash")).toHaveAttribute("aria-checked", "true")

  await page.locator("#customer-name").focus()
  await page.keyboard.press("Shift+Tab")
  await expect(date).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(page.locator("#service-car-wash")).toBeFocused()
  const tabStops: string[] = []
  for (let step = 0; step < 6; step += 1) {
    await page.keyboard.press("Tab")
    tabStops.push(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.id ?? ""))
  }
  expect(tabStops.slice(0, 4)).toEqual([
    "preferred-date",
    "customer-name",
    "customer-phone",
    "customer-notes",
  ])
  expect(tabStops).not.toContain("preferred-time")

  await date.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(date).toBeFocused()

  const privacy = page.getByRole("button", { name: content.form.privacyLink })
  await privacy.focus()
  await page.keyboard.press("Enter")
  const dialog = page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole("heading", { name: content.privacy.title })).toBeVisible()
  const close = dialog.getByRole("button", { name: content.privacy.close })
  await expect(close).toBeFocused()
  for (let index = 0; index < 8; index += 1) await page.keyboard.press("Tab")
  await expect(dialog).toContainText(await page.evaluate(() => document.activeElement?.textContent ?? ""))
  const trapped = await page.evaluate(() => document.activeElement?.closest("[role='dialog']") !== null)
  expect(trapped).toBe(true)
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(privacy).toBeFocused()

  await page.getByRole("button", { name: content.form.cta }).click()
  await expect(page.getByText(content.form.errorSummary)).toBeVisible()
  await expect(date).toBeFocused()
  await expect(date).toHaveAttribute("aria-invalid", "true")
  await expect(page.locator("#preferred-date-error")).toHaveText(content.form.errors.date)
  expect(page.url()).not.toContain("wa.me")
  await expect(page.getByRole("button", { name: content.form.cta })).toBeVisible()

  const dublinYear = new Intl.DateTimeFormat("en-IE", {
    timeZone: "Europe/Dublin",
    year: "numeric",
  }).format(new Date())
  await expect(page.getByText(`© ${dublinYear} Grove Car Wash & Valet.`)).toBeVisible()
  await expect(page.getByText(content.footer.photoCredit)).toBeVisible()

  const stored = await page.evaluate(() => ({
    local: localStorage.length,
    session: sessionStorage.length,
    cookie: document.cookie,
    search: location.search,
  }))
  expect(stored).toEqual({ local: 0, session: 0, cookie: "", search: "" })
})

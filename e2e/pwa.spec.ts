import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test"
import business from "../src/data/business.json" with { type: "json" }
import content from "../src/data/content.en-IE.json" with { type: "json" }
import assets from "../spec/assets-manifest.json" with { type: "json" }
import fixtures from "../spec/acceptance-fixtures.json" with { type: "json" }

const suppliedManifest = JSON.parse(readFileSync("spec/manifest.webmanifest", "utf8")) as {
  icons: Array<{ src: string; sizes: string; type: string; purpose: string }>
}
const swPath = "dist/sw.js"
const iphoneSafari =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"
const ipadSafari =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15"

function pngSize(body: Buffer) {
  return { width: body.readUInt32BE(16), height: body.readUInt32BE(20) }
}

async function installGuards(page: Page) {
  const hits: string[] = []
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => {
    errors.push(error.message)
  })
  await page.context().route(/https:\/\/(wa\.me|api\.whatsapp\.com)\//, (route) => {
    hits.push(route.request().url())
    return route.abort()
  })
  await page.addInitScript(() => {
    const opens: string[] = []
    ;(window as unknown as { __groveOpens: string[] }).__groveOpens = opens
    window.open = (url?: string | URL) => {
      opens.push(String(url ?? ""))
      return null
    }
  })
  return { hits, errors }
}

async function openedUrls(page: Page) {
  return page.evaluate(() => (window as unknown as { __groveOpens: string[] }).__groveOpens)
}

async function chooseDate(page: Page, name: RegExp) {
  await page.locator("#preferred-date").click()
  await page.getByRole("button", { name }).click()
}

async function chooseTime(page: Page, time: string) {
  await page.locator("#preferred-time").click()
  await page.getByRole("option", { name: time, exact: true }).click()
}

async function waitForActiveWorker(page: Page) {
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.ready
    if (registration.active?.state !== "activated") return false
    const precache = (await caches.keys()).find((name) => name.includes("precache"))
    if (!precache) return false
    const keys = await (await caches.open(precache)).keys()
    return keys.some((request) => new URL(request.url).pathname === "/index.html")
  })
}

async function storedMarker(page: Page, marker: string) {
  return page.evaluate(async (needle) => {
    const cacheHits: string[] = []
    const cachedUrls: string[] = []
    for (const name of await caches.keys()) {
      const cache = await caches.open(name)
      for (const request of await cache.keys()) {
        cachedUrls.push(request.url)
        if (request.url.includes(needle)) cacheHits.push(request.url)
        const response = await cache.match(request)
        if (!response) continue
        const text = await response.clone().text()
        if (text.includes(needle)) cacheHits.push(request.url)
      }
    }
    const idbHits: string[] = []
    const databases = indexedDB.databases ? await indexedDB.databases() : []
    for (const info of databases) {
      if (!info.name) continue
      const dumped = await new Promise<string>((resolve) => {
        const open = indexedDB.open(info.name as string)
        open.onerror = () => resolve("")
        open.onsuccess = () => {
          const db = open.result
          const stores = [...db.objectStoreNames]
          if (stores.length === 0) {
            db.close()
            resolve("")
            return
          }
          const parts: string[] = []
          let left = stores.length
          const finish = () => {
            left -= 1
            if (left === 0) {
              db.close()
              resolve(parts.join("\n"))
            }
          }
          const tx = db.transaction(stores, "readonly")
          for (const store of stores) {
            const request = tx.objectStore(store).getAll()
            request.onsuccess = () => {
              parts.push(JSON.stringify(request.result))
              finish()
            }
            request.onerror = () => finish()
          }
        }
      })
      if (dumped.includes(needle)) idbHits.push(info.name)
    }
    const local = Array.from({ length: localStorage.length }, (_, index) => {
      const key = localStorage.key(index) ?? ""
      return `${key}=${localStorage.getItem(key) ?? ""}`
    }).join("\n")
    const session = Array.from({ length: sessionStorage.length }, (_, index) => {
      const key = sessionStorage.key(index) ?? ""
      return `${key}=${sessionStorage.getItem(key) ?? ""}`
    }).join("\n")
    return {
      local: local.includes(needle),
      session: session.includes(needle),
      cookie: document.cookie.includes(needle),
      url: location.href.includes(needle),
      localCount: localStorage.length,
      sessionCount: sessionStorage.length,
      cookieLength: document.cookie.length,
      cacheHits,
      cachedUrls,
      idbHits,
    }
  }, marker)
}

async function dispatchInstallPrompt(page: Page, outcome: "accepted" | "dismissed") {
  return page.evaluate((next) => {
    const event = new Event("beforeinstallprompt", { cancelable: true })
    Object.assign(event, {
      prompt: () => {
        ;(window as unknown as { __prompted: boolean }).__prompted = true
        return Promise.resolve()
      },
      userChoice: Promise.resolve({ outcome: next, platform: "web" }),
    })
    window.dispatchEvent(event)
    return event.defaultPrevented
  }, outcome)
}

async function freshPage(
  browser: Browser,
  options?: { userAgent?: string; script?: string },
) {
  const context = await browser.newContext({
    userAgent: options?.userAgent,
    viewport: { width: 1280, height: 720 },
    timezoneId: "America/Los_Angeles",
  })
  const page = await context.newPage()
  const guard = await installGuards(page)
  if (options?.script) await page.addInitScript(options.script)
  return { context, page, guard }
}

async function closeContext(context: BrowserContext) {
  await context.close()
}

test("publishes the supplied manifest, icons and a static-only service worker", async ({ page }) => {
  const guard = await installGuards(page)
  await page.goto("/")
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", /manifest\.webmanifest$/)
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    "href",
    "/assets/brand/apple-touch-icon-180.png",
  )
  await expect(page.locator('link[rel="icon"][sizes="32x32"]')).toHaveAttribute(
    "href",
    "/assets/brand/favicon-32.png",
  )
  await expect(page.locator('link[rel="icon"][sizes="16x16"]')).toHaveAttribute(
    "href",
    "/assets/brand/favicon-16.png",
  )

  const manifestResponse = await page.request.get("/manifest.webmanifest")
  expect(manifestResponse.headers()["content-type"]).toContain("application/manifest+json")
  const manifest = await manifestResponse.json()
  expect(manifest).toMatchObject({
    id: "/",
    name: "Grove Car Wash & Valet",
    short_name: "Grove Wash",
    description: "Request a car wash or valet in Athlone.",
    lang: "en-IE",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#161719",
    theme_color: "#161719",
  })
  expect(manifest.icons).toEqual(suppliedManifest.icons)

  const iconFiles = assets.files.filter((file) =>
    [
      "assets/brand/icon-192.png",
      "assets/brand/icon-512.png",
      "assets/brand/icon-maskable-512.png",
      "assets/brand/apple-touch-icon-180.png",
      "assets/brand/favicon-32.png",
      "assets/brand/favicon-16.png",
      "assets/brand/favicon.ico",
    ].includes(file.path),
  )
  for (const file of iconFiles) {
    const response = await page.request.get(`/${file.path}`)
    expect(response.status()).toBe(200)
    const body = await response.body()
    expect(createHash("sha256").update(body).digest("hex")).toBe(file.sha256)
    if (file.path.endsWith(".png")) {
      expect(pngSize(body)).toEqual({ width: file.width, height: file.height })
    }
  }

  const worker = await (await page.request.get("/sw.js")).text()
  expect(worker).toContain("SKIP_WAITING")
  expect(worker).not.toContain("clientsClaim")
  expect(worker).not.toContain("wa.me")
  expect(worker).not.toContain("whatsapp")
  expect(worker).not.toContain("google-analytics")
  expect(worker).not.toContain("workbox-background-sync")
  expect(worker).not.toContain("grove-app-icon-master")
  expect(worker).not.toContain("hero-master")
  expect(worker).not.toContain("grove-logo-master")
  expect(worker).toContain("/index.html")
  expect(worker).toContain("icon-maskable-512.png")
  expect(worker).toContain("inter-latin-wght-normal.woff2")
  expect(worker).toContain("hero-1280.webp")
  expect(guard.hits).toEqual([])
  expect(guard.errors).toEqual([])
  await expect(page.getByRole("button", { name: content.footer.installCta })).toHaveCount(0)
})

test("reloads the shell offline after the first online visit and does not open WhatsApp when the network returns", async ({
  page,
}) => {
  const guard = await installGuards(page)
  await page.goto("/")
  await waitForActiveWorker(page)
  await page.context().setOffline(true)
  await page.reload()
  await expect(page.getByRole("heading", { level: 1 })).toContainText("fresh-car")
  const photo = page.getByRole("img", { name: content.hero.imageAlt })
  await expect(photo).toBeVisible()
  const loaded = await photo.evaluate((node) => {
    const image = node as HTMLImageElement
    return {
      width: image.naturalWidth,
      src: image.currentSrc,
    }
  })
  expect(loaded.width).toBeGreaterThan(0)
  expect(loaded.src).toContain("/assets/photos/hero-")
  const font = await page.evaluate(async () => {
    await document.fonts.ready
    const face = [...document.fonts].find((item) => item.family.replaceAll('"', "") === "Inter")
    return {
      family: getComputedStyle(document.body).fontFamily,
      status: face?.status ?? "missing",
    }
  })
  expect(font.family).toContain("Inter")
  expect(font.status).toBe("loaded")
  await expect(page.getByRole("link", { name: /Phone \/ WhatsApp/ })).toContainText(
    business.contact.phoneDisplay,
  )
  await expect(page.getByText(business.address.line1)).toBeVisible()
  await expect(page.getByText(content.pwa.offlineBanner)).toBeVisible()
  await expect(page.getByRole("button", { name: content.pwa.offlineButton })).toBeDisabled()
  await page.locator("#customer-name").fill("Offline typist")
  await page.locator("#customer-notes").fill("Still editable")
  await expect(page.locator("#customer-name")).toHaveValue("Offline typist")
  await expect(page.locator("#customer-notes")).toHaveValue("Still editable")
  await expect(page.locator(`a[href="${business.contact.phoneHref}"]`)).toHaveCount(2)
  await page.context().setOffline(false)
  await expect(page.locator("#customer-name")).toHaveValue("Offline typist")
  await expect(page.locator("#customer-notes")).toHaveValue("Still editable")
  await expect(page.getByRole("button", { name: content.form.cta })).toBeEnabled()
  await expect(page.getByText(content.pwa.offlineBanner)).toHaveCount(0)
  expect(await openedUrls(page)).toEqual([])
  expect(guard.hits).toEqual([])
  expect(guard.errors).toEqual([])
})

test("keeps a prepared draft in memory when the network changes and out of caches", async ({ page }) => {
  const guard = await installGuards(page)
  await page.clock.install({ time: new Date(fixtures.now) })
  await page.goto("/")
  await page.clock.fastForward(1000)
  await waitForActiveWorker(page)
  await chooseDate(page, /Thursday, 10 December 2026/)
  await chooseTime(page, "10:00")
  await page.locator("#customer-name").fill(fixtures.validForm.name)
  await page.locator("#customer-phone").fill(fixtures.validForm.phone)
  await page.locator("#customer-notes").fill(fixtures.validForm.notes)
  await page.getByRole("button", { name: content.form.cta }).click()
  expect(await openedUrls(page)).toHaveLength(1)
  await page.context().setOffline(true)
  await expect(page.locator("#customer-name")).toHaveValue(fixtures.validForm.name)
  await expect(page.locator("#customer-phone")).toHaveValue(fixtures.validForm.phone)
  await expect(page.locator("#customer-notes")).toHaveValue(fixtures.validForm.notes)
  await expect(page.getByRole("button", { name: content.form.copyCta })).toBeEnabled()
  await expect(page.getByRole("button", { name: content.form.handoffRetry })).toBeDisabled()
  await page.context().setOffline(false)
  await expect(page.locator("#customer-name")).toHaveValue(fixtures.validForm.name)
  await expect(page.getByRole("link", { name: content.form.handoffRetry })).toBeVisible()
  expect(await openedUrls(page)).toHaveLength(1)
  const stored = await storedMarker(page, fixtures.validForm.name)
  expect(stored.local).toBe(false)
  expect(stored.session).toBe(false)
  expect(stored.cookie).toBe(false)
  expect(stored.url).toBe(false)
  expect(stored.localCount).toBe(0)
  expect(stored.sessionCount).toBe(0)
  expect(stored.cookieLength).toBe(0)
  expect(stored.cacheHits).toEqual([])
  expect(stored.idbHits).toEqual([])
  expect(stored.cachedUrls.some((url) => url.includes("hero-") && url.endsWith(".webp"))).toBe(true)
  expect(stored.cachedUrls.some((url) => url.endsWith(".woff2"))).toBe(true)
  expect(stored.cachedUrls.some((url) => url.includes("-master."))).toBe(false)
  const notes = await storedMarker(page, fixtures.validForm.notes)
  expect(notes.cacheHits).toEqual([])
  expect(guard.hits).toEqual([])
  expect(page.url()).toBe("http://127.0.0.1:4174/")
})

test("does not show the app on a first visit made while offline", async ({ browser }) => {
  const context = await browser.newContext()
  await context.route(/https:\/\/(wa\.me|api\.whatsapp\.com)\//, (route) => route.abort())
  await context.setOffline(true)
  const page = await context.newPage()
  const response = await page.goto("/", { timeout: 8000, waitUntil: "commit" }).catch(() => null)
  const text = await page.locator("body").innerText().catch(() => "")
  expect(text).not.toContain(content.contact.heading)
  expect(text).not.toContain(content.form.heading)
  expect(response === null || !response.ok()).toBe(true)
  await context.close()
})

test("serves the not-found shell offline and does not replace missing assets with HTML", async ({ page }) => {
  await installGuards(page)
  await page.goto("/")
  await waitForActiveWorker(page)
  await page.reload()
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await page.context().setOffline(true)
  await page.goto("/not-a-page")
  await expect(page.getByRole("heading", { name: content.system.notFoundHeading })).toBeVisible()
  await expect(page.locator("footer")).toBeVisible()
  const asset = await page.goto("/assets/brand/missing.png").catch(() => null)
  const assetText = asset ? await asset.text().catch(() => "") : ""
  expect(assetText).not.toContain('id="root"')
  const api = await page.goto("/api/bookings").catch(() => null)
  const apiText = api ? await api.text().catch(() => "") : ""
  expect(apiText).not.toContain('id="root"')
})

test("installs from a browser prompt and treats dismissal as a non-error", async ({ page }) => {
  const guard = await installGuards(page)
  await page.goto("/")
  await expect(page.getByRole("button", { name: content.footer.installCta })).toHaveCount(0)
  expect(await dispatchInstallPrompt(page, "dismissed")).toBe(true)
  const install = page.getByRole("button", { name: content.footer.installCta })
  await expect(install).toBeVisible()
  await install.click()
  await expect.poll(() => page.evaluate(() => (window as unknown as { __prompted?: boolean }).__prompted)).toBe(
    true,
  )
  await expect(install).toHaveCount(0)
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(page.getByText(content.pwa.iosInstructions)).toHaveCount(0)
  expect(guard.errors).toEqual([])
  expect(await openedUrls(page)).toEqual([])
})

test("removes the install link after the prompt is accepted", async ({ page }) => {
  await installGuards(page)
  await page.goto("/")
  await dispatchInstallPrompt(page, "accepted")
  await page.getByRole("button", { name: content.footer.installCta }).click()
  await expect(page.getByRole("button", { name: content.footer.installCta })).toHaveCount(0)
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("shows the Safari instructions on iPhone and iPadOS and hides them in standalone", async ({
  browser,
}) => {
  const iphone = await freshPage(browser, { userAgent: iphoneSafari })
  await iphone.page.goto("/")
  await iphone.page.getByRole("button", { name: content.footer.installCta }).click()
  const dialog = iphone.page.getByRole("dialog")
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText(content.pwa.installTitle)
  await expect(dialog).toContainText(content.pwa.installBody)
  await expect(dialog).toContainText(content.pwa.iosInstructions)
  await expect(iphone.page.getByRole("button", { name: content.pwa.installButton, exact: true })).toHaveCount(0)
  const box = await dialog.boundingBox()
  expect(box?.width ?? 0).toBeLessThanOrEqual(442)
  await expect.poll(() => iphone.page.evaluate(() => (window as unknown as { __prompted?: boolean }).__prompted)).toBeUndefined()
  await iphone.page.getByRole("button", { name: content.pwa.installClose }).click()
  await expect(dialog).toHaveCount(0)
  await expect(iphone.page.getByRole("button", { name: content.footer.installCta })).toBeFocused()
  expect(iphone.guard.errors).toEqual([])
  await closeContext(iphone.context)

  const ipad = await freshPage(browser, {
    userAgent: ipadSafari,
    script: `Object.defineProperty(Navigator.prototype, "maxTouchPoints", { configurable: true, get: () => 5 });
Object.defineProperty(Navigator.prototype, "platform", { configurable: true, get: () => "MacIntel" });`,
  })
  await ipad.page.goto("/")
  await ipad.page.getByRole("button", { name: content.footer.installCta }).click()
  await expect(ipad.page.getByRole("dialog")).toContainText(content.pwa.iosInstructions)
  await closeContext(ipad.context)

  const standalone = await freshPage(browser, {
    userAgent: iphoneSafari,
    script: `const original = window.matchMedia.bind(window);
window.matchMedia = (query) => query === "(display-mode: standalone)"
  ? { matches: true, media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } }
  : original(query);
Object.defineProperty(Navigator.prototype, "standalone", { configurable: true, get: () => true });`,
  })
  await standalone.page.goto("/")
  await dispatchInstallPrompt(standalone.page, "accepted")
  await expect(standalone.page.getByRole("button", { name: content.footer.installCta })).toHaveCount(0)
  await expect(standalone.page.getByRole("dialog")).toHaveCount(0)
  await closeContext(standalone.context)
})

async function showUpdatePrompt(page: Page, original: Buffer) {
  await page.clock.install({ time: new Date("2026-12-02T12:00:00Z") })
  await page.goto("/")
  await page.clock.fastForward(1000)
  await waitForActiveWorker(page)
  await page.reload()
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await page.clock.fastForward(500)
  await page.locator("#customer-name").fill("Draft before update")
  writeFileSync(swPath, Buffer.concat([original, Buffer.from("\n;/* grove-update */\n")]))
  await page.evaluate(() => {
    document.dispatchEvent(new Event("visibilitychange"))
  })
  await page.clock.fastForward(1000)
  expect(
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration()
      return Boolean(registration?.waiting)
    }),
  ).toBe(false)
  await expect(page.getByText(content.pwa.updateTitle)).toHaveCount(0)
  await page.clock.fastForward(60 * 60 * 1000)
  await page.evaluate(() => {
    document.dispatchEvent(new Event("visibilitychange"))
  })
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.getRegistration()
    return Boolean(registration?.waiting)
  })
  await page.clock.fastForward(1000)
  await expect(page.getByText(content.pwa.updateTitle)).toBeVisible()
  await expect(page.getByText(content.pwa.updateBody)).toBeVisible()
}

test("Later keeps the current form and does not reload or open WhatsApp", async ({ page }) => {
  const guard = await installGuards(page)
  const original = readFileSync(swPath)
  try {
    await showUpdatePrompt(page, original)
    const later = page.getByRole("button", { name: content.pwa.updateLater, exact: true })
    expect((await later.boundingBox())?.height).toBeGreaterThanOrEqual(44)
    expect((await later.boundingBox())?.height).toBeLessThanOrEqual(46)
    await page.evaluate(() => {
      ;(window as unknown as { __alive?: string }).__alive = "open"
    })
    await page.evaluate(() => {
      window.dispatchEvent(new Event("online"))
      document.dispatchEvent(new Event("visibilitychange"))
    })
    await expect(page.locator("#customer-name")).toHaveValue("Draft before update")
    expect(await page.evaluate(() => (window as unknown as { __alive?: string }).__alive)).toBe("open")
    await later.click()
    await expect(page.getByText(content.pwa.updateTitle)).toHaveCount(0)
    await expect(page.locator("#customer-name")).toHaveValue("Draft before update")
    expect(await page.evaluate(() => (window as unknown as { __alive?: string }).__alive)).toBe("open")
    expect(await openedUrls(page)).toEqual([])
    expect(guard.hits).toEqual([])
    expect(guard.errors).toEqual([])
  } finally {
    writeFileSync(swPath, original)
  }
})

test("Reload updates the app only after the explicit click and clears the draft", async ({ page }) => {
  const guard = await installGuards(page)
  const original = readFileSync(swPath)
  try {
    await showUpdatePrompt(page, original)
    const reload = page.getByRole("button", { name: content.pwa.updateCta, exact: true })
    expect((await reload.boundingBox())?.height).toBeGreaterThanOrEqual(44)
    expect((await reload.boundingBox())?.height).toBeLessThanOrEqual(46)
    await page.evaluate(() => {
      ;(window as unknown as { __alive?: string }).__alive = "before-reload"
    })
    await page.evaluate(() => {
      window.dispatchEvent(new Event("online"))
      document.dispatchEvent(new Event("visibilitychange"))
    })
    expect(await page.evaluate(() => (window as unknown as { __alive?: string }).__alive)).toBe(
      "before-reload",
    )
    await expect(page.locator("#customer-name")).toHaveValue("Draft before update")
    await reload.click()
    await page.waitForFunction(() => (window as unknown as { __alive?: string }).__alive !== "before-reload")
    await expect(page.locator("#customer-name")).toHaveValue("")
    await expect(page.getByText(content.pwa.updateTitle)).toHaveCount(0)
    const worker = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration()
      return {
        waiting: Boolean(registration?.waiting),
        controller: Boolean(navigator.serviceWorker.controller),
      }
    })
    expect(worker.waiting).toBe(false)
    expect(worker.controller).toBe(true)
    expect(await openedUrls(page)).toEqual([])
    expect(guard.hits).toEqual([])
  } finally {
    writeFileSync(swPath, original)
  }
})

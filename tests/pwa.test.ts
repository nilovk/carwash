import { describe, expect, it } from "vitest"
import {
  UPDATE_CHECK_INTERVAL_MS,
  canOfferInstall,
  isIosSafari,
  isStandaloneDisplay,
  shouldCheckForUpdate,
} from "../src/lib/pwa"

const iphoneSafari =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"
const iphoneChrome =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.6478.108 Mobile/15E148 Safari/604.1"
const ipadSafari =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15"
const desktopSafari =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15"
const desktopChrome =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"

describe("service worker update checks", () => {
  it("checks at most once an hour and only while the tab is visible", () => {
    expect(UPDATE_CHECK_INTERVAL_MS).toBe(3_600_000)
    const last = 1_000_000
    expect(shouldCheckForUpdate(last, last + UPDATE_CHECK_INTERVAL_MS - 1, true)).toBe(false)
    expect(shouldCheckForUpdate(last, last + UPDATE_CHECK_INTERVAL_MS, true)).toBe(true)
    expect(shouldCheckForUpdate(last, last + UPDATE_CHECK_INTERVAL_MS * 3, false)).toBe(false)
  })
})

describe("install availability", () => {
  it("detects standalone from display-mode or navigator.standalone", () => {
    expect(isStandaloneDisplay({ displayModeStandalone: true, navigatorStandalone: false })).toBe(true)
    expect(isStandaloneDisplay({ displayModeStandalone: false, navigatorStandalone: true })).toBe(true)
    expect(isStandaloneDisplay({ displayModeStandalone: false, navigatorStandalone: false })).toBe(false)
  })

  it("detects iPhone Safari and iPadOS desktop Safari only", () => {
    expect(isIosSafari({ userAgent: iphoneSafari, platform: "iPhone", maxTouchPoints: 5 })).toBe(true)
    expect(isIosSafari({ userAgent: iphoneChrome, platform: "iPhone", maxTouchPoints: 5 })).toBe(false)
    expect(isIosSafari({ userAgent: ipadSafari, platform: "MacIntel", maxTouchPoints: 5 })).toBe(true)
    expect(isIosSafari({ userAgent: desktopSafari, platform: "MacIntel", maxTouchPoints: 0 })).toBe(false)
    expect(isIosSafari({ userAgent: desktopChrome, platform: "Win32", maxTouchPoints: 0 })).toBe(false)
  })

  it("shows the footer link only for a stored prompt or iOS Safari, never in standalone", () => {
    expect(canOfferInstall({ standalone: false, hasInstallPrompt: true, iosSafari: false })).toBe(true)
    expect(canOfferInstall({ standalone: false, hasInstallPrompt: false, iosSafari: true })).toBe(true)
    expect(canOfferInstall({ standalone: false, hasInstallPrompt: false, iosSafari: false })).toBe(false)
    expect(canOfferInstall({ standalone: true, hasInstallPrompt: true, iosSafari: true })).toBe(false)
  })
})

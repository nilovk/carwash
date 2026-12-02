export const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000

export function shouldCheckForUpdate(lastCheck: number, now: number, visible: boolean) {
  return visible && now - lastCheck >= UPDATE_CHECK_INTERVAL_MS
}

export function isStandaloneDisplay(input: {
  displayModeStandalone: boolean
  navigatorStandalone: boolean
}) {
  return input.displayModeStandalone || input.navigatorStandalone
}

export function isIosSafari(input: {
  userAgent: string
  platform: string
  maxTouchPoints: number
}) {
  const iosDevice = /iPad|iPhone|iPod/.test(input.userAgent)
  const iPadOsDesktop =
    input.maxTouchPoints > 1 &&
    (/Macintosh/.test(input.userAgent) || input.platform === "MacIntel")
  if (!iosDevice && !iPadOsDesktop) return false
  const safari = /Safari/i.test(input.userAgent)
  const otherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|Chrome|Chromium|Edg\/|OPR\/|Firefox/i.test(
    input.userAgent,
  )
  return safari && !otherBrowser
}

export function canOfferInstall(input: {
  standalone: boolean
  hasInstallPrompt: boolean
  iosSafari: boolean
}) {
  if (input.standalone) return false
  return input.hasInstallPrompt || input.iosSafari
}

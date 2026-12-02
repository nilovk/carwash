import { useCallback, useEffect, useRef, useState } from "react"
import { useRegisterSW } from "virtual:pwa-register/react"
import {
  canOfferInstall,
  isIosSafari,
  isStandaloneDisplay,
  shouldCheckForUpdate,
} from "@/lib/pwa"

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

function readStandalone() {
  const nav = navigator as Navigator & { standalone?: boolean }
  return isStandaloneDisplay({
    displayModeStandalone: window.matchMedia("(display-mode: standalone)").matches,
    navigatorStandalone: nav.standalone === true,
  })
}

function readIosSafari() {
  return isIosSafari({
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    maxTouchPoints: navigator.maxTouchPoints,
  })
}

function waitForWorkerActivation(worker: ServiceWorker | null) {
  if (!worker || worker.state === "activated") return Promise.resolve()
  return new Promise<void>((resolve) => {
    const finish = () => {
      window.clearTimeout(timer)
      worker.removeEventListener("statechange", onState)
      resolve()
    }
    const onState = () => {
      if (worker.state === "activated" || worker.state === "redundant") finish()
    }
    const timer = window.setTimeout(finish, 4000)
    worker.addEventListener("statechange", onState)
  })
}

export function usePwa() {
  const [standalone, setStandalone] = useState(readStandalone)
  const [iosSafari] = useState(readIosSafari)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [iosHelpOpen, setIosHelpOpen] = useState(false)
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | undefined>()
  const [updateToken, setUpdateToken] = useState(0)
  const [dismissedToken, setDismissedToken] = useState(0)
  const updateTokenRef = useRef(0)
  const reloading = useRef(false)

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onNeedRefresh() {
      updateTokenRef.current += 1
      setUpdateToken(updateTokenRef.current)
    },
    onRegisteredSW(_url, next) {
      setRegistration(next)
    },
  })

  useEffect(() => {
    const media = window.matchMedia("(display-mode: standalone)")
    const onMode = () => setStandalone(readStandalone())
    const onPrompt = (event: Event) => {
      event.preventDefault()
      setDeferredPrompt(event as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setDeferredPrompt(null)
    }
    media.addEventListener("change", onMode)
    window.addEventListener("beforeinstallprompt", onPrompt)
    window.addEventListener("appinstalled", onInstalled)
    return () => {
      media.removeEventListener("change", onMode)
      window.removeEventListener("beforeinstallprompt", onPrompt)
      window.removeEventListener("appinstalled", onInstalled)
    }
  }, [])

  useEffect(() => {
    if (!registration) return
    let lastCheck = Date.now()
    let inFlight = false
    const onVisibility = () => {
      if (!shouldCheckForUpdate(lastCheck, Date.now(), document.visibilityState === "visible")) {
        return
      }
      if (inFlight) return
      lastCheck = Date.now()
      inFlight = true
      void registration.update().then(
        () => {
          inFlight = false
        },
        () => {
          inFlight = false
        },
      )
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [registration])

  const install = useCallback(async () => {
    if (standalone) return
    const event = deferredPrompt
    if (event) {
      try {
        await event.prompt()
        await event.userChoice
      } catch {
        // A dismissed or unavailable prompt is not an application error.
      }
      setDeferredPrompt(null)
      return
    }
    if (iosSafari) setIosHelpOpen(true)
  }, [deferredPrompt, iosSafari, standalone])

  const dismissUpdate = useCallback(() => {
    setDismissedToken(updateTokenRef.current)
  }, [])

  const reloadToUpdate = useCallback(async () => {
    if (reloading.current) return
    reloading.current = true
    const waiting = registration?.waiting ?? null
    const activated = waitForWorkerActivation(waiting)
    try {
      await updateServiceWorker(true)
    } finally {
      await activated
      window.location.reload()
    }
  }, [registration, updateServiceWorker])

  return {
    showInstall: canOfferInstall({
      standalone,
      hasInstallPrompt: deferredPrompt !== null,
      iosSafari,
    }),
    install,
    iosHelpOpen,
    setIosHelpOpen,
    showUpdate: needRefresh && updateToken !== 0 && dismissedToken !== updateToken,
    reloadToUpdate,
    dismissUpdate,
  }
}

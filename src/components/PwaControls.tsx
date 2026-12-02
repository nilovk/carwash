import { useContext, useRef, createContext, type ReactNode } from "react"
import { Download, X } from "lucide-react"
import content from "@/data/content.en-IE.json"
import { usePwa } from "@/hooks/use-pwa"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const PwaContext = createContext<ReturnType<typeof usePwa> | null>(null)

function usePwaContext() {
  const value = useContext(PwaContext)
  if (!value) throw new Error("PwaControls is missing")
  return value
}

export function PwaControls({ children }: { children: ReactNode }) {
  const pwa = usePwa()
  return <PwaContext.Provider value={pwa}>{children}</PwaContext.Provider>
}

export function PwaUpdateNotice() {
  const pwa = usePwaContext()
  if (!pwa.showUpdate) return null

  return (
    <div className="grove-container pb-8">
      <Alert
        role="status"
        aria-live="polite"
        className="block max-w-[560px] rounded-2xl border-border bg-white p-5 text-foreground"
      >
        <AlertTitle className="line-clamp-none text-base leading-6 font-semibold tracking-normal text-foreground">
          {content.pwa.updateTitle}
        </AlertTitle>
        <AlertDescription className="mt-1 text-sm leading-5 text-muted-foreground [&_p]:leading-5">
          <p>{content.pwa.updateBody}</p>
        </AlertDescription>
        <div className="mt-4 flex flex-col gap-2 min-[640px]:flex-row">
          <Button
            type="button"
            className="h-11 px-4 min-[640px]:min-w-28"
            onClick={() => {
              void pwa.reloadToUpdate()
            }}
          >
            {content.pwa.updateCta}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 bg-white px-4 min-[640px]:min-w-28"
            onClick={pwa.dismissUpdate}
          >
            {content.pwa.updateLater}
          </Button>
        </div>
      </Alert>
    </div>
  )
}

export function InstallAppLink() {
  const pwa = usePwaContext()
  const buttonRef = useRef<HTMLButtonElement>(null)
  if (!pwa.showInstall) return null

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="inline-flex h-11 items-center gap-2 text-base leading-6 text-white hover:underline"
        onClick={() => {
          void pwa.install()
        }}
      >
        <Download className="size-[18px]" aria-hidden />
        {content.footer.installCta}
      </button>
      <Dialog open={pwa.iosHelpOpen} onOpenChange={pwa.setIosHelpOpen}>
        <DialogContent
          showCloseButton={false}
          className="w-[min(440px,calc(100vw-32px))]"
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            buttonRef.current?.focus()
          }}
        >
          <DialogHeader className="text-left">
            <DialogTitle className="pr-12 text-left text-2xl leading-8 font-bold text-foreground">
              {content.pwa.installTitle}
            </DialogTitle>
          </DialogHeader>
          <DialogDescription className="text-base leading-6 text-foreground">
            {content.pwa.installBody}
          </DialogDescription>
          <p className="text-base leading-6 font-semibold text-foreground">{content.pwa.iosInstructions}</p>
          <DialogClose
            aria-label={content.pwa.installClose}
            className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-md text-foreground opacity-70 transition-opacity duration-[120ms] hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-3 focus-visible:outline-none"
          >
            <X className="size-5" aria-hidden />
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  )
}

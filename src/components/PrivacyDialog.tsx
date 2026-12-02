import { createContext, useContext, useRef, useState, type ReactNode } from "react"
import { X } from "lucide-react"
import content from "@/data/content.en-IE.json"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type PrivacyContextValue = {
  openFrom: (element: HTMLElement) => void
}

const PrivacyContext = createContext<PrivacyContextValue | null>(null)

export function PrivacyRoot({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const openerRef = useRef<HTMLElement | null>(null)

  return (
    <PrivacyContext.Provider
      value={{
        openFrom(element) {
          openerRef.current = element
          setOpen(true)
        },
      }}
    >
      <Dialog open={open} onOpenChange={setOpen}>
        {children}
        <DialogContent
          showCloseButton={false}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            openerRef.current?.focus()
          }}
        >
          <PrivacyNotice />
        </DialogContent>
      </Dialog>
    </PrivacyContext.Provider>
  )
}

type PrivacyTriggerProps = {
  className?: string
  children: ReactNode
}

export function PrivacyTrigger({ className, children }: PrivacyTriggerProps) {
  const privacy = useContext(PrivacyContext)

  return (
    <button
      type="button"
      className={className}
      onClick={(event) => privacy?.openFrom(event.currentTarget)}
    >
      {children}
    </button>
  )
}

function PrivacyNotice() {
  const [firstParagraph, ...rest] = content.privacy.paragraphs

  return (
    <>
      <DialogHeader className="text-left">
        <DialogTitle className="pr-12 text-left text-2xl leading-8 font-bold text-foreground">
          {content.privacy.title}
        </DialogTitle>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <DialogDescription className="text-base leading-6 text-foreground">
          {firstParagraph}
        </DialogDescription>
        {rest.map((paragraph) => (
          <p key={paragraph} className="text-base leading-6 text-foreground">
            {paragraph}
          </p>
        ))}
      </div>
      <DialogClose
        aria-label={content.privacy.close}
        className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-md text-foreground opacity-70 transition-opacity duration-[120ms] hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-3 focus-visible:outline-none"
      >
        <X className="size-5" aria-hidden />
      </DialogClose>
    </>
  )
}

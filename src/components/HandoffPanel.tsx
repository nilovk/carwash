import { useEffect, useRef } from "react"
import { Copy } from "lucide-react"
import content from "@/data/content.en-IE.json"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

type HandoffPanelProps = {
  message: string
  url: string
  online: boolean
  copied: boolean
  copyFailed: boolean
  onCopy: () => void
  onEdit: () => void
}

export function HandoffPanel({
  message,
  url,
  online,
  copied,
  copyFailed,
  onCopy,
  onEdit,
}: HandoffPanelProps) {
  const manualRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!copyFailed) return
    const node = manualRef.current
    if (!node) return
    node.focus()
    node.setSelectionRange(0, node.value.length)
  }, [copyFailed, message])

  return (
    <Alert
      variant="handoff"
      role="status"
      aria-live="polite"
      className="mt-4 block rounded-[10px] border-primary/25 bg-accent p-4 text-foreground"
    >
      <AlertTitle className="line-clamp-none text-base leading-[22px] font-semibold tracking-normal text-foreground">
        {content.form.handoffHeading}
      </AlertTitle>
      <AlertDescription className="mt-1 text-sm leading-5 text-foreground [&_p]:leading-5">
        <p>{content.form.handoffBody}</p>
        <p className="mt-1">{content.form.handoffCopyHelp}</p>
      </AlertDescription>
      <div className="mt-4 flex flex-col gap-2 min-[640px]:flex-row">
        {online ? (
          <Button
            asChild
            variant="outline"
            className="h-11 w-full border-primary text-primary hover:bg-[var(--grove-primary-tint-hover)] hover:text-primary min-[640px]:flex-1"
          >
            <a href={url} target="_blank" rel="noopener noreferrer">
              {content.form.handoffRetry}
              <span className="sr-only"> opens in a new tab</span>
            </a>
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled
            className="h-11 w-full border-primary text-primary min-[640px]:flex-1"
          >
            {content.form.handoffRetry}
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          className="h-11 w-full min-[640px]:flex-1"
          onClick={onCopy}
        >
          <Copy className="size-[18px]" aria-hidden />
          {content.form.copyCta}
        </Button>
      </div>
      <p
        aria-live="polite"
        className={
          copied ? "mt-2 text-[13px] leading-5 text-foreground" : "sr-only"
        }
      >
        {copied ? content.form.copied : ""}
      </p>
      {copyFailed ? (
        <div className="mt-2">
          <p className="text-sm leading-5 text-foreground">{content.form.copyFailure}</p>
          <Textarea
            ref={manualRef}
            readOnly
            value={message}
            aria-label={content.form.manualCopyLabel}
            rows={Math.max(message.split("\n").length, 8)}
            className="mt-2 max-h-none min-h-40 resize-y bg-white"
          />
        </div>
      ) : null}
      <button
        type="button"
        className="inline-flex h-11 items-center text-sm leading-5 font-semibold text-primary underline-offset-2 hover:underline"
        onClick={onEdit}
      >
        {content.form.handoffEdit}
      </button>
    </Alert>
  )
}

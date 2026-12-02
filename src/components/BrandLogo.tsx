import business from "@/data/business.json"
import content from "@/data/content.en-IE.json"
import { cn } from "@/lib/utils"

type BrandLogoProps = {
  placement: "header" | "footer"
}

export function BrandLogo({ placement }: BrandLogoProps) {
  const isHeader = placement === "header"

  return (
    <a
      href="#main-content"
      aria-label={content.navigation.homeLabel}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[8px] bg-[#161719] p-2",
        isHeader
          ? "h-[60px] w-[170px] max-[319px]:h-12 max-[319px]:w-auto max-[319px]:max-w-[calc(100%-4.25rem)] max-[319px]:min-w-0 max-[319px]:shrink min-[1024px]:h-[72px] min-[1024px]:w-[200px]"
          : "h-[60px] w-[170px] max-[319px]:w-full max-[319px]:max-w-[170px] min-[640px]:h-[72px] min-[640px]:w-[200px]",
      )}
    >
      <img
        src="/assets/brand/grove-logo-800.png"
        alt={isHeader ? business.name : ""}
        width={800}
        height={286}
        decoding="async"
        className="max-h-full max-w-full object-contain"
      />
    </a>
  )
}

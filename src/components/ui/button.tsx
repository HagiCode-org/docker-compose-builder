import * as React from "react"
import { Button as UiButton } from "@hagicode/ui/button"

import { cn } from "@/lib/utils"

// Thin house wrapper over @hagicode/ui's Button, so the app keeps the look it had before the package. The package adds a
// press scale and a 200 ms ease-out, tints the default and secondary fills on hover, and colours `link` with --primary-text.
// The app's buttons have no press transform, a 150 ms ease, no tint on the primary fill and a 0.8rem `sm` label.
// These classes replace those; cn() (tailwind-merge) lets each later class win its conflict.
const houseBase =
  "duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] active:duration-150 active:ease-[cubic-bezier(0.4,0,0.2,1)] active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 motion-safe:active:not-aria-[haspopup]:scale-100"

const houseVariant: Partial<Record<string, string>> = {
  default: "hover:bg-primary [a]:hover:bg-primary/80",
  secondary: "hover:bg-secondary/80",
}

const houseSize: Partial<Record<string, string>> = {
  sm: "text-[0.8rem]",
}

type ButtonProps = React.ComponentProps<typeof UiButton>

function Button({ className, variant, size, ...props }: ButtonProps) {
  return <UiButton variant={variant} size={size} className={cn(houseBase, houseVariant[variant ?? "default"], houseSize[size ?? "default"], className)} {...props} />
}

export { Button }

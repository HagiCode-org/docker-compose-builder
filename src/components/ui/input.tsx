import * as React from "react"
import { Input as UiInput } from "@hagicode/ui/input"

import { cn } from "@/lib/utils"

// Thin house wrapper over @hagicode/ui's Input. The package sets 14px text at every width; the app uses 16px on phones
// (so iOS does not zoom when a field takes focus) and 14px from md up.
function Input({ className, ...props }: React.ComponentProps<typeof UiInput>) {
  return <UiInput className={cn("text-base md:text-sm", className)} {...props} />
}

export { Input }

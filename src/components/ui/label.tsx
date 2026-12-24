import * as React from "react"
import { Label as UiLabel } from "@hagicode/ui/label"

import { cn } from "@/lib/utils"

// Thin house wrapper over @hagicode/ui's Label. The package sets leading-tight; the app's labels are leading-none.
function Label({ className, ...props }: React.ComponentProps<typeof UiLabel>) {
  return <UiLabel className={cn("leading-none", className)} {...props} />
}

export { Label }

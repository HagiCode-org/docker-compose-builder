import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vite-plus/test"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

// The house wrappers keep the app's look over @hagicode/ui. These checks read the merged class list, so a package upgrade
// that stops a house class from winning its conflict fails here instead of changing the look silently.
function classesOf(markup: string): string[] {
  const match = /class="([^"]*)"/.exec(markup)
  return match ? match[1].split(" ") : []
}

describe("house overrides over @hagicode/ui", () => {
  it("Button has no press scale, keeps the 150 ms ease and tints neither the default fill nor the secondary hover", () => {
    const classes = classesOf(renderToStaticMarkup(<Button>Go</Button>))
    expect(classes).not.toContain("duration-200")
    expect(classes).not.toContain("active:not-aria-[haspopup]:translate-y-px")
    expect(classes).toContain("active:not-aria-[haspopup]:translate-y-0")
    expect(classes).not.toContain("motion-safe:active:not-aria-[haspopup]:scale-[0.95]")
    expect(classes).toContain("motion-safe:active:not-aria-[haspopup]:scale-100")
    expect(classes).toContain("duration-150")
    expect(classes).toContain("hover:bg-primary")
    expect(classes).not.toContain("hover:bg-primary/80")
  })

  it("Button secondary hovers to the app's 80% tint and keeps the 0.8rem small label", () => {
    const classes = classesOf(renderToStaticMarkup(<Button variant="secondary" size="sm">Copy</Button>))
    expect(classes).toContain("hover:bg-secondary/80")
    expect(classes.some((name) => name.includes("color-mix"))).toBe(false)
    expect(classes).toContain("text-[0.8rem]")
    expect(classes).not.toContain("text-[0.8125rem]")
  })

  it("Input is 16px on phones and 14px from md up", () => {
    const classes = classesOf(renderToStaticMarkup(<Input type="text" />))
    expect(classes).toContain("text-base")
    expect(classes).toContain("md:text-sm")
    expect(classes).not.toContain("text-sm")
  })

  it("Label keeps the app's leading-none", () => {
    const classes = classesOf(renderToStaticMarkup(<Label htmlFor="x">Name</Label>))
    expect(classes).toContain("leading-none")
    expect(classes).not.toContain("leading-tight")
  })
})

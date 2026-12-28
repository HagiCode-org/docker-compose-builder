// @vitest-environment jsdom
import { setConsent } from "@hagicode/hagilight-core/consent"
import { afterAll, beforeAll, describe, expect, it, vi } from "vite-plus/test"

import { discloseClarityInConsentPopup, initializeClarity } from "@/services/clarityService"

type ClarityWindow = Window & { clarity?: { q?: IArguments[] } }

const clarityScript = () => document.getElementById("clarity-script")
const queued = () => ((window as ClarityWindow).clarity?.q ?? []).map((args) => Array.from(args))

// The consent module keeps its choice for the whole page session, so these steps run in order.
describe("Clarity consent gate", () => {
  const reload = vi.fn()
  let stop: (() => void) | undefined

  beforeAll(() => {
    localStorage.clear()
    // The Clarity loader inserts itself before the first script of the page.
    document.head.appendChild(document.createElement("script"))
  })

  afterAll(() => {
    stop?.()
    localStorage.clear()
  })

  it("loads nothing while the visitor has not chosen", () => {
    stop = initializeClarity(reload)

    expect(clarityScript()).toBeNull()
    expect((window as ClarityWindow).clarity).toBeUndefined()
  })

  it("loads nothing after a rejection", () => {
    setConsent({ analytics: false })

    expect(clarityScript()).toBeNull()
    expect((window as ClarityWindow).clarity).toBeUndefined()
    expect(reload).not.toHaveBeenCalled()
  })

  it("loads Clarity after a grant, with advertising storage denied", () => {
    setConsent({ analytics: true })

    expect(clarityScript()?.getAttribute("src")).toContain("https://www.clarity.ms/tag/")
    expect(queued()).toContainEqual(["consentv2", { ad_Storage: "denied", analytics_Storage: "granted" }])
    expect(reload).not.toHaveBeenCalled()
  })

  it("stops Clarity, clears its storage and reloads on withdrawal", () => {
    document.cookie = "_clck=visitor; Path=/"
    document.cookie = "_clsk=session; Path=/"
    sessionStorage.setItem("_cltk", "tab")

    setConsent({ analytics: false })

    expect(queued()).toContainEqual(["consentv2", { ad_Storage: "denied", analytics_Storage: "denied" }])
    expect(queued()).toContainEqual(["stop"])
    expect(document.cookie).not.toMatch(/_cl[cs]k=/)
    expect(sessionStorage.getItem("_cltk")).toBeNull()
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it("loads Clarity straight away for a stored grant", () => {
    stop?.()
    clarityScript()?.remove()
    delete (window as ClarityWindow).clarity
    setConsent({ analytics: true })

    stop = initializeClarity(reload)

    expect(clarityScript()).not.toBeNull()
  })

  it("names Clarity and its cookies in the consent popup", () => {
    document.body.innerHTML = `<section class="hagilight-consent__category--analytics"><p>Analytics (Google Analytics, 51LA)</p><ul></ul></section>`

    discloseClarityInConsentPopup()

    expect(document.querySelector("p")?.textContent).toBe("Analytics (Google Analytics, 51LA, Microsoft Clarity)")
    expect([...document.querySelectorAll("li code")].map((code) => code.textContent)).toEqual(["_clck", "_clsk", "_cltk"])
  })
})

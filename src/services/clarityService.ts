import clarity from "@microsoft/clarity"
import { getConsent, onConsentChange, type ConsentState } from "@hagicode/hagilight-core/consent"

/*
 * Microsoft Clarity records session replay, so it follows the same consent record as the providers in the shared
 * popup. The shared gate only knows Google Analytics, 51LA and PostHog, so Clarity is gated here.
 */
const PROJECT_ID = "v6zgmrg1q7"
const COOKIES = ["_clck", "_clsk"]
const SESSION_KEY = "_cltk"

type ClarityWindow = Window & { clarity?: (command: string) => void }

/** Cookies sit on the site's parent domain, so each domain level of the host is expired. */
function clearClarityStorage() {
  const labels = window.location.hostname.split(".")
  const domains = ["", ...labels.map((_, index) => `; Domain=.${labels.slice(index).join(".")}`)]
  for (const name of COOKIES) {
    for (const domain of domains) document.cookie = `${name}=; Path=/; Max-Age=0${domain}`
  }
  try {
    window.sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // Storage blocked: nothing was written either.
  }
}

/**
 * Loads Clarity only once the visitor has accepted analytics. Withdrawing tells Clarity to stop, clears its storage
 * and reloads, because a loaded recorder cannot be removed from the page. Returns a function that unsubscribes.
 */
export function initializeClarity(reload: () => void = () => window.location.reload()): () => void {
  let started = false

  const apply = ({ analytics }: ConsentState) => {
    if (analytics === "granted") {
      if (started) return
      started = true
      clarity.init(PROJECT_ID)
      // The popup asks for analytics only, never for advertising.
      clarity.consentV2({ ad_Storage: "denied", analytics_Storage: "granted" })
    } else if (started) {
      started = false
      clarity.consentV2({ ad_Storage: "denied", analytics_Storage: "denied" })
      ;(window as ClarityWindow).clarity?.("stop")
      clearClarityStorage()
      reload()
    }
  }

  const unsubscribe = onConsentChange(apply)
  apply(getConsent())
  return unsubscribe
}

/** The shared popup cannot list Clarity as a provider, so its name and storage are added to the analytics details. */
export function discloseClarityInConsentPopup(root: ParentNode = document) {
  const category = root.querySelector(".hagilight-consent__category--analytics")
  const intro = category?.querySelector("p")
  const list = category?.querySelector("ul")
  if (!intro || !list) return

  intro.textContent = (intro.textContent ?? "").replace(/\)$/, ", Microsoft Clarity)")
  for (const [name, kind] of [...COOKIES.map((cookie) => [cookie, "cookie"]), [SESSION_KEY, "sessionStorage"]]) {
    const item = document.createElement("li")
    const code = document.createElement("code")
    const label = document.createElement("span")
    code.textContent = name
    label.textContent = kind
    item.append(code, " ", label)
    list.append(item)
  }
}

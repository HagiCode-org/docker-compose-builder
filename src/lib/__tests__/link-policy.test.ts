import { describe, expect, it } from "vite-plus/test"

import { getExternalLinkRel } from "../link-policy"

describe("first-party link policy", () => {
  it.each([
    "https://hagicode.com",
    "https://docs.hagicode.com/installation/docker-compose/",
    "https://BUILDER.HAGICODE.COM/",
    "https://github.com/HagiCode-org/site",
    "https://github.com/hagicode-org/site/issues",
    "/index-catalog.json",
  ])("classifies %s as first-party", (href) => {
    expect(getExternalLinkRel(href)).toBe("noopener")
    expect(getExternalLinkRel(href)).toBe("noopener")
  })

  it.each([
    "https://discord.gg/b5kDHUcUZY",
    "https://hagicode.com.evil.example/",
    "https://nothagicode.com/",
    "https://example.com/hagicode.com",
    "https://github.com/HagiCode-org-fake/site",
    "//evil.example/hagicode.com",
    "javascript:alert(1)",
  ])("classifies %s as third-party", (href) => {
    expect(getExternalLinkRel(href)).toBe("noopener noreferrer")
    expect(getExternalLinkRel(href)).toBe("noopener noreferrer")
  })

  it("treats a missing destination as third-party", () => {
    expect(getExternalLinkRel(null)).toBe("noopener noreferrer")
    expect(getExternalLinkRel(undefined)).toBe("noopener noreferrer")
  })
})

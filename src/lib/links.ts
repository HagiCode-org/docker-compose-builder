/**
 * 站点外链配置
 */

export const DOCS_LINKS = {
  eula: {
    "zh-CN": "https://docs.hagicode.com/legal/eula/",
    "en-US": "https://docs.hagicode.com/en/legal/eula/",
  },
} as const

export function getDocsEulaUrl(language?: string): string {
  return language === "zh-CN" ? DOCS_LINKS.eula["zh-CN"] : DOCS_LINKS.eula["en-US"]
}

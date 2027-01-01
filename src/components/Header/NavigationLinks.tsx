import { useState, useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"
import { resolveHeader } from "@hagicode/hagilight-core/header"
import { ExternalLink, Menu, X, MessageCircle } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { NAVIGATION_LINKS } from "@/config/navigationLinks"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher"
import { getExternalLinkRel } from "@/lib/link-policy"

interface NavigationLinksProps {
  className?: string
}

export function NavigationLinks({ className = "" }: NavigationLinksProps) {
  const { t, i18n } = useTranslation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const externalLinks = [NAVIGATION_LINKS.officialSite, NAVIGATION_LINKS.officialDocs, NAVIGATION_LINKS.discord, NAVIGATION_LINKS.githubRepo]
  // Built-in HagiCode download button. Product Docs and GitHub are left out: officialDocs and githubRepo already cover them.
  const downloadLink = resolveHeader(i18n.resolvedLanguage ?? i18n.language, { links: { siteId: "compose-builder" } })
    .actions.find((link) => link.id === "downloadClient")

  const handleCopyQQNumber = async () => {
    try {
      await navigator.clipboard.writeText(NAVIGATION_LINKS.qqGroup.groupNumber!)
      toast.success(t("common:header.navigation.copied"))
    } catch (error) {
      console.error("Failed to copy:", error)
      toast.error(t("common:common.error"))
    }
  }

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isMenuOpen])

  // Close menu on ESC key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false)
      }
    }

    if (isMenuOpen) {
      document.addEventListener("keydown", handleEscape)
    }

    return () => {
      document.removeEventListener("keydown", handleEscape)
    }
  }, [isMenuOpen])

  return (
    <>
      {/* Desktop Navigation */}
      <nav className={`hidden min-[1720px]:flex items-center gap-2 whitespace-nowrap ${className}`}>
        {downloadLink && (
          <a
            href={downloadLink.href}
            target={downloadLink.target}
            rel={downloadLink.rel}
            {...downloadLink.analytics}
            className="flex items-center gap-1.5 text-sm font-medium text-foreground bg-accent/50 hover:bg-accent px-3 py-1.5 rounded-lg transition-all duration-200 whitespace-nowrap"
          >
            <span>{downloadLink.label}</span>
          </a>
        )}

        {externalLinks.map((link) => (
          <a
            key={link.labelKey}
            href={link.url ?? undefined}
            target="_blank"
            rel={getExternalLinkRel(link.url)}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent/50 px-3 py-1.5 rounded-lg transition-all duration-200 cursor-pointer"
            aria-label={t(link.labelKey)}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{t(link.labelKey)}</span>
          </a>
        ))}

        {/* QQ Group Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopyQQNumber}
          className="text-sm h-8 px-3 hover:bg-accent/50 transition-all duration-200"
          aria-label={t("common:header.navigation.copyGroupNumber")}
        >
          <MessageCircle className="w-3.5 h-3.5 mr-1.5" />
          <span>{t(NAVIGATION_LINKS.qqGroup.labelKey, { groupNumber: NAVIGATION_LINKS.qqGroup.groupNumber })}</span>
        </Button>

        {/* Theme and Language Toggle */}
        <div className="flex items-center gap-2 ml-2 pl-2 border-l">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
      </nav>

      {/* Mobile Navigation */}
      <div className="flex items-center gap-2 min-[1720px]:hidden" ref={menuRef}>
        {downloadLink && (
          <a
            href={downloadLink.href}
            target={downloadLink.target}
            rel={downloadLink.rel}
            {...downloadLink.analytics}
            className="hidden sm:inline-flex items-center text-sm font-medium text-foreground bg-accent/50 hover:bg-accent px-3 py-1.5 rounded-lg whitespace-nowrap"
          >
            {downloadLink.label}
          </a>
        )}
        <Button variant="ghost" size="sm" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label={t("common:header.navigation.menuToggle")} aria-expanded={isMenuOpen} className="h-8 px-2">
          {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>

        {/* Mobile Dropdown Menu */}
        {isMenuOpen && (
          <div
            className="absolute right-4 top-14 bg-card/95 backdrop-blur-xl border-2 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 min-w-[200px] max-w-[calc(100vw-2rem)]"
            role="navigation"
            aria-label={t("common:header.navigation.menu")}
          >
            {downloadLink && (
              <a
                href={downloadLink.href}
                target={downloadLink.target}
                rel={downloadLink.rel}
                {...downloadLink.analytics}
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium hover:bg-accent rounded-xl transition-all duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                <span>{downloadLink.label}</span>
              </a>
            )}

            {externalLinks.map((link) => (
              <a
                key={link.labelKey}
                href={link.url ?? undefined}
                target="_blank"
                rel={getExternalLinkRel(link.url)}
                className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-accent rounded-xl transition-all duration-200 cursor-pointer"
                onClick={() => setIsMenuOpen(false)}
              >
                <ExternalLink className="w-4 h-4 text-muted-foreground" />
                <span>{t(link.labelKey)}</span>
              </a>
            ))}

            {/* QQ Group Button */}
            <button
              onClick={() => {
                void handleCopyQQNumber()
                setIsMenuOpen(false)
              }}
              className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-accent rounded-xl transition-all duration-200 w-full text-left cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-muted-foreground" />
              <span>{t(NAVIGATION_LINKS.qqGroup.labelKey, { groupNumber: NAVIGATION_LINKS.qqGroup.groupNumber })}</span>
            </button>

            {/* Divider */}
            <div className="my-1 border-t" />

            {/* Theme and Language */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{t("common:header.navigation.theme")}</span>
                <ThemeToggle />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{t("common:header.navigation.language")}</span>
                <LanguageSwitcher />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

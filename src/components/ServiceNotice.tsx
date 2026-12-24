import { TriangleAlert } from "lucide-react"
import { useTranslation } from "react-i18next"

import { Alert, AlertDescription, AlertTitle } from "@hagicode/ui/alert"
import { SERVICE_NOTICE_LINKS } from "@/config/navigationLinks"
import { getExternalLinkRel } from "@/lib/link-policy"

function NoticeLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel={getExternalLinkRel(href)} className="font-medium text-foreground underline underline-offset-4">
      {children}
    </a>
  )
}

/** Banner shown above the workspace: this site is paused, users are sent to the desktop app. */
export function ServiceNotice() {
  const { t } = useTranslation()

  return (
    <Alert data-testid="service-notice" className="mb-6 border-amber-500/50 bg-amber-500/10">
      <TriangleAlert className="text-amber-600 dark:text-amber-400" />
      <AlertTitle>{t("common:serviceNotice.title")}</AlertTitle>
      <AlertDescription className="text-balance md:text-pretty">
        <p>{t("common:serviceNotice.description")}</p>
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <NoticeLink href={SERVICE_NOTICE_LINKS.download}>{t("common:serviceNotice.downloadWindows")}</NoticeLink>
          <NoticeLink href={SERVICE_NOTICE_LINKS.moreVersions}>{t("common:serviceNotice.moreVersions")}</NoticeLink>
          <NoticeLink href={SERVICE_NOTICE_LINKS.issues}>{t("common:serviceNotice.submitIssue")}</NoticeLink>
        </p>
      </AlertDescription>
    </Alert>
  )
}

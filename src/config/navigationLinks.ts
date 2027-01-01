import { DISCORD_INVITE_URL, QQ_GROUPS } from '@hagicode/hagilight-core/qq-group';
import { BookOpen, Globe, Github, MessageSquare } from "lucide-react"
import type { LucideIcon } from "lucide-react"

export const NAVIGATION_LINKS = {
  officialSite: {
    url: "https://hagicode.com",
    labelKey: "common:header.navigation.officialSite",
    icon: Globe,
    external: true,
  },
  officialDocs: {
    url: "https://docs.hagicode.com/installation/docker-compose/",
    labelKey: "common:header.navigation.officialDocs",
    icon: BookOpen,
    external: true,
  },
  githubRepo: {
    url: "https://github.com/HagiCode-org/docker-compose-builder",
    labelKey: "common:header.navigation.githubRepo",
    icon: Github,
    external: true,
  },
  discord: {
    url: DISCORD_INVITE_URL,
    labelKey: "common:header.navigation.discord",
    icon: MessageSquare,
    external: true,
  },
  qqGroup: {
    url: null,
    labelKey: "common:header.navigation.qqGroup",
    icon: null,
    groupNumber: QQ_GROUPS.main.number,
    action: "copy",
  },
} as const

export interface NavigationLink {
  url: string | null
  labelKey: string
  icon: LucideIcon | null
  external?: boolean
  groupNumber?: string
  action?: "copy" | null
}

/** Destinations used by the "service paused" notice. */
export const SERVICE_NOTICE_LINKS = {
  download: "https://hagicode.com",
  moreVersions: "https://index.hagicode.com/desktop/history/",
  issues: "https://github.com/HagiCode-org/site/issues",
} as const

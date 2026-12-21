/**
 * Provider Configuration Loader
 *
 * Provides the built-in list of Anthropic-compatible API providers.
 * Only the endpoint and display metadata are kept here: the Builder does not
 * choose or pre-fill specific models, and nothing is fetched from a remote
 * presets site.
 */

import { getBuilderMessage } from "@/i18n/resources"

/**
 * Provider Preset Configuration Interface
 */
export interface ProviderPreset {
  /** Unique identifier for the provider */
  providerId: string
  /** Display name of the provider */
  name: string
  /** Description of the provider */
  description: string
  /** Provider category (e.g., 'china-providers', 'official') */
  category: string
  /** API URLs for different purposes */
  apiUrl: {
    codingPlanForAnthropic: string
  }
  /** Whether this provider is recommended */
  recommended: boolean
  /** Provider region (e.g., 'cn', 'us') */
  region?: string
  /** Environment variable name for auth token */
  authTokenEnv?: string
  /** Referral URL to get API key */
  referralUrl?: string
  /** Documentation URL */
  documentationUrl?: string
  /** Additional notes about the provider */
  notes?: string
  /** Network advice shown alongside provider copy when available */
  networkAdvice?: string
}

/**
 * Legacy hardcoded constants - used as final fallback
 */
const LEGACY_ZAI_API_URL = "https://open.bigmodel.cn/api/anthropic"
const LEGACY_ALIYUN_API_URL = "https://coding.dashscope.aliyuncs.com/apps/anthropic"

/**
 * Built-in provider presets.
 * The list is bundled with the app, so it works offline and needs no remote site.
 */
const BUILT_IN_PROVIDERS: Record<string, ProviderPreset> = {
  zai: {
    providerId: "zai",
    name: "智谱 AI",
    description: "智谱 AI 提供的 Claude API 兼容服务",
    category: "china-providers",
    apiUrl: {
      codingPlanForAnthropic: "https://open.bigmodel.cn/api/anthropic",
    },
    recommended: true,
    region: "cn",
    authTokenEnv: "ANTHROPIC_AUTH_TOKEN",
    referralUrl: "https://www.bigmodel.cn/claude-code?ic=14BY54APZA",
    documentationUrl: "https://open.bigmodel.cn/dev/api",
    notes: "需要从智谱 AI 平台获取 API Key",
  },
  aliyun: {
    providerId: "aliyun",
    name: "阿里云 DashScope",
    description: "阿里云灵积平台提供的 Claude API 兼容服务",
    category: "china-providers",
    apiUrl: {
      codingPlanForAnthropic: "https://coding.dashscope.aliyuncs.com/apps/anthropic",
    },
    recommended: true,
    region: "cn",
    authTokenEnv: "ANTHROPIC_AUTH_TOKEN",
    referralUrl: "https://www.aliyun.com/benefit/ai/aistar?userCode=vmx5szbq&clubBiz=subTask..12384055..10263..",
    documentationUrl: "https://dashscope.aliyun.com",
    notes: "需要从阿里云 DashScope 获取 API Key",
  },
  anthropic: {
    providerId: "anthropic",
    name: "Anthropic Official",
    description: "官方 Anthropic API",
    category: "official",
    apiUrl: {
      codingPlanForAnthropic: "https://api.anthropic.com",
    },
    recommended: false,
    region: "us",
    referralUrl: "https://console.anthropic.com/",
    documentationUrl: "https://docs.anthropic.com/",
    notes: "使用官方 Claude 模型，用户可自定义选择模型版本",
  },
  minimax: {
    providerId: "minimax",
    name: "MiniMax",
    description: "MiniMax 提供的 Claude API 兼容服务",
    category: "china-providers",
    apiUrl: {
      codingPlanForAnthropic: "https://api.minimaxi.com/anthropic",
    },
    recommended: true,
    region: "cn",
    authTokenEnv: "ANTHROPIC_AUTH_TOKEN",
    referralUrl: "https://platform.minimaxi.com/subscribe/coding-plan?code=8wNck4etDM&source=link",
    documentationUrl: "https://www.minimaxi.com",
    notes: "需要从 MiniMax 平台获取 API Key",
  },
}

/**
 * Custom provider - manually added since it's not in docs presets
 * Allows users to specify their own API endpoint
 */
const CUSTOM_PROVIDER: ProviderPreset = {
  providerId: "custom",
  name: "自定义 API 端点",
  description: "用户提供的自定义 API 端点",
  category: "custom",
  apiUrl: { codingPlanForAnthropic: "" },
  recommended: false,
  notes: "用户需要手动提供 API 端点 URL",
}

function getLocalizedProviderField(
  language: string | null | undefined,
  providerId: string,
  field: "name" | "description" | "notes" | "networkAdvice",
  fallback: string | undefined,
): string | undefined {
  const localizedValue = getBuilderMessage(language, `providers:providers.${providerId}.${field}`, undefined, fallback ?? "").trim()

  return localizedValue || fallback
}

export function localizeProviderPreset(provider: ProviderPreset, language: string | null | undefined): ProviderPreset {
  return {
    ...provider,
    name: getLocalizedProviderField(language, provider.providerId, "name", provider.name) ?? provider.name,
    description: getLocalizedProviderField(language, provider.providerId, "description", provider.description) ?? provider.description,
    notes: getLocalizedProviderField(language, provider.providerId, "notes", provider.notes),
    networkAdvice: getLocalizedProviderField(language, provider.providerId, "networkAdvice", provider.networkAdvice),
  }
}

/**
 * Provider Configuration Loader Class
 *
 * Manages provider configuration loading, caching, and querying.
 * Serves the built-in provider list.
 */
export class ProviderConfigLoader {
  private providers: Map<string, ProviderPreset> = new Map()
  private initialized = false

  /**
   * Initialize the loader with the built-in providers
   */
  async init(): Promise<void> {
    if (this.initialized) return

    Object.values(BUILT_IN_PROVIDERS).forEach((preset) => {
      this.providers.set(preset.providerId, { ...preset })
    })
    this.addCustomProvider()
    this.initialized = true
  }

  /**
   * Add custom provider to the provider list
   * Custom provider is manually constructed since it's not in docs presets
   */
  private addCustomProvider(): void {
    this.providers.set(CUSTOM_PROVIDER.providerId, { ...CUSTOM_PROVIDER })
  }

  /**
   * Get all providers, sorted by recommendation status and order
   * Recommended providers first in the order: ZAI → MiniMax → Aliyun → others
   * @returns Array of all provider presets
   */
  getAllProviders(): ProviderPreset[] {
    if (!this.initialized) {
      console.warn("[ProviderConfigLoader] Not initialized, returning empty array")
      return []
    }

    // Define the recommended order for providers
    const recommendedOrder = ["zai", "minimax", "aliyun"]

    return Array.from(this.providers.values()).sort((a, b) => {
      // Both recommended - use the defined order
      if (a.recommended && b.recommended && a.providerId !== "custom" && b.providerId !== "custom") {
        const aIndex = recommendedOrder.indexOf(a.providerId)
        const bIndex = recommendedOrder.indexOf(b.providerId)
        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex
        if (aIndex !== -1) return -1
        if (bIndex !== -1) return 1
      }
      // Recommended first
      if (a.recommended && !b.recommended) return -1
      if (!a.recommended && b.recommended) return 1
      // Custom always last
      if (a.providerId === "custom") return 1
      if (b.providerId === "custom") return -1
      // Then alphabetically by name for non-recommended
      return a.name.localeCompare(b.name, "zh-CN")
    })
  }

  /**
   * Get a provider configuration by ID
   * @param providerId The provider ID
   * @returns The provider preset or undefined if not found
   */
  getProviderById(providerId: string): ProviderPreset | undefined {
    if (!this.initialized) {
      console.warn("[ProviderConfigLoader] Not initialized")
      return undefined
    }

    return this.providers.get(providerId)
  }

  /**
   * Get the recommended provider
   * @returns The recommended provider or undefined if none is recommended
   */
  getRecommendedProvider(): ProviderPreset | undefined {
    if (!this.initialized) {
      console.warn("[ProviderConfigLoader] Not initialized")
      return undefined
    }

    // Find the first provider marked as recommended
    for (const provider of this.providers.values()) {
      if (provider.recommended && provider.providerId !== "custom") {
        return provider
      }
    }

    // Fallback to zai if no provider is recommended
    return this.providers.get("zai")
  }

  /**
   * Check if the loader is initialized
   * @returns True if initialized, false otherwise
   */
  isReady(): boolean {
    return this.initialized
  }

}

/**
 * Singleton instance of the provider config loader
 */
let loaderInstance: ProviderConfigLoader | null = null

/**
 * Get or create the singleton provider config loader instance
 * @returns The singleton instance
 */
export function getProviderConfigLoader(): ProviderConfigLoader {
  if (!loaderInstance) {
    loaderInstance = new ProviderConfigLoader()
  }
  return loaderInstance
}

/**
 * Initialize the provider config loader
 * @returns Promise that resolves when initialization is complete
 */
export async function initializeProviderConfig(): Promise<void> {
  const loader = getProviderConfigLoader()
  await loader.init()
}

/**
 * Get all providers from the initialized loader
 * @returns Array of provider presets
 */
export function getAllProviders(): ProviderPreset[] {
  const loader = getProviderConfigLoader()
  return loader.getAllProviders()
}

/**
 * Get a provider by ID from the initialized loader
 * @param providerId The provider ID
 * @returns The provider preset or undefined
 */
export function getProviderById(providerId: string): ProviderPreset | undefined {
  const loader = getProviderConfigLoader()
  return loader.getProviderById(providerId)
}

/**
 * Get the recommended provider from the initialized loader
 * @returns The recommended provider or undefined
 */
export function getRecommendedProvider(): ProviderPreset | undefined {
  const loader = getProviderConfigLoader()
  return loader.getRecommendedProvider()
}

/**
 * Check if the provider config loader is ready
 * @returns True if initialized
 */
export function isProviderConfigReady(): boolean {
  const loader = getProviderConfigLoader()
  return loader.isReady()
}

// Re-export for backward compatibility
export { LEGACY_ZAI_API_URL, LEGACY_ALIYUN_API_URL }

export type SubscriptionTier = "free" | "hobbyist" | "professional" | "enterprise"

export interface ModelConfig {
  id: string
  name: string
  provider: string
  tags: string[]
  tier: SubscriptionTier
}

export const AI_MODELS: ModelConfig[] = [
  // Free tier models (5 models)
  { id: "xai/grok-beta", name: "Grok Beta", provider: "xAI", tags: ["fast", "text"], tier: "free" },
  { id: "groq/llama-3.1-8b-instant", name: "Llama 3.1 8B", provider: "Groq", tags: ["fast", "text"], tier: "free" },
  {
    id: "groq/llama-3.2-1b-preview",
    name: "Llama 3.2 1B",
    provider: "Groq",
    tags: ["ultra-fast", "text"],
    tier: "free",
  },
  {
    id: "groq/llama-3.2-3b-preview",
    name: "Llama 3.2 3B",
    provider: "Groq",
    tags: ["fast", "text"],
    tier: "free",
  },
  {
    id: "deepinfra/meta-llama/Llama-3.2-3B-Instruct",
    name: "Llama 3.2 3B",
    provider: "DeepInfra",
    tags: ["fast", "text"],
    tier: "free",
  },

  // Hobbyist tier models (15 models total)
  { id: "openai/gpt-4o-mini", name: "GPT-4o Mini", provider: "OpenAI", tags: ["fast", "text"], tier: "hobbyist" },
  {
    id: "anthropic/claude-3-haiku",
    name: "Claude 3 Haiku",
    provider: "Anthropic",
    tags: ["fast", "text"],
    tier: "hobbyist",
  },
  { id: "groq/llama-3.1-70b-versatile", name: "Llama 3.1 70B", provider: "Groq", tags: ["text"], tier: "hobbyist" },
  { id: "groq/mixtral-8x7b-32768", name: "Mixtral 8x7B", provider: "Groq", tags: ["text"], tier: "hobbyist" },
  {
    id: "groq/llama-3.3-70b-versatile",
    name: "Llama 3.3 70B",
    provider: "Groq",
    tags: ["text", "reasoning"],
    tier: "hobbyist",
  },
  {
    id: "deepinfra/meta-llama/Meta-Llama-3.1-70B-Instruct",
    name: "Llama 3.1 70B",
    provider: "DeepInfra",
    tags: ["text"],
    tier: "hobbyist",
  },
  {
    id: "deepinfra/Qwen/Qwen2.5-72B-Instruct",
    name: "Qwen 2.5 72B",
    provider: "DeepInfra",
    tags: ["text", "multilingual"],
    tier: "hobbyist",
  },
  {
    id: "deepinfra/microsoft/Phi-3-medium-4k-instruct",
    name: "Phi-3 Medium",
    provider: "DeepInfra",
    tags: ["fast", "text"],
    tier: "hobbyist",
  },
  {
    id: "deepinfra/mistralai/Mixtral-8x22B-Instruct-v0.1",
    name: "Mixtral 8x22B",
    provider: "DeepInfra",
    tags: ["text"],
    tier: "hobbyist",
  },
  {
    id: "deepinfra/google/gemma-2-27b-it",
    name: "Gemma 2 27B",
    provider: "DeepInfra",
    tags: ["text"],
    tier: "hobbyist",
  },

  // Professional tier models (40+ models total)
  { id: "openai/gpt-4o", name: "GPT-4o", provider: "OpenAI", tags: ["text", "vision"], tier: "professional" },
  { id: "openai/gpt-4-turbo", name: "GPT-4 Turbo", provider: "OpenAI", tags: ["text", "vision"], tier: "professional" },
  {
    id: "anthropic/claude-3.5-sonnet",
    name: "Claude 3.5 Sonnet",
    provider: "Anthropic",
    tags: ["text", "vision"],
    tier: "professional",
  },
  {
    id: "anthropic/claude-3-sonnet",
    name: "Claude 3 Sonnet",
    provider: "Anthropic",
    tags: ["text", "vision"],
    tier: "professional",
  },
  { id: "xai/grok-2", name: "Grok 2", provider: "xAI", tags: ["text", "reasoning"], tier: "professional" },
  {
    id: "deepinfra/meta-llama/Meta-Llama-3.1-405B-Instruct",
    name: "Llama 3.1 405B",
    provider: "DeepInfra",
    tags: ["text", "reasoning"],
    tier: "professional",
  },
  {
    id: "deepinfra/Qwen/QwQ-32B-Preview",
    name: "QwQ 32B",
    provider: "DeepInfra",
    tags: ["reasoning", "math"],
    tier: "professional",
  },
  {
    id: "deepinfra/nvidia/Llama-3.1-Nemotron-70B-Instruct",
    name: "Nemotron 70B",
    provider: "DeepInfra",
    tags: ["text", "reasoning"],
    tier: "professional",
  },
  {
    id: "deepinfra/deepseek-ai/DeepSeek-V3",
    name: "DeepSeek V3",
    provider: "DeepInfra",
    tags: ["text", "reasoning"],
    tier: "professional",
  },
  {
    id: "deepinfra/Qwen/Qwen2.5-Coder-32B-Instruct",
    name: "Qwen 2.5 Coder 32B",
    provider: "DeepInfra",
    tags: ["code", "text"],
    tier: "professional",
  },
  {
    id: "deepinfra/mistralai/Mistral-7B-Instruct-v0.3",
    name: "Mistral 7B v0.3",
    provider: "DeepInfra",
    tags: ["fast", "text"],
    tier: "professional",
  },
  {
    id: "deepinfra/mistralai/Mistral-Nemo-Instruct-2407",
    name: "Mistral Nemo",
    provider: "DeepInfra",
    tags: ["text"],
    tier: "professional",
  },
  {
    id: "deepinfra/01-ai/Yi-34B-Chat",
    name: "Yi 34B Chat",
    provider: "DeepInfra",
    tags: ["text", "multilingual"],
    tier: "professional",
  },
  {
    id: "deepinfra/cognitivecomputations/dolphin-2.9.1-llama-3-70b",
    name: "Dolphin 2.9.1 70B",
    provider: "DeepInfra",
    tags: ["text", "uncensored"],
    tier: "professional",
  },
  {
    id: "deepinfra/lizpreciatior/lzlv_70b_fp16_hf",
    name: "LZLV 70B",
    provider: "DeepInfra",
    tags: ["text", "creative"],
    tier: "professional",
  },
  {
    id: "deepinfra/openchat/openchat-3.6-8b",
    name: "OpenChat 3.6 8B",
    provider: "DeepInfra",
    tags: ["fast", "text"],
    tier: "professional",
  },
  {
    id: "deepinfra/Phind/Phind-CodeLlama-34B-v2",
    name: "Phind CodeLlama 34B",
    provider: "DeepInfra",
    tags: ["code"],
    tier: "professional",
  },
  {
    id: "deepinfra/Gryphe/MythoMax-L2-13b",
    name: "MythoMax L2 13B",
    provider: "DeepInfra",
    tags: ["creative", "text"],
    tier: "professional",
  },
  {
    id: "deepinfra/jondurbin/airoboros-l2-70b",
    name: "Airoboros L2 70B",
    provider: "DeepInfra",
    tags: ["text"],
    tier: "professional",
  },
  {
    id: "deepinfra/meta-llama/Llama-2-70b-chat-hf",
    name: "Llama 2 70B Chat",
    provider: "DeepInfra",
    tags: ["text"],
    tier: "professional",
  },
  {
    id: "deepinfra/meta-llama/Llama-2-13b-chat-hf",
    name: "Llama 2 13B Chat",
    provider: "DeepInfra",
    tags: ["fast", "text"],
    tier: "professional",
  },
  {
    id: "deepinfra/meta-llama/Llama-2-7b-chat-hf",
    name: "Llama 2 7B Chat",
    provider: "DeepInfra",
    tags: ["fast", "text"],
    tier: "professional",
  },
  {
    id: "deepinfra/codellama/CodeLlama-34b-Instruct-hf",
    name: "CodeLlama 34B",
    provider: "DeepInfra",
    tags: ["code"],
    tier: "professional",
  },
  {
    id: "deepinfra/mistralai/Mistral-7B-Instruct-v0.1",
    name: "Mistral 7B v0.1",
    provider: "DeepInfra",
    tags: ["fast", "text"],
    tier: "professional",
  },
  {
    id: "deepinfra/mistralai/Mistral-7B-Instruct-v0.2",
    name: "Mistral 7B v0.2",
    provider: "DeepInfra",
    tags: ["fast", "text"],
    tier: "professional",
  },

  // Enterprise tier models (85+ models total - all models available)
  { id: "openai/o1", name: "OpenAI o1", provider: "OpenAI", tags: ["reasoning"], tier: "enterprise" },
  { id: "openai/o1-mini", name: "OpenAI o1 Mini", provider: "OpenAI", tags: ["reasoning", "fast"], tier: "enterprise" },
  { id: "openai/o1-preview", name: "OpenAI o1 Preview", provider: "OpenAI", tags: ["reasoning"], tier: "enterprise" },
  {
    id: "anthropic/claude-3-opus",
    name: "Claude 3 Opus",
    provider: "Anthropic",
    tags: ["text", "vision"],
    tier: "enterprise",
  },
  { id: "xai/grok-2-vision", name: "Grok 2 Vision", provider: "xAI", tags: ["text", "vision"], tier: "enterprise" },
  { id: "xai/grok-vision-beta", name: "Grok Vision Beta", provider: "xAI", tags: ["vision"], tier: "enterprise" },
  {
    id: "deepinfra/meta-llama/Llama-3.2-90B-Vision-Instruct",
    name: "Llama 3.2 90B Vision",
    provider: "DeepInfra",
    tags: ["vision", "text"],
    tier: "enterprise",
  },
  {
    id: "deepinfra/meta-llama/Llama-3.2-11B-Vision-Instruct",
    name: "Llama 3.2 11B Vision",
    provider: "DeepInfra",
    tags: ["vision", "text"],
    tier: "enterprise",
  },
  {
    id: "deepinfra/Qwen/Qwen2-VL-72B-Instruct",
    name: "Qwen2 VL 72B",
    provider: "DeepInfra",
    tags: ["vision", "text"],
    tier: "enterprise",
  },
  {
    id: "deepinfra/Qwen/Qwen2-VL-7B-Instruct",
    name: "Qwen2 VL 7B",
    provider: "DeepInfra",
    tags: ["vision", "fast"],
    tier: "enterprise",
  },
  // Add more specialized models for enterprise
  {
    id: "deepinfra/databricks/dbrx-instruct",
    name: "DBRX Instruct",
    provider: "DeepInfra",
    tags: ["text", "reasoning"],
    tier: "enterprise",
  },
  {
    id: "deepinfra/google/gemma-2-9b-it",
    name: "Gemma 2 9B",
    provider: "DeepInfra",
    tags: ["text"],
    tier: "enterprise",
  },
  {
    id: "deepinfra/microsoft/WizardLM-2-8x22B",
    name: "WizardLM 2 8x22B",
    provider: "DeepInfra",
    tags: ["text", "reasoning"],
    tier: "enterprise",
  },
  {
    id: "deepinfra/microsoft/WizardLM-2-7B",
    name: "WizardLM 2 7B",
    provider: "DeepInfra",
    tags: ["fast", "text"],
    tier: "enterprise",
  },
  {
    id: "deepinfra/Austism/chronos-hermes-13b-v2",
    name: "Chronos Hermes 13B",
    provider: "DeepInfra",
    tags: ["creative", "text"],
    tier: "enterprise",
  },
  {
    id: "deepinfra/Undi95/ReMM-SLERP-L2-13B",
    name: "ReMM SLERP L2 13B",
    provider: "DeepInfra",
    tags: ["creative", "text"],
    tier: "enterprise",
  },
  {
    id: "deepinfra/NousResearch/Nous-Hermes-2-Mixtral-8x7B-DPO",
    name: "Nous Hermes 2 Mixtral",
    provider: "DeepInfra",
    tags: ["text"],
    tier: "enterprise",
  },
  {
    id: "deepinfra/NousResearch/Nous-Hermes-2-Yi-34B",
    name: "Nous Hermes 2 Yi 34B",
    provider: "DeepInfra",
    tags: ["text"],
    tier: "enterprise",
  },
  {
    id: "deepinfra/upstage/SOLAR-10.7B-Instruct-v1.0",
    name: "SOLAR 10.7B",
    provider: "DeepInfra",
    tags: ["text"],
    tier: "enterprise",
  },
]

export interface UsageLimits {
  dailyQueries: number
  availableModels: string[]
}

export function getUsageLimits(tier: SubscriptionTier): UsageLimits {
  const tierHierarchy: Record<SubscriptionTier, number> = {
    free: 0,
    hobbyist: 1,
    professional: 2,
    enterprise: 3,
  }

  const currentTierLevel = tierHierarchy[tier]

  const availableModels = AI_MODELS.filter((model) => tierHierarchy[model.tier] <= currentTierLevel).map(
    (model) => model.id,
  )

  switch (tier) {
    case "free":
      return { dailyQueries: 10, availableModels }
    case "hobbyist":
      return { dailyQueries: 100, availableModels }
    case "professional":
      return { dailyQueries: 500, availableModels }
    case "enterprise":
      return { dailyQueries: -1, availableModels } // unlimited
  }
}

export function canUseModel(modelId: string, tier: SubscriptionTier): boolean {
  const limits = getUsageLimits(tier)
  return limits.availableModels.includes(modelId)
}

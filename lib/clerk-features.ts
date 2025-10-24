import { auth } from "@clerk/nextjs/server"

// Feature keys from Clerk configuration
export const FEATURES = {
  // Starter Plan Features
  LOTS_CORE: "lots_core",
  INVENTORY_BASIC: "inventory_basic",
  SEATS_2: "seats_2",
  LOCATIONS_1: "locations_1",
  ROOMS_1: "rooms_1",
  STERILIZERS_1: "sterilizers_1",
  BLOCK_SCHEDULE_BASIC: "block_schedule_basic",
  ANALYTICS_BASIC: "analytics_basic",
  AI_ASSISTANT_LITE: "ai_assistant_lite",
  SUPPORT_EMAIL: "support_email",
} as const

// Permission keys
export const PERMISSIONS = {
  // Lots
  LOTS_CREATE: "org:lots:create",
  LOTS_READ: "org:lots:read",
  LOTS_UPDATE: "org:lots:update",
  // Inventory
  INVENTORY_READ: "org:inventory:read",
  INVENTORY_UPDATE: "org:inventory:update",
  // Members
  MEMBERS_INVITE: "org:members:invite",
  MEMBERS_REMOVE: "org:members:remove",
  // Locations
  LOCATIONS_READ: "org:locations:read",
  LOCATIONS_UPDATE: "org:locations:update",
  // Rooms
  ROOMS_READ: "org:rooms:read",
  ROOMS_UPDATE: "org:rooms:update",
  // Sterilizers
  STERILIZERS_READ: "org:sterilizers:read",
  STERILIZERS_UPDATE: "org:sterilizers:update",
  // Schedule
  SCHEDULE_READ: "org:schedule:read",
  SCHEDULE_UPDATE: "org:schedule:update",
  // Analytics
  ANALYTICS_READ: "org:analytics:read",
  // AI
  AI_USE: "org:ai:use",
} as const

export type FeatureKey =
  | "lots_core"
  | "inventory_basic"
  | "seats_2"
  | "locations_1"
  | "rooms_1"
  | "sterilizers_1"
  | "block_schedule_basic"
  | "analytics_basic"
  | "ai_assistant_lite"
  | "support_email"

export type FeatureMap = Record<FeatureKey, boolean>
export type LimitMap = Partial<{
  seats: number
  locations: number
  rooms: number
  sterilizers: number
  aiCredits: number
}>

export type Entitlements = {
  features: FeatureMap
  limits?: LimitMap
  permissions?: string[]
}

// Helpers
export const has = (e: Entitlements | null | undefined, key: FeatureKey) => !!e?.features?.[key]

export const limit = (e: Entitlements | null | undefined, k: keyof LimitMap) => e?.limits?.[k] ?? 0

/**
 * Check if the current organization has a specific feature enabled
 */
export async function hasFeature(featureKey: string): Promise<boolean> {
  const { orgId, sessionClaims } = await auth()

  if (!orgId) return false

  // Check if feature is in organization metadata
  const orgFeatures = (sessionClaims?.org_features as string[]) || []
  return orgFeatures.includes(featureKey)
}

/**
 * Check if the current user has a specific permission
 */
export async function hasPermission(permission: string): Promise<boolean> {
  const { has } = await auth()
  return has?.({ permission }) || false
}

/**
 * Get all features for the current organization
 */
export async function getOrgFeatures(): Promise<string[]> {
  const { sessionClaims } = await auth()
  return (sessionClaims?.org_features as string[]) || []
}

/**
 * Check multiple features at once
 */
export async function hasFeatures(featureKeys: string[]): Promise<Record<string, boolean>> {
  const features = await getOrgFeatures()
  return featureKeys.reduce(
    (acc, key) => {
      acc[key] = features.includes(key)
      return acc
    },
    {} as Record<string, boolean>,
  )
}

/**
 * Feature limits based on plan
 */
export const FEATURE_LIMITS = {
  [FEATURES.SEATS_2]: 2,
  [FEATURES.LOCATIONS_1]: 1,
  [FEATURES.ROOMS_1]: 1,
  [FEATURES.STERILIZERS_1]: 1,
  [FEATURES.AI_ASSISTANT_LITE]: 2000, // monthly credits
  [FEATURES.ANALYTICS_BASIC]: 90, // days of history
} as const

/**
 * Get the limit for a specific feature
 */
export async function getFeatureLimit(featureKey: string): Promise<number | null> {
  const enabled = await hasFeature(featureKey)
  if (!enabled) return null

  return FEATURE_LIMITS[featureKey as keyof typeof FEATURE_LIMITS] || null
}

import { auth, currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { cache } from "react"

export type AuthUser = {
  id: string
  email: string | null
  name: string | null
  image: string | null
  orgId: string | null
  orgRole: string | null
  features: string[]
  permissions: string[]
}

/**
 * Get authenticated user with caching
 * This function is cached per request to avoid multiple auth calls
 */
export const getAuthUser = cache(async (): Promise<AuthUser | null> => {
  try {
    const { userId, sessionClaims, orgId, orgRole } = await auth()

    if (!userId) return null

    const user = await currentUser()
    if (!user) return null

    return {
      id: userId,
      email: user.emailAddresses[0]?.emailAddress || null,
      name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || null,
      image: user.imageUrl,
      orgId: orgId || null,
      orgRole: orgRole || null,
      features: (sessionClaims?.org_features as string[]) || [],
      permissions: (sessionClaims?.org_permissions as string[]) || [],
    }
  } catch (error) {
    console.error("[Auth] Failed to get user:", error)
    return null
  }
})

/**
 * Get the current authenticated user from Clerk
 * Redirects to sign-in if not authenticated
 */
export async function requireAuth() {
  const { userId } = await auth()

  if (!userId) {
    redirect("/sign-in")
  }

  return userId
}

/**
 * Get the current user with full details
 */
export async function getCurrentUser() {
  const user = await currentUser()

  if (!user) {
    redirect("/sign-in")
  }

  return user
}

/**
 * Get user ID or null (doesn't redirect)
 */
export async function getOptionalAuth() {
  const { userId } = await auth()
  return userId
}

/**
 * Require organization membership or redirect
 */
export async function requireOrg(redirectTo = "/create-organization"): Promise<AuthUser> {
  const user = await getAuthUser()

  if (!user) {
    redirect("/sign-in")
  }

  if (!user.orgId) {
    redirect(redirectTo)
  }

  return user
}

/**
 * Check if user has a specific feature
 */
export async function hasFeature(feature: string): Promise<boolean> {
  const user = await getAuthUser()
  return user?.features.includes(feature) || false
}

/**
 * Check if user has a specific permission
 */
export async function hasPermission(permission: string): Promise<boolean> {
  const user = await getAuthUser()
  return user?.permissions.includes(permission) || false
}

/**
 * Check if user has any of the specified features
 */
export async function hasAnyFeature(features: string[]): Promise<boolean> {
  const user = await getAuthUser()
  if (!user) return false
  return features.some(feature => user.features.includes(feature))
}

/**
 * Check if user has all of the specified features
 */
export async function hasAllFeatures(features: string[]): Promise<boolean> {
  const user = await getAuthUser()
  if (!user) return false
  return features.every(feature => user.features.includes(feature))
}

/**
 * Get feature limits for the current organization
 */
export async function getFeatureLimits(): Promise<Record<string, number>> {
  const { sessionClaims } = await auth()
  const limits = (sessionClaims?.org_limits as Record<string, number>) || {}

  return {
    seats: limits.seats || 2,
    locations: limits.locations || 1,
    rooms: limits.rooms || 1,
    sterilizers: limits.sterilizers || 1,
    aiCredits: limits.aiCredits || 2000,
    ...limits,
  }
}

/**
 * Check if a limit has been reached
 */
export async function isLimitReached(limitKey: string, currentCount: number): Promise<boolean> {
  const limits = await getFeatureLimits()
  const limit = limits[limitKey]

  if (!limit) return false
  return currentCount >= limit
}

/**
 * Get remaining count for a limit
 */
export async function getRemainingLimit(limitKey: string, currentCount: number): Promise<number> {
  const limits = await getFeatureLimits()
  const limit = limits[limitKey]

  if (!limit) return Infinity
  return Math.max(0, limit - currentCount)
}

/**
 * Check if user is an organization admin
 */
export async function isOrgAdmin(): Promise<boolean> {
  const user = await getAuthUser()
  return user?.orgRole === "org:admin"
}

/**
 * Rate limiting helper
 */
const rateLimitCache = new Map<string, { count: number; resetAt: number }>()

export async function checkRateLimit(
  key: string,
  limit: number = 100,
  windowMs: number = 60000
): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
  const now = Date.now()
  const cached = rateLimitCache.get(key)

  if (!cached || cached.resetAt < now) {
    rateLimitCache.set(key, {
      count: 1,
      resetAt: now + windowMs,
    })

    return {
      allowed: true,
      remaining: limit - 1,
      resetAt: new Date(now + windowMs),
    }
  }

  if (cached.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: new Date(cached.resetAt),
    }
  }

  cached.count++

  return {
    allowed: true,
    remaining: limit - cached.count,
    resetAt: new Date(cached.resetAt),
  }
}

/**
 * Clean up expired rate limit entries (run periodically)
 */
export function cleanupRateLimits(): void {
  const now = Date.now()
  for (const [key, value] of rateLimitCache.entries()) {
    if (value.resetAt < now) {
      rateLimitCache.delete(key)
    }
  }
}

// Run cleanup every 5 minutes in production
if (typeof window === "undefined" && process.env.NODE_ENV === "production") {
  setInterval(cleanupRateLimits, 5 * 60 * 1000)
}

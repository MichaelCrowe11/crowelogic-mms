"use client"

import { useOrganization, useUser } from "@clerk/nextjs"
import type { Entitlements } from "../clerk-features"

const EMPTY: Entitlements = { features: {} as any }

export function useEntitlements(): Entitlements {
  const { isLoaded: orgLoaded, organization } = useOrganization()
  const { isLoaded: userLoaded, user } = useUser()

  if (!orgLoaded || !userLoaded) return EMPTY

  // Prefer org-level entitlements (set by billing webhook after checkout)
  const orgEntitlements = (organization?.publicMetadata?.entitlements ?? null) as Entitlements | null

  if (orgEntitlements) return orgEntitlements

  // Optional fallback: user-level (for solo Starter accounts)
  const userEntitlements = (user?.publicMetadata?.entitlements ?? null) as Entitlements | null

  return userEntitlements ?? EMPTY
}

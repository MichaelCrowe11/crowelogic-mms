"use client"
import { useEntitlements } from "@/lib/hooks/use-features"
import { has as hasFeature } from "@/lib/clerk-features"
import type { FeatureKey } from "@/lib/clerk-features"
import type { ReactNode } from "react"

interface GateProps {
  feature: FeatureKey
  fallback?: ReactNode
  children: ReactNode
}

/**
 * Component to conditionally render content based on feature availability
 */
export function FeatureGate({ feature, fallback = null, children }: GateProps) {
  const ent = useEntitlements()
  return hasFeature(ent, feature) ? <>{children}</> : <>{fallback}</>
}

interface PermissionGateProps {
  permission: string
  fallback?: ReactNode
  children: ReactNode
}

/**
 * Component to conditionally render content based on permission
 */
export function PermissionGate({ permission, fallback = null, children }: PermissionGateProps) {
  const ent = useEntitlements()
  const allowed = !!ent.permissions?.includes(permission)
  return allowed ? <>{children}</> : <>{fallback}</>
}

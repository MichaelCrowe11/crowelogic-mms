import type React from "react"
import { DashboardNav } from "@/components/dashboard-nav"
import { requireAuth } from "@/lib/auth-helpers"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth()

  return (
    <div className="flex h-screen bg-background">
      <DashboardNav />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}

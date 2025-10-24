"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Sprout,
  Package,
  Thermometer,
  ClipboardList,
  BookOpen,
  FlaskConical,
  LogOut,
  Sparkles,
  Building2,
  ShieldCheck,
  User,
  Brain,
  Code, // Added Code icon for AI Tools
} from "@/lib/icons"
import Image from "next/image"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

const navigation = [
  { name: "Command Center", href: "/dashboard", icon: LayoutDashboard },
  { name: "Cultivation", href: "/dashboard/cultivation", icon: Sprout },
  { name: "Inventory", href: "/dashboard/inventory", icon: Package },
  { name: "Environment", href: "/dashboard/environment", icon: Thermometer },
  { name: "Harvests", href: "/dashboard/harvests", icon: ClipboardList },
  { name: "SOP Library", href: "/dashboard/sops", icon: BookOpen },
  { name: "Quality Control", href: "/dashboard/quality", icon: FlaskConical },
  { name: "Departments", href: "/dashboard/departments", icon: Building2 },
  { name: "Food Safety", href: "/dashboard/food-safety", icon: ShieldCheck },
  { name: "AI Assistant", href: "/dashboard/assistant", icon: Sparkles },
  { name: "AI Tools", href: "/dashboard/ai-tools", icon: Code }, // Added AI Tools page
  { name: "AI & ML", href: "/dashboard/ai-ml", icon: Brain },
]

export function DashboardNav() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  return (
    <div className="flex h-screen w-64 flex-col border-r border-neutral-200 bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-neutral-200 px-6">
        <Image src="/images/crowe-logic-logo.png" alt="Crowe Logic" width={40} height={40} className="rounded-full" />
        <div>
          <div className="text-sm font-semibold text-neutral-900">Crowe Logic</div>
          <div className="text-xs text-neutral-500">Mycology MMS</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                isActive ? "bg-neutral-900 text-white" : "text-neutral-700 hover:bg-neutral-100",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-neutral-200 p-3 space-y-1">
        <Link
          href="/dashboard/account"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
            pathname === "/dashboard/account" ? "bg-neutral-900 text-white" : "text-neutral-700 hover:bg-neutral-100",
          )}
        >
          <User className="h-5 w-5" />
          Account Settings
        </Link>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 transition-all duration-150 hover:bg-neutral-100"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </div>
  )
}

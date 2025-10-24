"use client"
import { Card } from "@/components/ui/card"
import { Brain, ImageIcon, Target, Sparkles, BookOpen, TrendingUp } from "@/lib/icons"
import Link from "next/link"

const aiFeatures = [
  {
    id: "assistant",
    title: "AI Assistant",
    description: "Chat with Crowe Logic AI for expert mycology guidance with 85+ models",
    icon: Sparkles,
    href: "/dashboard/assistant",
    color: "from-[#C4A661]/10 to-[#B39651]/5",
    badge: "Chat",
  },
  {
    id: "contamination",
    title: "Contamination Detection",
    description: "Upload images to detect contamination with AI-powered visual analysis",
    icon: ImageIcon,
    href: "/dashboard/quality",
    color: "from-neutral-500/10 to-neutral-500/5",
    badge: "Vision AI",
  },
  {
    id: "yield",
    title: "Yield Prediction",
    description: "Predict harvest yields based on environmental data and batch history",
    icon: Target,
    href: "/dashboard/quality",
    color: "from-neutral-600/10 to-neutral-600/5",
    badge: "Predictive",
  },
  {
    id: "insights",
    title: "AI Insights Dashboard",
    description: "Real-time AI analysis of your cultivation operations and trends",
    icon: TrendingUp,
    href: "/dashboard",
    color: "from-[#C4A661]/10 to-[#B39651]/5",
    badge: "Analytics",
  },
  {
    id: "knowledge",
    title: "Knowledge Base",
    description: "Access curated expert knowledge enhanced by RAG technology",
    icon: BookOpen,
    href: "/admin/knowledge-base",
    color: "from-neutral-700/10 to-neutral-700/5",
    badge: "RAG",
  },
  {
    id: "optimization",
    title: "Environmental Optimization",
    description: "Get AI recommendations for optimal growing conditions",
    icon: Brain,
    href: "/dashboard/environment",
    color: "from-neutral-800/10 to-neutral-800/5",
    badge: "Smart",
  },
]

export default function AIHubPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2">
            <Brain className="h-8 w-8 text-foreground" />
            <h1 className="text-3xl font-bold text-foreground">AI Features Hub</h1>
          </div>
          <p className="text-muted-foreground">
            Comprehensive AI-powered tools for mycology management with 85+ models and advanced capabilities
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {aiFeatures.map((feature) => (
            <Link key={feature.id} href={feature.href}>
              <Card
                className={`group relative overflow-hidden border bg-gradient-to-br ${feature.color} p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg`}
              >
                {/* Badge */}
                <div className="absolute right-4 top-4">
                  <span className="rounded-full bg-foreground px-2 py-1 text-xs font-medium text-background">
                    {feature.badge}
                  </span>
                </div>

                {/* Icon */}
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-card shadow-sm">
                  <feature.icon className="h-6 w-6 text-foreground" />
                </div>

                {/* Content */}
                <h3 className="mb-2 text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>

                {/* Arrow */}
                <div className="mt-4 flex items-center gap-2 text-sm font-medium text-foreground opacity-0 transition-opacity group-hover:opacity-100">
                  <span>Explore</span>
                  <svg
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Stats */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <Card className="bg-card p-6">
            <div className="text-3xl font-bold text-foreground">85+</div>
            <div className="text-sm text-muted-foreground">AI Models Available</div>
          </Card>
          <Card className="bg-card p-6">
            <div className="text-3xl font-bold text-foreground">6</div>
            <div className="text-sm text-muted-foreground">AI-Powered Features</div>
          </Card>
          <Card className="bg-card p-6">
            <div className="text-3xl font-bold text-foreground">24/7</div>
            <div className="text-sm text-muted-foreground">AI Assistant Availability</div>
          </Card>
        </div>
      </div>
    </div>
  )
}

"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Activity, Zap, Brain, BarChart3 } from "@/lib/icons"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"

interface Insight {
  id: string
  title: string
  description: string
  category: "prediction" | "optimization" | "alert" | "recommendation"
  confidence: number
  impact: "high" | "medium" | "low"
  created_at: string
}

export function AIInsightsDashboard() {
  const [insights, setInsights] = useState<Insight[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function loadInsights() {
      const { data } = await supabase.from("ai_insights").select("*").order("created_at", { ascending: false }).limit(6)

      if (data) {
        setInsights(data)
      }
      setLoading(false)
    }

    loadInsights()
  }, [supabase])

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "prediction":
        return <TrendingUp className="w-4 h-4" />
      case "optimization":
        return <Zap className="w-4 h-4" />
      case "alert":
        return <Activity className="w-4 h-4" />
      default:
        return <Brain className="w-4 h-4" />
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "high":
        return "text-destructive"
      case "medium":
        return "text-warning"
      default:
        return "text-muted-foreground"
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="p-6 animate-pulse">
            <div className="h-4 bg-muted rounded w-3/4 mb-3" />
            <div className="h-3 bg-muted rounded w-full mb-2" />
            <div className="h-3 bg-muted rounded w-5/6" />
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground tracking-tight">AI Insights</h2>
          <p className="text-sm text-muted-foreground mt-1">Real-time intelligence for your operations</p>
        </div>
        <Badge variant="outline" className="gap-1.5">
          <Brain className="w-3 h-3" />
          {insights.length} Active
        </Badge>
      </div>

      {/* Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {insights.map((insight, idx) => (
          <Card
            key={insight.id}
            className="p-5 hover:shadow-md transition-all duration-180 border-border/50 bg-card/50 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2"
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2 rounded-lg bg-primary/10 text-primary`}>{getCategoryIcon(insight.category)}</div>
              <Badge variant="secondary" className="text-xs capitalize">
                {insight.category}
              </Badge>
            </div>

            <h3 className="text-sm font-semibold text-foreground mb-2 leading-tight">{insight.title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed mb-4">{insight.description}</p>

            <div className="flex items-center justify-between pt-3 border-t border-border/50">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {Math.round(insight.confidence * 100)}% confidence
                </span>
              </div>
              <span className={`text-xs font-medium capitalize ${getImpactColor(insight.impact)}`}>
                {insight.impact} impact
              </span>
            </div>
          </Card>
        ))}
      </div>

      {insights.length === 0 && (
        <Card className="p-12 text-center">
          <Brain className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-base font-semibold text-foreground mb-2">No insights yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            AI insights will appear here as the system analyzes your cultivation data and operations.
          </p>
        </Card>
      )}
    </div>
  )
}

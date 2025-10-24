import { ArrowUpIcon, ArrowDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface HeroMetricProps {
  label: string
  value: string | number
  change?: number
  trend?: "up" | "down" | "neutral"
  suffix?: string
  className?: string
}

export function HeroMetric({ label, value, change, trend = "neutral", suffix, className }: HeroMetricProps) {
  const trendColor = trend === "up" ? "text-emerald-600" : trend === "down" ? "text-red-600" : "text-neutral-500"

  return (
    <div
      className={cn(
        "bg-white rounded-lg border border-neutral-200 p-6 transition-all duration-200 hover:shadow-sm",
        className,
      )}
    >
      <div className="text-sm font-medium text-neutral-500 mb-2">{label}</div>
      <div className="flex items-baseline gap-2">
        <div className="text-3xl font-semibold text-neutral-900">
          {value}
          {suffix && <span className="text-xl text-neutral-500 ml-1">{suffix}</span>}
        </div>
        {change !== undefined && (
          <div className={cn("flex items-center gap-1 text-sm font-medium", trendColor)}>
            {trend === "up" && <ArrowUpIcon className="w-4 h-4" />}
            {trend === "down" && <ArrowDownIcon className="w-4 h-4" />}
            <span>{Math.abs(change)}%</span>
          </div>
        )}
      </div>
    </div>
  )
}

import { AlertCircle, AlertTriangle, Info, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface AlertCardProps {
  title: string
  message: string
  type?: "info" | "warning" | "error" | "success"
  className?: string
}

export function AlertCard({ title, message, type = "info", className }: AlertCardProps) {
  const config = {
    info: {
      icon: Info,
      bg: "bg-blue-50",
      border: "border-blue-200",
      iconColor: "text-blue-600",
      titleColor: "text-blue-900",
      messageColor: "text-blue-700",
    },
    warning: {
      icon: AlertTriangle,
      bg: "bg-orange-50",
      border: "border-orange-200",
      iconColor: "text-orange-600",
      titleColor: "text-orange-900",
      messageColor: "text-orange-700",
    },
    error: {
      icon: AlertCircle,
      bg: "bg-red-50",
      border: "border-red-200",
      iconColor: "text-red-600",
      titleColor: "text-red-900",
      messageColor: "text-red-700",
    },
    success: {
      icon: CheckCircle,
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      iconColor: "text-emerald-600",
      titleColor: "text-emerald-900",
      messageColor: "text-emerald-700",
    },
  }

  const { icon: Icon, bg, border, iconColor, titleColor, messageColor } = config[type]

  return (
    <div className={cn("rounded-lg border p-4 transition-all duration-200", bg, border, className)}>
      <div className="flex gap-3">
        <Icon className={cn("w-5 h-5 flex-shrink-0 mt-0.5", iconColor)} />
        <div className="flex-1 min-w-0">
          <h3 className={cn("text-sm font-semibold mb-1", titleColor)}>{title}</h3>
          <p className={cn("text-sm", messageColor)}>{message}</p>
        </div>
      </div>
    </div>
  )
}

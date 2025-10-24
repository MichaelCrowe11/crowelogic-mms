import { cn } from "@/lib/utils"

interface StatusPillProps {
  status: string
  variant?: "default" | "success" | "warning" | "error" | "info"
  className?: string
}

export function StatusPill({ status, variant = "default", className }: StatusPillProps) {
  const variants = {
    default: "bg-neutral-100 text-neutral-700",
    success: "bg-emerald-50 text-emerald-700",
    warning: "bg-amber-50 text-amber-700",
    error: "bg-red-50 text-red-700",
    info: "bg-blue-50 text-blue-700",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors duration-150",
        variants[variant],
        className,
      )}
    >
      {status}
    </span>
  )
}

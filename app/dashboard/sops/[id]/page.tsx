import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Edit, Download, Clock } from "lucide-react"
import Link from "next/link"
import { StatusPill } from "@/components/status-pill"

export default async function SOPDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const { data: sop } = await supabase.from("sops").select("*").eq("id", params.id).single()

  if (!sop) {
    return <div>SOP not found</div>
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/sops">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-balance">{sop.title}</h1>
            <StatusPill status={sop.status === "active" ? "active" : "draft"} />
          </div>
          <p className="text-sm text-muted-foreground mt-1">{sop.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/dashboard/sops/${sop.id}/edit`}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Link>
          </Button>
        </div>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-border/40">
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Version</span>
              <span className="font-mono font-medium">v{sop.version}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Updated {new Date(sop.updated_at).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-md bg-muted/30 text-xs font-medium">{sop.category}</span>
            </div>
          </div>
        </div>

        <div className="prose prose-sm max-w-none">
          <div className="whitespace-pre-wrap leading-relaxed text-sm">{sop.content}</div>
        </div>
      </Card>

      {sop.critical_control_points && (
        <Card className="p-6 border-[#C5A572]/20 bg-[#C5A572]/5">
          <h2 className="font-semibold mb-3 text-balance flex items-center gap-2">
            <span className="text-[#C5A572]">⚠</span>
            Critical Control Points
          </h2>
          <div className="whitespace-pre-wrap text-sm leading-relaxed">{sop.critical_control_points}</div>
        </Card>
      )}
    </div>
  )
}

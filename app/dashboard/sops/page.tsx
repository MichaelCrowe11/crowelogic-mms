import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, FileText, Clock } from "lucide-react"
import Link from "next/link"
import { StatusPill } from "@/components/status-pill"

export default async function SOPsPage() {
  const supabase = await createClient()

  const { data: sops } = await supabase
    .from("sops")
    .select("*")
    .order("category", { ascending: true })
    .order("title", { ascending: true })

  const categories = ["Cultivation", "Quality Control", "Post-Harvest", "Safety", "Equipment"]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-balance">SOP Master Library</h1>
          <p className="text-sm text-muted-foreground mt-1">Standard Operating Procedures with version control</p>
        </div>
        <Button asChild className="bg-[#C5A572] hover:bg-[#B39562] text-black">
          <Link href="/dashboard/sops/new">
            <Plus className="h-4 w-4 mr-2" />
            New SOP
          </Link>
        </Button>
      </div>

      {categories.map((category) => {
        const categorySops = sops?.filter((sop) => sop.category === category)
        if (!categorySops || categorySops.length === 0) return null

        return (
          <div key={category} className="space-y-3">
            <h2 className="text-lg font-semibold text-balance">{category}</h2>
            <div className="grid gap-3">
              {categorySops.map((sop) => (
                <Link key={sop.id} href={`/dashboard/sops/${sop.id}`}>
                  <Card className="p-4 hover:shadow-md transition-all duration-180 cursor-pointer border-border/40">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="p-2 rounded-lg bg-muted/30">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium text-balance">{sop.title}</h3>
                            <StatusPill status={sop.status === "active" ? "active" : "draft"} size="sm" />
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                            {sop.description}
                          </p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span className="font-mono">v{sop.version}</span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Updated {new Date(sop.updated_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

import { auth } from "@clerk/nextjs/server"
import { createServiceClient } from "@/lib/supabase/service"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusPill } from "@/components/status-pill"
import Link from "next/link"
import { Plus, Calendar, Thermometer } from "lucide-react"

export default async function CultivationPage() {
  const { userId } = await auth()
  if (!userId) return null

  const supabase = createServiceClient()

  const { data: batches } = await supabase
    .from("cultivation_batches")
    .select(`
      *,
      strains (name, cl_code)
    `)
    .eq("user_id", userId)
    .order("inoculation_date", { ascending: false })

  const getStatusColor = (status: string) => {
    const colors: Record<string, "default" | "success" | "warning" | "error"> = {
      inoculation: "default",
      colonization: "warning",
      fruiting: "success",
      harvested: "default",
      contaminated: "error",
    }
    return colors[status] || "default"
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-balance">Cultivation Batches</h1>
          <p className="text-sm text-muted-foreground mt-1">Track and manage all cultivation batches</p>
        </div>
        <Link href="/dashboard/cultivation/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Batch
          </Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {batches?.map((batch) => (
          <Link key={batch.id} href={`/dashboard/cultivation/${batch.id}`}>
            <Card className="p-6 hover:shadow-md transition-all duration-180 cursor-pointer border-border/50">
              <div className="flex items-start justify-between">
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-medium text-lg">{batch.batch_number}</h3>
                    <StatusPill variant={getStatusColor(batch.status)}>{batch.status}</StatusPill>
                  </div>

                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{batch.strains?.name}</span>
                      <span className="text-xs text-muted-foreground">({batch.strains?.cl_code})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(batch.inoculation_date)}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Thermometer className="h-3.5 w-3.5" />
                      <span>{batch.substrate_type}</span>
                    </div>
                    <div className="text-muted-foreground">{batch.substrate_weight_kg}kg substrate</div>
                  </div>
                </div>

                {batch.notes && (
                  <div className="text-xs text-muted-foreground max-w-xs ml-4">{batch.notes.substring(0, 100)}...</div>
                )}
              </div>
            </Card>
          </Link>
        ))}

        {(!batches || batches.length === 0) && (
          <Card className="p-12 text-center border-dashed">
            <p className="text-muted-foreground">No cultivation batches yet</p>
            <Link href="/dashboard/cultivation/new">
              <Button variant="outline" className="mt-4 bg-transparent">
                Create your first batch
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  )
}

import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Edit, Thermometer, Droplets, Wind } from "lucide-react"
import Link from "next/link"
import { StatusPill } from "@/components/status-pill"

export default async function StrainDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const { data: strain } = await supabase.from("strains").select("*").eq("id", params.id).single()

  if (!strain) {
    return <div>Strain not found</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/strains">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-balance">{strain.common_name}</h1>
            <StatusPill status="active" />
          </div>
          <p className="text-sm text-muted-foreground italic mt-1">{strain.scientific_name}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/dashboard/strains/${strain.id}/edit`}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-semibold mb-4 text-balance">Strain Information</h2>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-border/40">
              <span className="text-sm text-muted-foreground">Strain Code</span>
              <span className="text-sm font-mono text-[#C5A572]">{strain.strain_code}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border/40">
              <span className="text-sm text-muted-foreground">Target BE</span>
              <span className="text-sm font-medium">{strain.target_be_percentage}%</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border/40">
              <span className="text-sm text-muted-foreground">Typical Cycle</span>
              <span className="text-sm font-medium">{strain.typical_cycle_days} days</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-sm text-muted-foreground">Difficulty</span>
              <span className="text-sm font-medium capitalize">{strain.difficulty_level}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold mb-4 text-balance">Environmental Parameters</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <Thermometer className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">Temperature</p>
                <p className="text-sm font-medium">{strain.optimal_temp_f}°F</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <Droplets className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">Humidity</p>
                <p className="text-sm font-medium">{strain.optimal_humidity}%</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <Wind className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">Fresh Air Exchange</p>
                <p className="text-sm font-medium">{strain.fae_exchanges_per_hour} exchanges/hour</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {strain.substrate_recipe && (
        <Card className="p-6">
          <h2 className="font-semibold mb-4 text-balance">Substrate Recipe</h2>
          <div className="prose prose-sm max-w-none">
            <pre className="text-sm bg-muted/30 p-4 rounded-lg overflow-x-auto">{strain.substrate_recipe}</pre>
          </div>
        </Card>
      )}

      {strain.notes && (
        <Card className="p-6">
          <h2 className="font-semibold mb-4 text-balance">Cultivation Notes</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{strain.notes}</p>
        </Card>
      )}
    </div>
  )
}

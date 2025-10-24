import { auth } from "@clerk/nextjs/server"
import { createServiceClient } from "@/lib/supabase/service"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Thermometer, Droplets, Wind } from "lucide-react"
import Link from "next/link"
import { StatusPill } from "@/components/status-pill"

export default async function StrainsPage() {
  await auth.protect()

  const supabase = createServiceClient()

  const { data: strains } = await supabase.from("strains").select("*").order("strain_code")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-balance">Master Strain Library</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Comprehensive strain database with cultivation parameters
          </p>
        </div>
        <Button asChild className="bg-[#C5A572] hover:bg-[#B39562] text-black">
          <Link href="/dashboard/strains/new">
            <Plus className="h-4 w-4 mr-2" />
            Add Strain
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {strains?.map((strain) => (
          <Link key={strain.id} href={`/dashboard/strains/${strain.id}`}>
            <Card className="p-6 hover:shadow-md transition-all duration-180 cursor-pointer border-border/40">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-balance">{strain.common_name}</h3>
                      <StatusPill status="active" size="sm" />
                    </div>
                    <p className="text-xs text-muted-foreground italic">{strain.scientific_name}</p>
                    <p className="text-xs font-mono text-[#C5A572] mt-1">{strain.strain_code}</p>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-border/40">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Target BE</span>
                    <span className="font-medium">{strain.target_be_percentage}%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Cycle Time</span>
                    <span className="font-medium">{strain.typical_cycle_days} days</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/40">
                  <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted/30">
                    <Thermometer className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-medium">{strain.optimal_temp_f}°F</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted/30">
                    <Droplets className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-medium">{strain.optimal_humidity}%</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted/30">
                    <Wind className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-medium">{strain.fae_exchanges_per_hour}/hr</span>
                  </div>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}

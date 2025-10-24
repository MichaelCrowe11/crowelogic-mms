import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusPill } from "@/components/status-pill"
import Link from "next/link"
import { ArrowLeft, Thermometer, Droplets } from "lucide-react"
import { notFound } from "next/navigation"

export default async function CultivationBatchDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()

  const { data: batch } = await supabase
    .from("cultivation_batches")
    .select(`
      *,
      strains (*),
      grow_rooms (*)
    `)
    .eq("id", params.id)
    .single()

  if (!batch) {
    notFound()
  }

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

  const formatDate = (date: string | null) => {
    if (!date) return "Not set"
    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/cultivation">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-medium tracking-tight">{batch.batch_number}</h1>
            <StatusPill variant={getStatusColor(batch.status)}>{batch.status}</StatusPill>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {batch.strains.strain_name} ({batch.strains.cl_code})
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <h2 className="font-medium">Batch Information</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Strain</span>
              <span className="font-medium">{batch.strains.strain_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">CL Code</span>
              <span className="font-medium">{batch.strains.cl_code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Grow Room</span>
              <span className="font-medium">{batch.grow_rooms.room_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <StatusPill variant={getStatusColor(batch.status)} size="sm">
                {batch.status}
              </StatusPill>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-medium">Substrate Details</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Type</span>
              <span className="font-medium">{batch.substrate_type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Weight</span>
              <span className="font-medium">{batch.substrate_weight_kg} kg</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Moisture Content</span>
              <span className="font-medium">{batch.substrate_moisture_percent || "N/A"}%</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-medium">Timeline</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Inoculation Date</span>
              <span className="font-medium">{formatDate(batch.inoculation_date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Colonization Date</span>
              <span className="font-medium">{formatDate(batch.colonization_date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Fruiting Date</span>
              <span className="font-medium">{formatDate(batch.fruiting_date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Expected Harvest</span>
              <span className="font-medium">{formatDate(batch.expected_harvest_date)}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-medium">Environmental Parameters</h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Thermometer className="h-4 w-4" />
                <span>Temperature</span>
              </div>
              <span className="font-medium">{batch.strains.temp_range_c}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Droplets className="h-4 w-4" />
                <span>Humidity</span>
              </div>
              <span className="font-medium">{batch.strains.humidity_range_percent}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">FAE</span>
              <span className="font-medium">{batch.strains.fae_requirements}</span>
            </div>
          </div>
        </Card>
      </div>

      {batch.notes && (
        <Card className="p-6">
          <h2 className="font-medium mb-3">Notes</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{batch.notes}</p>
        </Card>
      )}
    </div>
  )
}

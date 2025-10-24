import { auth } from "@clerk/nextjs/server"
import { createServiceClient } from "@/lib/supabase/service"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Plus, TrendingUp } from "@/lib/icons"

export default async function HarvestsPage() {
  const { userId } = await auth()
  if (!userId) return null

  const supabase = createServiceClient()

  const { data: harvests } = await supabase
    .from("harvest_logs")
    .select(
      `
      *,
      cultivation_batches (
        batch_number,
        strains (name, species)
      )
    `,
    )
    .eq("user_id", userId)
    .order("harvest_date", { ascending: false })

  // Calculate statistics
  const totalWeight = harvests?.reduce((sum, h) => sum + Number(h.weight_kg), 0) || 0
  const totalHarvests = harvests?.length || 0
  const averageWeight = totalHarvests > 0 ? totalWeight / totalHarvests : 0

  // Group by quality grade
  const qualityStats = harvests?.reduce(
    (acc, h) => {
      const grade = h.quality_grade || "ungraded"
      acc[grade] = (acc[grade] || 0) + Number(h.weight_kg)
      return acc
    },
    {} as Record<string, number>,
  )

  const getQualityColor = (quality: string) => {
    const colors: Record<string, string> = {
      premium: "bg-green-500",
      standard: "bg-blue-500",
      secondary: "bg-yellow-500",
      compost: "bg-gray-500",
    }
    return colors[quality] || "bg-gray-500"
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Harvest & Production Logs</h1>
          <p className="text-muted-foreground">Track yields and production data</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/harvests/new">
            <Plus className="mr-2 h-4 w-4" />
            Log Harvest
          </Link>
        </Button>
      </div>

      <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Production</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalWeight.toFixed(2)} kg</div>
            <p className="text-xs text-muted-foreground">All time yield</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Harvests</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalHarvests}</div>
            <p className="text-xs text-muted-foreground">Harvest events</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Average Yield</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageWeight.toFixed(2)} kg</div>
            <p className="text-xs text-muted-foreground">Per harvest</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Premium Grade</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(qualityStats?.premium || 0).toFixed(2)} kg</div>
            <p className="text-xs text-muted-foreground">Top quality yield</p>
          </CardContent>
        </Card>
      </div>

      {!harvests || harvests.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="mb-4 text-muted-foreground">No harvest logs yet</p>
            <Button asChild>
              <Link href="/dashboard/harvests/new">Log Your First Harvest</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Harvest History</CardTitle>
            <CardDescription>Complete record of all harvests</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {harvests.map((harvest) => (
                <div key={harvest.id} className="flex items-center justify-between rounded-lg border p-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <p className="font-medium">{harvest.cultivation_batches?.batch_number || "Unknown Batch"}</p>
                      {harvest.quality_grade && (
                        <Badge className={getQualityColor(harvest.quality_grade)}>{harvest.quality_grade}</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {harvest.cultivation_batches?.strains?.name || "Unknown strain"} - Flush #{harvest.flush_number}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(harvest.harvest_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{harvest.weight_kg} kg</p>
                    <p className="text-xs text-muted-foreground">Yield</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

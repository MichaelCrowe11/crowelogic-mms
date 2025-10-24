import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus, Thermometer, Droplets, Wind, Sun } from "lucide-react"

export default async function EnvironmentPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Get latest readings per grow room
  const { data: growRooms } = await supabase.from("grow_rooms").select("*").eq("user_id", user!.id)

  const roomsWithReadings = await Promise.all(
    (growRooms || []).map(async (room) => {
      const { data: latestReading } = await supabase
        .from("environmental_readings")
        .select("*")
        .eq("grow_room_id", room.id)
        .order("recorded_at", { ascending: false })
        .limit(1)
        .single()

      return {
        ...room,
        latestReading,
      }
    }),
  )

  // Get recent readings for timeline
  const { data: recentReadings } = await supabase
    .from("environmental_readings")
    .select(
      `
      *,
      grow_rooms (name)
    `,
    )
    .eq("user_id", user!.id)
    .order("recorded_at", { ascending: false })
    .limit(10)

  const getStatusColor = (value: number | null, min: number, max: number) => {
    if (!value) return "text-muted-foreground"
    if (value < min || value > max) return "text-destructive"
    return "text-green-600"
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Environmental Monitoring</h1>
          <p className="text-muted-foreground">Track temperature, humidity, and air quality</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/environment/new">
            <Plus className="mr-2 h-4 w-4" />
            Log Reading
          </Link>
        </Button>
      </div>

      {!growRooms || growRooms.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="mb-4 text-muted-foreground">No grow rooms configured yet</p>
            <Button asChild>
              <Link href="/dashboard/cultivation">Set Up Grow Rooms</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {roomsWithReadings.map((room) => (
              <Card key={room.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{room.name}</CardTitle>
                  <CardDescription>
                    {room.latestReading
                      ? `Last updated: ${new Date(room.latestReading.recorded_at).toLocaleString()}`
                      : "No readings yet"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {room.latestReading ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Thermometer className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">Temperature</span>
                        </div>
                        <span className={`font-medium ${getStatusColor(room.latestReading.temperature_f, 65, 75)}`}>
                          {room.latestReading.temperature_f ? `${room.latestReading.temperature_f}°F` : "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Droplets className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">Humidity</span>
                        </div>
                        <span className={`font-medium ${getStatusColor(room.latestReading.humidity_percent, 80, 95)}`}>
                          {room.latestReading.humidity_percent ? `${room.latestReading.humidity_percent}%` : "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Wind className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">CO₂</span>
                        </div>
                        <span className="font-medium">
                          {room.latestReading.co2_ppm ? `${room.latestReading.co2_ppm} ppm` : "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Sun className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">Light</span>
                        </div>
                        <span className="font-medium">
                          {room.latestReading.light_level_lux ? `${room.latestReading.light_level_lux} lux` : "N/A"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No environmental data recorded</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Readings</CardTitle>
              <CardDescription>Latest environmental measurements across all grow rooms</CardDescription>
            </CardHeader>
            <CardContent>
              {!recentReadings || recentReadings.length === 0 ? (
                <p className="text-sm text-muted-foreground">No readings recorded yet</p>
              ) : (
                <div className="space-y-3">
                  {recentReadings.map((reading) => (
                    <div key={reading.id} className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="font-medium">{reading.grow_rooms?.name || "Unknown Room"}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(reading.recorded_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-4 text-sm">
                        {reading.temperature_f && (
                          <span className={getStatusColor(reading.temperature_f, 65, 75)}>
                            {reading.temperature_f}°F
                          </span>
                        )}
                        {reading.humidity_percent && (
                          <span className={getStatusColor(reading.humidity_percent, 80, 95)}>
                            {reading.humidity_percent}%
                          </span>
                        )}
                        {reading.co2_ppm && <span>{reading.co2_ppm} ppm</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

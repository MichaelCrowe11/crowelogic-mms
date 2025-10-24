"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"

export default function NewEnvironmentalReadingPage() {
  const [growRoomId, setGrowRoomId] = useState("")
  const [batchId, setBatchId] = useState("")
  const [temperature, setTemperature] = useState("")
  const [humidity, setHumidity] = useState("")
  const [co2, setCo2] = useState("")
  const [lightLevel, setLightLevel] = useState("")
  const [notes, setNotes] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [growRooms, setGrowRooms] = useState<any[]>([])
  const [batches, setBatches] = useState<any[]>([])
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const [roomsResult, batchesResult] = await Promise.all([
          supabase.from("grow_rooms").select("*").eq("user_id", user.id),
          supabase
            .from("cultivation_batches")
            .select("*")
            .eq("user_id", user.id)
            .in("status", ["colonizing", "fruiting"]),
        ])

        setGrowRooms(roomsResult.data || [])
        setBatches(batchesResult.data || [])
      }
    }

    fetchData()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) throw new Error("Not authenticated")

      const { error } = await supabase.from("environmental_readings").insert({
        user_id: user.id,
        grow_room_id: growRoomId || null,
        batch_id: batchId || null,
        temperature_f: temperature ? Number.parseFloat(temperature) : null,
        humidity_percent: humidity ? Number.parseFloat(humidity) : null,
        co2_ppm: co2 ? Number.parseInt(co2) : null,
        light_level_lux: lightLevel ? Number.parseInt(lightLevel) : null,
        notes: notes || null,
        recorded_at: new Date().toISOString(),
      })

      if (error) throw error

      router.push("/dashboard/environment")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Log Environmental Reading</h1>
        <p className="text-muted-foreground">Record environmental conditions for your grow rooms</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Reading Information</CardTitle>
          <CardDescription>Enter the current environmental measurements</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-4">
              <div className="grid gap-2">
                <Label htmlFor="grow-room">Grow Room</Label>
                <Select value={growRoomId} onValueChange={setGrowRoomId}>
                  <SelectTrigger id="grow-room">
                    <SelectValue placeholder="Select a grow room" />
                  </SelectTrigger>
                  <SelectContent>
                    {growRooms.map((room) => (
                      <SelectItem key={room.id} value={room.id}>
                        {room.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="batch">Associated Batch (Optional)</Label>
                <Select value={batchId} onValueChange={setBatchId}>
                  <SelectTrigger id="batch">
                    <SelectValue placeholder="Select a batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch.id} value={batch.id}>
                        {batch.batch_number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="temperature">Temperature (°F)</Label>
                  <Input
                    id="temperature"
                    type="number"
                    step="0.1"
                    placeholder="70.0"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Optimal: 65-75°F</p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="humidity">Humidity (%)</Label>
                  <Input
                    id="humidity"
                    type="number"
                    step="0.1"
                    placeholder="85.0"
                    value={humidity}
                    onChange={(e) => setHumidity(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Optimal: 80-95%</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="co2">CO₂ Level (ppm)</Label>
                  <Input
                    id="co2"
                    type="number"
                    placeholder="1000"
                    value={co2}
                    onChange={(e) => setCo2(e.target.value)}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="light-level">Light Level (lux)</Label>
                  <Input
                    id="light-level"
                    type="number"
                    placeholder="500"
                    value={lightLevel}
                    onChange={(e) => setLightLevel(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Any observations or adjustments made..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Logging..." : "Log Reading"}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  Cancel
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

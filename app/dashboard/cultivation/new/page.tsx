"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function NewCultivationBatchPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [strains, setStrains] = useState<any[]>([])
  const [rooms, setRooms] = useState<any[]>([])

  useState(() => {
    const fetchData = async () => {
      const [strainsRes, roomsRes] = await Promise.all([
        supabase.from("strains").select("*").order("strain_name"),
        supabase.from("grow_rooms").select("*").order("room_name"),
      ])
      setStrains(strainsRes.data || [])
      setRooms(roomsRes.data || [])
    }
    fetchData()
  })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      batch_number: formData.get("batch_number"),
      strain_id: formData.get("strain_id"),
      grow_room_id: formData.get("grow_room_id"),
      substrate_type: formData.get("substrate_type"),
      substrate_weight_kg: Number.parseFloat(formData.get("substrate_weight_kg") as string),
      inoculation_date: formData.get("inoculation_date"),
      expected_harvest_date: formData.get("expected_harvest_date"),
      status: "inoculation",
      notes: formData.get("notes"),
    }

    const { error } = await supabase.from("cultivation_batches").insert([data])

    if (error) {
      console.error("[v0] Error creating batch:", error)
      alert("Error creating batch: " + error.message)
    } else {
      router.push("/dashboard/cultivation")
    }

    setLoading(false)
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/cultivation">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-medium tracking-tight">New Cultivation Batch</h1>
          <p className="text-sm text-muted-foreground mt-1">Start tracking a new cultivation batch</p>
        </div>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="batch_number">Batch Number</Label>
            <Input id="batch_number" name="batch_number" placeholder="e.g., CL-2025-001" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="strain_id">Strain</Label>
              <select
                id="strain_id"
                name="strain_id"
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select strain...</option>
                {strains.map((strain) => (
                  <option key={strain.id} value={strain.id}>
                    {strain.strain_name} ({strain.cl_code})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="grow_room_id">Grow Room</Label>
              <select
                id="grow_room_id"
                name="grow_room_id"
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select room...</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.room_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="substrate_type">Substrate Type</Label>
              <Input id="substrate_type" name="substrate_type" placeholder="e.g., Masters Mix" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="substrate_weight_kg">Substrate Weight (kg)</Label>
              <Input
                id="substrate_weight_kg"
                name="substrate_weight_kg"
                type="number"
                step="0.1"
                placeholder="e.g., 5.0"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="inoculation_date">Inoculation Date</Label>
              <Input id="inoculation_date" name="inoculation_date" type="date" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expected_harvest_date">Expected Harvest Date</Label>
              <Input id="expected_harvest_date" name="expected_harvest_date" type="date" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" placeholder="Add any additional notes about this batch..." rows={4} />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Batch"}
            </Button>
            <Link href="/dashboard/cultivation">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  )
}

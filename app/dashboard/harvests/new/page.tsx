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

export default function NewHarvestLogPage() {
  const [batchId, setBatchId] = useState("")
  const [harvestDate, setHarvestDate] = useState(new Date().toISOString().split("T")[0])
  const [flushNumber, setFlushNumber] = useState("1")
  const [weight, setWeight] = useState("")
  const [qualityGrade, setQualityGrade] = useState("")
  const [notes, setNotes] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [batches, setBatches] = useState<any[]>([])
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const { data: batchesResult } = await supabase
          .from("cultivation_batches")
          .select("*, strains(name)")
          .eq("user_id", user.id)
          .in("status", ["fruiting", "harvested"])

        setBatches(batchesResult || [])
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

      const { error } = await supabase.from("harvest_logs").insert({
        user_id: user.id,
        batch_id: batchId,
        harvest_date: harvestDate,
        flush_number: Number.parseInt(flushNumber),
        weight_kg: Number.parseFloat(weight),
        quality_grade: qualityGrade || null,
        notes: notes || null,
      })

      if (error) throw error

      // Update batch status to harvested if not already
      await supabase
        .from("cultivation_batches")
        .update({ status: "harvested", first_harvest_date: harvestDate })
        .eq("id", batchId)
        .is("first_harvest_date", null)

      router.push("/dashboard/harvests")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Log Harvest</h1>
        <p className="text-muted-foreground">Record a new harvest from your cultivation batches</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Harvest Information</CardTitle>
          <CardDescription>Enter the details for this harvest</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-4">
              <div className="grid gap-2">
                <Label htmlFor="batch">Cultivation Batch *</Label>
                <Select value={batchId} onValueChange={setBatchId} required>
                  <SelectTrigger id="batch">
                    <SelectValue placeholder="Select a batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch.id} value={batch.id}>
                        {batch.batch_number} - {batch.strains?.name || "Unknown strain"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="harvest-date">Harvest Date *</Label>
                  <Input
                    id="harvest-date"
                    type="date"
                    required
                    value={harvestDate}
                    onChange={(e) => setHarvestDate(e.target.value)}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="flush-number">Flush Number *</Label>
                  <Input
                    id="flush-number"
                    type="number"
                    min="1"
                    required
                    value={flushNumber}
                    onChange={(e) => setFlushNumber(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="weight">Weight (kg) *</Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.001"
                  placeholder="0.000"
                  required
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="quality-grade">Quality Grade</Label>
                <Select value={qualityGrade} onValueChange={setQualityGrade}>
                  <SelectTrigger id="quality-grade">
                    <SelectValue placeholder="Select quality grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="premium">Premium</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="secondary">Secondary</SelectItem>
                    <SelectItem value="compost">Compost</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Observations about this harvest..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Logging..." : "Log Harvest"}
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

"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { AlertTriangle, TrendingUp } from "@/lib/icons"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function QualityControlPage() {
  const [batches, setBatches] = useState<any[]>([])
  const [selectedBatch, setSelectedBatch] = useState<string>("")
  const [symptoms, setSymptoms] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [analysis, setAnalysis] = useState("")
  const [analyzing, setAnalyzing] = useState(false)
  const [yieldPrediction, setYieldPrediction] = useState("")
  const [predicting, setPredicting] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    loadBatches()
  }, [])

  async function loadBatches() {
    const { data } = await supabase
      .from("cultivation_batches")
      .select("*, strains(name)")
      .in("status", ["colonization", "fruiting"])
      .order("inoculation_date", { ascending: false })

    if (data) setBatches(data)
  }

  async function analyzeContamination() {
    if (!selectedBatch || !symptoms) return

    setAnalyzing(true)
    setAnalysis("")

    const response = await fetch("/api/ai/contamination-detection", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batchId: selectedBatch, symptoms, imageUrl }),
    })

    const reader = response.body?.getReader()
    if (!reader) return

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = new TextDecoder().decode(value)
      setAnalysis((prev) => prev + text)
    }

    setAnalyzing(false)
  }

  async function predictYield() {
    if (!selectedBatch) return

    setPredicting(true)
    setYieldPrediction("")

    const response = await fetch("/api/ai/yield-prediction", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batchId: selectedBatch }),
    })

    const reader = response.body?.getReader()
    if (!reader) return

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = new TextDecoder().decode(value)
      setYieldPrediction((prev) => prev + text)
    }

    setPredicting(false)
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-foreground tracking-tight">Quality Control & AI Analysis</h1>
        <p className="text-sm text-muted-foreground mt-1">Contamination detection and yield prediction powered by AI</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contamination Detection */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-warning" />
            <h2 className="text-lg font-semibold">Contamination Detection</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Select Batch</label>
              <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose batch..." />
                </SelectTrigger>
                <SelectContent>
                  {batches.map((batch) => (
                    <SelectItem key={batch.id} value={batch.id}>
                      {batch.batch_number} - {batch.strains?.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Symptoms</label>
              <Textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Describe what you're seeing (color, texture, smell, location...)"
                rows={4}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Image URL (optional)</label>
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                type="url"
              />
            </div>

            <Button
              onClick={analyzeContamination}
              disabled={analyzing || !selectedBatch || !symptoms}
              className="w-full"
            >
              {analyzing ? "Analyzing..." : "Analyze Contamination"}
            </Button>

            {analysis && (
              <div className="mt-4 p-4 bg-muted/50 rounded-lg border border-border">
                <h3 className="text-sm font-semibold mb-2">Analysis Results:</h3>
                <div className="text-sm text-foreground whitespace-pre-wrap">{analysis}</div>
              </div>
            )}
          </div>
        </Card>

        {/* Yield Prediction */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold">Yield Prediction</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Select Batch</label>
              <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose batch..." />
                </SelectTrigger>
                <SelectContent>
                  {batches.map((batch) => (
                    <SelectItem key={batch.id} value={batch.id}>
                      {batch.batch_number} - {batch.strains?.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button onClick={predictYield} disabled={predicting || !selectedBatch} className="w-full">
              {predicting ? "Predicting..." : "Predict Yield"}
            </Button>

            {yieldPrediction && (
              <div className="mt-4 p-4 bg-muted/50 rounded-lg border border-border">
                <h3 className="text-sm font-semibold mb-2">Prediction Results:</h3>
                <div className="text-sm text-foreground whitespace-pre-wrap">{yieldPrediction}</div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

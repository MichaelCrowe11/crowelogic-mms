"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Brain, Database, TrendingUp, Download, Play } from "@/lib/icons"
import { createClient } from "@/lib/supabase/client"

export default function AIMLPage() {
  const [datasets, setDatasets] = useState<any[]>([])
  const [models, setModels] = useState<any[]>([])
  const [syncing, setSyncing] = useState(false)
  const [training, setTraining] = useState(false)
  const [datasetSlug, setDatasetSlug] = useState("uciml/mushroom-classification")
  const supabase = createClient()

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const [datasetsRes, modelsRes] = await Promise.all([
      supabase.from("kaggle_datasets").select("*").order("created_at", { ascending: false }),
      supabase.from("ml_models").select("*").order("created_at", { ascending: false }),
    ])

    if (datasetsRes.data) setDatasets(datasetsRes.data)
    if (modelsRes.data) setModels(modelsRes.data)
  }

  async function syncDataset() {
    setSyncing(true)
    try {
      const response = await fetch("/api/ai/kaggle/sync-dataset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ datasetSlug }),
      })
      const result = await response.json()
      console.log("[v0] Sync result:", result)
      await loadData()
    } catch (error) {
      console.error("[v0] Sync error:", error)
    }
    setSyncing(false)
  }

  async function trainModel(modelType: string) {
    setTraining(true)
    try {
      const response = await fetch("/api/ai/train-model", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelType,
          datasetId: datasets[0]?.id,
          modelName: `${modelType}_model_v1`,
        }),
      })
      const result = await response.json()
      console.log("[v0] Training result:", result)
      await loadData()
    } catch (error) {
      console.error("[v0] Training error:", error)
    }
    setTraining(false)
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2">
            <Brain className="h-8 w-8 text-foreground" />
            <h1 className="text-3xl font-bold text-foreground">AI & Machine Learning</h1>
          </div>
          <p className="text-muted-foreground">
            Integrate Kaggle datasets and train custom ML models for enhanced cultivation intelligence
          </p>
        </div>

        {/* Kaggle Dataset Sync */}
        <Card className="mb-6 p-6">
          <div className="mb-4 flex items-center gap-2">
            <Download className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Sync Kaggle Dataset</h2>
          </div>

          <div className="flex gap-3">
            <Input
              value={datasetSlug}
              onChange={(e) => setDatasetSlug(e.target.value)}
              placeholder="username/dataset-name"
              className="flex-1"
            />
            <Button onClick={syncDataset} disabled={syncing}>
              {syncing ? "Syncing..." : "Sync Dataset"}
            </Button>
          </div>

          <p className="mt-3 text-sm text-muted-foreground">
            Popular datasets: uciml/mushroom-classification, mushroom-cultivation-data, fungi-species-dataset
          </p>
        </Card>

        {/* Datasets Grid */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-semibold">Available Datasets</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {datasets.map((dataset) => (
              <Card key={dataset.id} className="p-5">
                <div className="mb-3 flex items-start justify-between">
                  <Database className="h-5 w-5 text-primary" />
                  <Badge variant={dataset.sync_status === "completed" ? "default" : "secondary"}>
                    {dataset.sync_status}
                  </Badge>
                </div>

                <h3 className="mb-2 font-semibold">{dataset.dataset_name}</h3>
                <p className="mb-3 text-sm text-muted-foreground">{dataset.description}</p>

                <div className="space-y-1 text-xs text-muted-foreground">
                  <div>Rows: {dataset.row_count?.toLocaleString()}</div>
                  <div>Columns: {dataset.column_count}</div>
                  <div>Size: {dataset.file_size_mb} MB</div>
                </div>

                {dataset.sync_status === "completed" && (
                  <Button
                    onClick={() => trainModel("strain_performance")}
                    disabled={training}
                    size="sm"
                    className="mt-4 w-full"
                  >
                    <Play className="mr-2 h-4 w-4" />
                    Train Model
                  </Button>
                )}
              </Card>
            ))}

            {datasets.length === 0 && (
              <Card className="col-span-full p-12 text-center">
                <Database className="mx-auto mb-4 h-12 w-12 text-muted-foreground opacity-50" />
                <h3 className="mb-2 text-base font-semibold">No datasets yet</h3>
                <p className="text-sm text-muted-foreground">Sync a Kaggle dataset to get started</p>
              </Card>
            )}
          </div>
        </div>

        {/* ML Models */}
        <div>
          <h2 className="mb-4 text-xl font-semibold">Trained Models</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {models.map((model) => (
              <Card key={model.id} className="p-5">
                <div className="mb-3 flex items-start justify-between">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <Badge variant={model.status === "active" ? "default" : "secondary"}>{model.status}</Badge>
                </div>

                <h3 className="mb-2 font-semibold">{model.model_name}</h3>
                <p className="mb-3 text-sm text-muted-foreground capitalize">
                  {model.model_type} • Version {model.version}
                </p>

                {model.accuracy_metrics && (
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <div>Estimated Accuracy: {(model.accuracy_metrics.estimated_accuracy * 100).toFixed(1)}%</div>
                    <div>Training Samples: {model.accuracy_metrics.training_samples}</div>
                  </div>
                )}
              </Card>
            ))}

            {models.length === 0 && (
              <Card className="col-span-full p-12 text-center">
                <Brain className="mx-auto mb-4 h-12 w-12 text-muted-foreground opacity-50" />
                <h3 className="mb-2 text-base font-semibold">No models trained yet</h3>
                <p className="text-sm text-muted-foreground">Train a model from your synced datasets</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

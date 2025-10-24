import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Ruler, Save, Download } from "lucide-react"

interface StatsPanelProps {
  totalArea: number
  totalCFM: number
  installedCFM: number
  totalBlocks: number
  estYieldPerCycle: number
  scale: number
  onScaleChange: (scale: number) => void
  onExportJSON: () => void
  onExportCSV: () => void
}

export function StatsPanel({
  totalArea,
  totalCFM,
  installedCFM,
  totalBlocks,
  estYieldPerCycle,
  scale,
  onScaleChange,
  onExportJSON,
  onExportCSV,
}: StatsPanelProps) {
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ruler className="w-5 h-5" />
            Canvas Controls
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label className="text-sm">Zoom: {scale.toFixed(1)}x</Label>
            <Slider value={[scale]} min={0.5} max={2} step={0.1} onValueChange={(v) => onScaleChange(v[0])} className="mt-2" />
          </div>
          <div className="flex gap-2 pt-2">
            <Button onClick={onExportJSON} size="sm" className="flex-1">
              <Save className="w-4 h-4 mr-1" />
              JSON
            </Button>
            <Button onClick={onExportCSV} size="sm" variant="secondary" className="flex-1">
              <Download className="w-4 h-4 mr-1" />
              CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Facility Totals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Total Area</span>
            <span className="font-medium">{totalArea} sq ft</span>
          </div>
          <div className="flex justify-between">
            <span>Required CFM</span>
            <span className="font-medium">{totalCFM} CFM</span>
          </div>
          <div className="flex justify-between">
            <span>Installed CFM</span>
            <span className={`font-medium ${installedCFM < totalCFM ? "text-amber-600" : "text-emerald-600"}`}>
              {installedCFM} CFM
            </span>
          </div>
          <div className="flex justify-between">
            <span>Fruiting Blocks</span>
            <span className="font-medium">{totalBlocks}</span>
          </div>
          <div className="flex justify-between">
            <span>Est. Yield/Cycle</span>
            <span className="font-medium">{estYieldPerCycle.toFixed(1)} lbs</span>
          </div>
        </CardContent>
      </Card>
    </>
  )
}

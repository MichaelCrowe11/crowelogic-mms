import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Cog } from "lucide-react"
import { EquipmentType } from "./types"

interface EquipmentPaletteProps {
  onAddEquip: (type: EquipmentType) => void
}

export function EquipmentPalette({ onAddEquip }: EquipmentPaletteProps) {
  const equipTypes: EquipmentType[] = [
    "Inline Fan",
    "Humidifier",
    "Dehydrator",
    "Autoclave",
    "Rack",
    "Mixer",
    "CO2 Sensor",
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cog className="w-5 h-5" />
          Add Equipment
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2">
          {equipTypes.map((type) => (
            <Button key={type} variant="outline" className="w-full text-xs" onClick={() => onAddEquip(type)}>
              {type}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus } from "lucide-react"
import { RoomType } from "./types"

interface RoomPaletteProps {
  onAddRoom: (type: RoomType) => void
}

export function RoomPalette({ onAddRoom }: RoomPaletteProps) {
  const roomTypes: RoomType[] = ["Lab", "Incubation", "Fruiting", "Packing", "Cold Storage"]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Add Rooms
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2">
          {roomTypes.map((type) => (
            <Button key={type} variant="secondary" className="w-full" onClick={() => onAddRoom(type)}>
              {type}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

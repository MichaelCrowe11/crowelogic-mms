"use client"

import { useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CircleDot } from "lucide-react"
import { Room, Equipment, GRID } from "./types"
import { RoomCard } from "./room-card"
import { EquipmentCard } from "./equipment-card"

interface CanvasProps {
  rooms: Room[]
  equips: Equipment[]
  scale: number
  selected: { id: string; kind: "room" | "equip" } | null
  onSelectItem: (item: { id: string; kind: "room" | "equip" } | null) => void
  onUpdateRoom: (id: string, patch: Partial<Room>) => void
  onUpdateEquip: (id: string, patch: Partial<Equipment>) => void
  onRemoveRoom: (id: string) => void
  onRemoveEquip: (id: string) => void
}

export function Canvas({
  rooms,
  equips,
  scale,
  selected,
  onSelectItem,
  onUpdateRoom,
  onUpdateEquip,
  onRemoveRoom,
  onRemoveEquip,
}: CanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null)

  return (
    <Card className="h-[80vh]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CircleDot className="w-5 h-5" />
          Layout Canvas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div
          ref={canvasRef}
          className="relative w-full h-[70vh] border rounded-2xl overflow-auto bg-white"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.05) 1px, transparent 1px)",
            backgroundSize: `${GRID * scale}px ${GRID * scale}px`,
          }}
        >
          <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }} className="absolute inset-0">
            {rooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                isSelected={selected?.id === room.id && selected.kind === "room"}
                onSelect={() => onSelectItem({ id: room.id, kind: "room" })}
                onUpdate={(patch) => onUpdateRoom(room.id, patch)}
                onRemove={() => onRemoveRoom(room.id)}
              />
            ))}
            {equips.map((equip) => (
              <EquipmentCard
                key={equip.id}
                equipment={equip}
                isSelected={selected?.id === equip.id && selected.kind === "equip"}
                onSelect={() => onSelectItem({ id: equip.id, kind: "equip" })}
                onUpdate={(patch) => onUpdateEquip(equip.id, patch)}
                onRemove={() => onRemoveEquip(equip.id)}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

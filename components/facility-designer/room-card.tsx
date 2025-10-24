import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Pencil, Trash2 } from "lucide-react"
import { Room, RoomType, Species, FT_TO_PX, MIN_FT, ROOM_DEFAULTS } from "./types"
import { roomArea, roomVolume, recommendedCFM } from "./utils"

interface RoomCardProps {
  room: Room
  isSelected: boolean
  onSelect: () => void
  onUpdate: (patch: Partial<Room>) => void
  onRemove: () => void
}

export function RoomCard({ room, isSelected, onSelect, onUpdate, onRemove }: RoomCardProps) {
  return (
    <div
      onClick={onSelect}
      className={`absolute rounded-xl border-2 bg-slate-50 shadow-md cursor-move ${
        isSelected ? "ring-4 ring-teal-500" : "border-gray-300"
      }`}
      style={{
        left: room.x,
        top: room.y,
        width: room.w * FT_TO_PX,
        height: room.h * FT_TO_PX,
      }}
    >
      <div className="flex items-center justify-between px-3 py-2 bg-gray-100 rounded-t-xl border-b">
        <div className="font-semibold text-sm">
          {room.name} · {room.type}
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline">
              <Pencil className="w-4 h-4 mr-1" />
              Edit
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[620px]">
            <DialogHeader>
              <DialogTitle>Edit Room</DialogTitle>
              <DialogDescription>Configure room dimensions and environmental targets</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Type</Label>
                <Select
                  value={room.type}
                  onValueChange={(v: RoomType) => onUpdate({ type: v, ...ROOM_DEFAULTS[v] })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(["Lab", "Incubation", "Fruiting", "Packing", "Cold Storage"] as RoomType[]).map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Name</Label>
                <Input className="mt-1" value={room.name} onChange={(e) => onUpdate({ name: e.target.value })} />
              </div>
              <div>
                <Label>Height (ft)</Label>
                <Input
                  type="number"
                  className="mt-1"
                  value={room.heightFt}
                  onChange={(e) => onUpdate({ heightFt: Number(e.target.value || 0) })}
                />
              </div>
              <div>
                <Label>Width (ft)</Label>
                <Input
                  type="number"
                  className="mt-1"
                  value={room.w}
                  onChange={(e) => onUpdate({ w: Math.max(MIN_FT, Number(e.target.value || 0)) })}
                />
              </div>
              <div>
                <Label>Depth (ft)</Label>
                <Input
                  type="number"
                  className="mt-1"
                  value={room.h}
                  onChange={(e) => onUpdate({ h: Math.max(MIN_FT, Number(e.target.value || 0)) })}
                />
              </div>
              <div>
                <Label>Temp (°F)</Label>
                <Input
                  type="number"
                  className="mt-1"
                  value={room.tempTarget}
                  onChange={(e) => onUpdate({ tempTarget: Number(e.target.value || 0) })}
                />
              </div>
              <div>
                <Label>RH (%)</Label>
                <Input
                  type="number"
                  className="mt-1"
                  value={room.rhTarget}
                  onChange={(e) => onUpdate({ rhTarget: Number(e.target.value || 0) })}
                />
              </div>
              <div>
                <Label>CO₂ (ppm)</Label>
                <Input
                  type="number"
                  className="mt-1"
                  value={room.co2Target}
                  onChange={(e) => onUpdate({ co2Target: Number(e.target.value || 0) })}
                />
              </div>
              {room.type === "Fruiting" && (
                <>
                  <div>
                    <Label>Racks</Label>
                    <Input
                      type="number"
                      className="mt-1"
                      value={room.racks || 0}
                      onChange={(e) => onUpdate({ racks: Math.max(0, Number(e.target.value || 0)) })}
                    />
                  </div>
                  <div>
                    <Label>Blocks/Rack</Label>
                    <Input
                      type="number"
                      className="mt-1"
                      value={room.blocksPerRack || 0}
                      onChange={(e) => onUpdate({ blocksPerRack: Math.max(0, Number(e.target.value || 0)) })}
                    />
                  </div>
                  <div>
                    <Label>Species</Label>
                    <Select value={room.species || "Oyster"} onValueChange={(v: Species) => onUpdate({ species: v })}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(["Oyster", "Lions Mane", "Shiitake", "Reishi"] as Species[]).map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
            </div>
            <DialogFooter>
              <Button variant="destructive" onClick={onRemove}>
                <Trash2 className="w-4 h-4 mr-1" />
                Delete Room
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <div className="p-3 text-xs space-y-1">
        <div>
          Area: <b>{roomArea(room)}</b> sq ft
        </div>
        <div>
          Volume: <b>{roomVolume(room)}</b> cu ft
        </div>
        <div>
          Rec. CFM: <b>{recommendedCFM(room)}</b>
        </div>
        <div>
          RH <b>{room.rhTarget}%</b> · CO₂ <b>{room.co2Target}</b> ppm · T <b>{room.tempTarget}°F</b>
        </div>
        {room.type === "Fruiting" && (
          <div>
            Capacity: <b>{(room.racks || 0) * (room.blocksPerRack || 0)}</b> blocks · <b>{room.species}</b>
          </div>
        )}
      </div>
    </div>
  )
}

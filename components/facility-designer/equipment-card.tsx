"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Pencil, Trash2, Wrench } from "lucide-react"
import { Equipment, EquipmentType } from "./types"

interface EquipmentCardProps {
  equipment: Equipment
  isSelected: boolean
  onSelect: () => void
  onUpdate: (patch: Partial<Equipment>) => void
  onRemove: () => void
}

export function EquipmentCard({ equipment, isSelected, onSelect, onUpdate, onRemove }: EquipmentCardProps) {
  return (
    <div
      onClick={onSelect}
      className={`absolute rounded-lg border-2 bg-blue-50 shadow-md cursor-move ${
        isSelected ? "ring-4 ring-blue-500" : "border-blue-300"
      }`}
      style={{
        left: equipment.x,
        top: equipment.y,
        width: 80,
        height: 80,
      }}
    >
      <div className="flex flex-col items-center justify-center h-full p-2">
        <Wrench className="w-6 h-6 text-blue-600 mb-1" />
        <div className="text-xs font-semibold text-center">{equipment.type}</div>
        <Dialog>
          <DialogTrigger asChild>
            <Button size="sm" variant="ghost" className="mt-1 h-6 px-2">
              <Pencil className="w-3 h-3" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[420px]">
            <DialogHeader>
              <DialogTitle>Edit Equipment</DialogTitle>
              <DialogDescription>Configure equipment specifications</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div>
                <Label>Type</Label>
                <Select
                  value={equipment.type}
                  onValueChange={(v: EquipmentType) => onUpdate({ type: v })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(["Inline Fan", "Humidifier", "Dehydrator", "Autoclave", "Rack", "Mixer", "CO2 Sensor"] as EquipmentType[]).map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Specification</Label>
                <Input
                  className="mt-1"
                  placeholder="e.g., Model XYZ-100"
                  value={equipment.spec || ""}
                  onChange={(e) => onUpdate({ spec: e.target.value })}
                />
              </div>
              {(equipment.type === "Inline Fan" || equipment.type === "Humidifier") && (
                <div>
                  <Label>CFM / Capacity</Label>
                  <Input
                    type="number"
                    className="mt-1"
                    value={equipment.cfm || equipment.capacity || 0}
                    onChange={(e) => {
                      const val = Number(e.target.value || 0)
                      if (equipment.type === "Inline Fan") {
                        onUpdate({ cfm: val })
                      } else {
                        onUpdate({ capacity: val })
                      }
                    }}
                  />
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="destructive" onClick={onRemove}>
                <Trash2 className="w-4 h-4 mr-1" />
                Delete Equipment
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}

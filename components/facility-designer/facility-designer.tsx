"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Download, Plus, Save, MessageSquare, Sparkles } from "lucide-react"
import { Room, Equipment, RoomType, EquipmentType, ROOM_DEFAULTS, YIELD_PER_BLOCK } from "./types"
import { uid, snap, roomArea, roomVolume, recommendedCFM, toCSV, download, analyzeDesign } from "./utils"
import { RoomPalette } from "./room-palette"
import { EquipmentPalette } from "./equipment-palette"
import { Canvas } from "./canvas"
import { StatsPanel } from "./stats-panel"
import { AIAssistant } from "./ai-assistant"

const LOCAL_KEY = "facility_designer_v3"

export function FacilityDesigner() {
  const [scale, setScale] = useState(1)
  const [rooms, setRooms] = useState<Room[]>([])
  const [equips, setEquips] = useState<Equipment[]>([])
  const [selected, setSelected] = useState<{ id: string; kind: "room" | "equip" } | null>(null)
  const [chatOpen, setChatOpen] = useState(true)
  const [messages, setMessages] = useState<{ role: "assistant" | "user"; content: string }[]>([
    { role: "assistant", content: "I can review your layout for airflow, RH/CO₂, and capacity. Click Analyze Design to start." }
  ])

  const totalArea = useMemo(() => rooms.reduce((a, r) => a + roomArea(r), 0), [rooms])
  const totalCFM = useMemo(() => rooms.reduce((a, r) => a + recommendedCFM(r), 0), [rooms])
  const installedCFM = useMemo(
    () => equips.filter((e) => e.type === "Inline Fan").reduce((a, e) => a + (e.cfm || 0), 0),
    [equips]
  )
  const totalBlocks = useMemo(
    () => rooms.filter((r) => r.type === "Fruiting").reduce((a, r) => a + (r.racks || 0) * (r.blocksPerRack || 0), 0),
    [rooms]
  )
  const estYieldPerCycle = useMemo(
    () =>
      rooms
        .filter((r) => r.type === "Fruiting")
        .reduce((a, r) => a + (r.racks || 0) * (r.blocksPerRack || 0) * (r.species ? YIELD_PER_BLOCK[r.species] : 0), 0),
    [rooms]
  )

  // Load from localStorage
  useEffect(() => {
    const raw = localStorage.getItem(LOCAL_KEY)
    if (raw) {
      try {
        const data = JSON.parse(raw)
        if (data.rooms && data.equipment) {
          setRooms(data.rooms)
          setEquips(data.equipment)
        }
      } catch {}
    }
  }, [])

  // Autosave
  useEffect(() => {
    const payload = { rooms, equipment: equips, meta: { savedAt: new Date().toISOString() } }
    localStorage.setItem(LOCAL_KEY, JSON.stringify(payload))
  }, [rooms, equips])

  function addRoom(type: RoomType) {
    const d = ROOM_DEFAULTS[type]
    const base: Room = {
      id: uid(),
      name: `${type} ${rooms.filter((r) => r.type === type).length + 1}`,
      type,
      x: snap(60 + rooms.length * 20),
      y: snap(120 + rooms.length * 20),
      w: 12,
      h: 16,
      heightFt: d.heightFt || 9,
      rhTarget: d.rhTarget || 60,
      tempTarget: d.tempTarget || 70,
      co2Target: d.co2Target || 900,
      racks: (d as any).racks || 0,
      blocksPerRack: (d as any).blocksPerRack || 0,
      species: (d as any).species || undefined,
    }
    setRooms((prev) => [...prev, base])
  }

  function addEquip(type: EquipmentType) {
    const base: Equipment = {
      id: uid(),
      type,
      x: snap(40 + equips.length * 28),
      y: snap(260 + equips.length * 22),
      cfm: type === "Inline Fan" ? 400 : undefined,
      capacity: type === "Humidifier" ? 12 : undefined,
      spec: type === "Rack" ? "4-tier 4ft" : undefined,
    }
    setEquips((prev) => [...prev, base])
  }

  function exportJSON() {
    const payload = {
      meta: { exportedAt: new Date().toISOString() },
      rooms,
      equipment: equips,
      totals: { totalAreaSqft: totalArea, totalRecCFM: totalCFM, installedCFM, totalBlocks, estYieldPerCycle },
    }
    download(`facility-layout-${Date.now()}.json`, JSON.stringify(payload, null, 2))
  }

  function exportCSV() {
    download(`facility-layout-${Date.now()}.csv`, toCSV(rooms, equips))
  }

  function analyzeAndRespond() {
    const notes = analyzeDesign(rooms, equips)
    setMessages((m) => [...m, { role: "assistant", content: "Here's what I see:\n- " + notes.join("\n- ") }])
  }

  return (
    <div className="w-full h-full">
      {/* Brand Header */}
      <div className="w-full border-b bg-gray-900 text-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="/images/crowe-logic-logo.png"
              alt="Crowe Logic"
              width={32}
              height={32}
              className="rounded-full ring-2 ring-teal-500"
            />
            <div className="text-sm">
              <div className="font-semibold tracking-wide">Crowe Logic Facility Designer</div>
              <div className="text-xs opacity-80">Powered by michaelcrowe.ai</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={exportJSON}>
              <Download className="w-4 h-4 mr-1" />
              Export
            </Button>
            <Button size="sm" variant="outline" onClick={() => setChatOpen((s) => !s)} className="text-white border-white/30">
              <MessageSquare className="w-4 h-4 mr-1" />
              {chatOpen ? "Hide" : "Show"} Assistant
            </Button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="p-4 grid grid-cols-12 gap-4">
        {/* Left: Palettes */}
        <div className="col-span-3 space-y-4">
          <RoomPalette onAddRoom={addRoom} />
          <EquipmentPalette onAddEquip={addEquip} />
          <StatsPanel
            totalArea={totalArea}
            totalCFM={totalCFM}
            installedCFM={installedCFM}
            totalBlocks={totalBlocks}
            estYieldPerCycle={estYieldPerCycle}
            scale={scale}
            onScaleChange={setScale}
            onExportJSON={exportJSON}
            onExportCSV={exportCSV}
          />
        </div>

        {/* Center: Canvas */}
        <div className="col-span-6">
          <Canvas
            rooms={rooms}
            equips={equips}
            scale={scale}
            selected={selected}
            onSelectItem={setSelected}
            onUpdateRoom={(id, patch) => setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))}
            onUpdateEquip={(id, patch) => setEquips((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)))}
            onRemoveRoom={(id) => setRooms((prev) => prev.filter((r) => r.id !== id))}
            onRemoveEquip={(id) => setEquips((prev) => prev.filter((e) => e.id !== id))}
          />
        </div>

        {/* Right: Assistant */}
        <div className="col-span-3">
          <AIAssistant
            messages={messages}
            chatOpen={chatOpen}
            onAnalyze={analyzeAndRespond}
            onSendMessage={(msg) => {
              setMessages((m) => [...m, { role: "user", content: msg }])
              // Simple response
              setTimeout(() => analyzeAndRespond(), 100)
            }}
          />
        </div>
      </div>
    </div>
  )
}

import { Room, Equipment, FT_TO_PX, GRID, ACH_BY_ROOM } from "./types"

export const uid = () => Math.random().toString(36).slice(2, 9)

export function snap(n: number) {
  return Math.round(n / GRID) * GRID
}

export function roomArea(room: Room) {
  return room.w * room.h
}

export function roomVolume(room: Room) {
  return roomArea(room) * room.heightFt
}

export function recommendedCFM(room: Room) {
  const ach = ACH_BY_ROOM[room.type] || 6
  return Math.round((roomVolume(room) * ach) / 60)
}

export function toCSV(rooms: Room[], equips: Equipment[]) {
  const rHeaders = [
    "id", "name", "type", "width_ft", "depth_ft", "height_ft",
    "area_sqft", "volume_cuft", "rh_target_pct", "temp_target_f",
    "co2_target_ppm", "rec_cfm", "racks", "blocks_per_rack", "species"
  ]
  
  const eHeaders = ["id", "type", "x_px", "y_px", "cfm", "capacity", "spec"]
  
  const rRows = rooms.map((r) => [
    r.id, r.name, r.type, r.w, r.h, r.heightFt,
    roomArea(r), roomVolume(r), r.rhTarget, r.tempTarget,
    r.co2Target, recommendedCFM(r), r.racks ?? "",
    r.blocksPerRack ?? "", r.species ?? ""
  ])
  
  const eRows = equips.map((e) => [
    e.id, e.type, e.x, e.y, e.cfm ?? "", e.capacity ?? "", e.spec ?? ""
  ])
  
  return [
    "# Rooms",
    rHeaders.join(","),
    ...rRows.map((row) => row.join(",")),
    "",
    "# Equipment",
    eHeaders.join(","),
    ...eRows.map((row) => row.join(","))
  ].join("\n")
}

export function download(filename: string, text: string) {
  const el = document.createElement("a")
  el.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(text))
  el.setAttribute("download", filename)
  document.body.appendChild(el)
  el.click()
  el.remove()
}

export function analyzeDesign(rooms: Room[], equips: Equipment[]) {
  const notes: string[] = []
  const recCFM = rooms.reduce((a, r) => a + recommendedCFM(r), 0)
  const fanCFM = equips
    .filter((e) => e.type === "Inline Fan")
    .reduce((a, e) => a + (e.cfm || 0), 0)

  if (fanCFM < recCFM) {
    notes.push(
      `Ventilation shortfall: installed ${fanCFM} CFM vs recommended ${recCFM} CFM. Add fans or upsize.`
    )
  }

  rooms.forEach((r) => {
    if (r.type === "Fruiting") {
      if (r.rhTarget < 90 || r.rhTarget > 95) {
        notes.push(`${r.name}: set RH 90–95% for stable pinset.`)
      }
      if (r.co2Target > 1000) {
        notes.push(`${r.name}: CO₂ target >1000 ppm—lower to ~900 ppm.`)
      }
      const blocks = (r.racks || 0) * (r.blocksPerRack || 0)
      if (blocks > 0 && r.w * r.h < 180) {
        notes.push(
          `${r.name}: ${blocks} blocks in <180 sq ft—verify aisle clearance and humidifier capacity.`
        )
      }
    }
    if (r.type === "Lab" && r.tempTarget > 74) {
      notes.push(`${r.name}: lab temp high—aim 70–72°F for comfort & QA.`)
    }
  })

  const autoclaves = equips.filter((e) => e.type === "Autoclave")
  if (autoclaves.length) {
    notes.push(
      `Autoclave present: ensure SDS on file, PPE, and safe venting of pressure vessel.`
    )
  }

  if (!notes.length) {
    notes.push("Design looks healthy. Proceed to BOM and duct placement.")
  }

  return notes
}

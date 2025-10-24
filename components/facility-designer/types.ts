// Facility Designer Types
export type RoomType = "Lab" | "Incubation" | "Fruiting" | "Packing" | "Cold Storage";

export type EquipmentType =
  | "Inline Fan"
  | "Humidifier"
  | "Dehydrator"
  | "Autoclave"
  | "Rack"
  | "Mixer"
  | "CO2 Sensor";

export type Species = "Oyster" | "Lions Mane" | "Shiitake" | "Reishi";

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  x: number; // px
  y: number; // px
  w: number; // ft
  h: number; // ft
  heightFt: number;
  rhTarget: number; // %
  tempTarget: number; // F
  co2Target: number; // ppm
  racks?: number;
  blocksPerRack?: number;
  species?: Species;
}

export interface Equipment {
  id: string;
  type: EquipmentType;
  x: number;
  y: number;
  spec?: string;
  cfm?: number;
  capacity?: number;
}

export const FT_TO_PX = 8;
export const GRID = 8;
export const MIN_FT = 4;

export const ROOM_DEFAULTS: Record<RoomType, Partial<Room>> = {
  Lab: { rhTarget: 45, tempTarget: 71, co2Target: 800, heightFt: 9 },
  Incubation: { rhTarget: 60, tempTarget: 72, co2Target: 1200, heightFt: 9 },
  Fruiting: { rhTarget: 93, tempTarget: 62, co2Target: 900, heightFt: 9, racks: 4, blocksPerRack: 20, species: "Oyster" },
  Packing: { rhTarget: 45, tempTarget: 68, co2Target: 800, heightFt: 9 },
  "Cold Storage": { rhTarget: 60, tempTarget: 38, co2Target: 800, heightFt: 9 },
};

export const ACH_BY_ROOM: Record<RoomType, number> = {
  Lab: 8,
  Incubation: 6,
  Fruiting: 10,
  Packing: 6,
  "Cold Storage": 4,
};

export const YIELD_PER_BLOCK: Record<Species, number> = {
  Oyster: 3.0,
  "Lions Mane": 2.6,
  Shiitake: 2.2,
  Reishi: 1.5,
};

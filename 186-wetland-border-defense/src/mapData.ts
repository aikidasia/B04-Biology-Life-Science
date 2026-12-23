import type { ZoneDef } from './types';

export interface IslandPoly {
  name: string;
  points: { x: number; y: number }[];
}

export interface BoatLane {
  id: string;
  dockZoneId: string;
  targetWaterZoneId: string;
  waypoints: { x: number; y: number }[];
}

/**
 * Great Lakes wetland marsh islands (organic smooth polygons rendered with marsh_tile.png).
 * Open Great Lakes water fills the left/west inlet and winds through two main channels
 * around these lush marsh islands and the eastern native sanctuary peninsula.
 */
export const MARSH_ISLANDS: IslandPoly[] = [
  // North-Central Marsh Island
  {
    name: 'North Marsh',
    points: [
      { x: 375, y: 115 },
      { x: 525, y: 78 },
      { x: 730, y: 88 },
      { x: 860, y: 145 },
      { x: 855, y: 268 },
      { x: 755, y: 325 },
      { x: 540, y: 318 },
      { x: 395, y: 262 },
      { x: 345, y: 188 },
    ],
  },
  // South-Central Marsh Island
  {
    name: 'South Marsh',
    points: [
      { x: 380, y: 535 },
      { x: 545, y: 495 },
      { x: 760, y: 505 },
      { x: 875, y: 575 },
      { x: 845, y: 725 },
      { x: 675, y: 785 },
      { x: 465, y: 775 },
      { x: 355, y: 695 },
      { x: 335, y: 605 },
    ],
  },
  // Eastern Native Sanctuary Peninsula
  {
    name: 'Eastern Sanctuary',
    points: [
      { x: 1030, y: 115 },
      { x: 1245, y: 92 },
      { x: 1385, y: 155 },
      { x: 1405, y: 430 },
      { x: 1380, y: 725 },
      { x: 1215, y: 785 },
      { x: 1035, y: 745 },
      { x: 975, y: 585 },
      { x: 1030, y: 430 },
      { x: 980, y: 270 },
    ],
  },
];

/**
 * 14 ecological zones connected by waterway, shoreline, and marshland pathways.
 * - 4 'dock' checkpoints along the lake border / channel entries (valid for Boat-Hull Inspection Stations)
 * - 3 'water' channel junctions (prone to Zebra Mussels, Debris Jams, Sediment Plumes)
 * - 3 'shore' transition zones (prone to Cane Toads & Kudzu)
 * - 4 'marsh' interior/sanctuary zones (prime Native Refuges, prone to Kudzu & Toads)
 */
export const ZONE_DEFS: ZoneDef[] = [
  // Lakeside Checkpoints (Docks)
  {
    id: 'dock_nw',
    name: 'North Pier Checkpoint',
    x: 330,
    y: 195,
    radius: 54,
    terrain: 'dock',
    neighbors: ['water_n', 'shore_n', 'marsh_nw'],
  },
  {
    id: 'dock_mid',
    name: 'Central Inlet Dock',
    x: 295,
    y: 425,
    radius: 54,
    terrain: 'dock',
    neighbors: ['water_c', 'shore_n', 'shore_s'],
  },
  {
    id: 'dock_sw',
    name: 'South Marina Gate',
    x: 330,
    y: 655,
    radius: 54,
    terrain: 'dock',
    neighbors: ['water_s', 'shore_s', 'marsh_sw'],
  },
  {
    id: 'dock_east',
    name: 'Sanctuary Crossing',
    x: 945,
    y: 425,
    radius: 54,
    terrain: 'dock',
    neighbors: ['water_c', 'water_n', 'water_s', 'marsh_e_n', 'marsh_e_s'],
  },

  // Waterway Channels
  {
    id: 'water_n',
    name: 'North Channel',
    x: 915,
    y: 210,
    radius: 52,
    terrain: 'water',
    neighbors: ['dock_nw', 'dock_east', 'marsh_nw', 'marsh_e_n'],
  },
  {
    id: 'water_c',
    name: 'Middle Bayou',
    x: 620,
    y: 412,
    radius: 54,
    terrain: 'water',
    neighbors: ['dock_mid', 'dock_east', 'shore_n', 'shore_s'],
  },
  {
    id: 'water_s',
    name: 'South Channel',
    x: 920,
    y: 645,
    radius: 52,
    terrain: 'water',
    neighbors: ['dock_sw', 'dock_east', 'marsh_sw', 'marsh_e_s'],
  },

  // Shoreline Zones
  {
    id: 'shore_n',
    name: 'Willow Shore',
    x: 520,
    y: 265,
    radius: 54,
    terrain: 'shore',
    neighbors: ['dock_nw', 'dock_mid', 'water_c', 'marsh_nw'],
  },
  {
    id: 'shore_s',
    name: 'Cattail Bank',
    x: 525,
    y: 575,
    radius: 54,
    terrain: 'shore',
    neighbors: ['dock_mid', 'dock_sw', 'water_c', 'marsh_sw'],
  },
  {
    id: 'shore_e',
    name: 'Heron Cove',
    x: 1090,
    y: 430,
    radius: 54,
    terrain: 'shore',
    neighbors: ['dock_east', 'marsh_e_n', 'marsh_e_s', 'refuge_core'],
  },

  // Interior Marshland & Native Refuges
  {
    id: 'marsh_nw',
    name: 'North Sedge Refuge',
    x: 705,
    y: 195,
    radius: 56,
    terrain: 'marsh',
    neighbors: ['dock_nw', 'shore_n', 'water_n'],
    initialRefuge: true,
  },
  {
    id: 'marsh_sw',
    name: 'South Reed Marsh',
    x: 710,
    y: 655,
    radius: 56,
    terrain: 'marsh',
    neighbors: ['dock_sw', 'shore_s', 'water_s'],
    initialRefuge: true,
  },
  {
    id: 'marsh_e_n',
    name: 'Cedar Sanctuary',
    x: 1215,
    y: 225,
    radius: 58,
    terrain: 'marsh',
    neighbors: ['water_n', 'dock_east', 'shore_e', 'refuge_core'],
    initialRefuge: true,
  },
  {
    id: 'marsh_e_s',
    name: 'Lilypad Sanctuary',
    x: 1215,
    y: 635,
    radius: 58,
    terrain: 'marsh',
    neighbors: ['water_s', 'dock_east', 'shore_e', 'refuge_core'],
    initialRefuge: true,
  },
  {
    id: 'refuge_core',
    name: 'Great Lakes Heart',
    x: 1280,
    y: 430,
    radius: 60,
    terrain: 'marsh',
    neighbors: ['shore_e', 'marsh_e_n', 'marsh_e_s'],
    initialRefuge: true,
  },
];

/**
 * Speeding tourist boat lanes entering from the open Great Lakes on the west
 * and cruising past lakeside docks into the interior channels.
 */
export const BOAT_LANES: BoatLane[] = [
  {
    id: 'lane_north',
    dockZoneId: 'dock_nw',
    targetWaterZoneId: 'water_n',
    waypoints: [
      { x: 40, y: 120 },
      { x: 255, y: 155 },
      { x: 345, y: 80 },
      { x: 915, y: 95 },
      { x: 915, y: 210 },
    ],
  },
  {
    id: 'lane_center',
    dockZoneId: 'dock_mid',
    targetWaterZoneId: 'water_c',
    waypoints: [
      { x: 40, y: 425 },
      { x: 295, y: 425 },
      { x: 620, y: 412 },
      { x: 945, y: 425 },
    ],
  },
  {
    id: 'lane_south',
    dockZoneId: 'dock_sw',
    targetWaterZoneId: 'water_s',
    waypoints: [
      { x: 40, y: 740 },
      { x: 265, y: 715 },
      { x: 365, y: 795 },
      { x: 920, y: 790 },
      { x: 920, y: 645 },
    ],
  },
];

import { NATION_SPECS, type NationSpec } from './nations';
import type {
  EmbassyId,
  EmbassyStatus,
  EnemyArchetypeConfig,
  EnemyType,
  InfraId,
  InfraStatus,
  NationId,
  ParadeCustomConfig,
  ParadeMode,
  PlayerJetConfig,
  PlayerJetType,
  ReserveDeploySelection,
  SupportOpId,
  TankOrder,
  TimeOfDay,
  UndergroundTunnelPhase,
  UpgradeState,
  WeaponStats,
  WeaponType,
  WeatherType,
} from './types';

export const MAX_BASE_HP = 100;
export const MIN_SHIELDED_HP = 15;
export const RADAR_MAX_RANGE = 480;
export const NUKE_COOLDOWN_SECONDS = 24;
export const NUKE_BLAST_RADIUS = 95;
export const SLEEPER_CELL_COOLDOWN = 20;
export const REINFORCE_SOLDIER_BATCH = 50;
export const MAX_ALLIED_SOLDIERS = 550;
export const INITIAL_GARRISON_SOLDIERS = 500;
export const MAX_ENEMY_SOLDIERS = 72;
export const TRAINING_GRADUATION_INTERVAL = 14;
export const EMBASSY_FENCE_HALF_W = 14.5;
export const EMBASSY_FENCE_HALF_D = 11.5;

export const CITY_AREA_SQM = 600_000;
export const TRAINING_BASE_AREA_SQM = 300_000;
export const WORLD_PLAYABLE_BOUNDS = {
  minX: -2750,
  maxX: 460,
  minZ: -2150,
  maxZ: 2650,
} as const;

export const FORTIFIED_DESERT_REGION = {
  minX: -512,
  maxX: 102,
  minZ: 450,
  maxZ: 970,
} as const;

export const IRAQ_CITY_BOUNDS = {
  minX: -410,
  maxX: 140,
  minZ: -440,
  maxZ: 380,
} as const;

export const IRAQ_BORDER_PERIMETER = {
  minX: -425,
  maxX: 128,
  minZ: -455,
  maxZ: 970,
  wallHeight: 14.5,
} as const;

export const NATION_COMPOUND_HALF_W = 120;
export const NATION_COMPOUND_HALF_D = 110;
export const MIN_NATION_GAP_METERS = 500;

export const SUPPORT_OP_COOLDOWNS: Record<SupportOpId, number> = {
  reinforce_50: 26,
  swarm_drones: 16,
  paratroopers: 20,
  ew_jam: 18,
  naval_barrage: 15,
  artillery_barrage: 18,
  joint_strike: 14,
  desert_tunnels: 12,
};

export const UNIFIED_FIGHTER_CODE = 'F-IQ22';
export const DESERT_TUNNEL_MAX_RANGE = 4200;

/**
 * Massive 300,000 m² (600m x 500m) Fortified Desert Mega-Base housing ~500 soldiers,
 * high concrete perimeter walls, guard watchtowers, command tents, armor parks & missile tunnels.
 */
export const FORTIFIED_TRAINING_BASE = {
  centerX: -205,
  centerZ: 710,
  minX: -505,
  maxX: 95,
  minZ: 460,
  maxZ: 960,
  gateMinX: -221,
  gateMaxX: -189,
  gateZ: 460,
  wallHeight: 14.0,
  apronCenterX: -205,
  apronCenterZ: 885,
  apronWidth: 260,
  apronDepth: 42,
  parkedJets: [
    [-265, 0.04, 885] as [number, number, number],
    [-205, 0.04, 885] as [number, number, number],
    [-145, 0.04, 885] as [number, number, number],
  ],
  trainingCommanderPos: [-205, 0.04, 590] as [number, number, number],
} as const;

export const DESERT_TUNNEL_SPECS: ReadonlyArray<{
  id: string;
  code: string;
  position: [number, number, number];
}> = [
  { id: 'tunnel_west', code: 'SILO-01', position: [-355, 0.04, 710] },
  { id: 'tunnel_east', code: 'SILO-02', position: [-35, 0.04, 710] },
  { id: 'tunnel_south', code: 'SILO-03', position: [-165, 0.04, 815] },
];

export const CITY_GUARD_LIMIT = 5;
export const CITY_AIR_DEFENSE_ENABLED = false;

export function isCityZone(x: number, z: number): boolean {
  return x >= -425 && x <= 135 && z >= -450 && z < 455;
}

export const ALLIED_TANK_STATIONS: ReadonlyArray<[number, number, number]> = [
  // All 10 Abrams Tanks stationed strictly inside the Southern Desert Mega-Base (0 tanks in the city)
  [-365, 0.04, 510],
  [-335, 0.04, 510],
  [-305, 0.04, 510],
  [-275, 0.04, 510],
  [-135, 0.04, 510],
  [-105, 0.04, 510],
  [-75, 0.04, 510],
  [-45, 0.04, 510],
  [-365, 0.04, 534],
  [-45, 0.04, 534],
];

export const ALLIED_HUMVEE_STATIONS: ReadonlyArray<[number, number, number]> = [
  [-15, 0.04, -22],
  [15, 0.04, -22],
  // 6 Desert Mega-Base Armored Humvees staged inside North Apron
  [-335, 0.04, 488],
  [-295, 0.04, 488],
  [-255, 0.04, 488],
  [-155, 0.04, 488],
  [-115, 0.04, 488],
  [-75, 0.04, 488],
];

export const ALLIED_MLRS_STATIONS: ReadonlyArray<[number, number, number]> = [
  [-385, 0.04, 548],
  [-355, 0.04, 548],
  [-55, 0.04, 548],
  [-25, 0.04, 548],
];

export const DESERT_RESERVE_SAM_POSITIONS: ReadonlyArray<[number, number, number]> = [
  [-470, 0.04, 492],
  [60, 0.04, 492],
  [-470, 0.04, 920],
  [60, 0.04, 920],
];

export const CONVOY_ESCORT_STAGING = {
  leadHumvees: [
    [-10.5, 0.04, -18.0] as [number, number, number],
    [10.5, 0.04, -18.0] as [number, number, number],
    [0, 0.04, -26.0] as [number, number, number],
  ],
  tahoes: [
    [9.5, 0.04, -1.5] as [number, number, number], // Commander's lead Tahoe
    [-9.5, 0.04, -1.5] as [number, number, number],
    [10.5, 0.04, -9.5] as [number, number, number],
    [-10.5, 0.04, -9.5] as [number, number, number],
    [9.5, 0.04, 6.0] as [number, number, number],
  ],
} as const;

export const STRATEGIC_SAM_POSITIONS = {
  patriot: [-38, 0.04, -28] as [number, number, number],
  thaad: [-68, 0.04, -28] as [number, number, number],
  s400: [56, 0.04, -28] as [number, number, number],
  hq9: [38, 0.04, -28] as [number, number, number],
  ciws: [
    [-16, 0.04, -14] as [number, number, number],
    [16, 0.04, -14] as [number, number, number],
  ],
  hqAirDefense: [
    [-26, 0.04, 24] as [number, number, number],
    [26, 0.04, 24] as [number, number, number],
  ],
} as const;

// Strictly 5 organized city guards (Presidential Gate + Boulevard Checkpoints) — never exceeding 5 in the city
export const FRONTLINE_SOLDIER_SLOTS: ReadonlyArray<{
  pos: [number, number, number];
  role: 'sniper' | 'infantry';
  branch: 'iraq_army' | 'pmf' | 'ctu' | 'presidential_guard';
  carryFlag?: boolean;
}> = [
  { pos: [-4.8, 0.04, 9.2], role: 'infantry', branch: 'presidential_guard', carryFlag: true },
  { pos: [4.8, 0.04, 9.2], role: 'infantry', branch: 'presidential_guard', carryFlag: true },
  { pos: [-8.8, 0.04, -10.5], role: 'infantry', branch: 'ctu' },
  { pos: [8.8, 0.04, -10.5], role: 'infantry', branch: 'pmf' },
  { pos: [-11.5, 0.04, -22.5], role: 'sniper', branch: 'iraq_army' },
];

export const OUR_HQ_COMPLEX = {
  minX: -13.5,
  maxX: 13.5,
  intelMinZ: 11.5,
  intelMaxZ: 26.0,
  hqMinZ: 26.0,
  hqMaxZ: 37.5,
  frontDoorHalfW: 3.8,
  innerDoorHalfW: 2.1,
  chairPos: [0, 0.04, 33.6] as [number, number, number],
  deskPos: [0, 0.04, 31.6] as [number, number, number],
  mapTablePos: [0, 0.04, 19.6] as [number, number, number],
  roofY: 6.55,
  maxIntegrity: 100,
} as const;

export const OUR_MINISTRY_OF_DEFENSE = {
  cx: -90,
  cz: 46,
  halfW: 15,
  halfD: 11,
  wallThick: 1.0,
  doorHalfW: 3.4,
  doorZ: 35,
  floorY: 0.24,
} as const;

export const SECRET_SITE_SPECS: ReadonlyArray<{
  id: string;
  code: string;
  position: [number, number, number];
  maxHp: number;
}> = [
  { id: 'secret_nw', code: 'ISIS-01', position: [-236, 0.04, -338], maxHp: 520 },
  { id: 'secret_ne', code: 'ISIS-02', position: [92, 0.04, -338], maxHp: 520 },
  { id: 'secret_fw', code: 'ISIS-03', position: [-332, 0.04, -178], maxHp: 560 },
  { id: 'secret_mt', code: 'ISIS-04', position: [-168, 0.04, -368], maxHp: 600 },
];

/**
 * Tactical sandbag/Hesco cover barriers across city boulevards & perimeters for soldier cover/peeking/bounding.
 */
export const COVER_BARRIER_SPECS: ReadonlyArray<{
  id: number;
  x: number;
  z: number;
  rotY: number;
  width: number;
}> = [
  { id: 0, x: -9.5, z: -11, rotY: 0, width: 4.2 },
  { id: 1, x: 9.5, z: -11, rotY: 0, width: 4.2 },
  { id: 2, x: -12, z: -32, rotY: 0.15, width: 4.4 },
  { id: 3, x: 12, z: -32, rotY: -0.15, width: 4.4 },
  { id: 4, x: -46, z: -32, rotY: 0.25, width: 4.2 },
  { id: 5, x: 46, z: -32, rotY: -0.25, width: 4.2 },
  { id: 6, x: -16, z: -64, rotY: 0, width: 4.5 },
  { id: 7, x: 16, z: -64, rotY: 0, width: 4.5 },
  { id: 8, x: -58, z: -68, rotY: 0.2, width: 4.2 },
  { id: 9, x: 58, z: -68, rotY: -0.2, width: 4.2 },
  { id: 10, x: -115, z: -84, rotY: Math.PI / 2, width: 4.2 },
  { id: 11, x: -175, z: -96, rotY: 0, width: 4.4 },
  { id: 12, x: -195, z: -48, rotY: 0.2, width: 4.2 },
  { id: 13, x: -245, z: -140, rotY: 0, width: 4.4 },
  { id: 14, x: -12, z: -118, rotY: 0, width: 4.5 },
  { id: 15, x: 12, z: -118, rotY: 0, width: 4.5 },
  { id: 16, x: -18, z: 46, rotY: 0.3, width: 4.2 },
  { id: 17, x: 18, z: 46, rotY: -0.3, width: 4.2 },
  // Desert Base tactical drill & outer gate sandbag bunkers
  { id: 18, x: -234, z: 530, rotY: 0, width: 5.0 },
  { id: 19, x: -176, z: 530, rotY: 0, width: 5.0 },
  { id: 20, x: -205, z: 515, rotY: 0, width: 5.5 },
  { id: 21, x: -242, z: 452, rotY: 0.14, width: 5.8 },
  { id: 22, x: -168, z: 452, rotY: -0.14, width: 5.8 },
  // Northern city defensive perimeter sandbag/Hesco emplacements & ambush lines
  { id: 23, x: -340, z: -415, rotY: 0, width: 5.8 },
  { id: 24, x: -250, z: -418, rotY: 0.08, width: 5.8 },
  { id: 25, x: -140, z: -418, rotY: -0.06, width: 5.8 },
  { id: 26, x: -40, z: -415, rotY: 0.05, width: 5.8 },
  { id: 27, x: 60, z: -418, rotY: -0.08, width: 5.8 },
  { id: 28, x: -190, z: -422, rotY: 0, width: 6.2 },
  { id: 29, x: -380, z: -440, rotY: 0, width: 5.6 },
  { id: 30, x: -95, z: -440, rotY: 0, width: 5.6 },
  { id: 31, x: 35, z: -440, rotY: 0, width: 5.6 },
  { id: 32, x: -408, z: -240, rotY: Math.PI / 2, width: 5.6 },
];

/**
 * Urban ISIS stronghold blocks & covert underground tunnel exits inside outer city districts.
 */
export const ISIS_BLOCK_SPECS: ReadonlyArray<{
  id: string;
  position: [number, number, number];
  maxHp: number;
}> = [
  { id: 'isis_blk_1', position: [-188, 0.04, -138], maxHp: 460 },
  { id: 'isis_blk_2', position: [-282, 0.04, -182], maxHp: 480 },
  { id: 'isis_blk_3', position: [-186, 0.04, 86], maxHp: 460 },
  { id: 'isis_blk_4', position: [76, 0.04, -124], maxHp: 460 },
];

export const HUMVEE_CONFIG = {
  maxHp: 280,
  speed: 12.5,
  damage: 32,
  cooldown: 0.19,
  blastRadius: 2.5,
  collisionRadius: 2.2,
} as const;

export const ALLIED_MLRS_CONFIG = {
  maxHp: 380,
  speed: 6.5,
  rocketDamage: 195,
  rocketBlastRadius: 15,
  salvoCount: 8,
  cooldown: 4.4,
  collisionRadius: 3.4,
} as const;

export const CARRIER_OPERATIONS = {
  deckY: 9.2,
  catapultStart: [224, 9.2, -46] as [number, number, number],
  catapultEnd: [222, 9.2, -132] as [number, number, number],
  touchdownPoint: [224, 9.2, -124] as [number, number, number],
  approachEntry: [232, 34.0, 26] as [number, number, number],
  launchHeadingRad: 0.14,
} as const;

export const PLAYER_TANK_CONFIG = {
  maxHp: 750,
  speed: 20,
  turnRate: 1.9,
  turretTurnRate: 3.4,
  cannonDamage: 360,
  cannonCooldown: 1.15,
  cannonSpeed: 205,
  cannonBlastRadius: 13,
  coaxDamage: 32,
  coaxCooldown: 0.09,
} as const;

export const CLIMBABLE_WATCHTOWERS: Array<{
  id: 'west_tower' | 'east_tower';
  centerX: number;
  halfW: number;
  rampStartZ: number;
  rampEndZ: number;
  deckEndZ: number;
  deckHeight: number;
}> = [
  {
    id: 'west_tower',
    centerX: -22,
    halfW: 3.2,
    rampStartZ: -14.5,
    rampEndZ: -5.5,
    deckEndZ: 0.5,
    deckHeight: 6.2,
  },
  {
    id: 'east_tower',
    centerX: 22,
    halfW: 3.2,
    rampStartZ: -14.5,
    rampEndZ: -5.5,
    deckEndZ: 0.5,
    deckHeight: 6.2,
  },
];

export const TRAINING_CENTER_SPECS: Array<{
  id: 'desert_command' | 'desert_range';
  position: [number, number, number];
  musterPoint: [number, number, number];
}> = [
  { id: 'desert_command', position: [-205, 0, 710], musterPoint: [-205, 0.04, 525] },
  { id: 'desert_range', position: [-340, 0, 750], musterPoint: [-280, 0.04, 545] },
];

export const EMBASSY_SPECS: Array<{
  id: EmbassyId;
  code: string;
  position: [number, number, number];
  palacePosition: [number, number, number];
  accentHex: number;
  maxHp: number;
  palaceMaxHp: number;
}> = [
  {
    id: 'us_embassy',
    code: 'US',
    position: [-56, 0, -96],
    palacePosition: [-86, 0, -104],
    accentHex: 0x2563eb,
    maxHp: 850,
    palaceMaxHp: 1100,
  },
  {
    id: 'ru_embassy',
    code: 'RU',
    position: [0, 0, -148],
    palacePosition: [0, 0, -184],
    accentHex: 0xb91c1c,
    maxHp: 850,
    palaceMaxHp: 1100,
  },
  {
    id: 'cn_embassy',
    code: 'CN',
    position: [56, 0, -96],
    palacePosition: [86, 0, -104],
    accentHex: 0xd97706,
    maxHp: 850,
    palaceMaxHp: 1100,
  },
];

export const INFRA_SPECS: Array<{
  id: InfraId;
  position: [number, number, number];
  radius: number;
  maxHp: number;
}> = [
  { id: 'power_plant', position: [-102, 0, -56], radius: 14, maxHp: 320 },
  { id: 'comms_radar', position: [74, 0, -166], radius: 11, maxHp: 260 },
  { id: 'fuel_depot', position: [-104, 0, -152], radius: 13, maxHp: 280 },
  { id: 'coastal_bridge', position: [142, 0, -72], radius: 15, maxHp: 400 },
];

export const DEFAULT_TANK_ORDER: TankOrder = 'hold';

export interface CityBuildingSpec {
  id: number;
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  tone: number;
}

export interface ResidentialHouseSpec {
  id: number;
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  tone: number;
  roofTone: number;
  style: 0 | 1 | 2 | 3;
  yawQuarter: 0 | 1 | 2 | 3;
}

export interface MosqueSpec {
  id: number;
  x: number;
  z: number;
  w: number;
  d: number;
}

export const CITY_BUILDING_SPECS: ReadonlyArray<CityBuildingSpec> = [
  { id: 0, x: -24, z: -44, w: 12, h: 24, d: 12, tone: 0xd6d1c8 },
  { id: 1, x: -41, z: -48, w: 12, h: 34, d: 12, tone: 0xbec7d1 },
  { id: 2, x: 24, z: -44, w: 12, h: 28, d: 12, tone: 0xd1cac0 },
  { id: 3, x: 41, z: -48, w: 12, h: 38, d: 12, tone: 0xb7c2ce },
  { id: 4, x: -24, z: -98, w: 13, h: 40, d: 13, tone: 0xb0bcc8 },
  { id: 5, x: -39, z: -108, w: 11, h: 29, d: 11, tone: 0xd4cbc0 },
  { id: 6, x: 24, z: -98, w: 13, h: 44, d: 13, tone: 0xb4c0cd },
  { id: 7, x: 39, z: -108, w: 11, h: 31, d: 11, tone: 0xcfc5b6 },
  { id: 8, x: -76, z: -42, w: 14, h: 35, d: 14, tone: 0xaab6c2 },
  { id: 9, x: -78, z: -146, w: 14, h: 33, d: 14, tone: 0xc6beb0 },
  { id: 10, x: -28, z: -148, w: 13, h: 31, d: 13, tone: 0xbcc6d1 },
  { id: 11, x: 28, z: -148, w: 13, h: 32, d: 13, tone: 0xcac0b2 },
  { id: 12, x: -42, z: -182, w: 15, h: 42, d: 15, tone: 0xa4b1bd },
  { id: 13, x: 42, z: -182, w: 15, h: 44, d: 15, tone: 0xb2bdc8 },
  { id: 14, x: 100, z: -44, w: 13, h: 35, d: 13, tone: 0xb2c0ce },
  { id: 15, x: 100, z: -146, w: 13, h: 32, d: 13, tone: 0xb8c1cb },
  { id: 16, x: -138, z: -46, w: 14, h: 32, d: 14, tone: 0xb0bac4 },
  { id: 17, x: 78, z: -44, w: 12, h: 25, d: 12, tone: 0xc1cad4 },
  // Expanded skyline districts across 600,000 m² urban grid (clear of avenues x=0,±56,±118,-190,-280,-370 & z=6,-24,-72,-124,-184,-260,-340,86,170)
  { id: 18, x: -156, z: -96, w: 14, h: 38, d: 14, tone: 0xc4ccd4 },
  { id: 19, x: -156, z: -152, w: 14, h: 44, d: 14, tone: 0xaab8c4 },
  { id: 20, x: -218, z: -46, w: 14, h: 36, d: 14, tone: 0xc9c2b5 },
  { id: 21, x: -218, z: -98, w: 15, h: 46, d: 15, tone: 0xb3c0cc },
  { id: 22, x: -218, z: -154, w: 14, h: 39, d: 14, tone: 0xc2b8a8 },
  { id: 23, x: -252, z: -46, w: 13, h: 30, d: 13, tone: 0xbac4cf },
  { id: 24, x: -252, z: -98, w: 13, h: 34, d: 13, tone: 0xd2c9bc },
  { id: 25, x: -308, z: -46, w: 14, h: 33, d: 14, tone: 0xa9b6c2 },
  { id: 26, x: -308, z: -102, w: 15, h: 41, d: 15, tone: 0xc8c0b4 },
  { id: 27, x: -308, z: -156, w: 14, h: 37, d: 14, tone: 0xb9c3ce },
  { id: 28, x: -156, z: -222, w: 14, h: 40, d: 14, tone: 0xb2bec9 },
  { id: 29, x: -86, z: -222, w: 14, h: 42, d: 14, tone: 0xc8c0b2 },
  { id: 30, x: -28, z: -222, w: 15, h: 48, d: 15, tone: 0xa7b4c2 },
  { id: 31, x: 28, z: -222, w: 15, h: 46, d: 15, tone: 0xb4c0cb },
  { id: 32, x: 86, z: -222, w: 14, h: 36, d: 14, tone: 0xcdc4b6 },
  { id: 33, x: -218, z: -222, w: 14, h: 35, d: 14, tone: 0xbfc8d2 },
  { id: 34, x: -86, z: -302, w: 14, h: 34, d: 14, tone: 0xb5c1cc },
  { id: 35, x: -28, z: -302, w: 15, h: 38, d: 15, tone: 0xc9c1b4 },
  { id: 36, x: 28, z: -302, w: 15, h: 36, d: 15, tone: 0xacb8c5 },
  { id: 37, x: 86, z: -302, w: 14, h: 31, d: 14, tone: 0xc4bdb0 },
  { id: 38, x: -156, z: 48, w: 14, h: 32, d: 14, tone: 0xb9c4ce },
  { id: 39, x: -218, z: 48, w: 14, h: 34, d: 14, tone: 0xcbc2b6 },
  { id: 40, x: 28, z: 48, w: 13, h: 28, d: 13, tone: 0xb4c0cb },
  { id: 41, x: 88, z: 48, w: 13, h: 30, d: 13, tone: 0xc7bfb2 },
  { id: 42, x: -28, z: 128, w: 14, h: 35, d: 14, tone: 0xadb9c6 },
  { id: 43, x: 28, z: 128, w: 14, h: 33, d: 14, tone: 0xcbc3b6 },
  { id: 44, x: -88, z: 128, w: 14, h: 31, d: 14, tone: 0xb8c3ce },
  { id: 45, x: 88, z: 128, w: 14, h: 29, d: 14, tone: 0xc4bcb0 },
  { id: 46, x: -156, z: 128, w: 14, h: 34, d: 14, tone: 0xb0bcc8 },
  { id: 47, x: -218, z: 128, w: 14, h: 32, d: 14, tone: 0xcac1b4 },
];

export const MOSQUE_SPECS: ReadonlyArray<MosqueSpec> = [
  { id: 0, x: -28, z: 46, w: 16, d: 16 },
  { id: 1, x: 32, z: -2, w: 16, d: 16 },
  { id: 2, x: -148, z: -12, w: 16, d: 16 },
  { id: 3, x: -236, z: -12, w: 16, d: 16 },
  { id: 4, x: -148, z: 108, w: 16, d: 16 },
  { id: 5, x: 86, z: 108, w: 16, d: 16 },
  { id: 6, x: -148, z: -292, w: 16, d: 16 },
  { id: 7, x: -242, z: 212, w: 16, d: 16 },
];

// Deterministic Residential Neighborhood Blocks across 600,000 m² City (clear of roads, mosques, skyscrapers & training base)
export const RESIDENTIAL_HOUSE_SPECS: ReadonlyArray<ResidentialHouseSpec> = (() => {
  const houses: ResidentialHouseSpec[] = [];
  const wallTones = [0xe4dccf, 0xd9cebc, 0xe8dfd1, 0xcfc4b2, 0xdcd4c6, 0xe0d6c4];
  const roofTones = [0x9f7f64, 0x8b6e56, 0xa8927a, 0x7b6958];

  const blocks: Array<{ x0: number; x1: number; z0: number; z1: number; cols: number; rows: number }> = [
    // East & Central-South residential quarters
    { x0: 14, x1: 44, z0: 98, z1: 152, cols: 3, rows: 3 },
    { x0: 70, x1: 104, z0: 180, z1: 242, cols: 3, rows: 3 },
    { x0: -44, x1: -14, z0: 180, z1: 242, cols: 3, rows: 3 },
    { x0: 14, x1: 44, z0: 180, z1: 242, cols: 3, rows: 3 },
    { x0: -104, x1: -70, z0: 180, z1: 242, cols: 3, rows: 3 },
    // Western neighborhoods
    { x0: -174, x1: -136, z0: 16, z1: 68, cols: 3, rows: 3 },
    { x0: -264, x1: -206, z0: 16, z1: 68, cols: 4, rows: 3 },
    { x0: -354, x1: -296, z0: 16, z1: 68, cols: 4, rows: 3 },
    { x0: -354, x1: -296, z0: -60, z1: -36, cols: 4, rows: 2 },
    { x0: -354, x1: -296, z0: -112, z1: -84, cols: 4, rows: 2 },
    { x0: -264, x1: -206, z0: 98, z1: 152, cols: 4, rows: 3 },
    { x0: -354, x1: -296, z0: 98, z1: 152, cols: 4, rows: 3 },
    { x0: -174, x1: -136, z0: 180, z1: 242, cols: 3, rows: 3 },
    { x0: -354, x1: -296, z0: 180, z1: 242, cols: 4, rows: 3 },
    // Far Southern & Far Northern residential suburbs
    { x0: -104, x1: -14, z0: 274, z1: 332, cols: 5, rows: 3 },
    { x0: 14, x1: 104, z0: 274, z1: 332, cols: 5, rows: 3 },
    { x0: -264, x1: -136, z0: 274, z1: 332, cols: 5, rows: 3 },
    { x0: -264, x1: -206, z0: -242, z1: -198, cols: 4, rows: 2 },
    { x0: -354, x1: -296, z0: -242, z1: -198, cols: 4, rows: 2 },
    { x0: -264, x1: -206, z0: -322, z1: -278, cols: 4, rows: 2 },
  ];

  let idx = 0;
  for (const blk of blocks) {
    for (let r = 0; r < blk.rows; r++) {
      for (let c = 0; c < blk.cols; c++) {
        const tx = blk.cols === 1 ? 0.5 : c / (blk.cols - 1);
        const tz = blk.rows === 1 ? 0.5 : r / (blk.rows - 1);
        const x = Math.round(blk.x0 + (blk.x1 - blk.x0) * tx);
        const z = Math.round(blk.z0 + (blk.z1 - blk.z0) * tz);
        const w = 7.6 + (idx % 3) * 0.85;
        const d = 7.0 + ((idx + 1) % 3) * 0.85;
        const style = (idx % 4) as 0 | 1 | 2 | 3;
        const h = style === 1 ? 6.4 + (idx % 2) * 1.1 : 4.8 + (idx % 3) * 1.15;
        const yawQuarter = ((r + c + idx) % 4) as 0 | 1 | 2 | 3;
        houses.push({
          id: idx,
          x,
          z,
          w,
          h,
          d,
          tone: wallTones[idx % wallTones.length],
          roofTone: roofTones[idx % roofTones.length],
          style,
          yawQuarter,
        });
        idx++;
      }
    }
  }
  return houses;
})();

export interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  kind:
    | 'skyscraper'
    | 'house'
    | 'mosque'
    | 'embassy'
    | 'palace'
    | 'infra'
    | 'our_wall'
    | 'training_wall'
    | 'nation_wall'
    | 'palace_wall';
}

export interface NationWallSegmentSpec {
  id: string;
  nationId: NationId;
  side: 'north' | 'south' | 'west' | 'east';
  cx: number;
  cz: number;
  width: number;
  depth: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxHp: number;
}

export function getNationGateSide(spec: NationSpec): 'north' | 'south' | 'east' {
  const dx = spec.borderPos[0] - spec.palacePos[0];
  const dz = spec.borderPos[2] - spec.palacePos[2];
  if (Math.abs(dx) > Math.abs(dz) && dx > 0) return 'east';
  if (dz < 0) return 'north';
  return 'south';
}

/**
 * Generates 16 tall destructible fortified border wall segments around each of the 13 nations
 * (240m x 220m fortified perimeter with a 28m open highway gate facing the nation's border checkpoint).
 */
export function buildNationPerimeterWallSpecs(): NationWallSegmentSpec[] {
  const halfW = NATION_COMPOUND_HALF_W;
  const halfD = NATION_COMPOUND_HALF_D;
  const thick = 2.8;
  const gateHalfGap = 14;
  const list: NationWallSegmentSpec[] = [];

  for (const spec of NATION_SPECS) {
    const [px, , pz] = spec.palacePos;
    const gateSide = getNationGateSide(spec);
    const segHp = Math.round(340 * spec.militaryPower);

    const pushSeg = (
      side: 'north' | 'south' | 'west' | 'east',
      idx: number,
      minX: number,
      maxX: number,
      minZ: number,
      maxZ: number,
    ) => {
      list.push({
        id: `${spec.id}_${side}_${idx}`,
        nationId: spec.id,
        side,
        cx: (minX + maxX) * 0.5,
        cz: (minZ + maxZ) * 0.5,
        width: maxX - minX,
        depth: maxZ - minZ,
        minX,
        maxX,
        minZ,
        maxZ,
        maxHp: segHp,
      });
    };

    // North (z = pz - halfD) & South (z = pz + halfD)
    for (const side of ['north', 'south'] as const) {
      const zMid = side === 'north' ? pz - halfD : pz + halfD;
      const minZ = zMid - thick * 0.5;
      const maxZ = zMid + thick * 0.5;
      if (gateSide === side) {
        const span = halfW - gateHalfGap;
        const halfSpan = span * 0.5;
        pushSeg(side, 0, px - halfW, px - halfW + halfSpan, minZ, maxZ);
        pushSeg(side, 1, px - halfW + halfSpan, px - gateHalfGap, minZ, maxZ);
        pushSeg(side, 2, px + gateHalfGap, px + gateHalfGap + halfSpan, minZ, maxZ);
        pushSeg(side, 3, px + gateHalfGap + halfSpan, px + halfW, minZ, maxZ);
      } else {
        const segW = (halfW * 2) / 4;
        for (let i = 0; i < 4; i++) {
          pushSeg(side, i, px - halfW + i * segW, px - halfW + (i + 1) * segW, minZ, maxZ);
        }
      }
    }

    // West (x = px - halfW) & East (x = px + halfW)
    for (const side of ['west', 'east'] as const) {
      const xMid = side === 'west' ? px - halfW : px + halfW;
      const minX = xMid - thick * 0.5;
      const maxX = xMid + thick * 0.5;
      if (gateSide === side) {
        const span = halfD - gateHalfGap;
        const halfSpan = span * 0.5;
        pushSeg(side, 0, minX, maxX, pz - halfD, pz - halfD + halfSpan);
        pushSeg(side, 1, minX, maxX, pz - halfD + halfSpan, pz - gateHalfGap);
        pushSeg(side, 2, minX, maxX, pz + gateHalfGap, pz + gateHalfGap + halfSpan);
        pushSeg(side, 3, minX, maxX, pz + gateHalfGap + halfSpan, pz + halfD);
      } else {
        const segD = (halfD * 2) / 4;
        for (let i = 0; i < 4; i++) {
          pushSeg(side, i, minX, maxX, pz - halfD + i * segD, pz - halfD + (i + 1) * segD);
        }
      }
    }
  }

  return list;
}

export const NATION_WALL_SPECS: ReadonlyArray<NationWallSegmentSpec> = buildNationPerimeterWallSpecs();

export function getNationMinistryOfDefensePos(spec: NationSpec): [number, number, number] {
  const [px, , pz] = spec.palacePos;
  return [px - 68, 0.04, pz - 44];
}

export function getNationMilitaryBasePos(spec: NationSpec): [number, number, number] {
  const [px, , pz] = spec.palacePos;
  return [px + 68, 0.04, pz - 44];
}

export function getNationSecondarySamPos(spec: NationSpec): [number, number, number] {
  const [px, , pz] = spec.palacePos;
  return [px - 68, 0.04, pz + 48];
}

export function getMinInterNationGapMeters(): number {
  let minGap = Infinity;
  for (let i = 0; i < NATION_SPECS.length; i++) {
    for (let j = i + 1; j < NATION_SPECS.length; j++) {
      const a = NATION_SPECS[i].palacePos;
      const b = NATION_SPECS[j].palacePos;
      const gapX = Math.max(0, Math.abs(a[0] - b[0]) - NATION_COMPOUND_HALF_W * 2);
      const gapZ = Math.max(0, Math.abs(a[2] - b[2]) - NATION_COMPOUND_HALF_D * 2);
      minGap = Math.min(minGap, Math.hypot(gapX, gapZ));
    }
  }
  return minGap;
}

export function getMinNationToIraqGapMeters(): number {
  const iraqRegions = [IRAQ_CITY_BOUNDS, FORTIFIED_DESERT_REGION];
  let minGap = Infinity;
  for (const spec of NATION_SPECS) {
    const [px, , pz] = spec.palacePos;
    const nMinX = px - NATION_COMPOUND_HALF_W;
    const nMaxX = px + NATION_COMPOUND_HALF_W;
    const nMinZ = pz - NATION_COMPOUND_HALF_D;
    const nMaxZ = pz + NATION_COMPOUND_HALF_D;
    for (const r of iraqRegions) {
      const gapX = Math.max(0, r.minX - nMaxX, nMinX - r.maxX);
      const gapZ = Math.max(0, r.minZ - nMaxZ, nMinZ - r.maxZ);
      minGap = Math.min(minGap, Math.hypot(gapX, gapZ));
    }
  }
  return minGap;
}

export function getForeignPalaceApproachPoint(spec: NationSpec): [number, number, number] {
  const [px, , pz] = spec.palacePos;
  const gateSide = getNationGateSide(spec);
  if (gateSide === 'east') return [px + 148, 0.04, pz];
  if (gateSide === 'north') return [px, 0.04, pz - 138];
  return [px, 0.04, pz + 138];
}

/**
 * Returns deterministic obstacle-free outer-gate -> courtyard boulevard waypoints
 * so every diplomatic convoy enters the nation's open highway gate cleanly and parks
 * on the South Red-Carpet Royal Plaza facing the Presidential Palace grand portico.
 */
export function getNationConvoyWaypoints(spec: NationSpec): Array<[number, number, number]> {
  const [px, , pz] = spec.palacePos;
  const gateSide = getNationGateSide(spec);
  if (gateSide === 'east') {
    return [
      [px + 148, 0.04, pz],
      [px + 94, 0.04, pz],
      [px + 42, 0.04, pz + 44],
      spec.welcomeGatePos,
    ];
  }
  if (gateSide === 'north') {
    return [
      [px, 0.04, pz - 138],
      [px, 0.04, pz - 84],
      [px + 42, 0.04, pz - 40],
      [px + 42, 0.04, pz + 44],
      spec.welcomeGatePos,
    ];
  }
  return [
    [px, 0.04, pz + 138],
    [px, 0.04, pz + 84],
    spec.welcomeGatePos,
  ];
}

export function isInsideForeignPalace(x: number, z: number): NationId | null {
  for (const spec of NATION_SPECS) {
    const [px, , pz] = spec.palacePos;
    if (Math.abs(x - px) <= 13.4 && z >= pz - 23.4 && z <= pz - 0.2) {
      return spec.id;
    }
  }
  return null;
}

export function isNearForeignPalaceChair(x: number, z: number): NationId | null {
  for (const spec of NATION_SPECS) {
    const [px, , pz] = spec.palacePos;
    const chairZ = pz - 14.8;
    if (Math.hypot(x - px, z - chairZ) <= 4.8 && Math.abs(x - px) <= 13.4 && z >= pz - 23.4 && z <= pz + 2.0) {
      return spec.id;
    }
  }
  return null;
}

export function isInsideAnyMinistryOfDefense(x: number, z: number): 'iraq' | NationId | null {
  if (
    Math.abs(x - OUR_MINISTRY_OF_DEFENSE.cx) <= OUR_MINISTRY_OF_DEFENSE.halfW - 0.4 &&
    Math.abs(z - OUR_MINISTRY_OF_DEFENSE.cz) <= OUR_MINISTRY_OF_DEFENSE.halfD - 0.4
  ) {
    return 'iraq';
  }
  for (const spec of NATION_SPECS) {
    const [mx, , mz] = getNationMinistryOfDefensePos(spec);
    if (Math.abs(x - mx) <= 13.4 && Math.abs(z - mz) <= 10.4) {
      return spec.id;
    }
  }
  return null;
}

export function isInsideCityPalace(x: number, z: number): EmbassyId | null {
  for (const e of EMBASSY_SPECS) {
    const [px, , pz] = e.palacePosition;
    if (Math.abs(x - px) <= 8.5 && z >= pz - 8.2 && z <= pz + 3.2) {
      return e.id;
    }
  }
  return null;
}

export function isInsideCityEmbassyHall(x: number, z: number): EmbassyId | null {
  for (const e of EMBASSY_SPECS) {
    const [ex, , ez] = e.position;
    if (Math.abs(x - ex) <= 7.5 && Math.abs(z - ez) <= 5.0) {
      return e.id;
    }
  }
  return null;
}

export const TRAINING_BASE_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // North tall concrete wall left of 32m wide Desert Mega-Base North Gate (-221..-189, z=460)
  { minX: -506.8, maxX: -221.0, minZ: 458.5, maxZ: 461.8, kind: 'training_wall' },
  // North tall concrete wall right of Desert Mega-Base North Gate
  { minX: -189.0, maxX: 96.8, minZ: 458.5, maxZ: 461.8, kind: 'training_wall' },
  // West, East & South tall concrete perimeter walls enclosing the 600m x 500m (300,000 m²) Mega-Base
  { minX: -506.8, maxX: -503.2, minZ: 458.5, maxZ: 961.8, kind: 'training_wall' },
  { minX: 93.2, maxX: 96.8, minZ: 458.5, maxZ: 961.8, kind: 'training_wall' },
  { minX: -506.8, maxX: 96.8, minZ: 958.5, maxZ: 961.8, kind: 'training_wall' },
  // Desert Arsenal & Command Hangar blocks inside Mega-Base
  { minX: -468.0, maxX: -436.0, minZ: 726.0, maxZ: 758.0, kind: 'training_wall' },
  { minX: -468.0, maxX: -436.0, minZ: 794.0, maxZ: 826.0, kind: 'training_wall' },
  { minX: 36.0, maxX: 68.0, minZ: 726.0, maxZ: 758.0, kind: 'training_wall' },
  { minX: 36.0, maxX: 68.0, minZ: 794.0, maxZ: 826.0, kind: 'training_wall' },
  // Base HQ Command Block
  { minX: -226.0, maxX: -184.0, minZ: 562.0, maxZ: 580.0, kind: 'training_wall' },
];

/**
 * High reinforced Iraq National Border Walls enclosing city + desert homeland with open highway checkpoint gates.
 */
export const IRAQ_BORDER_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // North National Border Wall (z = -455, North Diplomatic Highway Gate open at x = -22..+22)
  { minX: -426.5, maxX: -22.0, minZ: -456.8, maxZ: -453.2, kind: 'our_wall' },
  { minX: 22.0, maxX: 129.5, minZ: -456.8, maxZ: -453.2, kind: 'our_wall' },
  // West National Border Wall along City (x = -425, West Diplomatic Highway Gate open at z = -258..-222)
  { minX: -426.8, maxX: -423.2, minZ: -456.8, maxZ: -258.0, kind: 'our_wall' },
  { minX: -426.8, maxX: -423.2, minZ: -222.0, maxZ: 451.5, kind: 'our_wall' },
  // Connector from City West wall to Mega-Base West wall (z = 450)
  { minX: -513.5, maxX: -423.2, minZ: 448.5, maxZ: 451.8, kind: 'our_wall' },
  // Outer Desert West & South Border Wall (x = -512, z = 970, South Gulf Highway Gate open at x = 96..129)
  { minX: -513.8, maxX: -510.2, minZ: 448.5, maxZ: 971.8, kind: 'our_wall' },
  { minX: -513.8, maxX: 96.0, minZ: 968.5, maxZ: 971.8, kind: 'our_wall' },
  // East Coastal Border Wall (x = 128, Coastal Bridge open at z = -86..-58)
  { minX: 126.2, maxX: 129.8, minZ: -456.8, maxZ: -86.0, kind: 'our_wall' },
  { minX: 126.2, maxX: 129.8, minZ: -58.0, maxZ: 968.5, kind: 'our_wall' },
];

export const CITY_AND_FOREIGN_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  ...CITY_BUILDING_SPECS.map((b) => ({
    minX: b.x - (b.w * 0.5 + 0.7),
    maxX: b.x + (b.w * 0.5 + 0.7),
    minZ: b.z - (b.d * 0.5 + 0.7),
    maxZ: b.z + (b.d * 0.5 + 0.7),
    kind: 'skyscraper' as const,
  })),
  ...RESIDENTIAL_HOUSE_SPECS.map((h) => ({
    minX: h.x - (h.w * 0.5 + 0.5),
    maxX: h.x + (h.w * 0.5 + 0.5),
    minZ: h.z - (h.d * 0.5 + 0.5),
    maxZ: h.z + (h.d * 0.5 + 0.5),
    kind: 'house' as const,
  })),
  ...MOSQUE_SPECS.map((m) => ({
    minX: m.x - (m.w * 0.5 + 0.8),
    maxX: m.x + (m.w * 0.5 + 0.8),
    minZ: m.z - (m.d * 0.5 + 0.8),
    maxZ: m.z + (m.d * 0.5 + 0.8),
    kind: 'mosque' as const,
  })),
  // Enterable City Embassies (hollow main building x ± 8, z ± 5.5 with open South doorway |dx| <= 3.0)
  ...EMBASSY_SPECS.flatMap((e) => {
    const [ex, , ez] = e.position;
    const [px, , pz] = e.palacePosition;
    return [
      // Outer Embassy Perimeter Walls
      { minX: ex - EMBASSY_FENCE_HALF_W, maxX: ex - EMBASSY_FENCE_HALF_W + 1.4, minZ: ez - EMBASSY_FENCE_HALF_D, maxZ: ez + EMBASSY_FENCE_HALF_D, kind: 'embassy' as const },
      { minX: ex + EMBASSY_FENCE_HALF_W - 1.4, maxX: ex + EMBASSY_FENCE_HALF_W, minZ: ez - EMBASSY_FENCE_HALF_D, maxZ: ez + EMBASSY_FENCE_HALF_D, kind: 'embassy' as const },
      { minX: ex - EMBASSY_FENCE_HALF_W, maxX: ex + EMBASSY_FENCE_HALF_W, minZ: ez - EMBASSY_FENCE_HALF_D, maxZ: ez - EMBASSY_FENCE_HALF_D + 1.4, kind: 'embassy' as const },
      { minX: ex - EMBASSY_FENCE_HALF_W, maxX: ex - 4.2, minZ: ez + EMBASSY_FENCE_HALF_D - 1.4, maxZ: ez + EMBASSY_FENCE_HALF_D, kind: 'embassy' as const },
      { minX: ex + 4.2, maxX: ex + EMBASSY_FENCE_HALF_W, minZ: ez + EMBASSY_FENCE_HALF_D - 1.4, maxZ: ez + EMBASSY_FENCE_HALF_D, kind: 'embassy' as const },
      // Hollow Enterable City Embassy Main Hall (South doorway |dx| <= 3.0 open)
      { minX: ex - 8.2, maxX: ex + 8.2, minZ: ez - 5.7, maxZ: ez - 4.8, kind: 'embassy' as const },
      { minX: ex - 8.2, maxX: ex - 7.3, minZ: ez - 5.7, maxZ: ez + 5.7, kind: 'embassy' as const },
      { minX: ex + 7.3, maxX: ex + 8.2, minZ: ez - 5.7, maxZ: ez + 5.7, kind: 'embassy' as const },
      { minX: ex - 8.2, maxX: ex - 3.0, minZ: ez + 4.8, maxZ: ez + 5.7, kind: 'embassy' as const },
      { minX: ex + 3.0, maxX: ex + 8.2, minZ: ez + 4.8, maxZ: ez + 5.7, kind: 'embassy' as const },
      // Enterable City Diplomatic Palace Perimeter Walls (South gate |dx| <= 4.0 open)
      { minX: px - 14.0, maxX: px - 13.0, minZ: pz - 13.5, maxZ: pz + 13.5, kind: 'palace' as const },
      { minX: px + 13.0, maxX: px + 14.0, minZ: pz - 13.5, maxZ: pz + 13.5, kind: 'palace' as const },
      { minX: px - 14.0, maxX: px + 14.0, minZ: pz - 13.5, maxZ: pz - 12.5, kind: 'palace' as const },
      { minX: px - 14.0, maxX: px - 4.0, minZ: pz + 12.5, maxZ: pz + 13.5, kind: 'palace' as const },
      { minX: px + 4.0, maxX: px + 14.0, minZ: pz + 12.5, maxZ: pz + 13.5, kind: 'palace' as const },
      // Hollow Enterable City Diplomatic Palace Main Hall (x ± 9, z: pz-8.5..pz+3.5, South doorway |dx| <= 3.0 open)
      { minX: px - 9.2, maxX: px + 9.2, minZ: pz - 8.7, maxZ: pz - 7.8, kind: 'palace_wall' as const },
      { minX: px - 9.2, maxX: px - 8.3, minZ: pz - 8.7, maxZ: pz + 3.7, kind: 'palace_wall' as const },
      { minX: px + 8.3, maxX: px + 9.2, minZ: pz - 8.7, maxZ: pz + 3.7, kind: 'palace_wall' as const },
      { minX: px - 9.2, maxX: px - 3.0, minZ: pz + 2.8, maxZ: pz + 3.7, kind: 'palace_wall' as const },
      { minX: px + 3.0, maxX: px + 9.2, minZ: pz + 2.8, maxZ: pz + 3.7, kind: 'palace_wall' as const },
    ];
  }),
  // Enterable Iraq Ministry of Defense (x: -105..-75, z: 35..57, North double doorway |dx| <= 3.4 at z = 35)
  { minX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.halfW, maxX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.halfW, minZ: OUR_MINISTRY_OF_DEFENSE.cz + OUR_MINISTRY_OF_DEFENSE.halfD - 1.0, maxZ: OUR_MINISTRY_OF_DEFENSE.cz + OUR_MINISTRY_OF_DEFENSE.halfD, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.halfW, maxX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.halfW + 1.0, minZ: OUR_MINISTRY_OF_DEFENSE.cz - OUR_MINISTRY_OF_DEFENSE.halfD, maxZ: OUR_MINISTRY_OF_DEFENSE.cz + OUR_MINISTRY_OF_DEFENSE.halfD, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.halfW - 1.0, maxX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.halfW, minZ: OUR_MINISTRY_OF_DEFENSE.cz - OUR_MINISTRY_OF_DEFENSE.halfD, maxZ: OUR_MINISTRY_OF_DEFENSE.cz + OUR_MINISTRY_OF_DEFENSE.halfD, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.halfW, maxX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.doorHalfW, minZ: OUR_MINISTRY_OF_DEFENSE.doorZ - 0.5, maxZ: OUR_MINISTRY_OF_DEFENSE.doorZ + 0.5, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.doorHalfW, maxX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.halfW, minZ: OUR_MINISTRY_OF_DEFENSE.doorZ - 0.5, maxZ: OUR_MINISTRY_OF_DEFENSE.doorZ + 0.5, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx - 2.3, maxX: OUR_MINISTRY_OF_DEFENSE.cx + 2.3, minZ: OUR_MINISTRY_OF_DEFENSE.cz - 1.4, maxZ: OUR_MINISTRY_OF_DEFENSE.cz + 1.4, kind: 'our_wall' as const },
  ...TRAINING_BASE_WALL_OBSTACLES,
  { minX: -110.5, maxX: -93.5, minZ: -64, maxZ: -49, kind: 'infra' },
  { minX: 67.5, maxX: 80.5, minZ: -172.5, maxZ: -159.5, kind: 'infra' },
  { minX: -111.5, maxX: -96.5, minZ: -159, maxZ: -145, kind: 'infra' },
  // Strategic SAM battery & HQ Air-Defense pads
  { minX: -40.5, maxX: -35.5, minZ: -31.0, maxZ: -25.0, kind: 'infra' },
  { minX: 35.5, maxX: 40.5, minZ: -31.0, maxZ: -25.0, kind: 'infra' },
  { minX: -70.5, maxX: -65.5, minZ: -31.0, maxZ: -25.0, kind: 'infra' },
  { minX: 53.5, maxX: 58.5, minZ: -31.0, maxZ: -25.0, kind: 'infra' },
  { minX: -28.5, maxX: -23.5, minZ: 21.5, maxZ: 26.5, kind: 'infra' },
  { minX: 23.5, maxX: 28.5, minZ: 21.5, maxZ: 26.5, kind: 'infra' },
  // Hollow Enterable Foreign Presidential Palaces, Ministries of Defense & Military Base Bunkers
  ...NATION_SPECS.flatMap((n) => {
    const [px, , pz] = n.palacePos;
    const [mx, , mz] = getNationMinistryOfDefensePos(n);
    const [bx, , bz] = getNationMilitaryBasePos(n);
    const boxes: ObstacleBox[] = [
      // Foreign Presidential Palace (28m x 24m hollow hall: x ± 14, z: pz-24..pz, South doorway |dx| <= 4.0)
      { minX: px - 14.2, maxX: px + 14.2, minZ: pz - 24.2, maxZ: pz - 23.0, kind: 'palace_wall' },
      { minX: px - 14.2, maxX: px - 13.0, minZ: pz - 24.2, maxZ: pz + 0.2, kind: 'palace_wall' },
      { minX: px + 13.0, maxX: px + 14.2, minZ: pz - 24.2, maxZ: pz + 0.2, kind: 'palace_wall' },
      { minX: px - 14.2, maxX: px - 4.0, minZ: pz - 1.1, maxZ: pz + 0.2, kind: 'palace_wall' },
      { minX: px + 4.0, maxX: px + 14.2, minZ: pz - 1.1, maxZ: pz + 0.2, kind: 'palace_wall' },
      // Presidential Executive Desk inside Hall
      { minX: px - 2.3, maxX: px + 2.3, minZ: pz - 18.4, maxZ: pz - 16.8, kind: 'palace_wall' },
      // Flanking Ceremonial Wings on Modern Luxury Palaces
      ...(n.tier === 'luxury_modern'
        ? [
            { minX: px - 23.2, maxX: px - 14.2, minZ: pz - 13.5, maxZ: pz - 1.0, kind: 'palace_wall' as const },
            { minX: px + 14.2, maxX: px + 23.2, minZ: pz - 13.5, maxZ: pz - 1.0, kind: 'palace_wall' as const },
          ]
        : []),
      // Enterable Foreign Ministry of Defense (28m x 22m, South double blast door |dx| <= 3.6 at z = mz + 11)
      { minX: mx - 14.0, maxX: mx + 14.0, minZ: mz - 11.0, maxZ: mz - 9.9, kind: 'infra' },
      { minX: mx - 14.0, maxX: mx - 12.9, minZ: mz - 11.0, maxZ: mz + 11.0, kind: 'infra' },
      { minX: mx + 12.9, maxX: mx + 14.0, minZ: mz - 11.0, maxZ: mz + 11.0, kind: 'infra' },
      { minX: mx - 14.0, maxX: mx - 3.6, minZ: mz + 9.9, maxZ: mz + 11.0, kind: 'infra' },
      { minX: mx + 3.6, maxX: mx + 14.0, minZ: mz + 9.9, maxZ: mz + 11.0, kind: 'infra' },
      { minX: mx - 2.2, maxX: mx + 2.2, minZ: mz - 1.5, maxZ: mz + 1.5, kind: 'infra' },
      // Enterable Foreign Military Base Command Bunker (16m x 12m, South doorway |dx| <= 3.0 at z = bz + 6)
      { minX: bx - 8.0, maxX: bx + 8.0, minZ: bz - 6.0, maxZ: bz - 5.0, kind: 'infra' },
      { minX: bx - 8.0, maxX: bx - 7.0, minZ: bz - 6.0, maxZ: bz + 6.0, kind: 'infra' },
      { minX: bx + 7.0, maxX: bx + 8.0, minZ: bz - 6.0, maxZ: bz + 6.0, kind: 'infra' },
      { minX: bx - 8.0, maxX: bx - 3.0, minZ: bz + 5.0, maxZ: bz + 6.0, kind: 'infra' },
      { minX: bx + 3.0, maxX: bx + 8.0, minZ: bz + 5.0, maxZ: bz + 6.0, kind: 'infra' },
      // Arsenal Munitions Hangars flanking Command Bunker
      { minX: bx - 17.5, maxX: bx - 10.5, minZ: bz - 6.0, maxZ: bz + 7.0, kind: 'infra' },
      { minX: bx + 10.5, maxX: bx + 17.5, minZ: bz - 6.0, maxZ: bz + 7.0, kind: 'infra' },
    ];
    return boxes;
  }),
];

// Doorway-gapped exterior & interior walls for Our Intelligence Wing + Private HQ Office
export const HQ_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // Front marble walls leaving central x=-3.8..+3.8 double-doorway wide open
  { minX: -13.9, maxX: -3.9, minZ: 11.1, maxZ: 11.9, kind: 'our_wall' },
  { minX: 3.9, maxX: 13.9, minZ: 11.1, maxZ: 11.9, kind: 'our_wall' },
  // West & East perimeter walls along both Intel & Private HQ wings
  { minX: -13.9, maxX: -13.1, minZ: 11.1, maxZ: 37.9, kind: 'our_wall' },
  { minX: 13.1, maxX: 13.9, minZ: 11.1, maxZ: 37.9, kind: 'our_wall' },
  // Partition wall at z=26.0 leaving central x=-2.1..+2.1 HQ doorway open
  { minX: -13.6, maxX: -2.2, minZ: 25.6, maxZ: 26.4, kind: 'our_wall' },
  { minX: 2.2, maxX: 13.6, minZ: 25.6, maxZ: 26.4, kind: 'our_wall' },
  // South marble wall behind Commander-in-Chief crest
  { minX: -13.9, maxX: 13.9, minZ: 37.1, maxZ: 37.9, kind: 'our_wall' },
];

export const PARADE_PERIMETER = {
  minX: -288,
  maxX: -122,
  minZ: 626,
  maxZ: 728,
  wallHeight: 4.8,
  wallThick: 1.6,
  gateHalfGap: 9.0,
} as const;

export interface ParadeGateSpec {
  id: 'north' | 'south' | 'west' | 'east';
  cx: number;
  cz: number;
  axis: 'x' | 'z';
  halfGap: number;
}

export const PARADE_GATE_SPECS: ReadonlyArray<ParadeGateSpec> = [
  { id: 'north', cx: -205, cz: PARADE_PERIMETER.minZ, axis: 'x', halfGap: PARADE_PERIMETER.gateHalfGap },
  { id: 'south', cx: -205, cz: PARADE_PERIMETER.maxZ, axis: 'x', halfGap: PARADE_PERIMETER.gateHalfGap },
  { id: 'west', cx: PARADE_PERIMETER.minX, cz: 682, axis: 'z', halfGap: PARADE_PERIMETER.gateHalfGap },
  { id: 'east', cx: PARADE_PERIMETER.maxX, cz: 682, axis: 'z', halfGap: PARADE_PERIMETER.gateHalfGap },
];

export const PARADE_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // North Parade Wall (gap at x = -214..-196 for North Gate)
  { minX: PARADE_PERIMETER.minX, maxX: -205 - PARADE_PERIMETER.gateHalfGap, minZ: PARADE_PERIMETER.minZ - 0.9, maxZ: PARADE_PERIMETER.minZ + 0.9, kind: 'training_wall' },
  { minX: -205 + PARADE_PERIMETER.gateHalfGap, maxX: PARADE_PERIMETER.maxX, minZ: PARADE_PERIMETER.minZ - 0.9, maxZ: PARADE_PERIMETER.minZ + 0.9, kind: 'training_wall' },
  // South Parade Wall (gap at x = -214..-196 for South Gate)
  { minX: PARADE_PERIMETER.minX, maxX: -205 - PARADE_PERIMETER.gateHalfGap, minZ: PARADE_PERIMETER.maxZ - 0.9, maxZ: PARADE_PERIMETER.maxZ + 0.9, kind: 'training_wall' },
  { minX: -205 + PARADE_PERIMETER.gateHalfGap, maxX: PARADE_PERIMETER.maxX, minZ: PARADE_PERIMETER.maxZ - 0.9, maxZ: PARADE_PERIMETER.maxZ + 0.9, kind: 'training_wall' },
  // West Parade Wall (gap at z = 673..691 for West Gate)
  { minX: PARADE_PERIMETER.minX - 0.9, maxX: PARADE_PERIMETER.minX + 0.9, minZ: PARADE_PERIMETER.minZ, maxZ: 682 - PARADE_PERIMETER.gateHalfGap, kind: 'training_wall' },
  { minX: PARADE_PERIMETER.minX - 0.9, maxX: PARADE_PERIMETER.minX + 0.9, minZ: 682 + PARADE_PERIMETER.gateHalfGap, maxZ: PARADE_PERIMETER.maxZ, kind: 'training_wall' },
  // East Parade Wall (gap at z = 673..691 for East Gate)
  { minX: PARADE_PERIMETER.maxX - 0.9, maxX: PARADE_PERIMETER.maxX + 0.9, minZ: PARADE_PERIMETER.minZ, maxZ: 682 - PARADE_PERIMETER.gateHalfGap, kind: 'training_wall' },
  { minX: PARADE_PERIMETER.maxX - 0.9, maxX: PARADE_PERIMETER.maxX + 0.9, minZ: 682 + PARADE_PERIMETER.gateHalfGap, maxZ: PARADE_PERIMETER.maxZ, kind: 'training_wall' },
];

export const WORLD_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  ...CITY_AND_FOREIGN_OBSTACLES,
  ...HQ_WALL_OBSTACLES,
  ...IRAQ_BORDER_WALL_OBSTACLES,
  ...PARADE_WALL_OBSTACLES,
];

export const PLAYER_JET_ORDER: PlayerJetType[] = ['stealth_jet', 'ru_jet'];

export const PLAYER_JET_CONFIGS: Record<PlayerJetType, PlayerJetConfig> = {
  stealth_jet: {
    id: 'stealth_jet',
    labelShort: 'شبح',
    codeName: 'F-35 / F-22',
    cruiseSpeed: 68,
    turnRate: 2.0,
    cannonDamage: 36,
    cannonCooldown: 0.08,
    missileDamage: 180,
    missileSpeed: 235,
  },
  ru_jet: {
    id: 'ru_jet',
    labelShort: 'روسية',
    codeName: 'Su-57 / Su-35',
    cruiseSpeed: 65,
    turnRate: 2.15,
    cannonDamage: 40,
    cannonCooldown: 0.09,
    missileDamage: 190,
    missileSpeed: 225,
  },
};

export const WEAPON_ORDER: WeaponType[] = [
  'rifle',
  'manpads',
  'heavy_aa',
  'patriot',
  'thaad',
  's400',
  'hq9',
  'laser',
  'hypersonic',
];

export const ENEMY_CONFIGS: Record<EnemyType, EnemyArchetypeConfig> = {
  drone: {
    type: 'drone',
    codeName: 'UAV-136',
    maxHp: 55,
    speed: 25,
    minAltitude: 22,
    maxAltitude: 46,
    rcs: 0.72,
    rewardCredits: 115,
    rewardScore: 150,
    baseDamage: 5,
    attackCooldown: 6.2,
    windupDuration: 0.75,
  },
  helicopter: {
    type: 'helicopter',
    codeName: 'Mi-28N',
    maxHp: 100,
    speed: 19,
    minAltitude: 20,
    maxAltitude: 38,
    rcs: 1.0,
    rewardCredits: 175,
    rewardScore: 240,
    baseDamage: 7,
    attackCooldown: 5.8,
    windupDuration: 0.8,
  },
  fighter: {
    type: 'fighter',
    codeName: 'Su-35 / F-16',
    maxHp: 145,
    speed: 44,
    minAltitude: 46,
    maxAltitude: 96,
    rcs: 0.85,
    rewardCredits: 265,
    rewardScore: 420,
    baseDamage: 9,
    attackCooldown: 5.2,
    windupDuration: 0.75,
  },
  stealth: {
    type: 'stealth',
    codeName: 'Stealth',
    maxHp: 190,
    speed: 40,
    minAltitude: 58,
    maxAltitude: 112,
    rcs: 0.22,
    rewardCredits: 430,
    rewardScore: 720,
    baseDamage: 12,
    attackCooldown: 5.4,
    windupDuration: 0.8,
  },
  bomber: {
    type: 'bomber',
    codeName: 'Tu-160 / B-2',
    maxHp: 320,
    speed: 28,
    minAltitude: 88,
    maxAltitude: 132,
    rcs: 0.68,
    rewardCredits: 620,
    rewardScore: 1050,
    baseDamage: 16,
    attackCooldown: 7.4,
    windupDuration: 1.0,
  },
};

export function createInitialEmbassies(): EmbassyStatus[] {
  return EMBASSY_SPECS.map((s) => ({
    id: s.id,
    code: s.code,
    atWar: false,
    hp: s.maxHp,
    maxHp: s.maxHp,
    palaceHp: s.palaceMaxHp,
    palaceMaxHp: s.palaceMaxHp,
  }));
}

export function createInitialInfrastructure(): InfraStatus[] {
  return INFRA_SPECS.map((s) => ({
    id: s.id,
    destroyed: false,
    hp: s.maxHp,
    maxHp: s.maxHp,
  }));
}

export function createInitialUpgrades(): UpgradeState {
  return {
    closeInLevel: 1,
    usLevel: 1,
    ruLevel: 1,
    cnLevel: 1,
    radarLevel: 1,
    forcesLevel: 1,
  };
}

/**
 * Pure diplomacy rule: Peace holds until player attacks an embassy OR its adjacent presidential palace
 * (or launches a nuclear strike).
 */
export function applyEmbassyAttack(
  embassies: EmbassyStatus[],
  embassyId: EmbassyId,
  damage: number,
  targetKind: 'embassy' | 'palace' = 'embassy',
): {
  nextEmbassies: EmbassyStatus[];
  newlyDeclaredWar: boolean;
  anyWarDeclared: boolean;
} {
  let newlyDeclaredWar = false;
  const nextEmbassies = embassies.map((e) => {
    if (e.id !== embassyId) return e;
    if (!e.atWar) newlyDeclaredWar = true;
    const dmg = Math.max(0, damage);
    return {
      ...e,
      atWar: true,
      hp: targetKind === 'embassy' ? Math.max(0, Math.round(e.hp - dmg)) : e.hp,
      palaceHp: targetKind === 'palace' ? Math.max(0, Math.round(e.palaceHp - dmg)) : e.palaceHp,
    };
  });
  return {
    nextEmbassies,
    newlyDeclaredWar,
    anyWarDeclared: nextEmbassies.some((e) => e.atWar),
  };
}

export function applyInfraDamage(
  infra: InfraStatus[],
  infraId: InfraId,
  damage: number,
): {
  nextInfra: InfraStatus[];
  justDestroyed: boolean;
} {
  let justDestroyed = false;
  const nextInfra = infra.map((item) => {
    if (item.id !== infraId || item.destroyed) return item;
    const nextHp = Math.max(0, Math.round(item.hp - Math.max(0, damage)));
    const destroyed = nextHp <= 0;
    if (destroyed) justDestroyed = true;
    return { ...item, hp: nextHp, destroyed };
  });
  return { nextInfra, justDestroyed };
}

/**
 * Tactical modifiers driven by Infrastructure status + Weather + Time of Day
 */
export function getEnvironmentTacticalModifiers(params: {
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  infra: InfraStatus[];
  ewJamActive: boolean;
}): {
  cityLightsOn: boolean;
  visibilityFactor: number;
  radarRangeFactor: number;
  enemyAccuracyFactor: number;
  enemyRespawnDelayMult: number;
} {
  const powerDown = params.infra.some((i) => i.id === 'power_plant' && i.destroyed);
  const commsDown = params.infra.some((i) => i.id === 'comms_radar' && i.destroyed);
  const fuelDown = params.infra.some((i) => i.id === 'fuel_depot' && i.destroyed);
  const bridgeDown = params.infra.some((i) => i.id === 'coastal_bridge' && i.destroyed);

  const cityLightsOn = (params.timeOfDay === 'night' || params.timeOfDay === 'sunset') && !powerDown;

  let visibilityFactor = 1.0;
  if (params.timeOfDay === 'night') visibilityFactor *= 0.72;
  else if (params.timeOfDay === 'sunset') visibilityFactor *= 0.88;

  if (params.weather === 'fog') visibilityFactor *= 0.65;
  else if (params.weather === 'rain') visibilityFactor *= 0.82;
  else if (params.weather === 'storm') visibilityFactor *= 0.68;

  let radarRangeFactor = 1.0;
  if (params.weather === 'storm') radarRangeFactor *= 0.84;
  else if (params.weather === 'rain') radarRangeFactor *= 0.92;

  let enemyAccuracyFactor = 1.0;
  if (commsDown) enemyAccuracyFactor *= 0.58;
  if (params.ewJamActive) enemyAccuracyFactor *= 0.25;
  if (params.weather === 'storm' || params.weather === 'fog') enemyAccuracyFactor *= 0.8;

  let enemyRespawnDelayMult = 1.0;
  if (fuelDown) enemyRespawnDelayMult *= 1.45;
  if (bridgeDown) enemyRespawnDelayMult *= 1.25;

  return {
    cityLightsOn,
    visibilityFactor,
    radarRangeFactor,
    enemyAccuracyFactor,
    enemyRespawnDelayMult,
  };
}

/**
 * Logical bounded escalation budget based on how many embassies are at war.
 * Scales smoothly up to 60 enemy soldiers when war is declared.
 */
export function getHostileForceCap(warEmbassyCount: number): {
  maxAircraft: number;
  maxSoldiers: number;
  maxArmor: number;
} {
  if (warEmbassyCount <= 0) {
    return { maxAircraft: 0, maxSoldiers: 0, maxArmor: 0 };
  }
  return {
    maxAircraft: Math.min(7, 2 + warEmbassyCount * 2),
    maxSoldiers: Math.min(MAX_ENEMY_SOLDIERS, warEmbassyCount * 24),
    maxArmor: Math.min(4, warEmbassyCount + 1),
  };
}

/**
 * Escalating war wave pacing: scales enemy aircraft, 60 hostile ground troops,
 * MLRS missile salvo sizes, and spawn cadence cleanly based on war embassies + battle duration.
 */
export function computeWarWaveConfig(
  warEmbassyCount: number,
  warElapsedSec: number,
): {
  waveLevel: number;
  maxAircraft: number;
  maxSoldiers: number;
  maxArmor: number;
  enemyMlrsCooldown: number;
  missileSalvoCount: number;
  aircraftAttackMult: number;
} {
  if (warEmbassyCount <= 0) {
    return {
      waveLevel: 0,
      maxAircraft: 0,
      maxSoldiers: 0,
      maxArmor: 0,
      enemyMlrsCooldown: 99,
      missileSalvoCount: 0,
      aircraftAttackMult: 1,
    };
  }
  const waveLevel = Math.min(5, warEmbassyCount + Math.floor(Math.max(0, warElapsedSec) / 28));
  const baseCap = getHostileForceCap(warEmbassyCount);
  return {
    waveLevel,
    maxAircraft: Math.min(9, baseCap.maxAircraft + Math.floor((waveLevel - 1) / 2)),
    maxSoldiers: MAX_ENEMY_SOLDIERS,
    maxArmor: Math.min(6, baseCap.maxArmor + Math.floor(waveLevel / 3)),
    enemyMlrsCooldown: Math.max(3.4, 7.2 - waveLevel * 0.75),
    missileSalvoCount: Math.min(5, 2 + Math.floor(waveLevel / 2)),
    aircraftAttackMult: Math.max(0.55, 1.0 - (waveLevel - 1) * 0.09),
  };
}

/**
 * Pure check identifying dedicated Air-Defense SAM systems that must launch vertically into
 * high altitude above all buildings and never strike streets or houses.
 */
export function isAirDefenseSamWeapon(weapon: WeaponType): boolean {
  return (
    weapon === 'patriot' ||
    weapon === 'thaad' ||
    weapon === 's400' ||
    weapon === 'hq9' ||
    weapon === 'hypersonic'
  );
}

/**
 * Pure sky-arcing flight kinematics for SAM interceptors:
 * 1. Climbs steeply upward until clearing rooftops (y >= minSkyFloor) & climbTimer finishes.
 * 2. Steers toward an active airborne target (enemy aircraft or incoming hostile missile).
 * 3. Never dives below minSkyFloor (22m) and safely self-detonates at high altitude if no aerial target exists.
 */
export function computeSamFlightStep(params: {
  pos: { x: number; y: number; z: number };
  vel: { x: number; y: number; z: number };
  targetSpeed: number;
  turnRate: number;
  climbTimer: number;
  dt: number;
  aerialTarget: { x: number; y: number; z: number } | null;
  minSkyFloor?: number;
}): {
  pos: { x: number; y: number; z: number };
  vel: { x: number; y: number; z: number };
  climbTimer: number;
  shouldAirburst: boolean;
} {
  const { pos, vel, targetSpeed, turnRate, dt, aerialTarget, minSkyFloor = 22 } = params;
  const climbTimer = Math.max(0, params.climbTimer - dt);

  // Phase 1: Vertical climb clear above all rooftops & skyscrapers
  if (climbTimer > 0 || pos.y < minSkyFloor) {
    const upSpeed = Math.max(38, targetSpeed * 0.42);
    const nvx = vel.x * Math.max(0, 1 - dt * 2.5);
    const nvy = Math.max(upSpeed, vel.y);
    const nvz = vel.z * Math.max(0, 1 - dt * 2.5);
    return {
      pos: {
        x: pos.x + nvx * dt,
        y: pos.y + nvy * dt,
        z: pos.z + nvz * dt,
      },
      vel: { x: nvx, y: nvy, z: nvz },
      climbTimer,
      shouldAirburst: false,
    };
  }

  // Phase 2: No airborne target remaining -> safe high-altitude airburst (never dive into city)
  if (!aerialTarget) {
    return {
      pos: {
        x: pos.x + vel.x * dt,
        y: pos.y + Math.max(8, vel.y) * dt,
        z: pos.z + vel.z * dt,
      },
      vel: { x: vel.x, y: Math.max(8, vel.y), z: vel.z },
      climbTimer: 0,
      shouldAirburst: true,
    };
  }

  // Phase 3: High-altitude interception steer toward airborne target, clamping target Y >= minSkyFloor
  const tx = aerialTarget.x - pos.x;
  const ty = Math.max(minSkyFloor, aerialTarget.y) - pos.y;
  const tz = aerialTarget.z - pos.z;
  const len = Math.hypot(tx, ty, tz) || 1;
  const desX = (tx / len) * targetSpeed;
  const desY = (ty / len) * targetSpeed;
  const desZ = (tz / len) * targetSpeed;

  const alpha = Math.min(1, turnRate * dt);
  let nvx = vel.x + (desX - vel.x) * alpha;
  let nvy = vel.y + (desY - vel.y) * alpha;
  let nvz = vel.z + (desZ - vel.z) * alpha;

  // Hard floor safety: never dive below minSkyFloor once airborne
  if (pos.y <= minSkyFloor + 4 && nvy < 0) {
    nvy = Math.max(4, Math.abs(nvy) * 0.35);
  }
  const nLen = Math.hypot(nvx, nvy, nvz) || 1;
  nvx = (nvx / nLen) * targetSpeed;
  nvy = (nvy / nLen) * targetSpeed;
  nvz = (nvz / nLen) * targetSpeed;

  return {
    pos: {
      x: pos.x + nvx * dt,
      y: Math.max(minSkyFloor, pos.y + nvy * dt),
      z: pos.z + nvz * dt,
    },
    vel: { x: nvx, y: nvy, z: nvz },
    climbTimer: 0,
    shouldAirburst: false,
  };
}

/**
 * Resolves circle vs world-building AABB collisions cleanly across multiple passes
 * so soldiers, tanks, Humvees, MLRS, and player movement never clip into buildings or perimeter walls.
 */
export function resolveCircleObstacleCollision(
  x: number,
  z: number,
  radius: number,
  obstacles: ReadonlyArray<ObstacleBox> = WORLD_OBSTACLES,
): { x: number; z: number; collided: boolean } {
  let rx = x;
  let rz = z;
  let collided = false;

  const overlapsAny = (cx: number, cz: number): boolean => {
    for (let j = 0; j < obstacles.length; j++) {
      const b = obstacles[j];
      const kx = Math.max(b.minX, Math.min(cx, b.maxX));
      const kz = Math.max(b.minZ, Math.min(cz, b.maxZ));
      const dx = cx - kx;
      const dz = cz - kz;
      if (dx * dx + dz * dz < radius * radius) return true;
    }
    return false;
  };

  for (let pass = 0; pass < 5; pass++) {
    let movedThisPass = false;
    for (let i = 0; i < obstacles.length; i++) {
      const box = obstacles[i];
      const closestX = Math.max(box.minX, Math.min(rx, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(rz, box.maxZ));
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        collided = true;
        movedThisPass = true;
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist + 0.03;
          rx += (dx / dist) * push;
          rz += (dz / dist) * push;
        } else {
          const candidates = [
            { cx: box.minX - radius - 0.04, cz: rz, pen: Math.abs(rx - box.minX) },
            { cx: box.maxX + radius + 0.04, cz: rz, pen: Math.abs(box.maxX - rx) },
            { cx: rx, cz: box.minZ - radius - 0.04, pen: Math.abs(rz - box.minZ) },
            { cx: rx, cz: box.maxZ + radius + 0.04, pen: Math.abs(box.maxZ - rz) },
          ].sort((a, b) => a.pen - b.pen);

          const clearExit = candidates.find((c) => !overlapsAny(c.cx, c.cz)) ?? candidates[0];
          rx = clearExit.cx;
          rz = clearExit.cz;
        }
      }
    }
    if (!movedThisPass) break;
  }

  if (overlapsAny(rx, rz)) {
    for (let ring = 2; ring <= 18; ring += 2) {
      let escaped = false;
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        const cx = rx + Math.cos(ang) * ring;
        const cz = rz + Math.sin(ang) * ring;
        if (!overlapsAny(cx, cz)) {
          rx = cx;
          rz = cz;
          escaped = true;
          break;
        }
      }
      if (escaped) break;
    }
  }

  return { x: rx, z: rz, collided };
}

/**
 * Smart obstacle-avoiding ground movement step: dual-probe steering fan around
 * houses, mosques, skyscrapers, embassies, palaces, and fortified walls along open streets.
 */
export function computeObstacleAwareStep(params: {
  x: number;
  z: number;
  destX: number;
  destZ: number;
  speed: number;
  dt: number;
  radius: number;
  obstacles?: ReadonlyArray<ObstacleBox>;
}): { x: number; z: number; dirX: number; dirZ: number; moved: boolean } {
  const { x, z, destX, destZ, speed, dt, radius, obstacles = WORLD_OBSTACLES } = params;
  const toX = destX - x;
  const toZ = destZ - z;
  const dist = Math.hypot(toX, toZ);
  if (dist < 0.05 || speed <= 0 || dt <= 0) {
    const safe = resolveCircleObstacleCollision(x, z, radius, obstacles);
    return { x: safe.x, z: safe.z, dirX: 0, dirZ: 0, moved: false };
  }

  const baseDx = toX / dist;
  const baseDz = toZ / dist;
  const stepLen = Math.min(dist, speed * dt);
  const nearProbe = Math.max(stepLen * 1.4, radius + 1.2);
  const farProbe = Math.max(stepLen * 2.6, radius + 2.8);

  const candidateAngles = [0, 0.55, -0.55, 1.05, -1.05, 1.55, -1.55, 2.15, -2.15];
  let chosenDx = baseDx;
  let chosenDz = baseDz;
  let foundClear = false;

  for (const ang of candidateAngles) {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const cdx = baseDx * c - baseDz * s;
    const cdz = baseDx * s + baseDz * c;
    const nearCheck = resolveCircleObstacleCollision(
      x + cdx * nearProbe,
      z + cdz * nearProbe,
      radius,
      obstacles,
    );
    if (!nearCheck.collided) {
      const farCheck = resolveCircleObstacleCollision(
        x + cdx * farProbe,
        z + cdz * farProbe,
        radius,
        obstacles,
      );
      if (!farCheck.collided) {
        chosenDx = cdx;
        chosenDz = cdz;
        foundClear = true;
        break;
      }
    }
  }

  if (!foundClear) {
    for (const ang of candidateAngles) {
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      const cdx = baseDx * c - baseDz * s;
      const cdz = baseDx * s + baseDz * c;
      const nearCheck = resolveCircleObstacleCollision(
        x + cdx * nearProbe,
        z + cdz * nearProbe,
        radius,
        obstacles,
      );
      if (!nearCheck.collided) {
        chosenDx = cdx;
        chosenDz = cdz;
        foundClear = true;
        break;
      }
    }
  }

  const moveScalar = foundClear ? stepLen : stepLen * 0.45;
  const rawX = x + chosenDx * moveScalar;
  const rawZ = z + chosenDz * moveScalar;
  const resolved = resolveCircleObstacleCollision(rawX, rawZ, radius, obstacles);
  return {
    x: resolved.x,
    z: resolved.z,
    dirX: chosenDx,
    dirZ: chosenDz,
    moved: Math.hypot(resolved.x - x, resolved.z - z) > 1e-4,
  };
}

export function isInsideOurEmbassy(x: number, z: number): boolean {
  return (
    x >= OUR_HQ_COMPLEX.minX &&
    x <= OUR_HQ_COMPLEX.maxX &&
    z >= OUR_HQ_COMPLEX.intelMinZ &&
    z <= OUR_HQ_COMPLEX.hqMaxZ
  );
}

export function isNearIntelConsole(x: number, z: number): boolean {
  return x >= -9.0 && x <= 9.0 && z >= 14.5 && z <= 25.5;
}

export function isNearHqDesk(x: number, z: number): boolean {
  return x >= -7.5 && x <= 7.5 && z >= 26.8 && z <= 36.6;
}

/**
 * Pure elevation surface query for walkable roofs, exterior stair ramps, watchtowers,
 * bunker tops, and interior embassy/HQ floors.
 * Respects currentFootY so ground units walk inside Our Embassy & Private HQ without snapping onto the roof,
 * while climbing the exterior staircase smoothly reaches the rooftop vantage deck (6.55m).
 */
export function getWalkableElevationAt(x: number, z: number, currentFootY = 0): number {
  let maxElev = 0;

  // 1. Watchtowers + wide inclined ramps (West x=-22, East x=+22)
  for (const wt of CLIMBABLE_WATCHTOWERS) {
    if (Math.abs(x - wt.centerX) <= wt.halfW) {
      if (z >= wt.rampStartZ && z <= wt.rampEndZ) {
        const t = (z - wt.rampStartZ) / (wt.rampEndZ - wt.rampStartZ);
        maxElev = Math.max(maxElev, t * wt.deckHeight);
      } else if (z > wt.rampEndZ && z <= wt.deckEndZ) {
        maxElev = Math.max(maxElev, wt.deckHeight);
      }
    }
  }

  // 2. Our Embassy Exterior Staircase/Ramp on the East wall (x = 13.6..18.4, z = 12.0..28.5)
  if (x >= 13.6 && x <= 18.4 && z >= 12.0 && z <= 28.5) {
    const t = Math.min(1, Math.max(0, (z - 12.0) / (26.5 - 12.0)));
    maxElev = Math.max(maxElev, t * OUR_HQ_COMPLEX.roofY);
  }

  // 3. Our Embassy + Private HQ Interior Floor (y = 0.25) vs Rooftop Vantage Deck (y = 6.55)
  if (x >= -14.2 && x <= 14.2 && z >= 11.0 && z <= 38.0) {
    if (currentFootY >= 3.4) {
      maxElev = Math.max(maxElev, OUR_HQ_COMPLEX.roofY);
    } else if (x >= -13.5 && x <= 13.5 && z >= 11.5 && z <= 37.5) {
      maxElev = Math.max(maxElev, 0.25);
    }
  }

  // 3b. Foreign Presidential Palaces, Ministries of Defense & City Diplomatic Palaces/Embassies Interior Floors
  if (currentFootY < 2.5) {
    if (isInsideForeignPalace(x, z) !== null) {
      maxElev = Math.max(maxElev, 0.24);
    } else if (isInsideAnyMinistryOfDefense(x, z) !== null) {
      maxElev = Math.max(maxElev, 0.24);
    } else if (isInsideCityPalace(x, z) !== null || isInsideCityEmbassyHall(x, z) !== null) {
      maxElev = Math.max(maxElev, 0.22);
    }
  }

  // 4. Forward Tactical Command Concrete Platforms (Hesco sniper berms at x = ±9.2, z = -22..-16)
  for (const sideX of [-9.2, 9.2]) {
    if (Math.abs(x - sideX) <= 2.3) {
      if (z >= -16.0 && z <= -12.5) {
        const t = (-12.5 - z) / 3.5;
        maxElev = Math.max(maxElev, t * 2.2);
      } else if (z >= -21.5 && z < -16.0) {
        maxElev = Math.max(maxElev, 2.2);
      }
    }
  }

  // 5. Grand Military Parade VIP Reviewing Stand + Side Access Ramps (x = -223..-187, z = 630.5..641.5)
  if (Math.abs(z - PARADE_PLAZA.standZ) <= PARADE_PLAZA.standDepth * 0.5 + 0.4) {
    const dxStand = Math.abs(x - PARADE_PLAZA.centerX);
    const halfStandW = PARADE_PLAZA.standWidth * 0.5;
    if (dxStand <= halfStandW) {
      maxElev = Math.max(maxElev, PARADE_PLAZA.standHeight);
    } else if (Math.abs(z - PARADE_PLAZA.standZ) <= 2.4) {
      const distFromEdge = dxStand - halfStandW;
      if (distFromEdge > 0 && distFromEdge <= 7.2) {
        maxElev = Math.max(maxElev, (1 - distFromEdge / 7.2) * PARADE_PLAZA.standHeight);
      }
    }
  }

  return maxElev;
}

export function isInsideCityEmbassy(x: number, z: number): EmbassyId | null {
  for (const spec of EMBASSY_SPECS) {
    const cx = spec.position[0];
    const cz = spec.position[2];
    if (
      Math.abs(x - cx) <= EMBASSY_FENCE_HALF_W &&
      Math.abs(z - cz) <= EMBASSY_FENCE_HALF_D
    ) {
      return spec.id;
    }
  }
  return null;
}

/**
 * Checks outer fence collision while keeping the wide front gate (+Z, |dx| <= 4.0) open
 * so players and soldiers can enter, secure, or storm any embassy in the city.
 */
export function checkElectricFenceCollision(
  x: number,
  z: number,
  pad = 0.85,
): {
  blocked: boolean;
  embassyId: EmbassyId | null;
  safeX: number;
  safeZ: number;
} {
  for (const spec of EMBASSY_SPECS) {
    const cx = spec.position[0];
    const cz = spec.position[2];
    const hw = EMBASSY_FENCE_HALF_W + pad;
    const hd = EMBASSY_FENCE_HALF_D + pad;
    const dx = x - cx;
    const dz = z - cz;
    // Open front diplomatic gate + interior courtyard remain freely walkable
    if (Math.abs(dx) <= 4.0 && dz >= -EMBASSY_FENCE_HALF_D + 1.5 && dz <= hd + 0.5) {
      continue;
    }
    if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
      const innerClear =
        Math.abs(dx) < EMBASSY_FENCE_HALF_W - 1.6 &&
        Math.abs(dz) < EMBASSY_FENCE_HALF_D - 1.6;
      if (innerClear) continue;
      const penX = hw - Math.abs(dx);
      const penZ = hd - Math.abs(dz);
      if (penX < penZ) {
        return {
          blocked: true,
          embassyId: spec.id,
          safeX: cx + (dx >= 0 ? hw : -hw),
          safeZ: z,
        };
      }
      return {
        blocked: true,
        embassyId: spec.id,
        safeX: x,
        safeZ: cz + (dz >= 0 ? hd : -hd),
      };
    }
  }
  return { blocked: false, embassyId: null, safeX: x, safeZ: z };
}

/**
 * Computes distance-attenuated nuclear blast damage around the player-selected ground impact point.
 */
export function computeNukeSplashDamage(
  impactX: number,
  impactZ: number,
  targetX: number,
  targetZ: number,
  blastRadius = NUKE_BLAST_RADIUS,
  centerDamage = 650,
): number {
  const dist = Math.hypot(targetX - impactX, targetZ - impactZ);
  if (dist > blastRadius) return 0;
  const falloff = 1 - (dist / blastRadius) * 0.65;
  return Math.round(centerDamage * falloff);
}

/**
 * Calculates how many soldiers to deploy for a 50-soldier battalion reinforcement while respecting FPS caps.
 */
export function computeReinforcementCount(
  currentAlliedAlive: number,
  batchSize = REINFORCE_SOLDIER_BATCH,
  maxCap = MAX_ALLIED_SOLDIERS,
): number {
  return Math.max(0, Math.min(batchSize, maxCap - currentAlliedAlive));
}

export function getWeaponStats(type: WeaponType, upgrades: UpgradeState): WeaponStats {
  switch (type) {
    case 'rifle': {
      const lv = upgrades.closeInLevel;
      return {
        type: 'rifle',
        shortLabel: 'بندقية',
        keyHint: '1',
        damage: 30 + (lv - 1) * 8,
        cooldown: 0.13,
        projectileSpeed: 295,
        homing: false,
        requiresLock: false,
        coldLaunch: false,
        turnRate: 0,
        blastRadius: 2.2,
        magSize: 30,
        reloadTime: 1.0,
      };
    }
    case 'manpads': {
      const lv = upgrades.closeInLevel;
      return {
        type: 'manpads',
        shortLabel: 'مانباد',
        keyHint: '2',
        damage: 125 + (lv - 1) * 28,
        cooldown: 0.65,
        projectileSpeed: 165 + (lv - 1) * 14,
        homing: true,
        requiresLock: true,
        coldLaunch: false,
        turnRate: 7.5 + (lv - 1) * 0.6,
        blastRadius: 8.5,
        magSize: 4 + (lv - 1),
        reloadTime: 1.5,
      };
    }
    case 'heavy_aa': {
      const lv = upgrades.closeInLevel;
      return {
        type: 'heavy_aa',
        shortLabel: 'رشاش',
        keyHint: '3',
        damage: 26 + (lv - 1) * 7,
        cooldown: 0.09,
        projectileSpeed: 320,
        homing: false,
        requiresLock: false,
        coldLaunch: false,
        turnRate: 0,
        blastRadius: 3.4,
        magSize: 60,
        reloadTime: 1.2,
      };
    }
    case 'patriot': {
      const lv = upgrades.usLevel;
      return {
        type: 'patriot',
        shortLabel: 'Patriot',
        keyHint: '4',
        damage: 165 + (lv - 1) * 35,
        cooldown: 0.72,
        projectileSpeed: 195 + (lv - 1) * 16,
        homing: true,
        requiresLock: false,
        coldLaunch: false,
        turnRate: 8.4 + (lv - 1) * 0.65,
        blastRadius: 12.5,
        magSize: 4 + (lv - 1),
        reloadTime: 1.85,
      };
    }
    case 'thaad': {
      const lv = upgrades.usLevel;
      return {
        type: 'thaad',
        shortLabel: 'THAAD',
        keyHint: '5',
        damage: 250 + (lv - 1) * 48,
        cooldown: 0.95,
        projectileSpeed: 240 + (lv - 1) * 18,
        homing: true,
        requiresLock: false,
        coldLaunch: false,
        turnRate: 9.4 + (lv - 1) * 0.7,
        blastRadius: 14.5,
        magSize: 2 + Math.floor(lv / 2),
        reloadTime: 2.2,
      };
    }
    case 's400': {
      const lv = upgrades.ruLevel;
      return {
        type: 's400',
        shortLabel: 'S-400',
        keyHint: '6',
        damage: 235 + (lv - 1) * 45,
        cooldown: 0.85,
        projectileSpeed: 210 + (lv - 1) * 16,
        homing: true,
        requiresLock: false,
        coldLaunch: true,
        turnRate: 8.9 + (lv - 1) * 0.65,
        blastRadius: 15,
        magSize: 4 + (lv - 1),
        reloadTime: 2.0,
      };
    }
    case 'hq9': {
      const lv = upgrades.cnLevel;
      return {
        type: 'hq9',
        shortLabel: 'HQ-9',
        keyHint: '7',
        damage: 205 + (lv - 1) * 40,
        cooldown: 0.78,
        projectileSpeed: 200 + (lv - 1) * 16,
        homing: true,
        requiresLock: false,
        coldLaunch: true,
        turnRate: 8.6 + (lv - 1) * 0.65,
        blastRadius: 14,
        magSize: 4 + (lv - 1),
        reloadTime: 1.95,
      };
    }
    case 'laser': {
      const lv = upgrades.radarLevel;
      return {
        type: 'laser',
        shortLabel: 'ليزر',
        keyHint: '8',
        damage: 58 + (lv - 1) * 16,
        cooldown: 0.14,
        projectileSpeed: 900,
        homing: false,
        requiresLock: false,
        coldLaunch: false,
        isLaser: true,
        turnRate: 0,
        blastRadius: 4.5,
        magSize: 45,
        reloadTime: 1.1,
      };
    }
    case 'hypersonic': {
      const lv = upgrades.forcesLevel;
      return {
        type: 'hypersonic',
        shortLabel: 'فرط صوتي',
        keyHint: '9',
        damage: 420 + (lv - 1) * 75,
        cooldown: 1.2,
        projectileSpeed: 365 + (lv - 1) * 24,
        homing: true,
        requiresLock: false,
        coldLaunch: true,
        isHypersonic: true,
        turnRate: 11.2,
        blastRadius: 20,
        magSize: 2 + Math.floor(lv / 2),
        reloadTime: 2.6,
      };
    }
  }
}

export type UpgradeSlotKey =
  | 'closeInLevel'
  | 'usLevel'
  | 'ruLevel'
  | 'cnLevel'
  | 'radarLevel'
  | 'forcesLevel';

export function getUpgradeMaxLevel(slot: UpgradeSlotKey): number {
  return slot === 'radarLevel' ? 4 : 5;
}

export function getUpgradeCost(
  slot: UpgradeSlotKey,
  currentLevel: number,
  costMultiplier = 1,
): number {
  const baseCosts: Record<UpgradeSlotKey, number> = {
    closeInLevel: 400,
    usLevel: 650,
    ruLevel: 650,
    cnLevel: 600,
    radarLevel: 550,
    forcesLevel: 500,
  };
  return Math.round(baseCosts[slot] * Math.pow(1.42, Math.max(0, currentLevel - 1)) * costMultiplier);
}

export function canPurchaseUpgrade(
  slot: UpgradeSlotKey,
  upgrades: UpgradeState,
  credits: number,
  costMultiplier = 1,
): boolean {
  const cur = upgrades[slot];
  if (cur >= getUpgradeMaxLevel(slot)) return false;
  return credits >= getUpgradeCost(slot, cur, costMultiplier);
}

export function purchaseUpgrade(
  slot: UpgradeSlotKey,
  upgrades: UpgradeState,
  credits: number,
  costMultiplier = 1,
): { upgrades: UpgradeState; credits: number; purchased: boolean } {
  if (!canPurchaseUpgrade(slot, upgrades, credits, costMultiplier)) {
    return { upgrades, credits, purchased: false };
  }
  const cost = getUpgradeCost(slot, upgrades[slot], costMultiplier);
  return {
    upgrades: {
      ...upgrades,
      [slot]: upgrades[slot] + 1,
    },
    credits: credits - cost,
    purchased: true,
  };
}

export function advanceSeekerLock(params: {
  currentLock: number;
  hasTargetInCone: boolean;
  ndcDist: number;
  isStealth: boolean;
  canHardLockStealth: boolean;
  radarLevel: number;
  dt: number;
}): number {
  const { currentLock, hasTargetInCone, ndcDist, isStealth, canHardLockStealth, radarLevel, dt } =
    params;
  if (!hasTargetInCone) {
    return Math.max(0, currentLock - dt * 1.9);
  }
  if (isStealth && !canHardLockStealth) {
    return Math.min(0.45, currentLock + dt * 0.35);
  }
  const centerBonus = Math.max(0.55, 1.35 - ndcDist * 2.2);
  const lockRate = (1.35 + (radarLevel - 1) * 0.42) * centerBonus;
  return Math.min(1, currentLock + dt * lockRate);
}

export function angleDiff(a: number, b: number): number {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

export function computeRadarDetection(params: {
  enemyType: EnemyType;
  distance: number;
  bearingRad: number;
  radarAngleRad: number;
  radarLevel: number;
  previousStrength: number;
  dt: number;
  radarRangeFactor?: number;
}): { strength: number; canLockHoming: boolean } {
  const {
    enemyType,
    distance,
    bearingRad,
    radarAngleRad,
    radarLevel,
    previousStrength,
    dt,
    radarRangeFactor = 1.0,
  } = params;
  const cfg = ENEMY_CONFIGS[enemyType];
  const effectiveRange = RADAR_MAX_RANGE * (0.9 + radarLevel * 0.12) * radarRangeFactor;
  if (distance > effectiveRange) {
    return { strength: Math.max(0, previousStrength - dt * 1.2), canLockHoming: false };
  }
  const beamHalfWidth = 0.38 + (radarLevel - 1) * 0.16;
  const sweptByBeam = angleDiff(bearingRad, radarAngleRad) <= beamHalfWidth;

  if (enemyType !== 'stealth') {
    const baseStrength = sweptByBeam ? 1.0 : Math.max(0.6, previousStrength - dt * 0.25);
    return { strength: Math.min(1, baseStrength), canLockHoming: true };
  }
  if (radarLevel >= 3) {
    return {
      strength: sweptByBeam ? 1.0 : Math.max(0.72, previousStrength - dt * 0.2),
      canLockHoming: true,
    };
  }
  if (distance <= (radarLevel === 1 ? 85 : 135)) {
    return { strength: Math.max(0.85, previousStrength), canLockHoming: true };
  }
  if (sweptByBeam) {
    return { strength: radarLevel === 1 ? 0.9 : 1.0, canLockHoming: radarLevel >= 2 };
  }
  const decayRate = radarLevel === 1 ? 0.75 : 0.32;
  const next = Math.max(0, previousStrength - dt * decayRate * (1 / Math.max(cfg.rcs, 0.2)));
  return { strength: next, canLockHoming: next > 0.4 };
}

export function applyBaseDamage(currentHp: number, damage: number): {
  nextHp: number;
  isDefeated: boolean;
} {
  const nextHp = Math.max(MIN_SHIELDED_HP, Math.round(currentHp - Math.max(0, damage)));
  return { nextHp, isDefeated: false };
}

export function computeCarrierApproachStep(params: {
  x: number;
  y: number;
  z: number;
  speed: number;
  dt: number;
}): {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  speed: number;
  touchedDown: boolean;
} {
  const [tx, ty, tz] = CARRIER_OPERATIONS.touchdownPoint;
  const dx = tx - params.x;
  const dy = ty - params.y;
  const dz = tz - params.z;
  const horiz = Math.hypot(dx, dz);
  const dist3d = Math.hypot(dx, dy, dz);

  if (dist3d <= 3.6) {
    return {
      x: tx,
      y: ty,
      z: tz,
      yaw: 0,
      pitch: 0,
      speed: 0,
      touchedDown: true,
    };
  }

  const targetSpeed = horiz < 28 ? 22 : horiz < 90 ? 38 : 62;
  const nextSpeed = params.speed + (targetSpeed - params.speed) * Math.min(1, params.dt * 2.5);
  const step = Math.min(dist3d, nextSpeed * params.dt);
  const nx = params.x + (dx / dist3d) * step;
  const ny = Math.max(ty, params.y + (dy / dist3d) * step);
  const nz = params.z + (dz / dist3d) * step;
  const yaw = Math.atan2(-dx, -dz);
  const pitch = Math.atan2(dy, Math.max(0.1, horiz));

  return {
    x: nx,
    y: ny,
    z: nz,
    yaw,
    pitch,
    speed: nextSpeed,
    touchedDown: false,
  };
}

/**
 * Strict reserve discipline rule: Desert Base reserves remain 100% stationary inside
 * the fortified desert compound and NEVER mobilize or attack on Advance/Attack/Move/Strike;
 * ONLY the explicit Reserve button (directReserveOrder) deploys them.
 */
export function shouldMobilizeReserves(
  _squadOrder: 'follow' | 'advance' | 'attack',
  directReserveOrder = false,
): boolean {
  return Boolean(directReserveOrder);
}

/**
 * Determines whether Desert Base reserve SAM/AA batteries are allowed to engage targets.
 * Strictly dormant until the Reserve button (احتياط) is pressed, and paused during truce.
 */
export function shouldEngageReserveDefense(
  reservesMobilized: boolean,
  truceActive: boolean,
): boolean {
  return Boolean(reservesMobilized && !truceActive);
}

/**
 * Resolves the active combat axis for mobilized Desert Reserve troops, armor, and MLRS.
 */
export function resolveReserveAxisTarget(params: {
  tankTargetPoint: readonly [number, number, number] | null;
  warNationPos: readonly [number, number, number] | null;
  warEmbassyPos: readonly [number, number, number] | null;
}): [number, number, number] {
  if (params.tankTargetPoint) {
    return [params.tankTargetPoint[0], params.tankTargetPoint[1], params.tankTargetPoint[2]];
  }
  if (params.warNationPos) {
    return [params.warNationPos[0], params.warNationPos[1], params.warNationPos[2]];
  }
  if (params.warEmbassyPos) {
    return [params.warEmbassyPos[0], params.warEmbassyPos[1], params.warEmbassyPos[2]];
  }
  return [0, 0.04, -46];
}

/**
 * Swept 3D segment-vs-AABB intersection so high-velocity shells, bullets, and missiles
 * reliably strike tall nation perimeter walls without tunneling.
 */
export function segmentIntersectsWallBox(
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  box: { minX: number; maxX: number; minZ: number; maxZ: number },
  wallHeight = 14.5,
  pad = 1.0,
): { hit: boolean; hitX: number; hitY: number; hitZ: number } {
  const minX = box.minX - pad;
  const maxX = box.maxX + pad;
  const minY = -0.2;
  const maxY = wallHeight + pad;
  const minZ = box.minZ - pad;
  const maxZ = box.maxZ + pad;

  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;

  let tMin = 0;
  let tMax = 1;

  const axes: Array<[number, number, number, number]> = [
    [x0, dx, minX, maxX],
    [y0, dy, minY, maxY],
    [z0, dz, minZ, maxZ],
  ];
  for (const [orig, dir, bMin, bMax] of axes) {
    if (Math.abs(dir) < 1e-8) {
      if (orig < bMin || orig > bMax) {
        return { hit: false, hitX: 0, hitY: 0, hitZ: 0 };
      }
    } else {
      const inv = 1 / dir;
      let t1 = (bMin - orig) * inv;
      let t2 = (bMax - orig) * inv;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) {
        return { hit: false, hitX: 0, hitY: 0, hitZ: 0 };
      }
    }
  }

  return {
    hit: true,
    hitX: x0 + dx * tMin,
    hitY: y0 + dy * tMin,
    hitZ: z0 + dz * tMin,
  };
}

/**
 * Scales each nation's real garrison strength (tanks, MLRS, troops, SAM salvos) from militaryPower.
 */
export function computeNationGarrisonSpec(militaryPower: number): {
  tankCount: number;
  mlrsCount: number;
  soldierCount: number;
  enemyHpMult: number;
  samSalvoCount: number;
} {
  const clamped = Math.max(1.0, Math.min(2.2, militaryPower));
  return {
    tankCount: clamped >= 1.75 ? 4 : clamped >= 1.55 ? 3 : 2,
    mlrsCount: clamped >= 1.65 ? 2 : 1,
    soldierCount: Math.round(6 + clamped * 4),
    enemyHpMult: Number(Math.min(1.65, 0.85 + clamped * 0.32).toFixed(2)),
    samSalvoCount: clamped >= 1.7 ? 3 : 2,
  };
}

/**
 * Enforces strict rule: No military commanders may be stationed inside city residential/urban quarters;
 * commanders belong strictly inside the Desert Mega-Base or Private HQ Complex.
 */
export function isCommanderPositionValid(x: number, z: number): boolean {
  const inDesertBase =
    x >= FORTIFIED_TRAINING_BASE.minX &&
    x <= FORTIFIED_TRAINING_BASE.maxX &&
    z >= FORTIFIED_TRAINING_BASE.minZ &&
    z <= FORTIFIED_TRAINING_BASE.maxZ;
  const inHq =
    x >= OUR_HQ_COMPLEX.minX &&
    x <= OUR_HQ_COMPLEX.maxX &&
    z >= OUR_HQ_COMPLEX.intelMinZ &&
    z <= OUR_HQ_COMPLEX.hqMaxZ;
  return inDesertBase || inHq;
}

/**
 * Computes whether a target coordinate lies within the 2000m Desert Underground Ballistic Tunnel range.
 */
export function isWithinDesertTunnelRange(
  targetX: number,
  targetZ: number,
  tunnelPos: readonly [number, number, number] = DESERT_TUNNEL_SPECS[0].position,
): boolean {
  const dist = Math.hypot(targetX - tunnelPos[0], targetZ - tunnelPos[2]);
  return dist <= DESERT_TUNNEL_MAX_RANGE;
}

/**
 * Selects the nearest tactical sandbag/Hesco cover barrier relative to a soldier & threat direction.
 */
export function findNearestCoverBarrier(
  x: number,
  z: number,
  maxRadius = 46,
): (typeof COVER_BARRIER_SPECS)[number] | null {
  let best: (typeof COVER_BARRIER_SPECS)[number] | null = null;
  let bestDist = maxRadius;
  for (const c of COVER_BARRIER_SPECS) {
    const d = Math.hypot(c.x - x, c.z - z);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return best;
}

export function createInitialSecretSites() {
  return SECRET_SITE_SPECS.map((s) => ({
    id: s.id,
    code: s.code,
    position: [...s.position] as [number, number, number],
    revealed: false,
    destroyed: false,
    hp: s.maxHp,
    maxHp: s.maxHp,
  }));
}

/**
 * Pure diplomacy & listening resolution for the Private Commander's HQ hotline.
 */
export function resolveNegotiationAction(params: {
  stance: 'truce' | 'escalate';
  warDeclared: boolean;
  credits: number;
  truceCooldown: number;
}): {
  accepted: boolean;
  truceDuration: number;
  cooldownSet: number;
  creditsSpent: number;
  moraleBoostDuration: number;
} {
  const { stance, warDeclared, credits, truceCooldown } = params;
  if (stance === 'truce') {
    if (!warDeclared || truceCooldown > 0 || credits < 350) {
      return {
        accepted: false,
        truceDuration: 0,
        cooldownSet: truceCooldown,
        creditsSpent: 0,
        moraleBoostDuration: 0,
      };
    }
    return {
      accepted: true,
      truceDuration: 15,
      cooldownSet: 26,
      creditsSpent: 350,
      moraleBoostDuration: 0,
    };
  }
  return {
    accepted: true,
    truceDuration: 0,
    cooldownSet: Math.max(truceCooldown, 6),
    creditsSpent: 0,
    moraleBoostDuration: 14,
  };
}

export type PresidentReceptionPhase =
  | 'hall_stand'
  | 'walk_welcome'
  | 'greeting'
  | 'walk_to_seat'
  | 'seated_negotiate';

export const PRESIDENT_STAND_POS = { x: 0, z: -19.2 } as const;
export const PRESIDENT_THRONESEAT_POS = { x: 0, z: -20.0 } as const;
export const PRESIDENT_WELCOME_POS = { x: 0, z: 3.2 } as const;

/**
 * Pure multi-stage state machine driving realistic State President reception & seating:
 * - Stands behind executive desk when idle (`hall_stand`)
 * - Walks smoothly around the executive desk and down the red carpet to the portico when a peaceful convoy/player approaches (`walk_welcome` -> `greeting`)
 * - Escorts back inside behind the executive desk when the guest enters the hall or takes the Guest Chair, sits cleanly onto the Throne Chair (`walk_to_seat` -> `seated_negotiate`), and gestures during talks.
 */
export function stepPresidentReceptionState(params: {
  currentPhase: PresidentReceptionPhase;
  currentX: number;
  currentZ: number;
  atWar: boolean;
  palaceDestroyed: boolean;
  playerNearReception: boolean;
  playerInsideHall: boolean;
  playerSeated: boolean;
  talkingNow: boolean;
  dt: number;
  walkSpeed?: number;
}): {
  phase: PresidentReceptionPhase;
  x: number;
  z: number;
  yaw: number;
  seatedPose: boolean;
  gesturing: boolean;
  moving: boolean;
} {
  const {
    atWar,
    palaceDestroyed,
    playerNearReception,
    playerInsideHall,
    playerSeated,
    talkingNow,
    dt,
    walkSpeed = 3.6,
  } = params;

  if (atWar || palaceDestroyed) {
    return {
      phase: 'hall_stand',
      x: PRESIDENT_STAND_POS.x,
      z: PRESIDENT_STAND_POS.z,
      yaw: 0,
      seatedPose: false,
      gesturing: false,
      moving: false,
    };
  }

  const wantsSeat = playerSeated || playerInsideHall || talkingNow;
  const wantsWelcome = !wantsSeat && playerNearReception;

  const targetFinal = wantsSeat
    ? PRESIDENT_THRONESEAT_POS
    : wantsWelcome
    ? PRESIDENT_WELCOME_POS
    : PRESIDENT_STAND_POS;

  // Waypoint around executive desk (desk sits at x=-2.3..+2.3, z=-18.4..-16.8)
  let wpX: number = targetFinal.x;
  let wpZ: number = targetFinal.z;
  const curNorthOfDesk = params.currentZ < -15.8;
  const targetSouthOfDesk = targetFinal.z > -15.8;
  const curSouthOfDesk = params.currentZ > -15.6;
  const targetNorthOfDesk = targetFinal.z <= -18.5;

  if (curNorthOfDesk && targetSouthOfDesk) {
    if (params.currentX < 2.8) {
      wpX = 3.0;
      wpZ = -19.0;
    } else {
      wpX = 3.0;
      wpZ = -14.2;
    }
  } else if (curSouthOfDesk && targetNorthOfDesk) {
    if (params.currentX < 2.8 && params.currentZ > -15.0) {
      wpX = 3.0;
      wpZ = -14.2;
    } else {
      wpX = 3.0;
      wpZ = -19.8;
    }
  }

  const dx = wpX - params.currentX;
  const dz = wpZ - params.currentZ;
  const distToWp = Math.hypot(dx, dz);
  const distToFinal = Math.hypot(targetFinal.x - params.currentX, targetFinal.z - params.currentZ);

  if (distToFinal <= 0.16) {
    if (wantsSeat) {
      return {
        phase: 'seated_negotiate',
        x: PRESIDENT_THRONESEAT_POS.x,
        z: PRESIDENT_THRONESEAT_POS.z,
        yaw: 0,
        seatedPose: true,
        gesturing: true,
        moving: false,
      };
    }
    if (wantsWelcome) {
      return {
        phase: 'greeting',
        x: PRESIDENT_WELCOME_POS.x,
        z: PRESIDENT_WELCOME_POS.z,
        yaw: 0,
        seatedPose: false,
        gesturing: true,
        moving: false,
      };
    }
    return {
      phase: 'hall_stand',
      x: PRESIDENT_STAND_POS.x,
      z: PRESIDENT_STAND_POS.z,
      yaw: 0,
      seatedPose: false,
      gesturing: false,
      moving: false,
    };
  }

  const step = Math.min(distToWp, Math.max(0.01, walkSpeed * Math.max(0, dt)));
  const dirX = distToWp > 1e-4 ? dx / distToWp : 0;
  const dirZ = distToWp > 1e-4 ? dz / distToWp : 0;
  const nextX = params.currentX + dirX * step;
  const nextZ = params.currentZ + dirZ * step;
  const yaw = distToWp > 1e-4 ? Math.atan2(dirX, dirZ) : 0;

  return {
    phase: wantsWelcome ? 'walk_welcome' : 'walk_to_seat',
    x: nextX,
    z: nextZ,
    yaw,
    seatedPose: false,
    gesturing: false,
    moving: true,
  };
}

export const RESERVE_DEPLOY_LIMITS = {
  maxSoldiers: 250,
  maxTanks: 16,
  maxHumvees: 16,
} as const;

export function normalizeReserveSelection(
  input: Partial<ReserveDeploySelection>,
): ReserveDeploySelection {
  const clampInt = (val: unknown, max: number, fallback: number) => {
    const n = typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : fallback;
    return Math.max(0, Math.min(max, n));
  };
  return {
    soldiers: clampInt(input.soldiers, RESERVE_DEPLOY_LIMITS.maxSoldiers, 50),
    tanks: clampInt(input.tanks, RESERVE_DEPLOY_LIMITS.maxTanks, 4),
    humvees: clampInt(input.humvees, RESERVE_DEPLOY_LIMITS.maxHumvees, 4),
  };
}

export const BALANCED_SOLDIER_STATS = {
  allyHp: 100,
  enemyHp: 100,
  sleeperHp: 155,
  infantryRange: 175,
  sniperRange: 220,
  infantryBaseDamage: 18,
  sniperBaseDamage: 34,
  sleeperBaseDamage: 36,
  coverDamageMultiplier: 0.55,
} as const;

/**
 * Pure symmetric soldier combat solver ensuring BOTH allied and hostile infantry
 * respect finite line-of-engagement ranges, cover protection, and realistic mutual mortality.
 */
export function computeBalancedSoldierShot(params: {
  attackerRole: 'infantry' | 'sniper';
  attackerIsSleeper?: boolean;
  distance: number;
  targetInCover: boolean;
  targetHp: number;
}): {
  inRange: boolean;
  damage: number;
  nextHp: number;
  killed: boolean;
} {
  const maxRange = params.attackerIsSleeper
    ? 110
    : params.attackerRole === 'sniper'
    ? BALANCED_SOLDIER_STATS.sniperRange
    : BALANCED_SOLDIER_STATS.infantryRange;

  if (params.distance > maxRange) {
    return {
      inRange: false,
      damage: 0,
      nextHp: params.targetHp,
      killed: false,
    };
  }

  const baseDmg = params.attackerIsSleeper
    ? BALANCED_SOLDIER_STATS.sleeperBaseDamage
    : params.attackerRole === 'sniper'
    ? BALANCED_SOLDIER_STATS.sniperBaseDamage
    : BALANCED_SOLDIER_STATS.infantryBaseDamage;

  const distFactor = Math.max(0.55, 1.05 - (params.distance / maxRange) * 0.45);
  const coverMult = params.targetInCover ? BALANCED_SOLDIER_STATS.coverDamageMultiplier : 1.0;
  const damage = Math.max(4, Math.round(baseDmg * distFactor * coverMult));
  const nextHp = Math.max(0, params.targetHp - damage);
  return {
    inRange: true,
    damage,
    nextHp,
    killed: nextHp <= 0,
  };
}

/**
 * Organized platoon formation slot calculator: arranges squads into vanguard rifles,
 * left/right flanking fireteams, and rear sniper overwatch instead of random scatter.
 */
export function computeOrganizedSquadSlot(params: {
  index: number;
  role: 'infantry' | 'sniper';
  anchorX: number;
  anchorZ: number;
  facingDirZ?: number;
}): { x: number; z: number } {
  const dirZ = params.facingDirZ ?? -1;
  const lane = params.index % 3; // 0 = center vanguard, 1 = west flank, 2 = east flank
  const rank = Math.floor(params.index / 3) % 6;
  const col = (Math.floor(params.index / 18) % 5) - 2;

  if (params.role === 'sniper') {
    const flankX = (params.index % 2 === 0 ? -1 : 1) * (16 + (params.index % 4) * 5.5);
    const rearZ = params.anchorZ - dirZ * (14 + (rank % 3) * 4.5);
    return { x: params.anchorX + flankX, z: rearZ };
  }

  const wingOffset = lane === 0 ? 0 : lane === 1 ? -18 : 18;
  const x = params.anchorX + wingOffset + col * 3.4;
  const z = params.anchorZ + dirZ * (4 + rank * 3.8);
  return { x, z };
}

/**
 * Structured ambush positions behind sandbag/Hesco barriers or city chokepoints facing inbound threats.
 */
export function resolveTacticalAmbushWaypoints(params: {
  unitX: number;
  unitZ: number;
  unitIndex: number;
  targetX: number;
  targetZ: number;
  isSniper: boolean;
}): { x: number; z: number; takeCover: boolean } {
  const nearestBarrier = findNearestCoverBarrier(params.unitX, params.unitZ, 68);
  if (nearestBarrier) {
    const toThreatX = params.targetX - nearestBarrier.x;
    const toThreatZ = params.targetZ - nearestBarrier.z;
    const len = Math.hypot(toThreatX, toThreatZ) || 1;
    const sideOffset = ((params.unitIndex % 3) - 1) * 1.6;
    const perpX = -toThreatZ / len;
    const perpZ = toThreatX / len;
    // Stand just behind the barrier relative to threat direction
    return {
      x: nearestBarrier.x - (toThreatX / len) * 2.2 + perpX * sideOffset,
      z: nearestBarrier.z - (toThreatZ / len) * 2.2 + perpZ * sideOffset,
      takeCover: true,
    };
  }
  const slot = computeOrganizedSquadSlot({
    index: params.unitIndex,
    role: params.isSniper ? 'sniper' : 'infantry',
    anchorX: params.targetX,
    anchorZ: params.targetZ + 28,
    facingDirZ: -1,
  });
  return { x: slot.x, z: slot.z, takeCover: false };
}

/**
 * Continuous realistic state machine for underground ballistic missile tunnels:
 * doors_opening -> emerging (slides up tunnel incline) -> elevating (tilts upright) ->
 * launching (salvo release) -> retracting (slides back underground) -> reloading -> repeat if active.
 */
export function stepUndergroundTunnelLaunch(params: {
  phase: UndergroundTunnelPhase;
  phaseTimer: number;
  doorProgress: number;
  emergeProgress: number;
  elevateProgress: number;
  activeCommandOrWar: boolean;
  dt: number;
}): {
  phase: UndergroundTunnelPhase;
  phaseTimer: number;
  doorProgress: number;
  emergeProgress: number;
  elevateProgress: number;
  shouldFireMissile: boolean;
} {
  const dt = Math.max(0, params.dt);
  let { phase, phaseTimer, doorProgress, emergeProgress, elevateProgress } = params;
  let shouldFireMissile = false;

  if (phase === 'retracted') {
    doorProgress = Math.max(0, doorProgress - dt * 1.2);
    emergeProgress = Math.max(0, emergeProgress - dt * 1.2);
    elevateProgress = Math.max(0, elevateProgress - dt * 1.5);
    if (params.activeCommandOrWar) {
      phase = 'doors_opening';
      phaseTimer = 0;
    }
  } else if (phase === 'doors_opening') {
    doorProgress = Math.min(1, doorProgress + dt * 1.45);
    if (doorProgress >= 1) {
      phase = 'emerging';
      phaseTimer = 0;
    }
  } else if (phase === 'emerging') {
    doorProgress = 1;
    emergeProgress = Math.min(1, emergeProgress + dt * 1.0);
    if (emergeProgress >= 1) {
      phase = 'elevating';
      phaseTimer = 0;
    }
  } else if (phase === 'elevating') {
    doorProgress = 1;
    emergeProgress = 1;
    elevateProgress = Math.min(1, elevateProgress + dt * 1.25);
    if (elevateProgress >= 1) {
      phase = 'launching';
      phaseTimer = 0.25;
      shouldFireMissile = true;
    }
  } else if (phase === 'launching') {
    doorProgress = 1;
    emergeProgress = 1;
    elevateProgress = 1;
    phaseTimer += dt;
    if (phaseTimer >= 2.2) {
      phase = 'retracting';
      phaseTimer = 0;
    }
  } else if (phase === 'retracting') {
    elevateProgress = Math.max(0, elevateProgress - dt * 1.0);
    if (elevateProgress <= 0.15) {
      emergeProgress = Math.max(0, emergeProgress - dt * 0.72);
    }
    if (emergeProgress <= 0.05) {
      doorProgress = Math.max(0, doorProgress - dt * 0.85);
      if (doorProgress <= 0) {
        phase = 'reloading';
        phaseTimer = 3.5;
      }
    }
  } else if (phase === 'reloading') {
    doorProgress = 0;
    emergeProgress = 0;
    elevateProgress = 0;
    phaseTimer = Math.max(0, phaseTimer - dt);
    if (phaseTimer <= 0) {
      phase = params.activeCommandOrWar ? 'doors_opening' : 'retracted';
    }
  }

  return {
    phase,
    phaseTimer,
    doorProgress,
    emergeProgress,
    elevateProgress,
    shouldFireMissile,
  };
}

/**
 * Grand Military Parade Plaza & VIP Reviewing Grandstand inside the 300,000 m² Mega-Base.
 */
export const PARADE_PLAZA = {
  centerX: -205,
  standZ: 636,
  standWidth: 36,
  standDepth: 11,
  standHeight: 1.55,
  seatPos: [-205, 1.55, 639.2] as [number, number, number],
  standWalkPos: [-203.2, 1.55, 639.2] as [number, number, number],
  avenueCenterZ: 682,
  avenueMinX: -282,
  avenueMaxX: -128,
  avenueMinZ: 650,
  avenueMaxZ: 722,
} as const;

export const DEFAULT_PARADE_CUSTOM_CONFIG: ParadeCustomConfig = {
  branchFilter: 'all',
  pace: 'normal',
  includeArmor: true,
  includeFlyby: false,
  formationRows: 5,
};

export const PARADE_PROGRAMS: ReadonlyArray<{ id: ParadeMode; label: string }> = [
  { id: 'infantry_march', label: 'استعراض المشاة والأعلام' },
  { id: 'armor_column', label: 'استعراض الدبابات والهمرات' },
  { id: 'honor_guard', label: 'استعراض الحرس والقوات الخاصة' },
  { id: 'joint_air_ground', label: 'الاستعراض الجوي المشترك' },
];

export function isNearParadeStand(x: number, z: number): boolean {
  return (
    Math.abs(x - PARADE_PLAZA.seatPos[0]) <= 16.5 &&
    Math.abs(z - PARADE_PLAZA.seatPos[2]) <= 8.5
  );
}

export function isPointNearParadeGate(
  x: number,
  z: number,
  gate: Pick<ParadeGateSpec, 'cx' | 'cz'>,
  radius = 15,
): boolean {
  return Math.hypot(x - gate.cx, z - gate.cz) <= radius;
}

export function cycleParadeProgram(current: ParadeMode, dir: 1 | -1 = 1): ParadeMode {
  const idx = PARADE_PROGRAMS.findIndex((p) => p.id === current);
  const safeIdx = idx < 0 ? 0 : idx;
  const nextIdx = (safeIdx + dir + PARADE_PROGRAMS.length) % PARADE_PROGRAMS.length;
  return PARADE_PROGRAMS[nextIdx].id;
}

/**
 * Organized motionless ceremonial staging ranks inside Parade Plaza before player starts the parade.
 */
export function computeParadeStagingPose(params: {
  slotIndex: number;
  totalSlots: number;
}): { x: number; z: number; yaw: number; speed: number } {
  const { slotIndex } = params;
  const cx = PARADE_PLAZA.centerX;
  const cols = 14;
  const col = slotIndex % cols;
  const row = Math.floor(slotIndex / cols);
  const wingGap = col < 7 ? -4.5 : 4.5;
  const x = cx + (col - 6.5) * 4.4 + wingGap;
  const z = 656 + row * 4.6;
  return { x, z, yaw: 0, speed: 0 };
}

export function computeParadeUnitPose(params: {
  slotIndex: number;
  totalSlots: number;
  mode: ParadeMode;
  paradeTime: number;
  custom?: Partial<ParadeCustomConfig>;
}): { x: number; z: number; yaw: number; speed: number } {
  const { slotIndex, mode, paradeTime, custom } = params;
  const cx = PARADE_PLAZA.centerX;
  const paceMult = custom?.pace === 'slow' ? 0.65 : custom?.pace === 'brisk' ? 1.45 : 1.0;

  if (mode === 'honor_guard') {
    // Dual-wing ceremonial review ranks facing North toward the VIP Reviewing Stand
    const cols = 24;
    const col = slotIndex % cols;
    const row = Math.floor(slotIndex / cols);
    const wingOffset = col < 12 ? -6 : 6;
    const px = cx + (col - 11.5) * 4.2 + wingOffset;
    const pz = 656 + row * 4.2;
    return { x: px, z: pz, yaw: 0, speed: 0 };
  }

  // Synchronized marching columns moving West -> East along the Parade Avenue past the VIP stand
  const laneRows = Math.max(3, Math.min(6, Math.round(custom?.formationRows ?? 5)));
  const rankIdx = Math.floor(slotIndex / laneRows);
  const laneIdx = slotIndex % laneRows;
  const span = 148;
  const speed = (mode === 'armor_column' ? 4.5 : 7.4) * paceMult;
  const rawX = ((rankIdx * 6.2 + paradeTime * speed) % span) - span * 0.5;
  const x = cx + rawX;
  const zBase = mode === 'armor_column' ? 660 : 664;
  const z = zBase + (laneIdx - (laneRows - 1) * 0.5) * 4.4;
  return { x, z, yaw: -Math.PI * 0.5, speed };
}

export function computeParadeVehiclePose(params: {
  vehicleIndex: number;
  mode: ParadeMode;
  paradeTime: number;
  custom?: Partial<ParadeCustomConfig>;
}): { x: number; z: number; yaw: number; turretYaw: number; active: boolean } {
  const { vehicleIndex, mode, paradeTime, custom } = params;
  const cx = PARADE_PLAZA.centerX;
  const paceMult = custom?.pace === 'slow' ? 0.65 : custom?.pace === 'brisk' ? 1.45 : 1.0;
  const customWantsArmor = custom?.includeArmor === true && mode === 'infantry_march';
  const active =
    mode === 'armor_column' ||
    mode === 'joint_air_ground' ||
    (customWantsArmor && custom?.includeArmor !== false);
  if (custom?.includeArmor === false && mode !== 'armor_column') {
    const side = vehicleIndex % 2 === 0 ? -1 : 1;
    const row = Math.floor(vehicleIndex / 2);
    return {
      x: cx + side * 66,
      z: 658 + row * 9.5,
      yaw: side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5,
      turretYaw: 0,
      active: false,
    };
  }
  if (!active) {
    // Parked neatly along East-West ceremonial flank bays
    const side = vehicleIndex % 2 === 0 ? -1 : 1;
    const row = Math.floor(vehicleIndex / 2);
    return {
      x: cx + side * 66,
      z: 658 + row * 9.5,
      yaw: side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5,
      turretYaw: 0,
      active: false,
    };
  }
  const span = 156;
  const lane = vehicleIndex % 2;
  const slot = Math.floor(vehicleIndex / 2);
  const speed = 11.5 * paceMult;
  const rawX = ((slot * 20 + paradeTime * speed) % span) - span * 0.5;
  const x = cx + rawX;
  const z = 696 + lane * 12;
  // Salute by turning turret toward VIP stand (-Z) when passing center
  const distToStand = Math.abs(rawX);
  const turretYaw = distToStand < 26 ? Math.PI * 0.5 : 0;
  return {
    x,
    z,
    yaw: -Math.PI * 0.5,
    turretYaw,
    active: true,
  };
}

export const BALLISTIC_COUNT_PRESETS = [1, 2, 3, 6, 9] as const;
export const MAX_BALLISTIC_SALVO = 12;

export function normalizeBallisticCount(count: number): number {
  const n = Math.round(Number.isFinite(count) ? count : 3);
  return Math.max(1, Math.min(MAX_BALLISTIC_SALVO, n));
}

export function consumeBallisticQuota(remaining: number): {
  nextRemaining: number;
  keepCycleActive: boolean;
} {
  const nextRemaining = Math.max(0, Math.round(remaining) - 1);
  return {
    nextRemaining,
    keepCycleActive: nextRemaining > 0,
  };
}

export function computeIntelDroneOrbitPose(params: {
  index: number;
  total: number;
  elapsedTime: number;
  targetX: number;
  targetZ: number;
  orbitRadius?: number;
  altitude?: number;
}): { x: number; y: number; z: number; yaw: number } {
  const {
    index,
    total,
    elapsedTime,
    targetX,
    targetZ,
    orbitRadius = 38,
    altitude = 54,
  } = params;
  const safeTotal = Math.max(1, total);
  const ang = elapsedTime * 0.42 + (index / safeTotal) * Math.PI * 2;
  const r = orbitRadius + (index % 2) * 10;
  const x = targetX + Math.cos(ang) * r;
  const z = targetZ + Math.sin(ang) * r;
  const y = altitude + (index % 3) * 5.5 + Math.sin(elapsedTime * 1.4 + index) * 1.2;
  const yaw = Math.atan2(-Math.sin(ang), Math.cos(ang));
  return { x, y, z, yaw };
}

/**
 * Pure ballistic missile flight trajectory step:
 * - Boost climb (first 1.1s or below 130m): accelerates powerfully straight up & starts pitching toward target azimuth.
 * - Midcourse ballistic arc: climbs up to high apex (180..360m) while racing toward target XZ.
 * - Terminal dive: plunges steeply straight onto target coordinates.
 */
export function computeBallisticMissileStep(params: {
  pos: { x: number; y: number; z: number };
  vel: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
  elapsedFlight: number;
  cruiseSpeed: number;
  dt: number;
}): {
  pos: { x: number; y: number; z: number };
  vel: { x: number; y: number; z: number };
  climbingClear: boolean;
} {
  const dt = Math.max(0.001, Math.min(0.05, params.dt));
  const dx = params.target.x - params.pos.x;
  const dz = params.target.z - params.pos.z;
  const horizDist = Math.hypot(dx, dz);
  const nx = horizDist > 0.5 ? dx / horizDist : 0;
  const nz = horizDist > 0.5 ? dz / horizDist : -1;

  let desiredVx = params.vel.x;
  let desiredVy = params.vel.y;
  let desiredVz = params.vel.z;
  let turnBlend = Math.min(1, dt * 3.8);

  if (params.elapsedFlight < 0.75) {
    // Pure vertical silo exit boost
    desiredVx = nx * 18;
    desiredVy = Math.max(110, params.cruiseSpeed * 0.45);
    desiredVz = nz * 18;
    turnBlend = Math.min(1, dt * 5.5);
  } else {
    const desiredApex = Math.min(340, Math.max(165, horizDist * 0.16));
    const diveRange = Math.max(220, params.pos.y * 1.15);
    if (horizDist > diveRange) {
      // High ballistic ascent / midcourse arc
      const altErr = desiredApex - params.pos.y;
      const climbVy = Math.max(-55, Math.min(135, altErr * 0.95));
      const horizSpeed = Math.sqrt(Math.max(400, params.cruiseSpeed * params.cruiseSpeed - climbVy * climbVy));
      desiredVx = nx * horizSpeed;
      desiredVy = climbVy;
      desiredVz = nz * horizSpeed;
      turnBlend = Math.min(1, dt * 3.2);
    } else {
      // Steep terminal dive directly onto target
      const dy = params.target.y - params.pos.y;
      const dist3d = Math.hypot(dx, dy, dz) || 1;
      const termSpeed = params.cruiseSpeed * 1.15;
      desiredVx = (dx / dist3d) * termSpeed;
      desiredVy = (dy / dist3d) * termSpeed;
      desiredVz = (dz / dist3d) * termSpeed;
      turnBlend = Math.min(1, dt * 6.5);
    }
  }

  const vx = params.vel.x + (desiredVx - params.vel.x) * turnBlend;
  const vy = params.vel.y + (desiredVy - params.vel.y) * turnBlend;
  const vz = params.vel.z + (desiredVz - params.vel.z) * turnBlend;

  return {
    pos: {
      x: params.pos.x + vx * dt,
      y: params.pos.y + vy * dt,
      z: params.pos.z + vz * dt,
    },
    vel: { x: vx, y: vy, z: vz },
    climbingClear: params.elapsedFlight < 1.35 || vy > 0,
  };
}

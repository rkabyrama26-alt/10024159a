import type { NationArchitecturalTier, NationId, NationStatus } from './types';

export interface NationSpec {
  id: NationId;
  nameAr: string;
  code: string;
  tier: NationArchitecturalTier;
  palacePos: [number, number, number];
  welcomeGatePos: [number, number, number];
  borderPos: [number, number, number];
  borderRotationY: number;
  samPos: [number, number, number];
  accentHex: number;
  secondaryHex: number;
  towerHeightScale: number;
  palaceMaxHp: number;
  militaryPower: number; // Relative to player (1.25 - 1.95 => stronger armies & arsenals)
  flagColors: [string, string, string];
  flagStyle: 'tricolor_h' | 'tricolor_v' | 'bicolor_crescent' | 'stripes_canton' | 'eu_stars' | 'israel' | 'saudi' | 'uae' | 'iraq_style' | 'china' | 'qatar' | 'bahrain';
}

/**
 * 13 distinct fortified nations arranged beyond Iraq's borders with >= 500m clear separation
 * between every pair of nations and >= 500m separation from Iraq's City & Desert Mega-Base.
 * All compounds lie west of the Eastern Ocean (x <= 120) on dry terrain and within 4.2km Desert Tunnel range.
 */
export const NATION_SPECS: ReadonlyArray<NationSpec> = [
  // NORTH ROW 1 (z = -1080) — 530m north of City perimeter (-440), 560m edge-to-edge X gap
  {
    id: 'ir',
    nameAr: 'إيران',
    code: 'IR',
    tier: 'historic_imperial',
    palacePos: [0, 0, -1080],
    welcomeGatePos: [0, 0.04, -1036],
    borderPos: [0, 0.04, -520],
    borderRotationY: 0,
    samPos: [68, 0.04, -1032],
    accentHex: 0x0d9488,
    secondaryHex: 0xd97706,
    towerHeightScale: 0.94,
    palaceMaxHp: 2100,
    militaryPower: 1.65,
    flagColors: ['#239f40', '#ffffff', '#da0000'],
    flagStyle: 'tricolor_h',
  },
  {
    id: 'sy',
    nameAr: 'سوريا',
    code: 'SY',
    tier: 'historic_imperial',
    palacePos: [-800, 0, -1080],
    welcomeGatePos: [-800, 0.04, -1036],
    borderPos: [-800, 0.04, -520],
    borderRotationY: 0,
    samPos: [-732, 0.04, -1032],
    accentHex: 0xc2b280,
    secondaryHex: 0x991b1b,
    towerHeightScale: 0.82,
    palaceMaxHp: 1750,
    militaryPower: 1.4,
    flagColors: ['#ce1126', '#ffffff', '#111827'],
    flagStyle: 'tricolor_h',
  },
  {
    id: 'il',
    nameAr: 'إسرائيل',
    code: 'IL',
    tier: 'luxury_modern',
    palacePos: [-1600, 0, -1080],
    welcomeGatePos: [-1600, 0.04, -1036],
    borderPos: [-1440, 0.04, -760],
    borderRotationY: Math.PI * 0.25,
    samPos: [-1532, 0.04, -1032],
    accentHex: 0x0284c7,
    secondaryHex: 0xf1f5f9,
    towerHeightScale: 1.22,
    palaceMaxHp: 2350,
    militaryPower: 1.88,
    flagColors: ['#ffffff', '#0038b8', '#ffffff'],
    flagStyle: 'israel',
  },
  {
    id: 'eu',
    nameAr: 'أوروبا',
    code: 'EU',
    tier: 'luxury_modern',
    palacePos: [-2400, 0, -1080],
    welcomeGatePos: [-2400, 0.04, -1036],
    borderPos: [-2220, 0.04, -760],
    borderRotationY: Math.PI * 0.22,
    samPos: [-2332, 0.04, -1032],
    accentHex: 0x1d4ed8,
    secondaryHex: 0xe2e8f0,
    towerHeightScale: 1.28,
    palaceMaxHp: 2200,
    militaryPower: 1.78,
    flagColors: ['#003399', '#ffcc00', '#1e40af'],
    flagStyle: 'eu_stars',
  },

  // NORTH ROW 2 (z = -1860) — 560m north of North Row 1
  {
    id: 'cn',
    nameAr: 'آسيا',
    code: 'AS',
    tier: 'historic_imperial',
    palacePos: [0, 0, -1860],
    welcomeGatePos: [0, 0.04, -1816],
    borderPos: [0, 0.04, -1580],
    borderRotationY: 0,
    samPos: [68, 0.04, -1812],
    accentHex: 0xb91c1c,
    secondaryHex: 0xfbbf24,
    towerHeightScale: 1.38,
    palaceMaxHp: 2450,
    militaryPower: 1.9,
    flagColors: ['#de2910', '#ffde00', '#de2910'],
    flagStyle: 'china',
  },
  {
    id: 'us',
    nameAr: 'أمريكا',
    code: 'US',
    tier: 'luxury_modern',
    palacePos: [-800, 0, -1860],
    welcomeGatePos: [-800, 0.04, -1816],
    borderPos: [-800, 0.04, -1580],
    borderRotationY: 0,
    samPos: [-732, 0.04, -1812],
    accentHex: 0x2563eb,
    secondaryHex: 0xf8fafc,
    towerHeightScale: 1.52,
    palaceMaxHp: 2600,
    militaryPower: 1.98,
    flagColors: ['#b22234', '#ffffff', '#3c3b6e'],
    flagStyle: 'stripes_canton',
  },

  // WEST CORRIDOR — >= 508m west of Iraq City & 300,000 m² Desert Mega-Base
  {
    id: 'eg',
    nameAr: 'مصر',
    code: 'EG',
    tier: 'historic_imperial',
    palacePos: [-1140, 0, -240],
    welcomeGatePos: [-1140, 0.04, -196],
    borderPos: [-580, 0.04, -240],
    borderRotationY: Math.PI / 2,
    samPos: [-1072, 0.04, -192],
    accentHex: 0xd4a359,
    secondaryHex: 0xf3e8d2,
    towerHeightScale: 0.94,
    palaceMaxHp: 1950,
    militaryPower: 1.55,
    flagColors: ['#ce1126', '#ffffff', '#111827'],
    flagStyle: 'tricolor_h',
  },
  {
    id: 'af',
    nameAr: 'أفريقيا',
    code: 'AF',
    tier: 'historic_imperial',
    palacePos: [-1140, 0, 560],
    welcomeGatePos: [-1140, 0.04, 604],
    borderPos: [-580, 0.04, 560],
    borderRotationY: Math.PI / 2,
    samPos: [-1072, 0.04, 608],
    accentHex: 0xb45309,
    secondaryHex: 0x15803d,
    towerHeightScale: 0.88,
    palaceMaxHp: 1850,
    militaryPower: 1.48,
    flagColors: ['#007a4d', '#ffb612', '#de3831'],
    flagStyle: 'tricolor_h',
  },
  {
    id: 'sa',
    nameAr: 'السعودية',
    code: 'SA',
    tier: 'luxury_modern',
    palacePos: [-1940, 0, 160],
    welcomeGatePos: [-1940, 0.04, 204],
    borderPos: [-1540, 0.04, 160],
    borderRotationY: Math.PI / 2,
    samPos: [-1872, 0.04, 208],
    accentHex: 0x15803d,
    secondaryHex: 0xfef3c7,
    towerHeightScale: 1.42,
    palaceMaxHp: 2300,
    militaryPower: 1.82,
    flagColors: ['#006c35', '#ffffff', '#006c35'],
    flagStyle: 'saudi',
  },

  // SOUTH GULF CORRIDOR — >= 520m south of 300,000 m² Desert Mega-Base (z = 970)
  {
    id: 'kw',
    nameAr: 'الكويت',
    code: 'KW',
    tier: 'historic_imperial',
    palacePos: [0, 0, 1600],
    welcomeGatePos: [0, 0.04, 1644],
    borderPos: [0, 0.04, 1140],
    borderRotationY: 0,
    samPos: [68, 0.04, 1648],
    accentHex: 0x0f766e,
    secondaryHex: 0xe7dcc8,
    towerHeightScale: 1.0,
    palaceMaxHp: 1800,
    militaryPower: 1.5,
    flagColors: ['#007a3d', '#ffffff', '#ce1126'],
    flagStyle: 'tricolor_h',
  },
  {
    id: 'bh',
    nameAr: 'البحرين',
    code: 'BH',
    tier: 'historic_imperial',
    palacePos: [-800, 0, 1600],
    welcomeGatePos: [-800, 0.04, 1644],
    borderPos: [-800, 0.04, 1140],
    borderRotationY: 0,
    samPos: [-732, 0.04, 1648],
    accentHex: 0xbe123c,
    secondaryHex: 0xfef2f2,
    towerHeightScale: 0.98,
    palaceMaxHp: 1780,
    militaryPower: 1.46,
    flagColors: ['#ffffff', '#ce1126', '#ce1126'],
    flagStyle: 'bahrain',
  },
  {
    id: 'ae',
    nameAr: 'الإمارات',
    code: 'AE',
    tier: 'luxury_modern',
    palacePos: [-1600, 0, 1600],
    welcomeGatePos: [-1600, 0.04, 1644],
    borderPos: [-1440, 0.04, 1220],
    borderRotationY: -Math.PI * 0.22,
    samPos: [-1532, 0.04, 1648],
    accentHex: 0xd97706,
    secondaryHex: 0xf8fafc,
    towerHeightScale: 1.58,
    palaceMaxHp: 2350,
    militaryPower: 1.84,
    flagColors: ['#00732f', '#ffffff', '#111827'],
    flagStyle: 'uae',
  },
  {
    id: 'qa',
    nameAr: 'قطر',
    code: 'QA',
    tier: 'luxury_modern',
    palacePos: [0, 0, 2380],
    welcomeGatePos: [0, 0.04, 2424],
    borderPos: [0, 0.04, 2040],
    borderRotationY: 0,
    samPos: [68, 0.04, 2428],
    accentHex: 0x881337,
    secondaryHex: 0xf8fafc,
    towerHeightScale: 1.36,
    palaceMaxHp: 2150,
    militaryPower: 1.7,
    flagColors: ['#ffffff', '#8a1538', '#8a1538'],
    flagStyle: 'qatar',
  },
];

export function createInitialNations(): NationStatus[] {
  return NATION_SPECS.map((s) => ({
    id: s.id,
    nameAr: s.nameAr,
    code: s.code,
    tier: s.tier,
    atWar: false,
    allied: false,
    wallsIntact: 16,
    wallsTotal: 16,
    palaceHp: s.palaceMaxHp,
    palaceMaxHp: s.palaceMaxHp,
    militaryPower: s.militaryPower,
    presidentWelcoming: false,
  }));
}

export function getNationSpec(id: NationId): NationSpec {
  return NATION_SPECS.find((n) => n.id === id) ?? NATION_SPECS[0];
}

export function setNationWarState(
  nations: NationStatus[],
  nationId: NationId,
  atWar: boolean,
): NationStatus[] {
  return nations.map((n) =>
    n.id === nationId
      ? {
          ...n,
          atWar,
          allied: atWar ? false : n.allied,
          presidentWelcoming: atWar ? false : n.presidentWelcoming,
        }
      : n,
  );
}

export function canLaunchDiplomaticConvoy(
  nations: ReadonlyArray<NationStatus>,
  dest: NationId | 'home',
): boolean {
  if (dest === 'home') return true;
  const target = nations.find((n) => n.id === dest);
  return Boolean(target && !target.atWar);
}

/**
 * Peace-time upgrade discount: upgrading arsenal & forces during peace costs 20% less.
 */
export function getPeaceUpgradeCostMultiplier(anyWarDeclared: boolean): number {
  return anyWarDeclared ? 1.0 : 0.8;
}

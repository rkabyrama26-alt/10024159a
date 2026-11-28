import * as THREE from 'three';
import { NATION_SPECS, type NationSpec } from './nations';
import {
  COVER_BARRIER_SPECS,
  DESERT_RESERVE_SAM_POSITIONS,
  DESERT_TUNNEL_SPECS,
  FORTIFIED_DESERT_REGION,
  FORTIFIED_TRAINING_BASE,
  ISIS_BLOCK_SPECS,
  NATION_COMPOUND_HALF_D,
  NATION_COMPOUND_HALF_W,
  NATION_WALL_SPECS,
  PARADE_GATE_SPECS,
  PARADE_PERIMETER,
  PARADE_PLAZA,
  PRESIDENT_STAND_POS,
  getNationGateSide,
  getNationMilitaryBasePos,
  getNationMinistryOfDefensePos,
  getNationSecondarySamPos,
  type PresidentReceptionPhase,
} from './rules';
import type { AlliedForceBranch, NationId, UndergroundTunnelPhase } from './types';
import { SKETCHFAB_MODELS, type SketchfabSlotId } from './sketchfabCatalog';
import type { SketchfabModelRegistry } from './sketchfabLoader';

export async function upgradeInstancedWithSketchfab(
  registry: SketchfabModelRegistry,
  slot: SketchfabSlotId,
  parent: THREE.Group,
  matrices: THREE.Matrix4[],
  fallbackInsts: THREE.InstancedMesh[],
  maxLayers = 2,
  tintHex?: number,
): Promise<THREE.InstancedMesh[]> {
  if (matrices.length === 0) return [];
  const layers = await registry.extractInstancingLayers(slot, maxLayers, tintHex);
  if (!layers || layers.length === 0) return [];

  const created: THREE.InstancedMesh[] = [];
  for (const layer of layers) {
    const inst = new THREE.InstancedMesh(layer.geometry, layer.material, matrices.length);
    for (let i = 0; i < matrices.length; i++) {
      inst.setMatrixAt(i, matrices[i]);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
    created.push(inst);
  }
  for (const fb of fallbackInsts) {
    fb.visible = false;
  }
  return created;
}

export interface PresidentRig {
  hipRoot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  torsoGroup: THREE.Group;
  head: THREE.Mesh;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  phase: PresidentReceptionPhase;
  x: number;
  z: number;
  yaw: number;
  walkPhase: number;
  seatedPose: boolean;
  gesturing: boolean;
}

export interface NationVisualRig {
  id: NationId;
  spec: NationSpec;
  palaceGroup: THREE.Group;
  palaceMat: THREE.MeshStandardMaterial;
  palaceWorldPos: THREE.Vector3;
  palaceDoorL: THREE.Group;
  palaceDoorR: THREE.Group;
  palaceDoorAngle: number;
  ministryDoorL: THREE.Group;
  ministryDoorR: THREE.Group;
  ministryDoorAngle: number;
  borderPos: THREE.Vector3;
  borderGateArm: THREE.Mesh;
  samMuzzles: THREE.Object3D[];
  secondarySamMuzzles: THREE.Object3D[];
  presidentGroup: THREE.Group;
  presidentRightArm: THREE.Object3D;
  presidentRig: PresidentRig;
  honorGuards: Array<{ group: THREE.Group; rightArmPivot: THREE.Group }>;
  flagMesh: THREE.Mesh;
}

export interface NationWallVisualRig {
  id: string;
  nationId: NationId;
  intactGroup: THREE.Group;
  rubbleGroup: THREE.Group;
  intactMat: THREE.MeshStandardMaterial;
}

export interface DesertReserveSamRig {
  position: THREE.Vector3;
  yawGroup: THREE.Group;
  pitchGroup: THREE.Group;
  muzzles: THREE.Object3D[];
}

export interface DesertTunnelSiloRig {
  id: string;
  code: string;
  worldPos: THREE.Vector3;
  blastLid: THREE.Group;
  erectorCarriage: THREE.Group;
  launcherPivot: THREE.Group;
  missileMesh: THREE.Group;
  muzzle: THREE.Object3D;
  phase: UndergroundTunnelPhase;
  phaseTimer: number;
  doorProgress: number;
  emergeProgress: number;
  elevateProgress: number;
  smokeCooldown: number;
}

export interface IsisBlockRig {
  id: string;
  group: THREE.Group;
  worldPos: THREE.Vector3;
  bodyMat: THREE.MeshStandardMaterial;
  flagMesh: THREE.Mesh;
}

export interface TahoeSuvRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  bodyMeshes: THREE.Mesh[];
  strobeL: THREE.Mesh;
  strobeR: THREE.Mesh;
}

export interface ParadeGateRig {
  id: 'north' | 'south' | 'west' | 'east';
  cx: number;
  cz: number;
  axis: 'x' | 'z';
  leftPivot: THREE.Group;
  rightPivot: THREE.Group;
  openProgress: number;
}

export interface WorldExtensionsBundle {
  nations: NationVisualRig[];
  nationWalls: NationWallVisualRig[];
  desertTunnels: DesertTunnelSiloRig[];
  desertReserveSamTurrets: DesertReserveSamRig[];
  isisBlocks: IsisBlockRig[];
  trainingParkedJets: THREE.Group[];
  paradeFlybyJets: THREE.Group[];
  paradeGates: ParadeGateRig[];
  desertBaseFlag: THREE.Mesh;
  hqDamageGroup: THREE.Group;
  hqDamageMeshes: THREE.Object3D[];
  branchFlagTextures: Record<AlliedForceBranch | 'isis', THREE.CanvasTexture>;
  nationFlagTextures: Record<NationId, THREE.CanvasTexture>;
}

/**
 * Generates crisp procedural CanvasTexture national flags for all 13 countries.
 */
export function createNationalFlagTexture(spec: NationSpec): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  const [c1, c2, c3] = spec.flagColors;

  if (spec.flagStyle === 'tricolor_h') {
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, 256, 53);
    ctx.fillStyle = c2;
    ctx.fillRect(0, 53, 256, 54);
    ctx.fillStyle = c3;
    ctx.fillRect(0, 107, 256, 53);
    if (spec.id === 'sy') {
      ctx.fillStyle = '#007a3d';
      for (const sx of [92, 164]) {
        ctx.beginPath();
        ctx.arc(sx, 80, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (spec.id === 'eg') {
      ctx.fillStyle = '#c09300';
      ctx.fillRect(116, 64, 24, 32);
    } else if (spec.id === 'ir') {
      ctx.fillStyle = '#da0000';
      ctx.beginPath();
      ctx.arc(128, 80, 13, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.id === 'kw') {
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(72, 53);
      ctx.lineTo(72, 107);
      ctx.lineTo(0, 160);
      ctx.closePath();
      ctx.fill();
    } else if (spec.id === 'af') {
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, 86, 160);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(86, 0, 84, 160);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(170, 0, 86, 160);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(128, 80, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spec.flagStyle === 'uae') {
    ctx.fillStyle = '#00732f';
    ctx.fillRect(68, 0, 188, 53);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(68, 53, 188, 54);
    ctx.fillStyle = '#111827';
    ctx.fillRect(68, 107, 188, 53);
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(0, 0, 68, 160);
  } else if (spec.flagStyle === 'saudi') {
    ctx.fillStyle = '#006c35';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(58, 56, 140, 16);
    ctx.fillRect(72, 92, 112, 8);
    ctx.fillRect(170, 86, 14, 18);
  } else if (spec.flagStyle === 'qatar' || spec.flagStyle === 'bahrain') {
    ctx.fillStyle = c2;
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 74, 160);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const yTop = i * 20;
      ctx.moveTo(74, yTop);
      ctx.lineTo(94, yTop + 10);
      ctx.lineTo(74, yTop + 20);
    }
    ctx.fill();
  } else if (spec.flagStyle === 'israel') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#0038b8';
    ctx.fillRect(0, 18, 256, 22);
    ctx.fillRect(0, 120, 256, 22);
    ctx.strokeStyle = '#0038b8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 52);
    ctx.lineTo(154, 98);
    ctx.lineTo(102, 98);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(128, 108);
    ctx.lineTo(154, 62);
    ctx.lineTo(102, 62);
    ctx.closePath();
    ctx.stroke();
  } else if (spec.flagStyle === 'eu_stars') {
    ctx.fillStyle = '#003399';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#ffcc00';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(128 + Math.cos(a) * 46, 80 + Math.sin(a) * 46, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spec.flagStyle === 'stripes_canton') {
    for (let s = 0; s < 13; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#b22234' : '#ffffff';
      ctx.fillRect(0, (s * 160) / 13, 256, 160 / 13 + 1);
    }
    ctx.fillStyle = '#3c3b6e';
    ctx.fillRect(0, 0, 104, 86);
    ctx.fillStyle = '#ffffff';
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 5; col++) {
        ctx.fillRect(12 + col * 19, 10 + r * 19, 6, 6);
      }
    }
  } else if (spec.flagStyle === 'china') {
    ctx.fillStyle = '#de2910';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#ffde00';
    ctx.beginPath();
    ctx.arc(46, 46, 16, 0, Math.PI * 2);
    ctx.fill();
    for (const [sx, sy] of [
      [78, 24],
      [88, 42],
      [86, 62],
      [74, 78],
    ]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, 256, 160);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates authentic official Iraqi branch flags & emblems:
 * - Iraqi Army / Commander: 1:1:1 Red / White / Black with centered Green Kufic "الله أكبر" (zero stars)
 * - PMF (هيئة الحشد الشعبي): White field, authentic golden/olive laurel wreath, golden dome & standard banner, Iraqi tricolor base ribbon & Arabic inscription
 * - CTU / ICTS (جهاز مكافحة الإرهاب): Black tactical banner, golden Iraqi Eagle with tricolor chest shield, crossed golden sabers, olive wreath & Arabic "جهاز مكافحة الإرهاب"
 * - Presidential Guard (الحرس الرئاسي): Crimson banner, double gold trim, golden Saladin Eagle crest
 * - ISIS (داعش): Distinct stark black banner with white upper header & circular white seal
 */
export function createBranchFlagTexture(branch: AlliedForceBranch | 'isis'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  const drawGoldenEagle = (cx: number, cy: number, scale: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    // Outstretched golden wings (5 primary feathers per wing)
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 8, -14);
      ctx.lineTo(side * 66, -38);
      ctx.lineTo(side * 60, -22);
      ctx.lineTo(side * 52, -16);
      ctx.lineTo(side * 58, -6);
      ctx.lineTo(side * 46, 2);
      ctx.lineTo(side * 48, 12);
      ctx.lineTo(side * 22, 16);
      ctx.lineTo(side * 8, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Eagle head & crown facing viewer-right
    ctx.beginPath();
    ctx.arc(0, -26, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, -28);
    ctx.lineTo(20, -24);
    ctx.lineTo(9, -20);
    ctx.closePath();
    ctx.fill();
    // Tail feathers
    ctx.beginPath();
    ctx.moveTo(-14, 24);
    ctx.lineTo(14, 24);
    ctx.lineTo(18, 46);
    ctx.lineTo(0, 52);
    ctx.lineTo(-18, 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Iraqi Tricolor Breast Shield
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(-15, -14, 30, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-15, -2, 30, 12);
    ctx.fillStyle = '#111827';
    ctx.fillRect(-15, 10, 30, 12);
    ctx.fillStyle = '#007a3d';
    ctx.fillRect(-9, 1, 18, 6);
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-15, -14, 30, 36);
    ctx.restore();
  };

  if (branch === 'isis') {
    ctx.fillStyle = '#07080a';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(116, 46, 280, 30);
    ctx.beginPath();
    ctx.arc(256, 200, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#07080a';
    ctx.fillRect(198, 188, 116, 20);
  } else if (branch === 'pmf') {
    // Official PMF (هيئة الحشد الشعبي) Flag: Clean White Field + Golden/Olive Emblem Crest
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 320);
    // Subtle gold border frame
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 300);

    // Olive & gold circular laurel wreath
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 136, 82, 0.25 * Math.PI, 0.75 * Math.PI, true);
    ctx.stroke();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 136, 74, 0.28 * Math.PI, 0.72 * Math.PI, true);
    ctx.stroke();

    // Central golden dome / banner / spear motif
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.arc(256, 128, 34, Math.PI, 0);
    ctx.lineTo(290, 166);
    ctx.lineTo(222, 166);
    ctx.closePath();
    ctx.fill();
    // Vertical spear & banner crest
    ctx.fillStyle = '#166534';
    ctx.fillRect(253, 58, 6, 118);
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(259, 64);
    ctx.lineTo(306, 80);
    ctx.lineTo(259, 98);
    ctx.closePath();
    ctx.fill();

    // Iraqi Tricolor curved ribbon at bottom of crest
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(190, 174, 132, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(190, 184, 132, 10);
    ctx.fillStyle = '#111827';
    ctx.fillRect(190, 194, 132, 10);
    ctx.fillStyle = '#007a3d';
    ctx.fillRect(236, 186, 40, 6);

    // Crisp Arabic Official Title
    ctx.fillStyle = '#14532d';
    ctx.font = 'bold 34px Tahoma, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('هيئة الحشد الشعبي', 256, 256);
    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 20px Tahoma, Arial, sans-serif';
    ctx.fillText('الحشد الشعبي — العراق', 256, 288);
  } else if (branch === 'ctu') {
    // Official Iraqi Counter Terrorism Service (جهاز مكافحة الإرهاب / ICTS) Black Flag
    ctx.fillStyle = '#080b10';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 300);

    // Crossed Golden Sabers behind the Iraqi Eagle
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(166, 196);
    ctx.lineTo(346, 72);
    ctx.moveTo(346, 196);
    ctx.lineTo(166, 72);
    ctx.stroke();

    // Golden Iraqi Eagle with Tricolor Chest Shield
    drawGoldenEagle(256, 128, 1.32);

    // Lower Gold Laurel Arc
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(256, 136, 90, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();

    // Crisp Arabic & ICTS Text
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 34px Tahoma, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('جهاز مكافحة الإرهاب', 256, 254);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('ICTS — IRAQ', 256, 288);
  } else if (branch === 'presidential_guard') {
    // Iraqi Presidential Guard Banner (Crimson + Double Gold Trim + Golden Eagle)
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 488, 296);
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, 460, 268);
    drawGoldenEagle(256, 146, 1.45);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 28px Tahoma, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('الحرس الرئاسي العراقي', 256, 262);
  } else {
    // Official Republic of Iraq National Flag (Red / White / Black + Green Allahu Akbar, ZERO stars)
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(0, 0, 512, 106);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 106, 512, 108);
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 214, 512, 106);
    ctx.fillStyle = '#007a3d';
    ctx.font = 'bold 54px Tahoma, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('الله أكبر', 256, 160);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sleek Black Presidential Tahoe / Armored Diplomatic SUV for Convoys.
 */
export function buildTahoeSuvRig(
  iraqiFlagTex: THREE.Texture,
  sketchfabRegistry?: SketchfabModelRegistry,
  onMeshesAdded?: (meshes: THREE.Mesh[]) => void,
): TahoeSuvRig {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const bodyMeshes: THREE.Mesh[] = [];

  const obsidianMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0e14,
    roughness: 0.14,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x161a22, roughness: 0.52, metalness: 0.42 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x09131e, roughness: 0.05, metalness: 0.94 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.18, metalness: 0.92 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.86, metalness: 0.08 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.95,
    roughness: 0.1,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xb91c1c,
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });

  // Sculpted Lower Chassis, Rocker Skirts & Flared Wheel Fenders
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 5.18), obsidianMat);
  lowerBody.position.y = 0.82;
  lowerBody.castShadow = true;
  group.add(lowerBody);
  bodyMeshes.push(lowerBody);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.34, 0.38), trimMat);
  frontBumper.position.set(0, 0.58, -2.56);
  group.add(frontBumper);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.34, 0.36), trimMat);
  rearBumper.position.set(0, 0.58, 2.54);
  group.add(rearBumper);

  // Side Running Boards + Chrome Waist Trim
  for (const sx of [-1, 1]) {
    const stepBoard = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 2.75), trimMat);
    stepBoard.position.set(sx * 1.12, 0.42, 0.02);
    group.add(stepBoard);

    const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 2.95), chromeMat);
    doorTrim.position.set(sx * 1.07, 0.76, 0.08);
    group.add(doorTrim);

    // Front & Rear Wheel Arch Fenders
    for (const wz of [-1.62, 1.62]) {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 1.02), trimMat);
      arch.position.set(sx * 1.08, 0.95, wz);
      group.add(arch);
    }

    // Side Wing Mirrors
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.16), obsidianMat);
    mirror.position.set(sx * 1.14, 1.38, -0.95);
    group.add(mirror);
  }

  // Tapered Upper Cabin + Sloped Front Hood with Power Dome
  const upperCabin = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.76, 3.22), obsidianMat);
  upperCabin.position.set(0, 1.54, 0.52);
  upperCabin.castShadow = true;
  group.add(upperCabin);
  bodyMeshes.push(upperCabin);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.09, 3.04), obsidianMat);
  roofCap.position.set(0, 1.94, 0.56);
  group.add(roofCap);

  for (const rx of [-0.74, 0.74]) {
    const roofRail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 2.75), chromeMat);
    roofRail.position.set(rx, 2.0, 0.58);
    group.add(roofRail);
  }

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.28, 1.52), obsidianMat);
  hood.position.set(0, 1.23, -1.86);
  hood.rotation.x = 0.06;
  group.add(hood);
  bodyMeshes.push(hood);

  const hoodDome = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.09, 1.24), obsidianMat);
  hoodDome.position.set(0, 1.37, -1.82);
  hoodDome.rotation.x = 0.06;
  group.add(hoodDome);

  // Dark Recessed Side Glass + Raked Windshield + Rear Hatch Window
  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.5, 2.74), glassMat);
  sideGlass.position.set(0, 1.56, 0.54);
  group.add(sideGlass);

  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.68), glassMat);
  windshield.position.set(0, 1.54, -1.2);
  windshield.rotation.x = -0.44;
  windshield.rotation.y = Math.PI;
  group.add(windshield);

  const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 0.52), glassMat);
  rearGlass.position.set(0, 1.56, 2.18);
  rearGlass.rotation.x = 0.24;
  group.add(rearGlass);

  // Multi-Bar Chrome Grille + LED Headlights + Crimson Taillights
  const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.42, 0.07), trimMat);
  grilleBg.position.set(0, 0.9, -2.62);
  group.add(grilleBg);
  for (let bar = -1; bar <= 1; bar++) {
    const chromeBar = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.055, 0.09), chromeMat);
    chromeBar.position.set(0, 0.9 + bar * 0.12, -2.63);
    group.add(chromeBar);
  }

  for (const lx of [-0.84, 0.84]) {
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), headlightMat);
    headlight.position.set(lx, 0.95, -2.62);
    group.add(headlight);

    const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.08), taillightMat);
    taillight.position.set(lx * 1.06, 0.98, 2.61);
    group.add(taillight);
  }

  // Red & Blue VIP Escort Strobes inside grille/roof
  const strobeL = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.1, 0.16),
    new THREE.MeshBasicMaterial({ color: 0xef4444 }),
  );
  strobeL.position.set(-0.42, 2.02, -0.35);
  group.add(strobeL);
  const strobeR = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.1, 0.16),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6 }),
  );
  strobeR.position.set(0.42, 2.02, -0.35);
  group.add(strobeR);

  // Diplomatic Fender Iraqi Flag
  const fenderPole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.55, 5), chromeMat);
  fenderPole.position.set(-0.98, 1.46, -2.18);
  group.add(fenderPole);
  const fenderFlag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.28),
    new THREE.MeshStandardMaterial({ map: iraqiFlagTex, side: THREE.DoubleSide, roughness: 0.4 }),
  );
  fenderFlag.position.set(-0.76, 1.62, -2.18);
  group.add(fenderFlag);

  const tireGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14).rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.34, 10).rotateZ(Math.PI / 2);
  const hubCapGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.36, 8).rotateZ(Math.PI / 2);
  for (const wz of [-1.62, 1.62]) {
    for (const wx of [-1.04, 1.04]) {
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.position.set(wx, 0.45, wz);
      group.add(tire);
      wheels.push(tire);
      const rim = new THREE.Mesh(rimGeo, chromeMat);
      rim.position.set(wx, 0.45, wz);
      group.add(rim);
      const hub = new THREE.Mesh(hubCapGeo, trimMat);
      hub.position.set(wx, 0.45, wz);
      group.add(hub);
    }
  }

  const sfMeshes: THREE.Mesh[] = [];
  if (sketchfabRegistry) {
    void sketchfabRegistry
      .attachToGroup('convoy_suv', group, {
        preserveChildren: [strobeL, strobeR, fenderPole, fenderFlag],
        tintHex: 0x0b0e14,
        registerBodyMeshes: sfMeshes,
        onAttached: () => {
          bodyMeshes.push(...sfMeshes);
          onMeshesAdded?.(sfMeshes);
        },
      });
  }

  return { group, wheels, bodyMeshes, strobeL, strobeR };
}

/**
 * Builds all 13 foreign nations (Luxury Modern vs Historic Imperial), border checkpoints, foreign SAMs,
 * Desert Mega-Base + 3 Underground Ballistic Tunnels, Tactical Sandbag Cover Barriers, ISIS Urban Blocks,
 * Our Presidential Palace Grounds, and Permanent HQ War Damage Meshes.
 */
export function buildWorldExtensions(
  parentGroup: THREE.Group,
  iraqiFlagTex: THREE.Texture,
  hescoTex: THREE.Texture,
  sandbagTex: THREE.Texture,
  cityFacadeTex: THREE.Texture,
  buildParkedJetFn: () => THREE.Group,
  sketchfabRegistry?: SketchfabModelRegistry,
): WorldExtensionsBundle {
  const extRoot = new THREE.Group();
  parentGroup.add(extRoot);

  const branchFlagTextures: Record<AlliedForceBranch | 'isis', THREE.CanvasTexture> = {
    iraq_army: createBranchFlagTexture('iraq_army'),
    pmf: createBranchFlagTexture('pmf'),
    ctu: createBranchFlagTexture('ctu'),
    presidential_guard: createBranchFlagTexture('presidential_guard'),
    commander: createBranchFlagTexture('iraq_army'),
    isis: createBranchFlagTexture('isis'),
  };

  const nationFlagTextures = {} as Record<NationId, THREE.CanvasTexture>;
  for (const spec of NATION_SPECS) {
    nationFlagTextures[spec.id] = createNationalFlagTexture(spec);
  }

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9b9589, roughness: 0.86, metalness: 0.06 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.34, metalness: 0.82 });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x262b31, roughness: 0.88, metalness: 0.04 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.86 });
  const glassTowerMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    map: cityFacadeTex,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.22,
    roughness: 0.14,
    metalness: 0.86,
  });
  const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xd6c3a1, roughness: 0.78, metalness: 0.06 });
  const hescoMat = new THREE.MeshStandardMaterial({ color: 0xb5a485, map: hescoTex, roughness: 0.88 });
  const sandbagMat = new THREE.MeshStandardMaterial({ color: 0xa28c6c, map: sandbagTex, roughness: 0.9 });
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4328, roughness: 0.92 });
  const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });
  const iraqiBannerMat = new THREE.MeshStandardMaterial({
    map: iraqiFlagTex,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });

  // 1. CLEAR REGIONAL ZONING: URBAN CITY ZONE vs SUNLIT GOLDEN-DESERT MEGA-BASE + BORDER HIGHWAYS
  const cityZonePad = new THREE.Mesh(
    new THREE.PlaneGeometry(540, 785),
    new THREE.MeshStandardMaterial({ color: 0xafa38e, roughness: 0.9, metalness: 0.04 }),
  );
  cityZonePad.rotation.x = -Math.PI / 2;
  cityZonePad.position.set(-135, 0.012, -12);
  cityZonePad.receiveShadow = true;
  extRoot.add(cityZonePad);

  const desertRegionW = FORTIFIED_DESERT_REGION.maxX - FORTIFIED_DESERT_REGION.minX;
  const desertRegionD = FORTIFIED_DESERT_REGION.maxZ - FORTIFIED_DESERT_REGION.minZ;
  const desertRegionPad = new THREE.Mesh(
    new THREE.PlaneGeometry(desertRegionW, desertRegionD),
    new THREE.MeshStandardMaterial({ color: 0xd3b888, map: sandbagTex, roughness: 0.93, metalness: 0.02 }),
  );
  desertRegionPad.rotation.x = -Math.PI / 2;
  desertRegionPad.position.set(
    (FORTIFIED_DESERT_REGION.minX + FORTIFIED_DESERT_REGION.maxX) * 0.5,
    0.014,
    (FORTIFIED_DESERT_REGION.minZ + FORTIFIED_DESERT_REGION.maxZ) * 0.5,
  );
  desertRegionPad.receiveShadow = true;
  extRoot.add(desertRegionPad);

  // Highway corridors linking City & Mega-Base North Gate (-205, 460) and all >=500m nation corridors
  const highwayPositions: Array<[number, number, number, number, number]> = [
    [-205, 408, 15, 130, 0], // Straight boulevard from City South Avenue directly into Mega-Base North Gate (-205, 460)
    [0, -760, 12, 680, 0], // North Iran Highway (City -> IR border -> IR compound)
    [0, -1530, 12, 680, 0], // Far North China Highway (IR -> CN compound)
    [-800, -760, 12, 680, 0], // North Syria Highway (SY corridor)
    [-800, -1530, 12, 680, 0], // Far North US Highway (SY -> US compound)
    [-1360, -760, 11, 860, Math.PI * 0.25], // North-West IL Corridor
    [-2120, -760, 11, 900, Math.PI * 0.22], // North-West EU Corridor
    [-780, -240, 12, 720, Math.PI / 2], // West Egypt Corridor
    [-830, 560, 12, 660, Math.PI / 2], // West Africa Corridor (west of Mega-Base)
    [-1560, 160, 12, 680, Math.PI / 2], // West Saudi Corridor
    [0, 1280, 12, 680, 0], // Far South Kuwait Highway
    [-800, 1280, 12, 680, 0], // Far South Bahrain Highway
    [-1320, 1280, 11, 760, -Math.PI * 0.22], // Far South-West UAE Highway
    [0, 1980, 12, 680, 0], // Far South Qatar Highway
    [114, 710, 12, 680, 0], // Dry Eastern Gulf Express Corridor (x=114 east of Mega-Base maxX=95, west of Border Wall x=128)
  ];
  for (const [hx, hz, hw, hl, rot] of highwayPositions) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(hw, hl), asphaltMat);
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = rot;
    road.position.set(hx, 0.025, hz);
    road.receiveShadow = true;
    extRoot.add(road);
  }

  // 2. OUR PRESIDENTIAL PALACE GROUNDS FRAMING HQ (حدائق وبوابات القصر الرئاسي العراقي)
  {
    const pg = new THREE.Group();
    const gardenMat = new THREE.MeshStandardMaterial({ color: 0x2f6834, roughness: 0.88 });
    for (const gx of [-19, 19]) {
      const lawn = new THREE.Mesh(new THREE.PlaneGeometry(10, 32), gardenMat);
      lawn.rotation.x = -Math.PI / 2;
      lawn.position.set(gx, 0.03, 25);
      pg.add(lawn);
    }
    // Royal Forecourt Marble Apron & Ceremonial Palm Trees
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(36, 0.14, 16), concreteMat);
    plaza.position.set(0, 0.05, 4.5);
    plaza.receiveShadow = true;
    pg.add(plaza);
    const plazaPalmsGroup = new THREE.Group();
    const plazaPalmMatrices: THREE.Matrix4[] = [];
    for (const px of [-17, -12, 12, 17]) {
      for (const pz of [14, 24, 34]) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 6.2, 6), palmTrunkMat);
        trunk.position.set(px, 3.1, pz);
        plazaPalmsGroup.add(trunk);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.8, 7), palmLeafMat);
        crown.position.set(px, 6.5, pz);
        plazaPalmsGroup.add(crown);
        const pm = new THREE.Matrix4().makeTranslation(px, 0, pz);
        plazaPalmMatrices.push(pm);
      }
    }
    pg.add(plazaPalmsGroup);
    if (sketchfabRegistry && plazaPalmMatrices.length > 0) {
      void sketchfabRegistry.extractInstancingLayers('palm_tree', 2).then((layers) => {
        if (!layers || layers.length === 0) return;
        for (const layer of layers) {
          const inst = new THREE.InstancedMesh(layer.geometry, layer.material, plazaPalmMatrices.length);
          plazaPalmMatrices.forEach((mat, i) => inst.setMatrixAt(i, mat));
          inst.instanceMatrix.needsUpdate = true;
          inst.computeBoundingSphere();
          pg.add(inst);
        }
        plazaPalmsGroup.visible = false;
      });
    }
    extRoot.add(pg);
  }

  // 3. PERMANENT REAL WAR DAMAGE PROPS INSIDE & AROUND OUR HQ COMPLEX (أضرار حقيقية دائمة بالمقر)
  const hqDamageGroup = new THREE.Group();
  const hqDamageMeshes: THREE.Object3D[] = [];
  const scorchMat = new THREE.MeshStandardMaterial({ color: 0x171412, roughness: 0.96, metalness: 0.04 });
  const rubbleMat = new THREE.MeshStandardMaterial({ color: 0x6b645c, roughness: 0.94 });
  const crackSpots: Array<[number, number, number, number]> = [
    [-8.5, 2.8, 11.4, 2.2],
    [8.2, 3.1, 11.4, 2.5],
    [-4.6, 0.45, 28.4, 1.2],
    [4.4, 0.45, 30.2, 1.3],
    [-12.6, 2.4, 22.0, 2.6],
    [12.6, 2.4, 29.8, 2.4],
    [0, 0.4, 34.4, 1.5],
    [-3.2, 6.55, 20.5, 2.8],
  ];
  crackSpots.forEach(([cx, cy, cz, sc]) => {
    const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(sc * 0.45, 0), rubbleMat);
    chunk.position.set(cx, cy, cz);
    chunk.scale.set(1.2, 0.65, 1.1);
    chunk.visible = false;
    hqDamageGroup.add(chunk);
    hqDamageMeshes.push(chunk);

    const scorch = new THREE.Mesh(new THREE.BoxGeometry(sc * 1.1, sc * 0.75, 0.75), scorchMat);
    scorch.position.set(cx, Math.max(0.4, cy), cz);
    scorch.visible = false;
    hqDamageGroup.add(scorch);
    hqDamageMeshes.push(scorch);
  });
  extRoot.add(hqDamageGroup);

  // 4. 13 INDEPENDENT FORTIFIED NATIONS (>=500m spacing, 240x220m compounds, Royal Palaces + Enterable Ministries & Arsenals)
  const nations: NationVisualRig[] = [];
  const towerGeo = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();

  const buildSwingingDoubleDoors = (
    halfSpan: number,
    doorH: number,
    frameMat: THREE.Material,
    trimMat: THREE.Material,
    glassPaneMat: THREE.Material,
  ) => {
    const leafW = halfSpan - 0.08;
    const makeWing = (hingeSign: 1 | -1) => {
      const pivot = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(leafW, doorH, 0.18), frameMat);
      slab.position.set(hingeSign * (leafW * 0.5), doorH * 0.5, 0);
      pivot.add(slab);
      const inlay = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.84, doorH * 0.86, 0.21), trimMat);
      inlay.position.set(hingeSign * (leafW * 0.5), doorH * 0.5, 0);
      pivot.add(inlay);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.48, doorH * 0.42, 0.24), glassPaneMat);
      glass.position.set(hingeSign * (leafW * 0.5), doorH * 0.64, 0);
      pivot.add(glass);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.34), goldMat);
      handle.position.set(hingeSign * (leafW * 0.88), doorH * 0.38, 0);
      pivot.add(handle);
      return pivot;
    };
    return { left: makeWing(1), right: makeWing(-1) };
  };

  // Instanced province urban pads, street grids & full architectural districts across all 13 nations
  const luxNationIndices: number[] = [];
  const histNationIndices: number[] = [];
  NATION_SPECS.forEach((s, idx) => {
    if (s.tier === 'luxury_modern') luxNationIndices.push(idx);
    else histNationIndices.push(idx);
  });

  const provincePadGeo = new THREE.PlaneGeometry(NATION_COMPOUND_HALF_W * 2 - 4, NATION_COMPOUND_HALF_D * 2 - 4);
  if (luxNationIndices.length > 0) {
    const luxPadInst = new THREE.InstancedMesh(
      provincePadGeo,
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72, metalness: 0.14 }),
      luxNationIndices.length,
    );
    luxNationIndices.forEach((nIdx, i) => {
      const [px, , pz] = NATION_SPECS[nIdx].palacePos;
      dummy.position.set(px, 0.018, pz);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      luxPadInst.setMatrixAt(i, dummy.matrix);
    });
    luxPadInst.instanceMatrix.needsUpdate = true;
    luxPadInst.receiveShadow = true;
    extRoot.add(luxPadInst);
  }
  if (histNationIndices.length > 0) {
    const histPadInst = new THREE.InstancedMesh(
      provincePadGeo,
      new THREE.MeshStandardMaterial({ color: 0xc8b596, roughness: 0.88, metalness: 0.04 }),
      histNationIndices.length,
    );
    histNationIndices.forEach((nIdx, i) => {
      const [px, , pz] = NATION_SPECS[nIdx].palacePos;
      dummy.position.set(px, 0.018, pz);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      histPadInst.setMatrixAt(i, dummy.matrix);
    });
    histPadInst.instanceMatrix.needsUpdate = true;
    histPadInst.receiveShadow = true;
    extRoot.add(histPadInst);
  }

  // Batched internal avenues across all 13 nations (4 boulevards per nation = 52 segments in 1 draw call)
  const nationRoadInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), asphaltMat, NATION_SPECS.length * 4);
  let roadIdx = 0;
  NATION_SPECS.forEach((s) => {
    const [px, , pz] = s.palacePos;
    const avenues: Array<[number, number, number, number]> = [
      [px, pz + 44, 232, 11],
      [px, pz - 44, 232, 11],
      [px - 44, pz, 11, 212],
      [px + 44, pz, 11, 212],
    ];
    for (const [ax, az, aw, al] of avenues) {
      dummy.position.set(ax, 0.032, az);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(aw, al, 1);
      dummy.updateMatrix();
      nationRoadInst.setMatrixAt(roadIdx++, dummy.matrix);
    }
  });
  nationRoadInst.instanceMatrix.needsUpdate = true;
  nationRoadInst.receiveShadow = true;
  extRoot.add(nationRoadInst);

  // Full outer perimeter architectural district surrounding each 240x220 nation compound (100% clear of palaces/ministries/bases/SAMs)
  const luxuryTowers: Array<{ x: number; z: number; w: number; h: number; d: number }> = [];
  const historicTowers: Array<{ x: number; z: number; w: number; h: number; d: number }> = [];

  for (const spec of NATION_SPECS) {
    const [px, , pz] = spec.palacePos;
    const isLux = spec.tier === 'luxury_modern';
    const minPos = getNationMinistryOfDefensePos(spec);
    const basePos = getNationMilitaryBasePos(spec);
    const secSamPos = getNationSecondarySamPos(spec);
    const samDx = spec.samPos[0] - px;
    const samDz = spec.samPos[2] - pz;
    const secSamDx = secSamPos[0] - px;
    const secSamDz = secSamPos[2] - pz;
    const minDx = minPos[0] - px;
    const minDz = minPos[2] - pz;
    const baseDx = basePos[0] - px;
    const baseDz = basePos[2] - pz;
    const gateDx = spec.welcomeGatePos[0] - px;
    const gateDz = spec.welcomeGatePos[2] - pz;
    const gateSide = getNationGateSide(spec);

    const districtOffsets: Array<[number, number, number, number, number]> = [
      [-94, -82, 16, 46, 16],
      [-28, -82, 16, 56, 16],
      [28, -82, 16, 52, 16],
      [94, -82, 16, 48, 16],
      [-96, -18, 15, 40, 15],
      [-96, 18, 15, 36, 15],
      [96, -18, 15, 42, 15],
      [96, 18, 15, 38, 15],
      [-94, 82, 15, 34, 15],
      [-28, 82, 15, 30, 15],
      [28, 82, 15, 32, 15],
      [94, 82, 15, 34, 15],
      [-68, -82, 14, 48, 14],
      [68, -82, 14, 50, 14],
      [-68, 82, 14, 30, 14],
      [68, 82, 14, 32, 14],
    ];
    for (const [ox, oz, w, h, d] of districtOffsets) {
      if (Math.hypot(ox - samDx, oz - samDz) < 24) continue;
      if (Math.hypot(ox - secSamDx, oz - secSamDz) < 24) continue;
      if (Math.hypot(ox - minDx, oz - minDz) < 28) continue;
      if (Math.hypot(ox - baseDx, oz - baseDz) < 30) continue;
      if (Math.hypot(ox - gateDx, oz - gateDz) < 24) continue;
      if (gateSide === 'east' && Math.abs(oz) < 22 && ox > 40) continue;
      if (Math.abs(ox) < 40 && Math.abs(oz) < 48) continue;
      const scaledH = h * spec.towerHeightScale;
      if (isLux) {
        luxuryTowers.push({ x: px + ox, z: pz + oz, w, h: scaledH, d });
      } else {
        historicTowers.push({ x: px + ox, z: pz + oz, w, h: scaledH, d });
      }
    }

    // Distinct Hollow Enterable Royal / Republican Presidential Palace Compound (STRICTLY NO MOSQUE OR MINARETS!)
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);

    const palaceMat = new THREE.MeshStandardMaterial({
      color: isLux ? 0xf8fafc : spec.secondaryHex,
      roughness: isLux ? 0.28 : 0.68,
      metalness: isLux ? 0.22 : 0.1,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: spec.accentHex,
      roughness: isLux ? 0.24 : 0.42,
      metalness: isLux ? 0.64 : 0.36,
    });
    const carpetMat = new THREE.MeshStandardMaterial({
      color: isLux ? 0x991b1b : 0x7f1d1d,
      roughness: 0.75,
    });
    const woodDeskMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.38 });
    const bronzeDoorMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1d, roughness: 0.34, metalness: 0.65 });
    const glassDoorMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.08, metalness: 0.88 });
    const waterPoolMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.1,
      metalness: 0.55,
      emissive: 0x0369a1,
      emissiveIntensity: 0.22,
    });

    // Grand Marble/Limestone Ceremonial Plaza (66m x 58m, centered at z=+12 so z: -17..+41)
    const yard = new THREE.Mesh(
      new THREE.BoxGeometry(66, 0.22, 58),
      isLux ? concreteMat : sandstoneMat,
    );
    yard.position.set(0, 0.08, 12);
    yard.receiveShadow = true;
    pg.add(yard);

    // Royal Red Carpet Runner leading from Gatehouse across Sweeping Steps directly behind Executive Desk
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.04, 52), carpetMat);
    carpet.position.set(0, 0.22, 3.5);
    pg.add(carpet);

    // Wide 3-Step Grand Entrance Staircase + Portico Colonnade (6 Classical Fluted Pillars, z = 0.5..7.5)
    for (const [stepY, stepZ, stepW, stepD] of [
      [0.14, 7.6, 22, 2.2],
      [0.2, 5.9, 21, 2.0],
      [0.24, 3.8, 20, 4.2],
    ]) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(stepW, 0.12, stepD), isLux ? concreteMat : sandstoneMat);
      step.position.set(0, stepY, stepZ);
      step.receiveShadow = true;
      pg.add(step);
    }

    const hallH = isLux ? 12.6 : 11.4;
    for (const cx of [-9.4, -6.8, -4.6, 4.6, 6.8, 9.4]) {
      const porticoCol = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.5, 7.6, 12),
        isLux ? concreteMat : palaceMat,
      );
      porticoCol.position.set(cx, 3.9, 5.2);
      pg.add(porticoCol);
      const colPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.45, 1.25), accentMat);
      colPlinth.position.set(cx, 0.42, 5.2);
      pg.add(colPlinth);
      const colCap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 1.3), goldMat);
      colCap.position.set(cx, 7.8, 5.2);
      pg.add(colCap);
    }
    // Portico Canopy Architrave & Classical Royal Pediment Crest (ZERO domes/minarets)
    const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(21.6, 0.9, 6.2), palaceMat);
    porticoRoof.position.set(0, 8.35, 2.8);
    pg.add(porticoRoof);
    const pedimentBar = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.55, 6.6), goldMat);
    pedimentBar.position.set(0, 8.95, 2.8);
    pg.add(pedimentBar);
    const gableMesh = new THREE.Mesh(
      new THREE.ConeGeometry(8.2, 2.8, 4),
      palaceMat,
    );
    gableMesh.rotation.y = Math.PI / 4;
    gableMesh.scale.set(1.65, 1.0, 0.48);
    gableMesh.position.set(0, 10.4, 3.6);
    pg.add(gableMesh);
    const crestDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.22, 18).rotateX(Math.PI / 2), goldMat);
    crestDisc.position.set(0, 9.8, 5.85);
    pg.add(crestDisc);

    // Hollow Enterable Royal Reception Hall (x: -14..+14, z: -24..0, wide open portal x: -4.0..+4.0 at z = -0.3)
    const hallFloor = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.22, 24),
      isLux ? concreteMat : sandstoneMat,
    );
    hallFloor.position.set(0, 0.14, -12);
    hallFloor.receiveShadow = true;
    pg.add(hallFloor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(28, hallH, 1.2), palaceMat);
    backWall.position.set(0, hallH * 0.5, -23.5);
    backWall.castShadow = true;
    pg.add(backWall);

    for (const sx of [-13.5, 13.5]) {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, hallH, 24), palaceMat);
      sideWall.position.set(sx, hallH * 0.5, -12);
      sideWall.castShadow = true;
      pg.add(sideWall);
    }

    for (const fx of [-9.0, 9.0]) {
      const frontJamb = new THREE.Mesh(new THREE.BoxGeometry(10.0, hallH, 1.2), palaceMat);
      frontJamb.position.set(fx, hallH * 0.5, -0.5);
      frontJamb.castShadow = true;
      pg.add(frontJamb);
    }

    const portalHeader = new THREE.Mesh(new THREE.BoxGeometry(8.2, hallH - 5.8, 1.4), palaceMat);
    portalHeader.position.set(0, 5.8 + (hallH - 5.8) * 0.5, -0.5);
    pg.add(portalHeader);

    const portalCrown = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.85, 1.75), goldMat);
    portalCrown.position.set(0, 6.0, -0.35);
    pg.add(portalCrown);

    // Swinging Double Palace Entrance Doors (Hinged at x = ±3.95, z = -0.3)
    const palaceDoors = buildSwingingDoubleDoors(3.95, 5.5, bronzeDoorMat, goldMat, glassDoorMat);
    palaceDoors.left.position.set(-3.95, 0.18, -0.3);
    palaceDoors.right.position.set(3.95, 0.18, -0.3);
    pg.add(palaceDoors.left);
    pg.add(palaceDoors.right);

    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(29.0, 0.9, 24.8), palaceMat);
    roofSlab.position.set(0, hallH + 0.45, -12);
    pg.add(roofSlab);

    // Rooftop Balustrade Cornice Trim (clean monumental executive roofline — ZERO mosque domes!)
    const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(29.6, 1.15, 25.4), accentMat);
    roofParapet.position.set(0, hallH + 1.15, -12);
    pg.add(roofParapet);

    // Interior Royal Reception Columns & Illuminated Chandelier
    for (const cx of [-8.2, 8.2]) {
      for (const cz of [-6.0, -17.0]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, hallH - 0.5, 10), goldMat);
        col.position.set(cx, (hallH - 0.5) * 0.5 + 0.2, cz);
        pg.add(col);
      }
    }
    const chandelier = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 0.9, 1.1, 12),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 }),
    );
    chandelier.position.set(0, hallH - 1.5, -12.5);
    pg.add(chandelier);

    // Interior Back-Wall National Flag Backdrop & Gold Emblem (z = -22.75)
    const wallFlag = new THREE.Mesh(
      new THREE.PlaneGeometry(8.6, 5.0),
      new THREE.MeshStandardMaterial({
        map: nationFlagTextures[spec.id],
        roughness: 0.4,
        side: THREE.DoubleSide,
      }),
    );
    wallFlag.position.set(0, 6.2, -22.75);
    pg.add(wallFlag);

    // Presidential Executive Desk (z = -17.6) + President Throne Chair (z = -20.2) + Guest Diplomatic Chair (z = -14.8)
    const execDesk = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.94, 1.6), woodDeskMat);
    execDesk.position.set(0, 0.7, -17.6);
    pg.add(execDesk);
    const deskCrest = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.54, 0.14), goldMat);
    deskCrest.position.set(0, 0.74, -16.75);
    pg.add(deskCrest);

    const buildLuxuryChair = (chairColor: number) => {
      const ch = new THREE.Group();
      const seatMat = new THREE.MeshStandardMaterial({ color: chairColor, roughness: 0.45 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.46, 1.1), seatMat);
      base.position.y = 0.25;
      ch.add(base);
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.25, 0.24), seatMat);
      back.position.set(0, 0.9, -0.44);
      ch.add(back);
      for (const ax of [-0.56, 0.56]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 1.0), goldMat);
        arm.position.set(ax, 0.55, 0);
        ch.add(arm);
      }
      return ch;
    };

    const presChair = buildLuxuryChair(isLux ? 0x1e293b : 0x7f1d1d);
    presChair.position.set(0, 0.24, -20.2);
    pg.add(presChair);

    const guestChair = buildLuxuryChair(0x78350f);
    guestChair.position.set(0, 0.24, -14.8);
    guestChair.rotation.y = Math.PI;
    pg.add(guestChair);

    // 4 Distinct Regional Royal / Republican Palace Facade Archetypes (NONE resemble a mosque!)
    const gStyle: 'neoclassic' | 'gulf_royal' | 'citadel_pylon' | 'imperial_tiered' =
      spec.id === 'us' || spec.id === 'eu' || spec.id === 'il'
        ? 'neoclassic'
        : spec.id === 'sa' || spec.id === 'ae' || spec.id === 'qa' || spec.id === 'kw' || spec.id === 'bh'
        ? 'gulf_royal'
        : spec.id === 'eg' || spec.id === 'sy'
        ? 'citadel_pylon'
        : 'imperial_tiered';

    if (gStyle === 'neoclassic') {
      // Neoclassical Republican Chancellery: glass rear atrium, flat stepped attic pediment & flanking colonnade wings
      const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(27.4, hallH - 0.8, 0.25), glassTowerMat);
      glassPanel.position.set(0, hallH * 0.5, -24.2);
      pg.add(glassPanel);
      const atticCrown = new THREE.Mesh(new THREE.BoxGeometry(16, 2.2, 12), palaceMat);
      atticCrown.position.set(0, hallH + 2.4, -12);
      pg.add(atticCrown);
      const atticCap = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.65, 13.2), goldMat);
      atticCap.position.set(0, hallH + 3.6, -12);
      pg.add(atticCap);
      for (const wx of [-18.5, 18.5]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(9.0, 9.2, 12.5), palaceMat);
        wing.position.set(wx, 4.6, -7.2);
        pg.add(wing);
        const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.6, 13.1), accentMat);
        wingRoof.position.set(wx, 9.4, -7.2);
        pg.add(wingRoof);
      }
    } else if (gStyle === 'gulf_royal') {
      // Gulf Royal Executive Palace: twin square fortress corner pylons (flat crenellated crowns), turquoise reflection pools & palm avenue
      for (const wx of [-18.5, 18.5]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(9.0, 9.6, 12.5), palaceMat);
        wing.position.set(wx, 4.8, -7.2);
        pg.add(wing);
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(4.8, 16.5, 4.8), palaceMat);
        pylon.position.set(wx > 0 ? 15.6 : -15.6, 8.25, -1.5);
        pg.add(pylon);
        const pylonCrown = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.1, 5.6), goldMat);
        pylonCrown.position.set(wx > 0 ? 15.6 : -15.6, 16.8, -1.5);
        pg.add(pylonCrown);
        const pool = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 16), waterPoolMat);
        pool.position.set(wx > 0 ? 9.5 : -9.5, 0.24, 17);
        pg.add(pool);
        const palmTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 7.2, 6), palmTrunkMat);
        palmTrunk.position.set(wx, 3.6, 16);
        pg.add(palmTrunk);
        const palmLeaf = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.2, 7), palmLeafMat);
        palmLeaf.position.set(wx, 7.5, 16);
        pg.add(palmLeaf);
      }
    } else if (gStyle === 'citadel_pylon') {
      // Heritage Monumental Citadel Palace: twin trapezoidal pylon gate wings, carved sandstone architrave & courtyard obelisk steles
      for (const pxSide of [-1, 1]) {
        const pylonWing = new THREE.Mesh(new THREE.BoxGeometry(7.2, 13.8, 6.2), palaceMat);
        pylonWing.position.set(pxSide * 15.5, 6.9, -2.5);
        pg.add(pylonWing);
        const pylonTrim = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.9, 6.8), accentMat);
        pylonTrim.position.set(pxSide * 15.5, 14.0, -2.5);
        pg.add(pylonTrim);
        const stele = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 8.5, 4), sandstoneMat);
        stele.rotation.y = Math.PI / 4;
        stele.position.set(pxSide * 13.5, 4.3, 21);
        pg.add(stele);
        const steleTip = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.4, 4), goldMat);
        steleTip.rotation.y = Math.PI / 4;
        steleTip.position.set(pxSide * 13.5, 9.2, 21);
        pg.add(steleTip);
      }
    } else {
      // Imperial Tiered Sovereignty Hall: stepped multi-eave layered roofs & crimson/gold honor plinths
      for (const [tierW, tierD, tierY, tierMat] of [
        [26, 22, hallH + 2.0, accentMat],
        [20, 16, hallH + 3.6, palaceMat],
        [14, 10, hallH + 5.0, goldMat],
      ] as Array<[number, number, number, THREE.Material]>) {
        const eave = new THREE.Mesh(new THREE.BoxGeometry(tierW, 0.95, tierD), tierMat);
        eave.position.set(0, tierY, -12);
        pg.add(eave);
      }
      for (const lx of [-6.8, 6.8]) {
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 2.4), sandstoneMat);
        plinth.position.set(lx, 1.1, 10.2);
        pg.add(plinth);
        const crestLion = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 1.5), goldMat);
        crestLion.position.set(lx, 2.8, 10.2);
        pg.add(crestLion);
      }
    }

    // Open Grand Diplomatic Gatehouse & Guarded Forecourt Wall (South Side z = +28 in local coords)
    for (const gx of [-18, 18]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(24, 4.6, 1.4), palaceMat);
      wall.position.set(gx, 2.3, 28);
      pg.add(wall);
    }
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(12, 1.8, 1.8), accentMat);
    archTop.position.set(0, 5.8, 28);
    pg.add(archTop);

    // Tall National Flag Mast
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 24, 8), darkSteelMat);
    pole.position.set(16.5, 12, 19);
    pg.add(pole);
    const flagGeo = new THREE.PlaneGeometry(7.2, 4.2);
    flagGeo.translate(3.6, 0, 0);
    const flagMesh = new THREE.Mesh(
      flagGeo,
      new THREE.MeshStandardMaterial({
        map: nationFlagTextures[spec.id],
        roughness: 0.42,
        side: THREE.DoubleSide,
      }),
    );
    flagMesh.position.set(16.6, 21.4, 19);
    pg.add(flagMesh);

    // Articulated President NPC (stands behind desk at PRESIDENT_STAND_POS, walks out to welcome & sits to negotiate)
    const presGroup = new THREE.Group();
    presGroup.position.set(PRESIDENT_STAND_POS.x, 0.24, PRESIDENT_STAND_POS.z);
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.52 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });
    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
    const sashMat = new THREE.MeshStandardMaterial({ color: spec.accentHex, roughness: 0.38 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a78b, roughness: 0.78 });

    const hipRoot = new THREE.Group();
    hipRoot.position.y = 0.88;
    presGroup.add(hipRoot);

    const buildLeg = (lx: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(lx, 0, 0);
      const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.86, 0.22), suitMat);
      legMesh.position.y = -0.43;
      pivot.add(legMesh);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.3), darkSteelMat);
      shoe.position.set(0, -0.84, 0.05);
      pivot.add(shoe);
      hipRoot.add(pivot);
      return pivot;
    };
    const leftLegPivot = buildLeg(-0.11);
    const rightLegPivot = buildLeg(0.11);

    const torsoGroup = new THREE.Group();
    hipRoot.add(torsoGroup);
    const pTorso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.3), suitMat);
    pTorso.position.y = 0.36;
    torsoGroup.add(pTorso);
    const pShirt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.32, 0.31), shirtMat);
    pShirt.position.set(0, 0.56, 0.01);
    torsoGroup.add(pShirt);
    const pSash = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.32), sashMat);
    pSash.position.set(0.06, 0.36, 0);
    pSash.rotation.z = 0.26;
    torsoGroup.add(pSash);
    const pNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.14, 8), skinMat);
    pNeck.position.y = 0.75;
    torsoGroup.add(pNeck);

    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), skinMat);
    pHead.position.y = 0.93;
    pHead.scale.set(0.92, 1.06, 0.98);
    torsoGroup.add(pHead);
    const pHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.185, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat,
    );
    pHair.position.set(0, 0.02, -0.01);
    pHead.add(pHair);
    for (const ex of [-0.06, 0.06]) {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.016, 0.02), hairMat);
      brow.position.set(ex, 0.045, 0.165);
      pHead.add(brow);
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.024, 0.02), eyeWhiteMat);
      eye.position.set(ex, 0.018, 0.165);
      pHead.add(eye);
      const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.024), pupilMat);
      pupil.position.set(ex, 0.018, 0.169);
      pHead.add(pupil);
    }
    const pNose = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.055, 0.045), skinMat);
    pNose.position.set(0, -0.01, 0.18);
    pHead.add(pNose);
    const pMouth = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, 0.018), hairMat);
    pMouth.position.set(0, -0.065, 0.166);
    pHead.add(pMouth);

    const buildArm = (ax: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(ax, 0.64, 0);
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.14), suitMat);
      sleeve.position.y = -0.26;
      pivot.add(sleeve);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), skinMat);
      hand.position.y = -0.56;
      pivot.add(hand);
      torsoGroup.add(pivot);
      return pivot;
    };
    const leftArmPivot = buildArm(-0.35);
    const rightArmPivot = buildArm(0.35);

    pg.add(presGroup);
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('state_president', presGroup, {
        forceReplace: true,
        tintHex: spec.accentHex,
      });
      void sketchfabRegistry.attachToGroup('foreign_palace_facade', pg, {
        yOffset: hallH + 1.55,
        zOffset: -12,
        tintHex: spec.secondaryHex,
      });
      for (const gx of [-5.2, 5.2]) {
        void sketchfabRegistry.attachToGroup('palace_gate_guardian', pg, {
          xOffset: gx,
          yOffset: 0.25,
          zOffset: 8.2,
        });
      }
    }

    const presidentRig: PresidentRig = {
      hipRoot,
      leftLegPivot,
      rightLegPivot,
      torsoGroup,
      head: pHead,
      leftArmPivot,
      rightArmPivot,
      phase: 'hall_stand',
      x: PRESIDENT_STAND_POS.x,
      z: PRESIDENT_STAND_POS.z,
      yaw: 0,
      walkPhase: 0,
      seatedPose: false,
      gesturing: false,
    };

    // Ceremonial Honor Guard flanking Palace Steps (salute when peaceful reception begins)
    const honorGuards: Array<{ group: THREE.Group; rightArmPivot: THREE.Group }> = [];
    const guardMat = new THREE.MeshStandardMaterial({
      color: isLux ? 0x0f172a : spec.secondaryHex,
      roughness: 0.58,
    });
    for (const gx of [-5.4, 5.4]) {
      const hg = new THREE.Group();
      hg.position.set(gx, 0.24, 3.5);
      const gLegs = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.86, 0.24), darkSteelMat);
      gLegs.position.y = 0.43;
      hg.add(gLegs);
      const gBody = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.28), guardMat);
      gBody.position.y = 1.2;
      hg.add(gBody);
      const gBelt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.3), accentMat);
      gBelt.position.y = 0.92;
      hg.add(gBelt);
      const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 10), skinMat);
      gHead.position.y = 1.72;
      gHead.scale.set(0.92, 1.06, 0.98);
      hg.add(gHead);
      for (const ex of [-0.055, 0.055]) {
        const gEye = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.02, 0.02), eyeWhiteMat);
        gEye.position.set(ex, 0.015, 0.155);
        gHead.add(gEye);
        const gPupil = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.024), pupilMat);
        gPupil.position.set(ex, 0.015, 0.158);
        gHead.add(gPupil);
      }
      const gNose = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.048, 0.04), skinMat);
      gNose.position.set(0, -0.012, 0.165);
      gHead.add(gNose);
      const gCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.16, 10), accentMat);
      gCap.position.y = 1.88;
      hg.add(gCap);
      const gVisor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.12), darkSteelMat);
      gVisor.position.set(0, 1.81, 0.16);
      hg.add(gVisor);
      const gArmPivot = new THREE.Group();
      gArmPivot.position.set(0.32, 1.46, 0);
      const gArm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.5, 0.13), guardMat);
      gArm.position.y = -0.24;
      gArmPivot.add(gArm);
      hg.add(gArmPivot);
      pg.add(hg);
      honorGuards.push({ group: hg, rightArmPivot: gArmPivot });
    }
    extRoot.add(pg);

    // Enterable Fortified Ministry of Defense inside each Nation (28x22m hollow operations hall at minPos)
    const minGroup = new THREE.Group();
    minGroup.position.set(...minPos);
    const minPad = new THREE.Mesh(new THREE.BoxGeometry(34, 0.22, 28), concreteMat);
    minPad.position.y = 0.08;
    minPad.receiveShadow = true;
    minGroup.add(minPad);
    const minFloor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.22, 22), darkSteelMat);
    minFloor.position.y = 0.14;
    minGroup.add(minFloor);
    const minWallH = 7.8;
    const minBack = new THREE.Mesh(new THREE.BoxGeometry(28, minWallH, 1.1), palaceMat);
    minBack.position.set(0, minWallH * 0.5, -10.45);
    minGroup.add(minBack);
    for (const sx of [-13.45, 13.45]) {
      const mSide = new THREE.Mesh(new THREE.BoxGeometry(1.1, minWallH, 22), palaceMat);
      mSide.position.set(sx, minWallH * 0.5, 0);
      minGroup.add(mSide);
    }
    for (const fx of [-8.8, 8.8]) {
      const mJamb = new THREE.Mesh(new THREE.BoxGeometry(10.4, minWallH, 1.1), palaceMat);
      mJamb.position.set(fx, minWallH * 0.5, 10.45);
      minGroup.add(mJamb);
    }
    const minHeader = new THREE.Mesh(new THREE.BoxGeometry(7.6, minWallH - 4.6, 1.25), palaceMat);
    minHeader.position.set(0, 4.6 + (minWallH - 4.6) * 0.5, 10.45);
    minGroup.add(minHeader);
    const minTrim = new THREE.Mesh(new THREE.BoxGeometry(28.6, 0.65, 22.6), accentMat);
    minTrim.position.set(0, minWallH + 0.3, 0);
    minGroup.add(minTrim);
    const minRoof = new THREE.Mesh(new THREE.BoxGeometry(28.2, 0.6, 22.2), concreteMat);
    minRoof.position.set(0, minWallH + 0.1, 0);
    minGroup.add(minRoof);
    const minDoors = buildSwingingDoubleDoors(3.55, 4.4, darkSteelMat, accentMat, glassDoorMat);
    minDoors.left.position.set(-3.55, 0.18, 10.45);
    minDoors.right.position.set(3.55, 0.18, 10.45);
    minGroup.add(minDoors.left);
    minGroup.add(minDoors.right);
    // Ministry War-Room Tactical Table & Illuminated Wall Situation Screen inside
    const warTable = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.95, 2.4), darkSteelMat);
    warTable.position.set(0, 0.65, 0);
    minGroup.add(warTable);
    const warScreenGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 1.95),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    warScreenGlow.rotation.x = -Math.PI / 2;
    warScreenGlow.position.set(0, 1.15, 0);
    minGroup.add(warScreenGlow);
    const backBriefScr = new THREE.Mesh(
      new THREE.PlaneGeometry(10.5, 3.6),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }),
    );
    backBriefScr.position.set(0, 3.6, -9.85);
    minGroup.add(backBriefScr);
    const heliPadRing = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 0.08, 16), accentMat);
    heliPadRing.position.set(-6.5, minWallH + 0.45, -2);
    minGroup.add(heliPadRing);
    const minRadar = new THREE.Mesh(new THREE.SphereGeometry(1.65, 10, 8), concreteMat);
    minRadar.position.set(7.5, minWallH + 1.1, -3);
    minGroup.add(minRadar);
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('ministry_facade', minGroup, {
        yOffset: minWallH + 0.5,
        tintHex: spec.secondaryHex,
      });
    }
    extRoot.add(minGroup);

    // Strong Enterable Foreign Military Base & Arsenal Compound inside each Nation (scaled with militaryPower)
    const milBaseGroup = new THREE.Group();
    milBaseGroup.position.set(...basePos);
    const milPad = new THREE.Mesh(new THREE.BoxGeometry(42, 0.22, 34), concreteMat);
    milPad.position.y = 0.08;
    milBaseGroup.add(milPad);
    // Hollow Enterable Command Bunker (16x12m, South doorway |dx| <= 3.0 at z = +5.5)
    const bunkH = 5.8;
    const bunkFloor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 12), darkSteelMat);
    bunkFloor.position.y = 0.14;
    milBaseGroup.add(bunkFloor);
    const bunkBack = new THREE.Mesh(new THREE.BoxGeometry(16, bunkH, 1.0), hescoMat);
    bunkBack.position.set(0, bunkH * 0.5, -5.5);
    milBaseGroup.add(bunkBack);
    for (const bx of [-7.5, 7.5]) {
      const bSide = new THREE.Mesh(new THREE.BoxGeometry(1.0, bunkH, 12), hescoMat);
      bSide.position.set(bx, bunkH * 0.5, 0);
      milBaseGroup.add(bSide);
    }
    for (const fx of [-5.5, 5.5]) {
      const bFront = new THREE.Mesh(new THREE.BoxGeometry(5.0, bunkH, 1.0), hescoMat);
      bFront.position.set(fx, bunkH * 0.5, 5.5);
      milBaseGroup.add(bFront);
    }
    const bunkLintel = new THREE.Mesh(new THREE.BoxGeometry(6.0, bunkH - 3.8, 1.1), hescoMat);
    bunkLintel.position.set(0, 3.8 + (bunkH - 3.8) * 0.5, 5.5);
    milBaseGroup.add(bunkLintel);
    const bunkRoof = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.6, 12.4), hescoMat);
    bunkRoof.position.set(0, bunkH + 0.25, 0);
    milBaseGroup.add(bunkRoof);
    const bunkerTrim = new THREE.Mesh(new THREE.BoxGeometry(16.7, 0.5, 12.7), accentMat);
    bunkerTrim.position.set(0, bunkH + 0.65, 0);
    milBaseGroup.add(bunkerTrim);
    const opsDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 1.2), darkSteelMat);
    opsDesk.position.set(0, 0.6, -2.5);
    milBaseGroup.add(opsDesk);

    // Twin Base Radar & Anti-Air Watchtowers
    for (const rx of [-5.8, 5.8]) {
      const radarPole = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 6.4, 8), darkSteelMat);
      radarPole.position.set(rx, 8.8, -2);
      milBaseGroup.add(radarPole);
      const radarDish = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.9, 0.45), accentMat);
      radarDish.position.set(rx, 11.8, -2);
      radarDish.rotation.x = -0.35;
      milBaseGroup.add(radarDish);
    }

    // Twin Armored Arsenal Hangars + Munitions Revetments flanking Command Bunker
    for (const bx of [-14.0, 14.0]) {
      const ammoDepotGroup = new THREE.Group();
      ammoDepotGroup.position.set(bx, 0, 0.5);
      const ammoBay = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.8, 13.0), darkSteelMat);
      ammoBay.position.set(0, 2.4, 0);
      ammoDepotGroup.add(ammoBay);
      milBaseGroup.add(ammoDepotGroup);
      if (sketchfabRegistry) {
        void sketchfabRegistry.attachToGroup('military_hangar', ammoDepotGroup, {
          nonUniformScale: [7.0 / 20, 4.8 / 8.2, 13.0 / 24],
          tintHex: spec.secondaryHex,
        });
      }
      const blastWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.0, 26), hescoMat);
      blastWall.position.set(bx > 0 ? 19.2 : -19.2, 2.0, 0);
      milBaseGroup.add(blastWall);
    }
    const baseFlagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 15, 6), darkSteelMat);
    baseFlagPole.position.set(-5.6, 7.5, 4.8);
    milBaseGroup.add(baseFlagPole);
    const baseFlag = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 2.3),
      new THREE.MeshStandardMaterial({ map: nationFlagTextures[spec.id], side: THREE.DoubleSide }),
    );
    baseFlag.position.set(-3.7, 13.5, 4.8);
    milBaseGroup.add(baseFlag);
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('command_base', milBaseGroup, {
        yOffset: bunkH + 0.85,
        tintHex: spec.secondaryHex,
      });
    }
    extRoot.add(milBaseGroup);

    // Helper to build a Heavy SAM / AA Battery at any world position
    const buildForeignSamBattery = (pos: [number, number, number], tubes: number) => {
      const samGroup = new THREE.Group();
      samGroup.position.set(...pos);
      const samPad = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.55, 8.4), concreteMat);
      samPad.position.y = 0.25;
      samGroup.add(samPad);
      const samShield = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.6, 0.8), accentMat);
      samShield.position.set(0, 1.0, 4.1);
      samGroup.add(samShield);
      const samRadarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 3.4, 8), darkSteelMat);
      samRadarBase.position.set(0, 2.0, 0);
      samGroup.add(samRadarBase);
      const samRadarPod = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 1.1), accentMat);
      samRadarPod.position.set(0, 4.0, 0);
      samGroup.add(samRadarPod);

      const muzzles: THREE.Object3D[] = [];
      const tubeCoords: Array<[number, number]> =
        tubes >= 6
          ? [
              [-2.4, -2.0],
              [0, -2.0],
              [2.4, -2.0],
              [-2.4, 2.0],
              [0, 2.0],
              [2.4, 2.0],
            ]
          : [
              [-1.8, -1.6],
              [1.8, -1.6],
              [-1.8, 1.6],
              [1.8, 1.6],
            ];
      for (const [tx, tz] of tubeCoords) {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 7.8, 8), darkSteelMat);
        tube.position.set(tx, 4.1, tz);
        samGroup.add(tube);
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.45, 8), accentMat);
        band.position.set(tx, 6.8, tz);
        samGroup.add(band);
        const muz = new THREE.Object3D();
        muz.position.set(tx, 8.2, tz);
        samGroup.add(muz);
        muzzles.push(muz);
      }
      if (sketchfabRegistry) {
        void sketchfabRegistry.attachToGroup(isLux ? 'sam_patriot' : 'sam_s400', samGroup, {
          preserveChildren: [samPad, ...muzzles],
          tintHex: spec.accentHex,
        });
      }
      extRoot.add(samGroup);
      return muzzles;
    };

    const samMuzzles = buildForeignSamBattery(spec.samPos, spec.militaryPower >= 1.7 ? 6 : 4);
    const secondarySamMuzzles = buildForeignSamBattery(secSamPos, 4);

    // Corner Fortification Bastions & Perimeter Gate Towers around the 240x220m Nation Wall
    for (const cx of [-NATION_COMPOUND_HALF_W, NATION_COMPOUND_HALF_W]) {
      for (const cz of [-NATION_COMPOUND_HALF_D, NATION_COMPOUND_HALF_D]) {
        const bastion = new THREE.Mesh(new THREE.BoxGeometry(7.2, 15.8, 7.2), isLux ? concreteMat : sandstoneMat);
        bastion.position.set(px + cx, 7.9, pz + cz);
        extRoot.add(bastion);
        const bCap = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.0, 7.8), accentMat);
        bCap.position.set(px + cx, 16.2, pz + cz);
        extRoot.add(bCap);
      }
    }
    const gateCenter: [number, number, boolean] =
      gateSide === 'east'
        ? [px + NATION_COMPOUND_HALF_W, pz, true]
        : gateSide === 'north'
        ? [px, pz - NATION_COMPOUND_HALF_D, false]
        : [px, pz + NATION_COMPOUND_HALF_D, false];
    for (const side of [-15.2, 15.2]) {
      const gTower = new THREE.Mesh(new THREE.BoxGeometry(4.2, 16.0, 4.2), darkSteelMat);
      gTower.position.set(
        gateCenter[0] + (gateCenter[2] ? 0 : side),
        8.0,
        gateCenter[1] + (gateCenter[2] ? side : 0),
      );
      extRoot.add(gTower);
    }
    const wallArch = new THREE.Mesh(
      new THREE.BoxGeometry(gateCenter[2] ? 3.2 : 32.0, 2.4, gateCenter[2] ? 32.0 : 3.2),
      accentMat,
    );
    wallArch.position.set(gateCenter[0], 14.8, gateCenter[1]);
    extRoot.add(wallArch);

    // Guarded Border Checkpoint Gate with Tall 14.5m Flanking Border Walls + Iraqi/Nation Flags
    const borderGroup = new THREE.Group();
    borderGroup.position.set(...spec.borderPos);
    borderGroup.rotation.y = spec.borderRotationY;
    for (const bx of [-8.0, 8.0]) {
      const booth = new THREE.Mesh(new THREE.BoxGeometry(3.0, 4.2, 3.2), concreteMat);
      booth.position.set(bx, 2.1, 0);
      borderGroup.add(booth);
      const bunker = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 1.6), sandbagMat);
      bunker.position.set(bx, 0.6, 2.8);
      borderGroup.add(bunker);
    }
    for (const side of [-1, 1]) {
      const frontierWall = new THREE.Mesh(new THREE.BoxGeometry(64, 14.5, 2.2), concreteMat);
      frontierWall.position.set(side * 42, 7.25, 0);
      borderGroup.add(frontierWall);
      const razorTop = new THREE.Mesh(new THREE.BoxGeometry(64, 1.1, 2.6), darkSteelMat);
      razorTop.position.set(side * 42, 14.9, 0);
      borderGroup.add(razorTop);
    }

    const borderArch = new THREE.Mesh(new THREE.BoxGeometry(17.5, 1.8, 2.4), darkSteelMat);
    borderArch.position.set(0, 7.2, 0);
    borderGroup.add(borderArch);

    const borderGateArm = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 0.16, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 }),
    );
    borderGateArm.position.set(-5.8, 1.35, 0);
    borderGroup.add(borderGateArm);

    const irPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8, 6), darkSteelMat);
    irPole.position.set(-8.5, 4, 2.5);
    borderGroup.add(irPole);
    const irFlag = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.3), iraqiBannerMat);
    irFlag.position.set(-7.3, 7.2, 2.5);
    borderGroup.add(irFlag);

    const fnPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8, 6), darkSteelMat);
    fnPole.position.set(8.5, 4, -2.5);
    borderGroup.add(fnPole);
    const fnFlag = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 1.3),
      new THREE.MeshStandardMaterial({ map: nationFlagTextures[spec.id], side: THREE.DoubleSide }),
    );
    fnFlag.position.set(7.3, 7.2, -2.5);
    borderGroup.add(fnFlag);

    extRoot.add(borderGroup);

    nations.push({
      id: spec.id,
      spec,
      palaceGroup: pg,
      palaceMat,
      palaceWorldPos: new THREE.Vector3(px, 0, pz),
      palaceDoorL: palaceDoors.left,
      palaceDoorR: palaceDoors.right,
      palaceDoorAngle: 0,
      ministryDoorL: minDoors.left,
      ministryDoorR: minDoors.right,
      ministryDoorAngle: 0,
      borderPos: new THREE.Vector3(...spec.borderPos),
      borderGateArm,
      samMuzzles,
      secondarySamMuzzles,
      presidentGroup: presGroup,
      presidentRightArm: rightArmPivot,
      presidentRig,
      honorGuards,
      flagMesh,
    });
  }

  // Tall 14.5m Impassable Destructible Nation Perimeter Walls (16 segments x 13 nations = 208 segments + Permanent Rubble Ruins)
  const nationWalls: NationWallVisualRig[] = [];
  const wallRubbleGeo = new THREE.DodecahedronGeometry(1.75, 0);
  const brokenSlabGeo = new THREE.BoxGeometry(5.8, 1.25, 3.0);
  const rebarGeo = new THREE.CylinderGeometry(0.06, 0.08, 3.2, 5);
  const wallRubbleMat = new THREE.MeshStandardMaterial({ color: 0x4b4742, roughness: 0.94 });
  const rubbleScorchMat = new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.96 });
  const nationWallAccentMats: Partial<Record<NationId, THREE.MeshStandardMaterial>> = {};
  for (const spec of NATION_SPECS) {
    nationWallAccentMats[spec.id] = new THREE.MeshStandardMaterial({
      color: spec.accentHex,
      roughness: 0.42,
      metalness: 0.35,
    });
  }

  for (const ws of NATION_WALL_SPECS) {
    const spec = NATION_SPECS.find((n) => n.id === ws.nationId)!;
    const isLux = spec.tier === 'luxury_modern';
    const intactMat = new THREE.MeshStandardMaterial({
      color: isLux ? 0x64748b : 0xb89f78,
      roughness: isLux ? 0.65 : 0.86,
      metalness: isLux ? 0.22 : 0.06,
    });
    const trimMat = nationWallAccentMats[ws.nationId]!;

    const intactGroup = new THREE.Group();
    intactGroup.position.set(ws.cx, 0, ws.cz);
    const wallBody = new THREE.Mesh(new THREE.BoxGeometry(ws.width, 14.5, ws.depth), intactMat);
    wallBody.position.y = 7.25;
    wallBody.receiveShadow = true;
    intactGroup.add(wallBody);

    const accentBand = new THREE.Mesh(
      new THREE.BoxGeometry(ws.width + 0.22, 0.9, ws.depth + 0.22),
      trimMat,
    );
    accentBand.position.y = 12.6;
    intactGroup.add(accentBand);

    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(ws.width + 0.48, 1.05, ws.depth + 0.48),
      darkSteelMat,
    );
    coping.position.y = 14.8;
    intactGroup.add(coping);

    const alongX = ws.width >= ws.depth;
    const span = Math.max(ws.width, ws.depth);
    for (const pOff of [-span * 0.3, 0, span * 0.3]) {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(alongX ? 1.8 : ws.width + 1.0, 14.5, alongX ? ws.depth + 1.0 : 1.8),
        darkSteelMat,
      );
      rib.position.set(alongX ? pOff : 0, 7.25, alongX ? 0 : pOff);
      intactGroup.add(rib);
    }
    extRoot.add(intactGroup);
    if (sketchfabRegistry) {
      const permSpec = SKETCHFAB_MODELS.perimeter_wall;
      void sketchfabRegistry.attachToGroup('perimeter_wall', intactGroup, {
        forceReplace: true,
        yawOffsetRad: alongX ? 0 : Math.PI / 2,
        nonUniformScale: alongX
          ? [ws.width / permSpec.targetSize[0], 14.5 / permSpec.targetSize[1], ws.depth / permSpec.targetSize[2]]
          : [ws.depth / permSpec.targetSize[0], 14.5 / permSpec.targetSize[1], ws.width / permSpec.targetSize[2]],
        tintHex: isLux ? 0x64748b : 0xb89f78,
      });
    }

    const rubbleGroup = new THREE.Group();
    rubbleGroup.position.set(ws.cx, 0, ws.cz);
    rubbleGroup.visible = false;
    const scorch = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(4.5, ws.width * 0.94), 0.14, Math.max(4.5, ws.depth * 2.1)),
      rubbleScorchMat,
    );
    scorch.position.y = 0.07;
    rubbleGroup.add(scorch);

    for (let k = -3; k <= 3; k++) {
      const offset = k * (span * 0.135);
      const chunk = new THREE.Mesh(wallRubbleGeo, wallRubbleMat);
      chunk.position.set(alongX ? offset : (k % 2) * 1.25, 0.82, alongX ? (k % 2) * 1.25 : offset);
      chunk.scale.set(1.35, 0.82, 1.2);
      chunk.rotation.set(k * 0.35, k * 0.75, 0.22);
      rubbleGroup.add(chunk);

      if (k % 2 === 0) {
        const slab = new THREE.Mesh(brokenSlabGeo, intactMat);
        slab.position.set(alongX ? offset * 0.85 : 0.75, 0.62, alongX ? -0.65 : offset * 0.85);
        slab.rotation.set(0.22, alongX ? 0.25 : Math.PI / 2 + 0.25, 0.18);
        rubbleGroup.add(slab);

        const rebar = new THREE.Mesh(rebarGeo, darkSteelMat);
        rebar.position.set(alongX ? offset : 0.3, 1.35, alongX ? 0.3 : offset);
        rebar.rotation.set(0.45, k * 0.6, -0.35);
        rubbleGroup.add(rebar);
      }
    }
    extRoot.add(rubbleGroup);

    nationWalls.push({
      id: ws.id,
      nationId: ws.nationId,
      intactGroup,
      rubbleGroup,
      intactMat,
    });
  }

  // Batched Instanced Luxury Towers & Historic Towers across all 13 nations (only 2 draw calls!)
  if (luxuryTowers.length > 0) {
    const luxInst = new THREE.InstancedMesh(towerGeo, glassTowerMat, luxuryTowers.length);
    const luxMatrices: THREE.Matrix4[] = [];
    const luxTarget = SKETCHFAB_MODELS.luxury_tower.targetSize;
    luxuryTowers.forEach((t, i) => {
      dummy.position.set(t.x, t.h * 0.5, t.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(t.w, t.h, t.d);
      dummy.updateMatrix();
      luxInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, 0, t.z);
      dummy.scale.set(t.w / luxTarget[0], t.h / luxTarget[1], t.d / luxTarget[2]);
      dummy.updateMatrix();
      luxMatrices.push(dummy.matrix.clone());
    });
    luxInst.instanceMatrix.needsUpdate = true;
    luxInst.computeBoundingSphere();
    extRoot.add(luxInst);
    if (sketchfabRegistry) {
      void upgradeInstancedWithSketchfab(sketchfabRegistry, 'luxury_tower', extRoot, luxMatrices, [luxInst], 2);
    }
  }
  if (historicTowers.length > 0) {
    const histInst = new THREE.InstancedMesh(towerGeo, sandstoneMat, historicTowers.length);
    const histMatrices: THREE.Matrix4[] = [];
    const histTarget = SKETCHFAB_MODELS.desert_house.targetSize;
    historicTowers.forEach((t, i) => {
      dummy.position.set(t.x, t.h * 0.5, t.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(t.w, t.h, t.d);
      dummy.updateMatrix();
      histInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, 0, t.z);
      dummy.scale.set(t.w / histTarget[0], t.h / histTarget[1], t.d / histTarget[2]);
      dummy.updateMatrix();
      histMatrices.push(dummy.matrix.clone());
    });
    histInst.instanceMatrix.needsUpdate = true;
    histInst.computeBoundingSphere();
    extRoot.add(histInst);
    if (sketchfabRegistry) {
      void upgradeInstancedWithSketchfab(sketchfabRegistry, 'desert_house', extRoot, histMatrices, [histInst], 2);
    }
  }

  // 5. 300,000 m² DESERT MEGA-BASE + ARSENALS + TENTS + WATCHTOWERS + 3 REAL UNDERGROUND BALLISTIC TUNNELS
  const desertBaseGroup = new THREE.Group();
  const {
    centerX,
    centerZ,
    minX,
    maxX,
    minZ,
    maxZ,
    gateMinX,
    gateMaxX,
    apronCenterX,
    apronCenterZ,
    apronWidth,
    apronDepth,
    parkedJets,
    wallHeight,
  } = FORTIFIED_TRAINING_BASE;

  // Vast 600m x 500m (300,000 m²) Desert Mega-Base Compound Yard (Compacted Gravel + Paved Asphalt Streets + Concrete Curbs & Pads)
  const basePad = new THREE.Mesh(
    new THREE.BoxGeometry(maxX - minX - 2, 0.14, maxZ - minZ - 2),
    new THREE.MeshStandardMaterial({ color: 0xbfa882, map: sandbagTex, roughness: 0.9, metalness: 0.03 }),
  );
  basePad.position.set(centerX, 0.04, centerZ);
  basePad.receiveShadow = true;
  desertBaseGroup.add(basePad);

  // Structured Paved Asphalt Road Network + Concrete Curbed Sidewalks + Motorpool Tarmac Bays
  const baseRoadAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.84, metalness: 0.06 });
  const baseCurbMat = new THREE.MeshStandardMaterial({ color: 0xb5afa3, roughness: 0.82, metalness: 0.05 });
  const baseBayConcreteMat = new THREE.MeshStandardMaterial({ color: 0x868177, roughness: 0.86, metalness: 0.04 });
  const baseRoadMarkMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const baseRoadDefs: Array<[number, number, number, number]> = [
    [centerX, 542, 22, 166], // Main North-Gate Boulevard down to Parade North Gate
    [centerX, 796, 22, 136], // South Avenue from Parade South Gate down to Apron/Tunnels
    [-355, 682, 18, 390], // West Base Logistics & Armor Highway
    [-55, 682, 18, 390], // East Base Hangar & Silo Highway
    [centerX, 508, 440, 16], // Northern Armor Readiness Avenue
    [centerX, 594, 440, 16], // HQ & Barracks Avenue
    [-372, 682, 168, 16], // West Connector to Parade West Gate
    [-38, 682, 168, 16], // East Connector to Parade East Gate
    [centerX, 762, 440, 16], // Southern Silo & Motorpool Road
  ];
  for (const [rx, rz, rw, rd] of baseRoadDefs) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(rw, rd), baseRoadAsphaltMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(rx, 0.13, rz);
    road.receiveShadow = true;
    desertBaseGroup.add(road);

    // Raised concrete curbs along outer shoulders of main roads
    const isNS = rd > rw;
    if (isNS) {
      for (const sx of [-rw * 0.5 - 0.8, rw * 0.5 + 0.8]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, rd), baseCurbMat);
        curb.position.set(rx + sx, 0.18, rz);
        curb.receiveShadow = true;
        desertBaseGroup.add(curb);
      }
    } else {
      for (const sz of [-rd * 0.5 - 0.8, rd * 0.5 + 0.8]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.22, 1.5), baseCurbMat);
        curb.position.set(rx, 0.18, rz + sz);
        curb.receiveShadow = true;
        desertBaseGroup.add(curb);
      }
    }
  }

  // Batched Yellow Lane Centerlines & Concrete Motorpool Pads + Streetlights across Mega-Base
  const baseDashCoords: Array<[number, number, boolean]> = [];
  for (let z = 472; z <= 618; z += 12) baseDashCoords.push([centerX, z, true]);
  for (let z = 736; z <= 858; z += 12) baseDashCoords.push([centerX, z, true]);
  for (let z = 508; z <= 862; z += 14) {
    baseDashCoords.push([-355, z, true], [-55, z, true]);
  }
  for (let x = -415; x <= 5; x += 14) {
    baseDashCoords.push([x, 508, false], [x, 594, false], [x, 762, false]);
  }
  const baseDashInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.38, 4.2), baseRoadMarkMat, baseDashCoords.length);
  const bDummy = new THREE.Object3D();
  baseDashCoords.forEach(([dx, dz, vert], i) => {
    bDummy.position.set(dx, 0.15, dz);
    bDummy.rotation.set(-Math.PI / 2, 0, vert ? 0 : Math.PI / 2);
    bDummy.scale.set(1, 1, 1);
    bDummy.updateMatrix();
    baseDashInst.setMatrixAt(i, bDummy.matrix);
  });
  baseDashInst.instanceMatrix.needsUpdate = true;
  baseDashInst.computeBoundingSphere();
  desertBaseGroup.add(baseDashInst);

  // Paved Concrete Armor, Tent & Barracks Staging Pads (zero floating dirt!)
  for (const [px, pz, pw, pd] of [
    [-425, 626, 46, 138],
    [20, 626, 46, 138],
    [-335, 608, 42, 92],
    [-75, 608, 42, 92],
    [centerX, 558, 72, 46],
    [-405, 535, 76, 34],
    [5, 535, 76, 34],
  ]) {
    const padSlab = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.14, pd), baseBayConcreteMat);
    padSlab.position.set(px, 0.12, pz);
    padSlab.receiveShadow = true;
    desertBaseGroup.add(padSlab);
  }

  // Batched Mega-Base Streetlamp Poles & Ceremonial Cypress Trees lining Base Boulevard & Parade Approach
  const baseLampPositions: Array<[number, number]> = [];
  for (let z = 478; z <= 616; z += 22) {
    baseLampPositions.push([centerX - 12.2, z], [centerX + 12.2, z]);
  }
  for (let z = 736; z <= 848; z += 22) {
    baseLampPositions.push([centerX - 12.2, z], [centerX + 12.2, z]);
  }
  const basePoleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.14, 7.2, 6), darkSteelMat, baseLampPositions.length);
  const baseArmInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 0.24, 0.42), concreteMat, baseLampPositions.length);
  baseLampPositions.forEach(([lx, lz], i) => {
    bDummy.position.set(lx, 3.6, lz);
    bDummy.rotation.set(0, 0, 0);
    bDummy.scale.set(1, 1, 1);
    bDummy.updateMatrix();
    basePoleInst.setMatrixAt(i, bDummy.matrix);
    bDummy.position.set(lx + (lx < centerX ? 0.55 : -0.55), 7.1, lz);
    bDummy.updateMatrix();
    baseArmInst.setMatrixAt(i, bDummy.matrix);
  });
  basePoleInst.instanceMatrix.needsUpdate = true;
  baseArmInst.instanceMatrix.needsUpdate = true;
  basePoleInst.computeBoundingSphere();
  baseArmInst.computeBoundingSphere();
  desertBaseGroup.add(basePoleInst, baseArmInst);

  // Southern Airbase Apron + Parked F-IQ22 Fighters & Heavy Cargo Transports (like reference photo)
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(apronWidth, apronDepth), asphaltMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(apronCenterX, 0.15, apronCenterZ);
  apron.receiveShadow = true;
  desertBaseGroup.add(apron);

  const trainingParkedJets: THREE.Group[] = [];
  for (let j = 0; j < parkedJets.length; j++) {
    const jp = parkedJets[j];
    const jet = buildParkedJetFn();
    jet.position.set(jp[0], 1.15, jp[2]);
    jet.rotation.y = j % 2 === 0 ? -0.18 : 0.18;
    jet.scale.setScalar(0.92);
    desertBaseGroup.add(jet);
    trainingParkedJets.push(jet);
  }
  // C-130 Style Military Cargo Transports parked along east wing of the Mega-Base apron
  const cargoGreyMat = new THREE.MeshStandardMaterial({ color: 0x8f979e, roughness: 0.45, metalness: 0.32 });
  for (const [cx, cz] of [
    [-75, apronCenterZ],
    [-15, apronCenterZ],
  ]) {
    const cargo = new THREE.Group();
    cargo.position.set(cx, 1.8, cz);
    cargo.rotation.y = -0.35;
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.35, 18, 12).rotateX(Math.PI / 2), cargoGreyMat);
    cargo.add(fuselage);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(22, 0.35, 3.2), cargoGreyMat);
    wing.position.set(0, 1.2, -1);
    cargo.add(wing);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.6, 3.2), cargoGreyMat);
    tail.position.set(0, 2.8, 7.6);
    cargo.add(tail);
    desertBaseGroup.add(cargo);
  }

  // Very High 14m Impassable Concrete T-Walls with Rib Buttresses & Barbed Wire Topping
  const concreteWallMat = new THREE.MeshStandardMaterial({ color: 0xb7aa92, roughness: 0.88, metalness: 0.05 });
  const wireMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.85 });
  const addHighPerimeterWall = (cx: number, cz: number, w: number, d: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, wallHeight, d), concreteWallMat);
    wall.position.set(cx, wallHeight * 0.5, cz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    desertBaseGroup.add(wall);

    // Concrete cap + angled barbed-wire security crown
    const crown = new THREE.Mesh(new THREE.BoxGeometry(w + 0.55, 0.7, d + 0.55), wireMat);
    crown.position.set(cx, wallHeight + 0.35, cz);
    desertBaseGroup.add(crown);

    const fenceWire = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 1.35, d + 0.25), wireMat);
    fenceWire.position.set(cx, wallHeight + 1.15, cz);
    desertBaseGroup.add(fenceWire);

    const alongX = w >= d;
    const span = Math.max(w, d);
    const step = 36;
    for (let off = -span * 0.5 + 18; off < span * 0.5; off += step) {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(alongX ? 1.8 : w + 1.3, wallHeight * 0.96, alongX ? d + 1.3 : 1.8),
        concreteMat,
      );
      rib.position.set(alongX ? cx + off : cx, wallHeight * 0.48, alongX ? cz : cz + off);
      desertBaseGroup.add(rib);
    }
  };

  const lw = gateMinX - minX;
  addHighPerimeterWall(minX + lw * 0.5, minZ, lw, 3.2);
  const rw = maxX - gateMaxX;
  addHighPerimeterWall(gateMaxX + rw * 0.5, minZ, rw, 3.2);
  addHighPerimeterWall(minX, centerZ, 3.2, maxZ - minZ);
  addHighPerimeterWall(maxX, centerZ, 3.2, maxZ - minZ);
  addHighPerimeterWall(centerX, maxZ, maxX - minX, 3.2);

  // 8 Tall Fortified Concrete Guard Watchtowers (4 Corners + 2 Gate Towers + 2 Side Mid-Towers)
  for (const [tx, tz] of [
    [minX + 2, minZ + 2],
    [maxX - 2, minZ + 2],
    [minX + 2, maxZ - 2],
    [maxX - 2, maxZ - 2],
    [gateMinX - 2.5, minZ],
    [gateMaxX + 2.5, minZ],
    [minX + 2, centerZ],
    [maxX - 2, centerZ],
  ]) {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(4.6, wallHeight + 5.0, 4.6), concreteWallMat);
    shaft.position.set(tx, (wallHeight + 5.0) * 0.5, tz);
    shaft.castShadow = true;
    desertBaseGroup.add(shaft);
    const booth = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.4, 6.2), darkSteelMat);
    booth.position.set(tx, wallHeight + 6.4, tz);
    desertBaseGroup.add(booth);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.75, 7.0), concreteWallMat);
    roof.position.set(tx, wallHeight + 8.3, tz);
    desertBaseGroup.add(roof);
  }
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(gateMaxX - gateMinX + 6, 2.2, 3.2), darkSteelMat);
  archBeam.position.set((gateMinX + gateMaxX) * 0.5, wallHeight + 0.5, minZ);
  desertBaseGroup.add(archBeam);

  // Olive Military Command Tents & Stacked Cargo/Ammo Shipping Containers (like reference photo)
  const tentCanvasMat = new THREE.MeshStandardMaterial({ color: 0x7a765c, roughness: 0.9, metalness: 0.04 });
  const containerGreenMat = new THREE.MeshStandardMaterial({ color: 0x4b5c42, roughness: 0.74, metalness: 0.24 });
  for (const [tcx, tcz] of [
    [-425, 575],
    [-425, 610],
    [-425, 645],
    [-425, 680],
    [20, 575],
    [20, 610],
    [20, 645],
    [20, 680],
  ]) {
    const tentBase = new THREE.Mesh(new THREE.BoxGeometry(14, 2.8, 9), tentCanvasMat);
    tentBase.position.set(tcx, 1.4, tcz);
    tentBase.castShadow = true;
    desertBaseGroup.add(tentBase);
    const tentRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(4.8, 4.8, 14.2, 4, 1, false, 0, Math.PI).rotateZ(Math.PI / 2),
      tentCanvasMat,
    );
    tentRoof.scale.set(1, 0.45, 1.05);
    tentRoof.position.set(tcx, 2.8, tcz);
    desertBaseGroup.add(tentRoof);

    const crate = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.8, 2.6), containerGreenMat);
    crate.position.set(tcx + (tcx < centerX ? 13 : -13), 1.4, tcz);
    crate.castShadow = true;
    desertBaseGroup.add(crate);
  }

  // Massive Desert Munitions Arsenals & Command Bunker (مستودعات التسليح العملاقة)
  const arsenalMat = new THREE.MeshStandardMaterial({ color: 0x6f685d, roughness: 0.76, metalness: 0.2 });
  for (const [ax, az] of [
    [-335, 580],
    [-335, 635],
    [-75, 580],
    [-75, 635],
  ]) {
    const hangarGroup = new THREE.Group();
    hangarGroup.position.set(ax, 0, az);
    const depot = new THREE.Mesh(new THREE.BoxGeometry(24, 7.6, 30), arsenalMat);
    depot.position.set(0, 3.8, 0);
    depot.castShadow = true;
    hangarGroup.add(depot);
    const roofArch = new THREE.Mesh(
      new THREE.CylinderGeometry(12, 12, 30, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2),
      darkSteelMat,
    );
    roofArch.scale.set(1, 0.38, 1);
    roofArch.position.set(0, 7.6, 0);
    hangarGroup.add(roofArch);
    desertBaseGroup.add(hangarGroup);
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('military_hangar', hangarGroup, {
        nonUniformScale: [24 / 20, 9.8 / 8.2, 30 / 24],
      });
    }
  }

  // Desert Command HQ Building + Ceremonial Flagpoles (Iraq, PMF, CTU)
  const hqBunker = new THREE.Mesh(new THREE.BoxGeometry(26, 6.2, 18), concreteWallMat);
  hqBunker.position.set(centerX, 3.1, 565);
  hqBunker.castShadow = true;
  desertBaseGroup.add(hqBunker);
  const podium = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.7, 5.5), concreteMat);
  podium.position.set(centerX, 0.36, 548);
  desertBaseGroup.add(podium);

  const dPole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 20, 8), darkSteelMat);
  dPole.position.set(centerX, 10, 548);
  desertBaseGroup.add(dPole);
  const dFlagGeo = new THREE.PlaneGeometry(5.6, 3.2);
  dFlagGeo.translate(2.8, 0, 0);
  const desertBaseFlag = new THREE.Mesh(dFlagGeo, iraqiBannerMat);
  desertBaseFlag.position.set(centerX + 0.08, 18.2, 548);
  desertBaseGroup.add(desertBaseFlag);

  // Flanking Official PMF (هيئة الحشد الشعبي) & CTU (جهاز مكافحة الإرهاب) Flagpoles on HQ Parade Plaza
  for (const [fx, fTex] of [
    [centerX - 18, branchFlagTextures.pmf],
    [centerX + 18, branchFlagTextures.ctu],
  ] as Array<[number, THREE.CanvasTexture]>) {
    const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 16, 8), darkSteelMat);
    fPole.position.set(fx, 8, 548);
    desertBaseGroup.add(fPole);
    const fBanner = new THREE.Mesh(
      dFlagGeo,
      new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.45, side: THREE.DoubleSide }),
    );
    fBanner.position.set(fx + 0.08, 14.4, 548);
    desertBaseGroup.add(fBanner);
  }

  // 5a. GRAND MILITARY PARADE PLAZA + ENCLOSED CEREMONIAL WALLS + 4 AUTO-OPENING SWINGING GATES
  const paradePlazaGroup = new THREE.Group();
  const aveW = PARADE_PERIMETER.maxX - PARADE_PERIMETER.minX - 2;
  const aveD = PARADE_PERIMETER.maxZ - PARADE_PERIMETER.minZ - 2;
  const plazaCenterZ = (PARADE_PERIMETER.minZ + PARADE_PERIMETER.maxZ) * 0.5;
  const paradeAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x33383f, roughness: 0.84, metalness: 0.08 });
  const paradeStoneMat = new THREE.MeshStandardMaterial({ color: 0xd5cbb8, roughness: 0.72, metalness: 0.06 });
  const paradeBorderStoneMat = new THREE.MeshStandardMaterial({ color: 0xc2b69e, roughness: 0.78, metalness: 0.05 });
  const paradeLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const paradeGoldMat = new THREE.MeshStandardMaterial({ color: 0xd4a843, roughness: 0.36, metalness: 0.65 });
  const paradeCarpetMat = new THREE.MeshStandardMaterial({ color: 0x8b1e24, roughness: 0.85, metalness: 0.04 });
  const vipLeatherMat = new THREE.MeshStandardMaterial({ color: 0x7c1d22, roughness: 0.48, metalness: 0.14 });
  const planterGreenMat = new THREE.MeshStandardMaterial({ color: 0x2e5a2b, roughness: 0.86, metalness: 0.04 });

  // Ceremonial Parade Plaza Full Paved Surface & Stone Courtyard Promenade
  const avenueDeck = new THREE.Mesh(new THREE.BoxGeometry(aveW, 0.24, aveD), paradeAsphaltMat);
  avenueDeck.position.set(PARADE_PLAZA.centerX, 0.12, plazaCenterZ);
  avenueDeck.receiveShadow = true;
  paradePlazaGroup.add(avenueDeck);

  // Formal Limestone Promenade Apron around VIP Reviewing Stand & Gates
  const vipPromenade = new THREE.Mesh(new THREE.BoxGeometry(aveW - 8, 0.06, 24), paradeStoneMat);
  vipPromenade.position.set(PARADE_PLAZA.centerX, 0.25, PARADE_PLAZA.standZ + 3.5);
  vipPromenade.receiveShadow = true;
  paradePlazaGroup.add(vipPromenade);

  // Crisp White & Gold Parade Lane Markings (5 longitudinal marching lane stripes + gold border trim)
  for (const laneOffZ of [-24, -12, 0, 12, 24]) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(aveW - 14, 0.04, laneOffZ === 0 ? 0.58 : 0.32),
      laneOffZ === 0 ? paradeGoldMat : paradeLineMat,
    );
    stripe.position.set(PARADE_PLAZA.centerX, 0.26, PARADE_PLAZA.avenueCenterZ + laneOffZ);
    paradePlazaGroup.add(stripe);
  }
  // Ceremonial Red Carpet Runway directly in front of the Reviewing Stand + Cross Carpet to North Gate
  const centerCarpet = new THREE.Mesh(new THREE.BoxGeometry(aveW * 0.56, 0.05, 7.6), paradeCarpetMat);
  centerCarpet.position.set(PARADE_PLAZA.centerX, 0.26, PARADE_PLAZA.standZ + 11.5);
  paradePlazaGroup.add(centerCarpet);
  const northGateCarpet = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 18), paradeCarpetMat);
  northGateCarpet.position.set(PARADE_PLAZA.centerX, 0.28, PARADE_PERIMETER.minZ + 9);
  paradePlazaGroup.add(northGateCarpet);

  // Ceremonial Perimeter Walls enclosing Parade Plaza (leaving 18m openings at the 4 gates)
  const pwH = PARADE_PERIMETER.wallHeight;
  const pwT = PARADE_PERIMETER.wallThick;
  const addParadePerimeterWall = (cx: number, cz: number, w: number, d: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, pwH, d), paradeBorderStoneMat);
    wall.position.set(cx, pwH * 0.5, cz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    paradePlazaGroup.add(wall);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.35, d + 0.35), paradeGoldMat);
    coping.position.set(cx, pwH + 0.17, cz);
    paradePlazaGroup.add(coping);
  };
  const hSpanX = (PARADE_PERIMETER.maxX - PARADE_PERIMETER.minX) * 0.5 - PARADE_PERIMETER.gateHalfGap;
  for (const zEdge of [PARADE_PERIMETER.minZ, PARADE_PERIMETER.maxZ]) {
    addParadePerimeterWall(PARADE_PERIMETER.minX + hSpanX * 0.5, zEdge, hSpanX, pwT);
    addParadePerimeterWall(PARADE_PERIMETER.maxX - hSpanX * 0.5, zEdge, hSpanX, pwT);
  }
  const nSpanZ = (682 - PARADE_PERIMETER.gateHalfGap) - PARADE_PERIMETER.minZ;
  const sSpanZ = PARADE_PERIMETER.maxZ - (682 + PARADE_PERIMETER.gateHalfGap);
  for (const xEdge of [PARADE_PERIMETER.minX, PARADE_PERIMETER.maxX]) {
    addParadePerimeterWall(xEdge, PARADE_PERIMETER.minZ + nSpanZ * 0.5, pwT, nSpanZ);
    addParadePerimeterWall(xEdge, PARADE_PERIMETER.maxZ - sSpanZ * 0.5, pwT, sSpanZ);
  }

  // 4 Integrated Double-Leaf Auto-Opening Ceremonial Parade Gates (North, South, West, East)
  const paradeGates: ParadeGateRig[] = PARADE_GATE_SPECS.map((gs) => {
    const gateFrame = new THREE.Group();
    gateFrame.position.set(gs.cx, 0, gs.cz);
    if (gs.axis === 'z') gateFrame.rotation.y = Math.PI / 2;

    // Monumental Stone Gatehouse Pillars + Overhead Ceremonial Arch Beam + Flashing Beacon Caps
    for (const side of [-gs.halfGap - 0.9, gs.halfGap + 0.9]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, pwH + 2.4, 2.4), paradeStoneMat);
      pier.position.set(side, (pwH + 2.4) * 0.5, 0);
      pier.castShadow = true;
      gateFrame.add(pier);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 2.8), paradeGoldMat);
      cap.position.set(side, pwH + 2.55, 0);
      gateFrame.add(cap);
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
      );
      lamp.position.set(side, pwH + 3.05, 0);
      gateFrame.add(lamp);
    }
    const gateHeader = new THREE.Mesh(new THREE.BoxGeometry(gs.halfGap * 2 + 2.6, 1.0, 1.4), darkSteelMat);
    gateHeader.position.set(0, pwH + 1.85, 0);
    gateFrame.add(gateHeader);
    const gateCrest = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.25, 1.55), paradeGoldMat);
    gateCrest.position.set(0, pwH + 2.05, 0);
    gateFrame.add(gateCrest);

    const buildGateLeaf = (hingeSign: 1 | -1) => {
      const pivot = new THREE.Group();
      const leafW = gs.halfGap - 0.15;
      pivot.position.set(-hingeSign * gs.halfGap, 0.18, 0);

      // Lower steel kick-plate + outer frame + vertical ceremonial spear bars + gold crossbar
      const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(leafW, 1.05, 0.24), darkSteelMat);
      bottomBar.position.set(hingeSign * leafW * 0.5, 0.55, 0);
      pivot.add(bottomBar);

      const topBar = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.28, 0.24), paradeGoldMat);
      topBar.position.set(hingeSign * leafW * 0.5, pwH - 0.35, 0);
      pivot.add(topBar);

      const midBar = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.22, 0.22), paradeGoldMat);
      midBar.position.set(hingeSign * leafW * 0.5, pwH * 0.52, 0);
      pivot.add(midBar);

      const postCount = 6;
      for (let p = 0; p <= postCount; p++) {
        const px = hingeSign * ((p / postCount) * (leafW - 0.3) + 0.15);
        const picket = new THREE.Mesh(new THREE.BoxGeometry(0.16, pwH - 0.35, 0.18), darkSteelMat);
        picket.position.set(px, pwH * 0.5, 0);
        pivot.add(picket);
      }
      gateFrame.add(pivot);
      return pivot;
    };

    const leftPivot = buildGateLeaf(1);
    const rightPivot = buildGateLeaf(-1);
    paradePlazaGroup.add(gateFrame);

    return {
      id: gs.id,
      cx: gs.cx,
      cz: gs.cz,
      axis: gs.axis,
      leftPivot,
      rightPivot,
      openProgress: 0,
    };
  });

  // Orderly Ceremonial Tree Planters flanking the Parade Promenade & Avenues (zero randomness!)
  const planterCoords: Array<[number, number]> = [];
  for (const pxOff of [-64, -48, -32, 32, 48, 64]) {
    planterCoords.push([PARADE_PLAZA.centerX + pxOff, PARADE_PLAZA.standZ + 3]);
    planterCoords.push([PARADE_PLAZA.centerX + pxOff, PARADE_PERIMETER.maxZ - 5]);
  }
  const planterBoxInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 0.7, 2.4), paradeStoneMat, planterCoords.length);
  const planterTreeInst = new THREE.InstancedMesh(new THREE.ConeGeometry(1.35, 4.4, 8), planterGreenMat, planterCoords.length);
  planterCoords.forEach(([px, pz], idx) => {
    bDummy.position.set(px, 0.55, pz);
    bDummy.rotation.set(0, 0, 0);
    bDummy.scale.set(1, 1, 1);
    bDummy.updateMatrix();
    planterBoxInst.setMatrixAt(idx, bDummy.matrix);
    bDummy.position.set(px, 3.1, pz);
    bDummy.updateMatrix();
    planterTreeInst.setMatrixAt(idx, bDummy.matrix);
  });
  planterBoxInst.instanceMatrix.needsUpdate = true;
  planterTreeInst.instanceMatrix.needsUpdate = true;
  planterBoxInst.computeBoundingSphere();
  planterTreeInst.computeBoundingSphere();
  paradePlazaGroup.add(planterBoxInst, planterTreeInst);

  // Elevated VIP Reviewing Stand Platform (Walkable at y = 1.55m, facing +Z South across the Parade Avenue)
  const standDeck = new THREE.Mesh(
    new THREE.BoxGeometry(PARADE_PLAZA.standWidth, PARADE_PLAZA.standHeight, PARADE_PLAZA.standDepth),
    paradeStoneMat,
  );
  standDeck.position.set(PARADE_PLAZA.centerX, PARADE_PLAZA.standHeight * 0.5, PARADE_PLAZA.standZ);
  standDeck.castShadow = true;
  standDeck.receiveShadow = true;
  paradePlazaGroup.add(standDeck);

  const standCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(PARADE_PLAZA.standWidth - 2.4, 0.08, PARADE_PLAZA.standDepth - 1.4),
    paradeCarpetMat,
  );
  standCarpet.position.set(PARADE_PLAZA.centerX, PARADE_PLAZA.standHeight + 0.04, PARADE_PLAZA.standZ);
  paradePlazaGroup.add(standCarpet);

  // Side Access Ramps (Left & Right) so the player can smoothly walk up onto the stand
  for (const side of [-1, 1]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.4, 4.4), concreteMat);
    ramp.position.set(PARADE_PLAZA.centerX + side * (PARADE_PLAZA.standWidth * 0.5 + 3.1), 0.72, PARADE_PLAZA.standZ);
    ramp.rotation.z = side * -0.22;
    ramp.receiveShadow = true;
    paradePlazaGroup.add(ramp);
  }

  // Front Gold/Steel Ceremonial Balustrade + Podium Rail
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(PARADE_PLAZA.standWidth - 0.6, 0.58, 0.22), paradeGoldMat);
  frontRail.position.set(
    PARADE_PLAZA.centerX,
    PARADE_PLAZA.standHeight + 0.29,
    PARADE_PLAZA.standZ + PARADE_PLAZA.standDepth * 0.5 - 0.22,
  );
  paradePlazaGroup.add(frontRail);

  // Canopy Columns & Shade Roof over the VIP Reviewing Stand
  for (const cxOff of [-15, -5, 5, 15]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.6, 10), paradeStoneMat);
    col.position.set(
      PARADE_PLAZA.centerX + cxOff,
      PARADE_PLAZA.standHeight + 2.3,
      PARADE_PLAZA.standZ - PARADE_PLAZA.standDepth * 0.5 + 0.8,
    );
    paradePlazaGroup.add(col);
  }
  const canopyRoof = new THREE.Mesh(
    new THREE.BoxGeometry(PARADE_PLAZA.standWidth + 1.4, 0.42, PARADE_PLAZA.standDepth + 2.2),
    paradeStoneMat,
  );
  canopyRoof.position.set(PARADE_PLAZA.centerX, PARADE_PLAZA.standHeight + 4.6, PARADE_PLAZA.standZ + 0.5);
  canopyRoof.castShadow = true;
  paradePlazaGroup.add(canopyRoof);
  const canopyTrim = new THREE.Mesh(
    new THREE.BoxGeometry(PARADE_PLAZA.standWidth + 1.5, 0.24, 0.32),
    paradeGoldMat,
  );
  canopyTrim.position.set(
    PARADE_PLAZA.centerX,
    PARADE_PLAZA.standHeight + 4.42,
    PARADE_PLAZA.standZ + PARADE_PLAZA.standDepth * 0.5 + 1.55,
  );
  paradePlazaGroup.add(canopyTrim);

  // 7 VIP Reviewing Armchairs (Center Throne Seat aligns with PARADE_PLAZA.seatPos)
  for (let i = -3; i <= 3; i++) {
    const isCommanderSeat = i === 0;
    const chairX = PARADE_PLAZA.centerX + i * 3.4;
    const chairZ = PARADE_PLAZA.standZ + (isCommanderSeat ? 3.2 : 2.6);
    const chair = new THREE.Group();
    chair.position.set(chairX, PARADE_PLAZA.standHeight + 0.08, chairZ);

    const seatCushion = new THREE.Mesh(
      new THREE.BoxGeometry(isCommanderSeat ? 1.28 : 1.04, 0.22, isCommanderSeat ? 1.05 : 0.9),
      vipLeatherMat,
    );
    seatCushion.position.y = 0.45;
    chair.add(seatCushion);

    const backrest = new THREE.Mesh(
      new THREE.BoxGeometry(isCommanderSeat ? 1.28 : 1.04, isCommanderSeat ? 1.28 : 1.02, 0.2),
      vipLeatherMat,
    );
    backrest.position.set(0, isCommanderSeat ? 1.05 : 0.94, -0.4);
    chair.add(backrest);

    for (const ax of [-0.55, 0.55]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.85), paradeGoldMat);
      arm.position.set(ax * (isCommanderSeat ? 1.06 : 0.9), 0.66, -0.02);
      chair.add(arm);
    }
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.36, 0.6), darkSteelMat);
    pedestal.position.y = 0.18;
    chair.add(pedestal);
    paradePlazaGroup.add(chair);
  }

  // Ceremonial Parade Plaza Flagpoles Across the Parade Avenue (PMF, Iraq, CTU)
  for (const [fxOff, fTex] of [
    [-22, branchFlagTextures.pmf],
    [-12, iraqiBannerMat.map!],
    [12, iraqiBannerMat.map!],
    [22, branchFlagTextures.ctu],
  ] as Array<[number, THREE.Texture]>) {
    const pPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 12.5, 8), paradeGoldMat);
    pPole.position.set(PARADE_PLAZA.centerX + fxOff, 6.25, PARADE_PLAZA.avenueMaxZ + 1.5);
    paradePlazaGroup.add(pPole);
    const pFlagGeo = new THREE.PlaneGeometry(4.6, 2.6);
    pFlagGeo.translate(2.3, 0, 0);
    const pFlag = new THREE.Mesh(
      pFlagGeo,
      new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.45, side: THREE.DoubleSide }),
    );
    pFlag.position.set(PARADE_PLAZA.centerX + fxOff + 0.08, 11.2, PARADE_PLAZA.avenueMaxZ + 1.5);
    paradePlazaGroup.add(pFlag);
  }

  // 3 Lightweight Ceremonial Air-Parade Flyby Jets (visible during joint_air_ground or custom flyby parade)
  const paradeFlybyJets: THREE.Group[] = [-22, 0, 22].map((offX) => {
    const jet = new THREE.Group();
    const fuselage = new THREE.Mesh(
      new THREE.ConeGeometry(0.85, 11.5, 8).rotateX(Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4, metalness: 0.65 }),
    );
    jet.add(fuselage);
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.16, 2.8),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.6 }),
    );
    wing.position.set(0, 0, -0.6);
    jet.add(wing);
    const tail = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 2.1, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.6 }),
    );
    tail.position.set(0, 1.0, -4.4);
    jet.add(tail);
    jet.position.set(PARADE_PLAZA.centerX + offX, 42, PARADE_PLAZA.avenueCenterZ);
    jet.visible = false;
    paradePlazaGroup.add(jet);
    return jet;
  });

  desertBaseGroup.add(paradePlazaGroup);


  // 3 Real Underground Desert Ballistic Missile Tunnels (أنفاق صواريخ باليستية حقيقية تحت الأرض)
  const yellowGantryMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42, metalness: 0.45 });
  const desertTunnels: DesertTunnelSiloRig[] = DESERT_TUNNEL_SPECS.map((ts) => {
    const sg = new THREE.Group();
    sg.position.set(...ts.position);

    // Circular Sunken Concrete Collar Rim (radius 8.8m)
    const collarRing = new THREE.Mesh(
      new THREE.CylinderGeometry(8.8, 9.4, 1.3, 24, 1, true),
      concreteWallMat,
    );
    collarRing.position.y = 0.65;
    sg.add(collarRing);

    const collarCap = new THREE.Mesh(
      new THREE.RingGeometry(6.6, 9.0, 24).rotateX(-Math.PI / 2),
      concreteMat,
    );
    collarCap.position.y = 1.32;
    sg.add(collarCap);

    const hazardRing = new THREE.Mesh(
      new THREE.RingGeometry(6.2, 6.65, 24).rotateX(-Math.PI / 2),
      yellowGantryMat,
    );
    hazardRing.position.y = 1.34;
    sg.add(hazardRing);

    // Deep Subterranean Pit Shaft
    const pitShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(6.5, 6.2, 8.2, 20, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.9, side: THREE.BackSide }),
    );
    pitShaft.position.y = -3.6;
    sg.add(pitShaft);
    const pitFloor = new THREE.Mesh(
      new THREE.CircleGeometry(6.4, 20).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x07090d }),
    );
    pitFloor.position.y = -7.6;
    sg.add(pitFloor);

    // Inclined Subterranean Tunnel Portal & Armored Drive-Out Ramp connecting Bunker to Launch Pit
    const rampGroup = new THREE.Group();
    const inclinedRamp = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.7, 22), concreteMat);
    inclinedRamp.position.set(0, -2.5, 11.5);
    inclinedRamp.rotation.x = 0.38; // Slopes smoothly down underground (+Z) into bunker gallery
    inclinedRamp.receiveShadow = true;
    rampGroup.add(inclinedRamp);
    // Yellow safety rail stripes along tunnel ramp edges
    for (const sx of [-4.35, 4.35]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.76, 22), yellowGantryMat);
      stripe.position.set(sx, -2.45, 11.5);
      stripe.rotation.x = 0.38;
      rampGroup.add(stripe);
    }
    // Concrete Tunnel Bunker Archway Mouth & Illuminated Subterranean Gallery
    const bunkerVault = new THREE.Mesh(new THREE.BoxGeometry(12.4, 7.4, 12.0), concreteWallMat);
    bunkerVault.position.set(0, -1.8, 21.0);
    rampGroup.add(bunkerVault);
    const tunnelMouthVoid = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 5.2, 1.4),
      new THREE.MeshBasicMaterial({ color: 0x1e1810 }),
    );
    tunnelMouthVoid.position.set(0, -3.2, 14.9);
    rampGroup.add(tunnelMouthVoid);
    sg.add(rampGroup);

    // Yellow Steel Lattice Service Gantry Crane beside Pit (matches reference image)
    const gantryGroup = new THREE.Group();
    gantryGroup.position.set(6.5, 1.0, -1.5);
    for (const [gx, gz] of [
      [-0.7, -0.7],
      [0.7, -0.7],
      [-0.7, 0.7],
      [0.7, 0.7],
    ]) {
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.24, 14.5, 0.24), yellowGantryMat);
      mast.position.set(gx, 7.25, gz);
      gantryGroup.add(mast);
    }
    for (let level = 2.5; level <= 13.5; level += 2.6) {
      const ring = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.22, 1.7), yellowGantryMat);
      ring.position.y = level;
      gantryGroup.add(ring);
    }
    const jib = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 1.2), yellowGantryMat);
    jib.position.set(-2.2, 14.6, 0);
    gantryGroup.add(jib);
    sg.add(gantryGroup);

    // Hinged Massive Circular Hydraulic Blast Lid (pivoted at rear edge z = -6.8)
    const blastLid = new THREE.Group();
    blastLid.position.set(0, 1.38, -6.8);
    const lidDisc = new THREE.Mesh(new THREE.CylinderGeometry(6.9, 7.1, 0.78, 24), darkSteelMat);
    lidDisc.position.set(0, 0.38, 6.8);
    lidDisc.castShadow = true;
    blastLid.add(lidDisc);
    const lidRibA = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.95, 0.9), concreteMat);
    lidRibA.position.set(0, 0.52, 6.8);
    blastLid.add(lidRibA);
    const lidRibB = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 12.4), concreteMat);
    lidRibB.position.set(0, 0.52, 6.8);
    blastLid.add(lidRibB);
    sg.add(blastLid);

    // Articulated Erector Carriage + Ballistic Missile (slides out of tunnel up ramp -> tilts upright)
    const erectorCarriage = new THREE.Group();
    erectorCarriage.position.set(0, -5.8, 14.5);

    const railSled = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 6.4), darkSteelMat);
    railSled.position.y = 0.42;
    erectorCarriage.add(railSled);

    const launcherPivot = new THREE.Group();
    launcherPivot.position.set(0, 0.9, 0);
    launcherPivot.rotation.x = Math.PI / 2; // Lies horizontal inside tunnel until emerging

    const missileMesh = new THREE.Group();
    launcherPivot.add(missileMesh);

    const rocketBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 1.08, 11.4, 14),
      new THREE.MeshStandardMaterial({ color: 0x5c6053, roughness: 0.44, metalness: 0.48 }),
    );
    rocketBody.position.y = 6.2;
    missileMesh.add(rocketBody);

    const boosterSkirt = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 1.6, 12), darkSteelMat);
    boosterSkirt.position.y = 0.9;
    missileMesh.add(boosterSkirt);

    for (let fin = 0; fin < 4; fin++) {
      const ang = (fin * Math.PI) / 2;
      const finMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 1.15), darkSteelMat);
      finMesh.position.set(Math.sin(ang) * 1.12, 1.4, Math.cos(ang) * 1.12);
      finMesh.rotation.y = ang;
      missileMesh.add(finMesh);
    }

    const warhead = new THREE.Mesh(
      new THREE.ConeGeometry(0.88, 2.9, 14),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.34, metalness: 0.55 }),
    );
    warhead.position.y = 13.3;
    missileMesh.add(warhead);

    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, 14.9, 0);
    launcherPivot.add(muzzle);

    erectorCarriage.add(launcherPivot);
    sg.add(erectorCarriage);
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('ballistic_missile', missileMesh, {
        forceReplace: true,
        extraScale: 0.72,
        yOffset: 6.2,
      });
    }
    desertBaseGroup.add(sg);

    return {
      id: ts.id,
      code: ts.code,
      worldPos: new THREE.Vector3(...ts.position),
      blastLid,
      erectorCarriage,
      launcherPivot,
      missileMesh,
      muzzle,
      phase: 'retracted' as UndergroundTunnelPhase,
      phaseTimer: 0,
      doorProgress: 0,
      emergeProgress: 0,
      elevateProgress: 0,
      smokeCooldown: 0,
    };
  });

  // 5b. 4 Desert Base Reserve SAM / Air-Defense Launchers (strictly dormant until احتياط is pressed)
  const desertReserveSamTurrets: DesertReserveSamRig[] = DESERT_RESERVE_SAM_POSITIONS.map((pos) => {
    const pad = new THREE.Group();
    pad.position.set(pos[0], 0, pos[2]);
    const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.5, 5.6), concreteMat);
    baseSlab.position.y = 0.25;
    pad.add(baseSlab);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.4, 1.1, 8), darkSteelMat);
    pedestal.position.y = 1.0;
    pad.add(pedestal);

    const yawGroup = new THREE.Group();
    yawGroup.position.y = 1.6;
    const turretPod = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.1, 2.5), hescoMat);
    turretPod.position.y = 0.55;
    yawGroup.add(turretPod);

    const pitchGroup = new THREE.Group();
    pitchGroup.position.set(0, 1.05, 0);
    const muzzles: THREE.Object3D[] = [];
    for (const [mx, my] of [
      [-0.7, 0.35],
      [0.7, 0.35],
      [-0.7, -0.25],
      [0.7, -0.25],
    ]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 3.2, 8), darkSteelMat);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(mx, my, -0.4);
      pitchGroup.add(tube);
      const muz = new THREE.Object3D();
      muz.position.set(mx, my, -2.1);
      pitchGroup.add(muz);
      muzzles.push(muz);
    }
    pitchGroup.rotation.x = 0.45;
    yawGroup.add(pitchGroup);
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('sam_hq9', yawGroup, {
        preserveChildren: [pitchGroup],
        yOffset: -1.45,
        extraScale: 0.68,
      });
    }
    pad.add(yawGroup);
    desertBaseGroup.add(pad);

    return {
      position: new THREE.Vector3(pos[0], pos[1], pos[2]),
      yawGroup,
      pitchGroup,
      muzzles,
    };
  });

  extRoot.add(desertBaseGroup);

  // 6. TACTICAL SANDBAG / HESCO COVER BARRIERS FOR SOLDIER PEEKING & BOUNDING AI
  if (COVER_BARRIER_SPECS.length > 0) {
    const coverInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1.25, 1.25),
      sandbagMat,
      COVER_BARRIER_SPECS.length,
    );
    const coverMatrices: THREE.Matrix4[] = [];
    const sbTarget = SKETCHFAB_MODELS.sandbag_barrier.targetSize;
    COVER_BARRIER_SPECS.forEach((cb, idx) => {
      dummy.position.set(cb.x, 0.62, cb.z);
      dummy.rotation.set(0, cb.rotY, 0);
      dummy.scale.set(cb.width, 1, 1);
      dummy.updateMatrix();
      coverInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(cb.x, 0, cb.z);
      dummy.scale.set(cb.width / sbTarget[0], 1, 1);
      dummy.updateMatrix();
      coverMatrices.push(dummy.matrix.clone());
    });
    coverInst.instanceMatrix.needsUpdate = true;
    coverInst.computeBoundingSphere();
    extRoot.add(coverInst);
    if (sketchfabRegistry) {
      void upgradeInstancedWithSketchfab(sketchfabRegistry, 'sandbag_barrier', extRoot, coverMatrices, [coverInst], 2);
    }
  }

  // 7. ISIS URBAN INSURGENCY STRONGHOLDS & TUNNEL EXITS (مربعات ومقرات داعش)
  const isisFlagMat = new THREE.MeshStandardMaterial({
    map: branchFlagTextures.isis,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const isisBlocks: IsisBlockRig[] = ISIS_BLOCK_SPECS.map((spec) => {
    const bg = new THREE.Group();
    bg.position.set(...spec.position);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x3f3a36,
      map: hescoTex,
      roughness: 0.88,
    });
    const compound = new THREE.Mesh(new THREE.BoxGeometry(12, 4.2, 10), bodyMat);
    compound.position.y = 2.1;
    compound.castShadow = true;
    bg.add(compound);

    const tunnelHatch = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.8, 4.4), darkSteelMat);
    tunnelHatch.position.set(0, 0.4, 7.4);
    bg.add(tunnelHatch);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8.5, 6), darkSteelMat);
    pole.position.set(4.5, 4.25, 3.2);
    bg.add(pole);

    const flagGeo = new THREE.PlaneGeometry(3.2, 1.8);
    flagGeo.translate(1.6, 0, 0);
    const flagMesh = new THREE.Mesh(flagGeo, isisFlagMat);
    flagMesh.position.set(4.54, 7.6, 3.2);
    bg.add(flagMesh);

    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('isis_stronghold', bg, {
        preserveChildren: [tunnelHatch, pole, flagMesh],
      });
    }
    extRoot.add(bg);
    return {
      id: spec.id,
      group: bg,
      worldPos: new THREE.Vector3(...spec.position),
      bodyMat,
      flagMesh,
    };
  });

  return {
    nations,
    nationWalls,
    desertTunnels,
    desertReserveSamTurrets,
    isisBlocks,
    trainingParkedJets,
    paradeFlybyJets,
    paradeGates,
    desertBaseFlag,
    hqDamageGroup,
    hqDamageMeshes,
    branchFlagTextures,
    nationFlagTextures,
  };
}

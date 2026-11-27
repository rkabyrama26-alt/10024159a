import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import {
  PRIORITY_SKETCHFAB_SLOTS,
  SKETCHFAB_MODELS,
  type SketchfabModelSpec,
  type SketchfabSlotId,
  computeNormalizedAssetTransform,
} from './sketchfabCatalog';

export interface SketchfabStatusPayload {
  enabled: boolean;
  catalogCount: number;
  source: string;
}

export interface AttachSketchfabOptions {
  /** Preserve named interactive sub-groups (doors, muzzles, wheels, turrets) */
  preserveChildren?: THREE.Object3D[];
  /** Additional uniform scale multiplier on top of normalized targetSize */
  extraScale?: number;
  /** Optional non-uniform scale multipliers [sx, sy, sz] */
  nonUniformScale?: readonly [number, number, number];
  /** Optional local X/Y/Z offset after normalization */
  xOffset?: number;
  yOffset?: number;
  zOffset?: number;
  /** Optional extra yaw rotation in radians */
  yawOffsetRad?: number;
  /** Optional color tint multiplied gently into non-emissive albedo */
  tintHex?: number;
  /** Override architectural_crown mode when attaching as full replacement */
  forceReplace?: boolean;
  /** If provided, loaded Sketchfab meshes receive unique cloned materials and are pushed into this array for FLIR/hit flashes */
  registerBodyMeshes?: THREE.Mesh[];
  /** Optional callback invoked once the Sketchfab model is attached */
  onAttached?: (instance: THREE.Group) => void;
}

export interface InstancedMeshLayer {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}

const _box = new THREE.Box3();

export class SketchfabModelRegistry {
  private readonly isSoftwareGl: boolean;
  private readonly loader: GLTFLoader;
  private readonly dracoLoader: DRACOLoader;
  private readonly prototypes = new Map<SketchfabSlotId, THREE.Group>();
  private readonly pendingLoads = new Map<SketchfabSlotId, Promise<THREE.Group | null>>();
  private readonly instancingCache = new Map<string, InstancedMeshLayer[]>();
  private readonly ownedMaterials = new Set<THREE.Material>();
  private readonly ownedGeometries = new Set<THREE.BufferGeometry>();
  private enabled: boolean | null = null;
  private statusPromise: Promise<boolean> | null = null;
  private disposed = false;

  constructor(isSoftwareGl: boolean) {
    this.isSoftwareGl = isSoftwareGl;
    THREE.Cache.enabled = true;

    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');

    this.loader = new GLTFLoader();
    this.loader.setDRACOLoader(this.dracoLoader);
  }

  public async checkAvailability(): Promise<boolean> {
    if (this.enabled !== null) return this.enabled;
    if (this.statusPromise) return this.statusPromise;

    this.statusPromise = (async () => {
      try {
        const res = await fetch('/api/sketchfab/status');
        if (!res.ok) {
          this.enabled = false;
          return false;
        }
        const data = (await res.json()) as SketchfabStatusPayload;
        this.enabled = Boolean(data.enabled);
        return this.enabled;
      } catch {
        this.enabled = false;
        return false;
      }
    })();

    return this.statusPromise;
  }

  public async preloadPriorityModels(
    slots: readonly SketchfabSlotId[] = PRIORITY_SKETCHFAB_SLOTS,
    concurrency = 3,
  ): Promise<void> {
    const available = await this.checkAvailability();
    if (!available || this.disposed) return;

    let cursor = 0;
    const workers = Array.from({ length: Math.max(1, concurrency) }, async () => {
      while (!this.disposed && cursor < slots.length) {
        const idx = cursor++;
        await this.loadPrototype(slots[idx]);
      }
    });
    await Promise.all(workers);
  }

  public async loadPrototype(slot: SketchfabSlotId): Promise<THREE.Group | null> {
    if (this.disposed) return null;
    const cached = this.prototypes.get(slot);
    if (cached) return cached;

    const available = await this.checkAvailability();
    if (!available || this.disposed) return null;

    const inflight = this.pendingLoads.get(slot);
    if (inflight) return inflight;

    const spec = SKETCHFAB_MODELS[slot];
    const task = this.fetchAndNormalize(spec);
    this.pendingLoads.set(slot, task);
    try {
      const proto = await task;
      if (proto && !this.disposed) {
        this.prototypes.set(slot, proto);
      }
      return proto;
    } finally {
      this.pendingLoads.delete(slot);
    }
  }

  private async fetchAndNormalize(spec: SketchfabModelSpec): Promise<THREE.Group | null> {
    try {
      const res = await fetch(`/api/sketchfab/model/${spec.uid}`);
      if (!res.ok) {
        if (res.status === 401 || res.status === 403 || res.status === 502 || res.status === 503) {
          this.enabled = false;
        }
        return null;
      }
      const buffer = await res.arrayBuffer();
      const gltf = await this.loader.parseAsync(buffer, '');
      if (this.disposed) return null;

      const rawScene = gltf.scene;
      rawScene.updateMatrixWorld(true);
      _box.setFromObject(rawScene);
      if (_box.isEmpty()) return null;

      const rawMin: [number, number, number] = [_box.min.x, _box.min.y, _box.min.z];
      const rawMax: [number, number, number] = [_box.max.x, _box.max.y, _box.max.z];
      const tf = computeNormalizedAssetTransform(
        rawMin,
        rawMax,
        spec.targetSize,
        spec.yawOffsetRad,
        Boolean(spec.centerOnOriginY),
      );

      const innerPivot = new THREE.Group();
      rawScene.scale.setScalar(tf.uniformScale);
      rawScene.position.set(tf.offsetX, tf.offsetY, tf.offsetZ);
      innerPivot.add(rawScene);
      innerPivot.rotation.y = tf.yawOffsetRad;

      const normalizedRoot = new THREE.Group();
      normalizedRoot.name = `sketchfab_${spec.slot}`;
      normalizedRoot.add(innerPivot);

      normalizedRoot.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.castShadow = !this.isSoftwareGl;
          mesh.receiveShadow = !this.isSoftwareGl;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            if (!mat) continue;
            const std = mat as THREE.MeshStandardMaterial;
            if (typeof std.envMapIntensity === 'number') {
              std.envMapIntensity = 0.85;
            }
            if (std.map) {
              std.map.colorSpace = THREE.SRGBColorSpace;
            }
            std.needsUpdate = true;
          }
        }
      });

      return normalizedRoot;
    } catch {
      return null;
    }
  }

  public async attachToGroup(
    slot: SketchfabSlotId,
    targetGroup: THREE.Group,
    options: AttachSketchfabOptions = {},
  ): Promise<boolean> {
    const proto = await this.loadPrototype(slot);
    if (!proto || this.disposed) return false;

    const spec = SKETCHFAB_MODELS[slot];
    const preserveSet = new Set<THREE.Object3D>(options.preserveChildren ?? []);
    const mode = options.forceReplace ? 'replace_mesh' : spec.attachMode;

    if (mode === 'replace_mesh') {
      for (const child of targetGroup.children) {
        if (preserveSet.has(child) || child.userData?.isSketchfabAsset) continue;
        let containsPreserved = false;
        child.traverse((desc) => {
          if (preserveSet.has(desc)) containsPreserved = true;
        });
        if (!containsPreserved) {
          child.visible = false;
        }
      }
    }

    const instance = proto.clone(true);
    instance.userData.isSketchfabAsset = true;

    if (options.extraScale && options.extraScale !== 1) {
      instance.scale.multiplyScalar(options.extraScale);
    }
    if (options.nonUniformScale) {
      instance.scale.set(
        instance.scale.x * options.nonUniformScale[0],
        instance.scale.y * options.nonUniformScale[1],
        instance.scale.z * options.nonUniformScale[2],
      );
    }
    if (options.xOffset) instance.position.x += options.xOffset;
    if (options.yOffset) instance.position.y += options.yOffset;
    if (options.zOffset) instance.position.z += options.zOffset;
    if (options.yawOffsetRad) instance.rotation.y += options.yawOffsetRad;

    const needsMaterialClone =
      options.tintHex !== undefined || Boolean(options.registerBodyMeshes);

    if (needsMaterialClone) {
      const tint = options.tintHex !== undefined ? new THREE.Color(options.tintHex) : null;
      instance.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map((m) => {
              const c = m.clone() as THREE.MeshStandardMaterial;
              if (tint && c.color) c.color.lerp(tint, 0.25);
              this.ownedMaterials.add(c);
              return c;
            });
          } else if (mesh.material) {
            const c = mesh.material.clone() as THREE.MeshStandardMaterial;
            if (tint && c.color) c.color.lerp(tint, 0.25);
            this.ownedMaterials.add(c);
            mesh.material = c;
          }
          if (options.registerBodyMeshes) {
            options.registerBodyMeshes.push(mesh);
          }
        }
      });
    }

    targetGroup.add(instance);
    options.onAttached?.(instance);
    return true;
  }

  public async extractInstancingLayers(
    slot: SketchfabSlotId,
    maxLayers = 3,
    tintHex?: number,
  ): Promise<InstancedMeshLayer[] | null> {
    const cacheKey = `${slot}:${maxLayers}:${tintHex ?? 'none'}`;
    const existing = this.instancingCache.get(cacheKey);
    if (existing) return existing;

    const proto = await this.loadPrototype(slot);
    if (!proto || this.disposed) return null;

    proto.updateMatrixWorld(true);
    const candidates: Array<{ triCount: number; geometry: THREE.BufferGeometry; material: THREE.Material }> = [];

    proto.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (!mesh.geometry || !mesh.material) return;
        const primaryMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        if (!primaryMat) return;
        const clonedGeo = mesh.geometry.clone();
        clonedGeo.applyMatrix4(mesh.matrixWorld);
        this.ownedGeometries.add(clonedGeo);

        let mat: THREE.Material = primaryMat;
        if (tintHex !== undefined) {
          const tinted = primaryMat.clone() as THREE.MeshStandardMaterial;
          if (tinted.color) tinted.color.lerp(new THREE.Color(tintHex), 0.28);
          this.ownedMaterials.add(tinted);
          mat = tinted;
        }
        const indexCount = clonedGeo.index
          ? clonedGeo.index.count
          : clonedGeo.attributes.position?.count ?? 0;
        candidates.push({ triCount: indexCount, geometry: clonedGeo, material: mat });
      }
    });

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => b.triCount - a.triCount);
    const layers = candidates.slice(0, Math.max(1, maxLayers)).map((c) => ({
      geometry: c.geometry,
      material: c.material,
    }));
    this.instancingCache.set(cacheKey, layers);
    return layers;
  }

  public dispose(): void {
    this.disposed = true;
    this.prototypes.forEach((group) => {
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) m?.dispose();
        }
      });
    });
    this.ownedGeometries.forEach((g) => g.dispose());
    this.ownedMaterials.forEach((m) => m.dispose());
    this.ownedGeometries.clear();
    this.ownedMaterials.clear();
    this.instancingCache.clear();
    this.prototypes.clear();
    this.pendingLoads.clear();
    this.dracoLoader.dispose();
  }
}

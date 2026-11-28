import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PRIORITY_SKETCHFAB_SLOTS,
  SKETCHFAB_ALLOWED_UIDS,
  SKETCHFAB_MODELS,
  computeNormalizedAssetTransform,
  getSketchfabSlotSpec,
  isValidSketchfabUid,
} from './sketchfabCatalog';
import {
  ALLIED_HUMVEE_STATIONS,
  ALLIED_MLRS_CONFIG,
  ALLIED_MLRS_STATIONS,
  ALLIED_TANK_STATIONS,
  BALLISTIC_COUNT_PRESETS,
  BALANCED_SOLDIER_STATS,
  CARRIER_OPERATIONS,
  CITY_AIR_DEFENSE_ENABLED,
  CITY_AREA_SQM,
  CITY_BUILDING_SPECS,
  CITY_GUARD_LIMIT,
  CONVOY_ESCORT_STAGING,
  COVER_BARRIER_SPECS,
  DEFAULT_PARADE_CUSTOM_CONFIG,
  DEFAULT_TANK_ORDER,
  DESERT_RESERVE_SAM_POSITIONS,
  DESERT_TUNNEL_MAX_RANGE,
  DESERT_TUNNEL_SPECS,
  EMBASSY_SPECS,
  FORTIFIED_DESERT_REGION,
  FORTIFIED_TRAINING_BASE,
  FRONTLINE_SOLDIER_SLOTS,
  HUMVEE_CONFIG,
  INITIAL_GARRISON_SOLDIERS,
  IRAQ_BORDER_PERIMETER,
  IRAQ_BORDER_WALL_OBSTACLES,
  ISIS_BLOCK_SPECS,
  MAX_ALLIED_SOLDIERS,
  MAX_BALLISTIC_SALVO,
  MAX_ENEMY_SOLDIERS,
  MIN_NATION_GAP_METERS,
  MIN_SHIELDED_HP,
  MOSQUE_SPECS,
  NATION_WALL_SPECS,
  OUR_HQ_COMPLEX,
  OUR_MINISTRY_OF_DEFENSE,
  PARADE_GATE_SPECS,
  PARADE_PERIMETER,
  PARADE_PLAZA,
  PARADE_PROGRAMS,
  PLAYER_JET_CONFIGS,
  PLAYER_TANK_CONFIG,
  PRESIDENT_STAND_POS,
  PRESIDENT_THRONESEAT_POS,
  PRESIDENT_WELCOME_POS,
  RESERVE_DEPLOY_LIMITS,
  RESIDENTIAL_HOUSE_SPECS,
  SECRET_SITE_SPECS,
  STRATEGIC_SAM_POSITIONS,
  SUPPORT_OP_COOLDOWNS,
  TRAINING_BASE_AREA_SQM,
  TRAINING_CENTER_SPECS,
  UNIFIED_FIGHTER_CODE,
  WEAPON_ORDER,
  WORLD_OBSTACLES,
  WORLD_PLAYABLE_BOUNDS,
  advanceSeekerLock,
  applyBaseDamage,
  applyEmbassyAttack,
  applyInfraDamage,
  buildNationPerimeterWallSpecs,
  checkElectricFenceCollision,
  computeBalancedSoldierShot,
  computeBallisticMissileStep,
  computeCarrierApproachStep,
  computeIntelDroneOrbitPose,
  computeNationGarrisonSpec,
  computeNukeSplashDamage,
  computeObstacleAwareStep,
  computeOrganizedSquadSlot,
  computeParadeStagingPose,
  computeParadeUnitPose,
  computeParadeVehiclePose,
  computeRadarDetection,
  computeReinforcementCount,
  computeSamFlightStep,
  computeWarWaveConfig,
  consumeBallisticQuota,
  createInitialEmbassies,
  createInitialInfrastructure,
  createInitialSecretSites,
  createInitialUpgrades,
  cycleParadeProgram,
  findNearestCoverBarrier,
  getEnvironmentTacticalModifiers,
  getForeignPalaceApproachPoint,
  getHostileForceCap,
  getMinInterNationGapMeters,
  getMinNationToIraqGapMeters,
  getNationConvoyWaypoints,
  getNationMilitaryBasePos,
  getNationMinistryOfDefensePos,
  getWalkableElevationAt,
  getWeaponStats,
  isAirDefenseSamWeapon,
  isCityZone,
  isCommanderPositionValid,
  isPointNearParadeGate,
  normalizeBallisticCount,
  isInsideAnyMinistryOfDefense,
  isInsideCityEmbassy,
  isInsideCityEmbassyHall,
  isInsideCityPalace,
  isInsideForeignPalace,
  isInsideOurEmbassy,
  isNearForeignPalaceChair,
  isNearHqDesk,
  isNearIntelConsole,
  isNearParadeStand,
  isWithinDesertTunnelRange,
  normalizeReserveSelection,
  purchaseUpgrade,
  resolveCircleObstacleCollision,
  resolveNegotiationAction,
  resolveReserveAxisTarget,
  resolveTacticalAmbushWaypoints,
  segmentIntersectsWallBox,
  shouldEngageReserveDefense,
  shouldMobilizeReserves,
  stepPresidentReceptionState,
  stepUndergroundTunnelLaunch,
  type PresidentReceptionPhase,
} from './rules';
import {
  NATION_SPECS,
  canLaunchDiplomaticConvoy,
  createInitialNations,
  getPeaceUpgradeCostMultiplier,
  setNationWarState,
} from './nations';

test('peace holds initially until an embassy or presidential palace is attacked', () => {
  const embassies = createInitialEmbassies();
  assert.equal(embassies.length, 3);
  assert.ok(embassies.every((e) => !e.atWar && e.palaceHp > 0 && e.maxHp >= 800));
  assert.deepEqual(getHostileForceCap(0), { maxAircraft: 0, maxSoldiers: 0, maxArmor: 0 });

  // Attacking a Presidential Palace triggers war cleanly
  const firstHit = applyEmbassyAttack(embassies, 'us_embassy', 120, 'palace');
  assert.equal(firstHit.newlyDeclaredWar, true);
  assert.equal(firstHit.anyWarDeclared, true);
  assert.equal(firstHit.nextEmbassies.find((e) => e.id === 'us_embassy')?.atWar, true);
  assert.equal(firstHit.nextEmbassies.find((e) => e.id === 'us_embassy')?.palaceHp, 980);

  const cap1 = getHostileForceCap(1);
  const cap3 = getHostileForceCap(3);
  assert.equal(cap1.maxAircraft, 4);
  assert.equal(cap1.maxArmor, 2);
  assert.equal(cap3.maxAircraft, 7);
  assert.equal(cap3.maxArmor, 4);
  assert.equal(cap3.maxSoldiers, MAX_ENEMY_SOLDIERS);
});

test('strategic infrastructure destruction & weather/night modulate battlefield tactics', () => {
  const infra = createInitialInfrastructure();
  assert.equal(infra.length, 4);

  const powerHit = applyInfraDamage(infra, 'power_plant', 400);
  assert.equal(powerHit.justDestroyed, true);
  const commsHit = applyInfraDamage(powerHit.nextInfra, 'comms_radar', 300);

  const nightMods = getEnvironmentTacticalModifiers({
    timeOfDay: 'night',
    weather: 'storm',
    infra: commsHit.nextInfra,
    ewJamActive: true,
  });

  // Power plant destroyed -> city blackout even at night
  assert.equal(nightMods.cityLightsOn, false);
  assert.ok(nightMods.visibilityFactor < 0.6);
  assert.ok(nightMods.radarRangeFactor < 1.0);
  assert.ok(nightMods.enemyAccuracyFactor < 0.2);
});

test('our large embassy and live intelligence console spatial triggers work accurately', () => {
  assert.equal(isInsideOurEmbassy(0, 4), false);
  assert.equal(isInsideOurEmbassy(0, 15), true);
  assert.equal(isNearIntelConsole(0, 21), true);
  assert.equal(isNearIntelConsole(11, 21), false);
});

test('flyable stealth and Russian jets plus all 9 weapons scale cleanly', () => {
  const upgrades = createInitialUpgrades();
  assert.equal(WEAPON_ORDER.length, 9);
  assert.equal(PLAYER_JET_CONFIGS.stealth_jet.labelShort, 'شبح');
  assert.equal(PLAYER_JET_CONFIGS.ru_jet.labelShort, 'روسية');

  const laser = getWeaponStats('laser', upgrades);
  const hyper = getWeaponStats('hypersonic', upgrades);
  assert.equal(laser.isLaser, true);
  assert.equal(hyper.isHypersonic, true);
  assert.ok(hyper.projectileSpeed > 320);
  assert.ok(hyper.damage > 350);
});

test('seeker lock, no-defeat shield, upgrades, and stealth radar detection behave properly', () => {
  let lock = 0;
  for (let i = 0; i < 10; i++) {
    lock = advanceSeekerLock({
      currentLock: lock,
      hasTargetInCone: true,
      ndcDist: 0.03,
      isStealth: false,
      canHardLockStealth: true,
      radarLevel: 2,
      dt: 0.1,
    });
  }
  assert.ok(lock >= 0.85);

  const stealthFar = computeRadarDetection({
    enemyType: 'stealth',
    distance: 260,
    bearingRad: 2.8,
    radarAngleRad: 0.1,
    radarLevel: 1,
    previousStrength: 0,
    dt: 0.1,
  });
  assert.equal(stealthFar.canLockHoming, false);

  const shieldRes = applyBaseDamage(18, 95);
  assert.equal(shieldRes.nextHp, MIN_SHIELDED_HP);
  assert.equal(shieldRes.isDefeated, false);

  const upg = purchaseUpgrade('radarLevel', createInitialUpgrades(), 2000);
  assert.equal(upg.purchased, true);
  assert.equal(upg.upgrades.radarLevel, 2);
});

test('550 allied / 72 enemy troop caps, Humvees, MLRS, and fortified Mega-Base specs are accurate', () => {
  assert.equal(MAX_ALLIED_SOLDIERS, 550);
  assert.equal(MAX_ENEMY_SOLDIERS, 72);
  assert.equal(TRAINING_CENTER_SPECS.length, 2);
  assert.equal(computeReinforcementCount(500), 50);
  assert.equal(computeReinforcementCount(520), 30);
  assert.equal(computeReinforcementCount(550), 0);

  assert.equal(ALLIED_TANK_STATIONS.length, 10);
  assert.equal(ALLIED_HUMVEE_STATIONS.length, 8);
  assert.equal(ALLIED_MLRS_STATIONS.length, 4);
  assert.ok(HUMVEE_CONFIG.maxHp >= 200 && ALLIED_MLRS_CONFIG.salvoCount >= 6);
  assert.equal(FORTIFIED_TRAINING_BASE.parkedJets.length, 3);

  // Open-gate embassy courtyard allows entry through front gate while side fence blocks clipping
  const embassyFrontGate = checkElectricFenceCollision(-56, -84.5);
  assert.equal(embassyFrontGate.blocked, false);
  assert.equal(isInsideCityEmbassy(-56, -96), 'us_embassy');
  const sideFence = checkElectricFenceCollision(-56 + 14.5, -96);
  assert.equal(sideFence.blocked, true);
  assert.equal(sideFence.embassyId, 'us_embassy');
  assert.equal(computeNukeSplashDamage(0, -148, 0, -148), 650);
  assert.equal(computeNukeSplashDamage(0, -148, 160, -148), 0);
});

test('walkable elevation ramps, watchtowers, embassy rooftop, tank mode, and artillery config work accurately', () => {
  assert.equal(getWalkableElevationAt(0, 4, 0), 0);
  assert.equal(getWalkableElevationAt(0, 20, 0.25), 0.25);
  const midStair = getWalkableElevationAt(16, 19.25, 2.0);
  assert.ok(midStair > 2.5 && midStair < 4.5);
  const topStair = getWalkableElevationAt(16, 27.5, 6.2);
  assert.equal(topStair, 6.55);
  assert.equal(getWalkableElevationAt(0, 20, 6.55), 6.55);

  assert.equal(getWalkableElevationAt(-22, -14.5, 0), 0);
  assert.ok(getWalkableElevationAt(-22, -10.0, 2.5) > 2.5);
  assert.equal(getWalkableElevationAt(-22, -2.0, 6.2), 6.2);
  assert.equal(getWalkableElevationAt(22, -2.0, 6.2), 6.2);

  assert.equal(SUPPORT_OP_COOLDOWNS.artillery_barrage, 18);
  assert.ok(PLAYER_TANK_CONFIG.maxHp >= 500 && PLAYER_TANK_CONFIG.cannonDamage >= 280);
});

test('carrier deck takeoff/landing approach and unified fighter code work accurately', () => {
  assert.equal(UNIFIED_FIGHTER_CODE, 'F-IQ22');
  assert.equal(SUPPORT_OP_COOLDOWNS.joint_strike, 14);
  assert.ok(CARRIER_OPERATIONS.catapultStart[0] > 180);

  let state = {
    x: CARRIER_OPERATIONS.approachEntry[0],
    y: CARRIER_OPERATIONS.approachEntry[1],
    z: CARRIER_OPERATIONS.approachEntry[2],
    speed: 62,
    touchedDown: false,
  };

  for (let i = 0; i < 90 && !state.touchedDown; i++) {
    const step = computeCarrierApproachStep({
      x: state.x,
      y: state.y,
      z: state.z,
      speed: state.speed,
      dt: 0.1,
    });
    state = { x: step.x, y: step.y, z: step.z, speed: step.speed, touchedDown: step.touchedDown };
  }
  assert.equal(state.touchedDown, true);
  assert.equal(state.y, CARRIER_OPERATIONS.deckY);
});

test('600,000 m2 city houses, mosques, skyscrapers, and fortified training walls block clipping while keeping gate passable', () => {
  assert.equal(CITY_AREA_SQM, 600_000);
  const playableArea =
    (WORLD_PLAYABLE_BOUNDS.maxX - WORLD_PLAYABLE_BOUNDS.minX) *
    (WORLD_PLAYABLE_BOUNDS.maxZ - WORLD_PLAYABLE_BOUNDS.minZ);
  assert.ok(playableArea >= 500_000);
  assert.ok(CITY_BUILDING_SPECS.length >= 45);
  assert.ok(RESIDENTIAL_HOUSE_SPECS.length >= 120);
  assert.equal(MOSQUE_SPECS.length, 8);
  assert.ok(WORLD_OBSTACLES.length >= 180);

  // Pushing a unit placed inside residential house #0 or skyscraper #0 pushes it outside
  const firstHouse = RESIDENTIAL_HOUSE_SPECS[0];
  const housePush = resolveCircleObstacleCollision(firstHouse.x, firstHouse.z, 1.0, WORLD_OBSTACLES);
  assert.equal(housePush.collided, true);
  assert.equal(
    resolveCircleObstacleCollision(housePush.x, housePush.z, 0.9, WORLD_OBSTACLES).collided,
    false,
  );

  // Desert Mega-Base perimeter wall blocks wall crossing, while northern gate stays passable
  const wallHit = resolveCircleObstacleCollision(
    FORTIFIED_TRAINING_BASE.gateMinX - 40,
    FORTIFIED_TRAINING_BASE.gateZ,
    1.0,
    WORLD_OBSTACLES,
  );
  assert.equal(wallHit.collided, true);
  const gatePass = resolveCircleObstacleCollision(
    FORTIFIED_TRAINING_BASE.centerX,
    FORTIFIED_TRAINING_BASE.gateZ,
    2.2,
    WORLD_OBSTACLES,
  );
  assert.equal(gatePass.collided, false);

  // Simulate a tank (radius 3.3) navigating straight across skyscraper #0 toward (-24, -64)
  let tx = -24;
  let tz = -30;
  for (let i = 0; i < 65; i++) {
    const step = computeObstacleAwareStep({
      x: tx,
      z: tz,
      destX: -24,
      destZ: -68,
      speed: 7,
      dt: 0.1,
      radius: 3.3,
    });
    tx = step.x;
    tz = step.z;
    const insideBuilding = CITY_BUILDING_SPECS.some(
      (b) => Math.abs(tx - b.x) < b.w * 0.5 && Math.abs(tz - b.z) < b.d * 0.5,
    );
    assert.equal(insideBuilding, false, `Tank entered skyscraper at step ${i}`);
  }
  assert.ok(tz < -38);
});

test('vertical sky-arcing SAM interceptors climb above rooftops and never dive into houses or streets', () => {
  assert.equal(isAirDefenseSamWeapon('patriot'), true);
  assert.equal(isAirDefenseSamWeapon('thaad'), true);
  assert.equal(isAirDefenseSamWeapon('s400'), true);
  assert.equal(isAirDefenseSamWeapon('hq9'), true);
  assert.equal(isAirDefenseSamWeapon('rifle'), false);

  let sam = {
    pos: { x: -28, y: 3.5, z: -36 },
    vel: { x: 0, y: 35, z: 0 },
    climbTimer: 0.45,
    shouldAirburst: false,
  };

  // Phase 1: Vertical climb with no target yet clears rooftops cleanly
  for (let i = 0; i < 6; i++) {
    sam = computeSamFlightStep({
      pos: sam.pos,
      vel: sam.vel,
      targetSpeed: 210,
      turnRate: 9,
      climbTimer: sam.climbTimer,
      dt: 0.1,
      aerialTarget: { x: 20, y: 65, z: -150 },
    });
    assert.ok(sam.vel.y > 0, `SAM must climb upward during launch phase (step ${i})`);
  }
  assert.ok(sam.pos.y >= 22, 'SAM cleared rooftop altitude floor');

  // Phase 2: Target suddenly disappears -> airbursts harmlessly high in sky instead of hitting streets
  const lostTargetStep = computeSamFlightStep({
    pos: { x: 0, y: 38, z: -90 },
    vel: { x: 10, y: 20, z: -180 },
    targetSpeed: 210,
    turnRate: 9,
    climbTimer: 0,
    dt: 0.1,
    aerialTarget: null,
  });
  assert.equal(lostTargetStep.shouldAirburst, true);
  assert.ok(lostTargetStep.pos.y >= 38);
});

test('war wave config escalates hostile pressure to 60 enemy soldiers and allied armor defaults strictly to hold', () => {
  assert.equal(DEFAULT_TANK_ORDER, 'hold');
  assert.equal(computeWarWaveConfig(0, 120).waveLevel, 0);

  const earlyWave = computeWarWaveConfig(1, 5);
  const lateWave = computeWarWaveConfig(3, 70);
  assert.equal(earlyWave.waveLevel, 1);
  assert.equal(lateWave.waveLevel, 5);
  assert.equal(earlyWave.maxSoldiers, MAX_ENEMY_SOLDIERS);
  assert.equal(lateWave.maxSoldiers, MAX_ENEMY_SOLDIERS);
  assert.ok(lateWave.missileSalvoCount > earlyWave.missileSalvoCount);
  assert.ok(lateWave.enemyMlrsCooldown < earlyWave.enemyMlrsCooldown);
  assert.ok(lateWave.maxAircraft >= earlyWave.maxAircraft);
});

test('HQ private office, doorway-gapped walls, secret sites, reserve discipline, and frontline/SAM placements are valid', () => {
  // 1. Organized City Guard count strictly capped at 5 and collision-free
  assert.equal(CITY_GUARD_LIMIT, 5);
  assert.equal(FRONTLINE_SOLDIER_SLOTS.length, 5);
  assert.equal(CITY_AIR_DEFENSE_ENABLED, false);
  for (const slot of FRONTLINE_SOLDIER_SLOTS) {
    assert.equal(isCityZone(slot.pos[0], slot.pos[2]), true, 'City guard must stay in city zone');
    const col = resolveCircleObstacleCollision(slot.pos[0], slot.pos[2], 0.85, WORLD_OBSTACLES);
    assert.equal(col.collided, false, `Soldier at (${slot.pos[0]}, ${slot.pos[2]}) overlaps an obstacle`);
  }

  // 2. Strategic SAM pads and HQ Air Defense pads must not overlap skyscrapers, houses, mosques, or embassies
  const samPads = [
    STRATEGIC_SAM_POSITIONS.patriot,
    STRATEGIC_SAM_POSITIONS.thaad,
    STRATEGIC_SAM_POSITIONS.s400,
    STRATEGIC_SAM_POSITIONS.hq9,
    ...STRATEGIC_SAM_POSITIONS.hqAirDefense,
  ];
  for (const pad of samPads) {
    const insideBuilding =
      CITY_BUILDING_SPECS.some(
        (b) => Math.abs(pad[0] - b.x) < b.w * 0.5 + 3 && Math.abs(pad[2] - b.z) < b.d * 0.5 + 3,
      ) ||
      MOSQUE_SPECS.some(
        (m) => Math.abs(pad[0] - m.x) < m.w * 0.5 + 3 && Math.abs(pad[2] - m.z) < m.d * 0.5 + 3,
      );
    assert.equal(insideBuilding, false, `SAM battery (${pad[0]}, ${pad[2]}) overlaps a building/mosque`);
  }

  // 3. Reserve soldiers stay strictly stationary unless directly ordered via احتياط button (Advance/Attack NEVER deploy reserves)
  assert.equal(shouldMobilizeReserves('follow', false), false);
  assert.equal(shouldMobilizeReserves('advance', false), false);
  assert.equal(shouldMobilizeReserves('attack', false), false);
  assert.equal(shouldMobilizeReserves('follow', true), true);

  // 4. HQ complex entrance (z=11.5) & inner HQ doorway (z=26) are passable, while walls block clipping
  assert.equal(resolveCircleObstacleCollision(0, 11.5, 0.85, WORLD_OBSTACLES).collided, false);
  assert.equal(resolveCircleObstacleCollision(0, 26.0, 0.85, WORLD_OBSTACLES).collided, false);
  assert.equal(resolveCircleObstacleCollision(-8, 11.5, 0.85, WORLD_OBSTACLES).collided, true);
  assert.equal(resolveCircleObstacleCollision(-8, 26.0, 0.85, WORLD_OBSTACLES).collided, true);
  assert.equal(isInsideOurEmbassy(0, OUR_HQ_COMPLEX.chairPos[2]), true);
  assert.equal(isNearHqDesk(0, OUR_HQ_COMPLEX.chairPos[2]), true);

  // 5. Secret Sites & Diplomatic Negotiations
  const sites = createInitialSecretSites();
  assert.equal(sites.length, SECRET_SITE_SPECS.length);
  assert.ok(sites.every((s) => !s.revealed && !s.destroyed));
  const truce = resolveNegotiationAction({
    stance: 'truce',
    warDeclared: true,
    credits: 1200,
    truceCooldown: 0,
  });
  assert.equal(truce.accepted, true);
  assert.ok(truce.truceDuration >= 12);
});

test('13 luxury/historic nations, convoy escort (3 Humvees + 5 Tahoes), desert tunnels (2000m), cover barriers, and zero city commanders', () => {
  // 1. Training Base is far out in the Southern Desert, outside the central city
  assert.ok(FORTIFIED_TRAINING_BASE.minZ >= 460);
  assert.equal(isCommanderPositionValid(FORTIFIED_TRAINING_BASE.trainingCommanderPos[0], FORTIFIED_TRAINING_BASE.trainingCommanderPos[2]), true);
  assert.equal(isCommanderPositionValid(0, 32), true); // HQ Commander
  assert.equal(isCommanderPositionValid(-24, -44), false); // Zero commanders in city streets!

  // 2. Desert underground ballistic missile tunnels cover all 4200m including all >=500m spaced foreign capitals
  assert.equal(DESERT_TUNNEL_MAX_RANGE, 4200);
  assert.equal(DESERT_TUNNEL_SPECS.length, 3);
  for (const nation of NATION_SPECS) {
    assert.equal(
      isWithinDesertTunnelRange(nation.palacePos[0], nation.palacePos[2]),
      true,
      `Nation ${nation.id} should be reachable within 4200m tunnel range`,
    );
  }

  // 3. 13 Nations with luxury_modern vs historic_imperial differentiation & convoy rules
  assert.equal(NATION_SPECS.length, 13);
  const nations = createInitialNations();
  assert.ok(nations.every((n) => !n.atWar && n.militaryPower > 1.25));
  assert.equal(canLaunchDiplomaticConvoy(nations, 'ae'), true);
  const warUae = setNationWarState(nations, 'ae', true);
  assert.equal(canLaunchDiplomaticConvoy(warUae, 'ae'), false);
  assert.equal(getPeaceUpgradeCostMultiplier(false), 0.8);
  assert.equal(getPeaceUpgradeCostMultiplier(true), 1.0);

  // 4. Convoy escort consists of 3 Humvees + 5 Tahoes; ISIS blocks & sandbag cover barriers exist
  assert.equal(CONVOY_ESCORT_STAGING.leadHumvees.length, 3);
  assert.equal(CONVOY_ESCORT_STAGING.tahoes.length, 5);
  assert.equal(ISIS_BLOCK_SPECS.length, 4);
  assert.ok(COVER_BARRIER_SPECS.length >= 24);
  assert.ok(findNearestCoverBarrier(-8, -14) !== null);

  // 5. Desert region & Base are completely separated from all 13 nation palaces/borders & city residences
  for (const n of NATION_SPECS) {
    const [px, , pz] = n.palacePos;
    const [bx, , bz] = n.borderPos;
    const palaceInDesert =
      px >= FORTIFIED_DESERT_REGION.minX &&
      px <= FORTIFIED_DESERT_REGION.maxX &&
      pz >= FORTIFIED_DESERT_REGION.minZ &&
      pz <= FORTIFIED_DESERT_REGION.maxZ;
    const borderInDesert =
      bx >= FORTIFIED_DESERT_REGION.minX &&
      bx <= FORTIFIED_DESERT_REGION.maxX &&
      bz >= FORTIFIED_DESERT_REGION.minZ &&
      bz <= FORTIFIED_DESERT_REGION.maxZ;
    assert.equal(palaceInDesert, false, `Nation ${n.id} palace overlapped Desert Region`);
    assert.equal(borderInDesert, false, `Nation ${n.id} border overlapped Desert Region`);
    assert.ok(
      px >= WORLD_PLAYABLE_BOUNDS.minX &&
        px <= WORLD_PLAYABLE_BOUNDS.maxX &&
        pz >= WORLD_PLAYABLE_BOUNDS.minZ &&
        pz <= WORLD_PLAYABLE_BOUNDS.maxZ,
      `Nation ${n.id} palace out of WORLD_PLAYABLE_BOUNDS`,
    );
  }

  // Pairwise nation capital separation (>= 220m) so no provinces overlap
  for (let i = 0; i < NATION_SPECS.length; i++) {
    for (let j = i + 1; j < NATION_SPECS.length; j++) {
      const a = NATION_SPECS[i];
      const b = NATION_SPECS[j];
      const d = Math.hypot(a.palacePos[0] - b.palacePos[0], a.palacePos[2] - b.palacePos[2]);
      assert.ok(d >= 220, `Nations ${a.id} and ${b.id} too close (${d.toFixed(1)}m)`);
    }
  }

  // All allied tanks are stationed outside the city (inside Mega-Base) and clear of obstacles
  for (const t of ALLIED_TANK_STATIONS) {
    assert.equal(isCityZone(t[0], t[2]), false, `Tank (${t[0]}, ${t[2]}) must not be stationed in the city`);
    const col = resolveCircleObstacleCollision(t[0], t[2], 3.3, WORLD_OBSTACLES);
    assert.equal(col.collided, false, `Allied tank (${t[0]}, ${t[2]}) overlaps an obstacle`);
  }
  for (const h of ALLIED_HUMVEE_STATIONS.slice(0, 2)) {
    const col = resolveCircleObstacleCollision(h[0], h[2], HUMVEE_CONFIG.collisionRadius, WORLD_OBSTACLES);
    assert.equal(col.collided, false, `Frontline Humvee (${h[0]}, ${h[2]}) overlaps an obstacle`);
  }
});

test('13 nation destructible perimeter walls, military bases, and enterable presidential palaces with chairs', () => {
  const walls = buildNationPerimeterWallSpecs();
  assert.equal(walls.length, 208);
  assert.equal(NATION_WALL_SPECS.length, 208);

  for (const spec of NATION_SPECS) {
    const nationWalls = walls.filter((w) => w.nationId === spec.id);
    assert.equal(nationWalls.length, 16, `Nation ${spec.id} should have 16 perimeter wall segments`);

    // Gateway opening stays passable even with all walls intact
    const [ax, , az] = getForeignPalaceApproachPoint(spec);
    const gateMidX = (ax + spec.welcomeGatePos[0]) * 0.5;
    const gateMidZ = (az + spec.welcomeGatePos[2]) * 0.5;
    const toBox = (w: (typeof nationWalls)[number]) => ({
      minX: w.minX,
      maxX: w.maxX,
      minZ: w.minZ,
      maxZ: w.maxZ,
      kind: 'nation_wall' as const,
    });
    const activeBoxes = nationWalls.map(toBox);
    const gateCol = resolveCircleObstacleCollision(gateMidX, gateMidZ, 2.5, activeBoxes);
    assert.equal(gateCol.collided, false, `Nation ${spec.id} gateway should allow convoy entry`);

    // Closed wall segment blocks when intact, and opens cleanly once breached/destroyed
    const firstWall = nationWalls[0];
    const wallCx = (firstWall.minX + firstWall.maxX) * 0.5;
    const wallCz = (firstWall.minZ + firstWall.maxZ) * 0.5;
    assert.equal(resolveCircleObstacleCollision(wallCx, wallCz, 1.5, activeBoxes).collided, true);
    const breachedBoxes = nationWalls.slice(1).map(toBox);
    assert.equal(resolveCircleObstacleCollision(wallCx, wallCz, 1.5, breachedBoxes).collided, false);

    // Palace front doorway allows walking into the interior & approaching Guest Chair
    const [px, , pz] = spec.palacePos;
    assert.equal(resolveCircleObstacleCollision(px, pz - 0.5, 0.72, WORLD_OBSTACLES).collided, false);
    assert.equal(resolveCircleObstacleCollision(px - 8.5, pz - 0.5, 0.72, WORLD_OBSTACLES).collided, true);
    assert.equal(isInsideForeignPalace(px, pz - 14.8), spec.id);
    assert.equal(isNearForeignPalaceChair(px, pz - 14.8), spec.id);
    assert.ok(getWalkableElevationAt(px, pz - 14.8, 0) >= 0.2);

    // Nation military base lies inside the 240x220 perimeter and away from palace center
    const [mbx, , mbz] = getNationMilitaryBasePos(spec);
    assert.ok(Math.abs(mbx - px) < 110 && Math.abs(mbz - pz) < 100);
    assert.ok(Math.hypot(mbx - px, mbz - pz) >= 40);

    // Every convoy waypoint & welcomeGatePos is collision-free against intact walls + world obstacles
    const combinedObstacles = [...WORLD_OBSTACLES, ...activeBoxes];
    const waypoints = getNationConvoyWaypoints(spec);
    assert.ok(waypoints.length >= 3);
    for (const [wx, , wz] of waypoints) {
      const wpCol = resolveCircleObstacleCollision(wx, wz, 2.3, combinedObstacles);
      assert.equal(wpCol.collided, false, `Nation ${spec.id} waypoint (${wx},${wz}) collided with obstacle`);
    }
    // Welcome gate lies cleanly on South Royal Plaza directly facing palace entrance
    assert.ok(spec.welcomeGatePos[2] > pz + 24 && Math.abs(spec.welcomeGatePos[0] - px) < 4);
  }
});

test('strict reserve separation, desert reserve SAM defense, swept wall hits, and nation garrison scaling', () => {
  // 1. Reserve SAM positions sit cleanly inside the desert base without colliding with walls or hangars
  assert.equal(DESERT_RESERVE_SAM_POSITIONS.length, 4);
  for (const [rx, , rz] of DESERT_RESERVE_SAM_POSITIONS) {
    assert.ok(rx > FORTIFIED_TRAINING_BASE.minX + 4 && rx < FORTIFIED_TRAINING_BASE.maxX - 4);
    assert.ok(rz > FORTIFIED_TRAINING_BASE.minZ + 4 && rz < FORTIFIED_TRAINING_BASE.maxZ - 4);
    assert.equal(resolveCircleObstacleCollision(rx, rz, 2.5, WORLD_OBSTACLES).collided, false);
  }

  // 2. Reserve defenses stay dormant until احتياط is explicitly activated (never during Advance/Attack alone)
  assert.equal(shouldEngageReserveDefense(false, false), false);
  assert.equal(shouldEngageReserveDefense(false, true), false);
  assert.equal(shouldEngageReserveDefense(true, true), false);
  assert.equal(shouldEngageReserveDefense(true, false), true);

  // 3. Reserve axis resolution prioritizes tankTargetPoint -> warNationPos -> warEmbassyPos -> frontline fallback
  assert.deepEqual(
    resolveReserveAxisTarget({
      tankTargetPoint: [10, 0.04, -120],
      warNationPos: [-220, 0, -680],
      warEmbassyPos: [0, 0, -148],
    }),
    [10, 0.04, -120],
  );
  assert.deepEqual(
    resolveReserveAxisTarget({
      tankTargetPoint: null,
      warNationPos: [-220, 0, -680],
      warEmbassyPos: [0, 0, -148],
    }),
    [-220, 0, -680],
  );
  assert.deepEqual(
    resolveReserveAxisTarget({
      tankTargetPoint: null,
      warNationPos: null,
      warEmbassyPos: null,
    }),
    [0, 0.04, -46],
  );

  // 4. Swept segment collision catches fast shells (18m/frame) crossing 2.6m-thick nation walls
  const wallBox = { minX: -240, maxX: -200, minZ: -591.3, maxZ: -588.7 };
  const hit = segmentIntersectsWallBox(-220, 3.0, -580, -220, 3.0, -598, wallBox, 9.6, 1.0);
  assert.equal(hit.hit, true);
  assert.ok(hit.hitZ <= -587.5 && hit.hitZ >= -592.5);

  const highFly = segmentIntersectsWallBox(-220, 28, -580, -220, 28, -598, wallBox, 9.6, 1.0);
  assert.equal(highFly.hit, false);

  // 5. Nation garrison spec scales meaningfully with militaryPower
  const weak = computeNationGarrisonSpec(1.35);
  const strong = computeNationGarrisonSpec(1.95);
  assert.ok(strong.tankCount > weak.tankCount);
  assert.ok(strong.mlrsCount >= weak.mlrsCount);
  assert.ok(strong.soldierCount > weak.soldierCount);
  assert.ok(strong.enemyHpMult > weak.enemyHpMult);
  assert.ok(strong.samSalvoCount >= weak.samSalvoCount);
});

test('>= 500m inter-nation & Iraq separation, dry terrain placement, enterable Ministries/Embassies/Palaces, and President reception lifecycle', () => {
  // 1. All 13 nations preserve >= 500m edge-to-edge clear separation from each other and Iraq
  assert.ok(getMinInterNationGapMeters() >= MIN_NATION_GAP_METERS, 'Expected >= 500m between every pair of nations');
  assert.ok(getMinNationToIraqGapMeters() >= MIN_NATION_GAP_METERS, 'Expected >= 500m between every nation and Iraq');
  for (const spec of NATION_SPECS) {
    assert.ok(spec.palacePos[0] + 120 < 134, `Nation ${spec.id} east perimeter enters ocean`);
  }

  // 2. Iraq Ministry of Defense is enterable through North doorway and blocks side walls
  const { cx, cz, doorZ, doorHalfW } = OUR_MINISTRY_OF_DEFENSE;
  assert.equal(resolveCircleObstacleCollision(cx, doorZ, 0.72, WORLD_OBSTACLES).collided, false);
  assert.equal(resolveCircleObstacleCollision(cx - doorHalfW - 4, doorZ, 0.72, WORLD_OBSTACLES).collided, true);
  assert.equal(isInsideAnyMinistryOfDefense(cx, cz - 5), 'iraq');
  assert.ok(getWalkableElevationAt(cx, cz - 5, 0) >= 0.24);

  // 3. All 13 Foreign Ministries of Defense + Military Base Command Bunkers are enterable
  for (const spec of NATION_SPECS) {
    const [mx, , mz] = getNationMinistryOfDefensePos(spec);
    assert.equal(resolveCircleObstacleCollision(mx, mz + 10.4, 0.72, WORLD_OBSTACLES).collided, false);
    assert.equal(isInsideAnyMinistryOfDefense(mx, mz + 5), spec.id);
    assert.ok(getWalkableElevationAt(mx, mz + 5, 0) >= 0.24);

    const [bx, , bz] = getNationMilitaryBasePos(spec);
    assert.equal(resolveCircleObstacleCollision(bx, bz + 5.5, 0.72, WORLD_OBSTACLES).collided, false);
    assert.equal(resolveCircleObstacleCollision(bx, bz + 1.5, 0.72, WORLD_OBSTACLES).collided, false);
  }

  // 4. All 3 City Embassies & 3 City Diplomatic Palaces are enterable through South doors
  for (const emb of EMBASSY_SPECS) {
    const [ex, , ez] = emb.position;
    const [px, , pz] = emb.palacePosition;
    assert.equal(resolveCircleObstacleCollision(ex, ez + 5.2, 0.72, WORLD_OBSTACLES).collided, false);
    assert.equal(isInsideCityEmbassyHall(ex, ez + 1), emb.id);
    assert.ok(getWalkableElevationAt(ex, ez + 1, 0) >= 0.22);

    assert.equal(resolveCircleObstacleCollision(px, pz + 3.2, 0.72, WORLD_OBSTACLES).collided, false);
    assert.equal(isInsideCityPalace(px, pz - 1), emb.id);
    assert.ok(getWalkableElevationAt(px, pz - 1, 0) >= 0.22);
  }

  // 5. Dynamic State President reception steps smoothly: stand -> walk_welcome -> greeting -> walk_to_seat -> seated_negotiate -> retreat on war
  let curX: number = PRESIDENT_STAND_POS.x;
  let curZ: number = PRESIDENT_STAND_POS.z;
  let phase: PresidentReceptionPhase = 'hall_stand';
  for (let i = 0; i < 60; i++) {
    const step = stepPresidentReceptionState({
      atWar: false,
      palaceDestroyed: false,
      playerNearReception: true,
      playerInsideHall: false,
      playerSeated: false,
      talkingNow: false,
      currentPhase: phase,
      currentX: curX,
      currentZ: curZ,
      dt: 0.2,
    });
    curX = step.x;
    curZ = step.z;
    phase = step.phase;
  }
  assert.equal(phase, 'greeting');
  assert.ok(Math.hypot(curX - PRESIDENT_WELCOME_POS.x, curZ - PRESIDENT_WELCOME_POS.z) < 0.25);

  let seated = false;
  for (let i = 0; i < 60; i++) {
    const step = stepPresidentReceptionState({
      atWar: false,
      palaceDestroyed: false,
      playerNearReception: true,
      playerInsideHall: true,
      playerSeated: true,
      talkingNow: true,
      currentPhase: phase,
      currentX: curX,
      currentZ: curZ,
      dt: 0.2,
    });
    curX = step.x;
    curZ = step.z;
    phase = step.phase;
    seated = step.seatedPose;
  }
  assert.equal(phase, 'seated_negotiate');
  assert.equal(seated, true);
  assert.ok(Math.hypot(curX - PRESIDENT_THRONESEAT_POS.x, curZ - PRESIDENT_THRONESEAT_POS.z) < 0.25);

  const warReset = stepPresidentReceptionState({
    atWar: true,
    palaceDestroyed: false,
    playerNearReception: true,
    playerInsideHall: true,
    playerSeated: false,
    talkingNow: false,
    currentPhase: phase,
    currentX: curX,
    currentZ: curZ,
    dt: 0.1,
  });
  assert.equal(warReset.phase, 'hall_stand');
  assert.equal(warReset.seatedPose, false);
});

test('Sketchfab 52-slot full-game catalog has valid UIDs, lightweight face budgets, and accurate normalized transform math', () => {
  const entries = Object.values(SKETCHFAB_MODELS);
  assert.equal(entries.length, 52);
  assert.equal(SKETCHFAB_ALLOWED_UIDS.size, 51);

  for (const entry of entries) {
    assert.ok(/^[a-f0-9]{32}$/.test(entry.uid), `Invalid UID for ${entry.slot}`);
    assert.equal(isValidSketchfabUid(entry.uid), true);
    assert.ok(entry.faceCount > 0 && entry.faceCount <= 15500, `Face count out of budget for ${entry.slot}`);
    assert.ok(
      entry.targetSize[0] > 0 && entry.targetSize[1] > 0 && entry.targetSize[2] > 0,
      `Non-positive targetSize for ${entry.slot}`,
    );
    assert.equal(getSketchfabSlotSpec(entry.slot).uid, entry.uid);
  }

  for (const slot of PRIORITY_SKETCHFAB_SLOTS) {
    assert.ok(SKETCHFAB_MODELS[slot], `Missing priority slot ${slot}`);
  }

  assert.equal(isValidSketchfabUid('00000000000000000000000000000000'), false);
  assert.equal(isValidSketchfabUid('../etc/passwd'), false);

  const groundUnit = computeNormalizedAssetTransform([-2, 1, -4], [2, 5, 4], [4, 2, 8], Math.PI * 0.5, false);
  assert.equal(groundUnit.uniformScale, 0.5);
  assert.equal(groundUnit.offsetX, 0);
  assert.equal(groundUnit.offsetY, -0.5);
  assert.equal(groundUnit.offsetZ, 0);
  assert.equal(groundUnit.yawOffsetRad, Math.PI * 0.5);

  const centeredAir = computeNormalizedAssetTransform([-2, -1, -2], [2, 3, 2], [2, 2, 2], 0, true);
  assert.equal(centeredAir.uniformScale, 0.5);
  assert.equal(centeredAir.offsetY, -0.5);
});

test('300,000 m2 Mega-Base, 500 soldiers, high Iraq border walls, reserve picker, balanced combat, tactical ambushes, and continuous underground tunnel cycle', () => {
  // 1. 300,000 m² Mega-Base geometry & 500-soldier garrison capacity + stronger arsenal
  const baseW = FORTIFIED_TRAINING_BASE.maxX - FORTIFIED_TRAINING_BASE.minX;
  const baseD = FORTIFIED_TRAINING_BASE.maxZ - FORTIFIED_TRAINING_BASE.minZ;
  assert.equal(baseW * baseD, TRAINING_BASE_AREA_SQM);
  assert.equal(TRAINING_BASE_AREA_SQM, 300_000);
  assert.equal(INITIAL_GARRISON_SOLDIERS, 500);
  assert.ok(MAX_ALLIED_SOLDIERS >= 550);
  assert.ok(FORTIFIED_TRAINING_BASE.wallHeight >= 13.5);
  assert.ok(ALLIED_TANK_STATIONS.length >= 10);
  assert.ok(ALLIED_HUMVEE_STATIONS.length >= 8);
  assert.ok(ALLIED_MLRS_STATIONS.length >= 4);

  // 2. High Iraq National Border Walls block entry except at diplomatic highway gates
  assert.ok(IRAQ_BORDER_PERIMETER.wallHeight >= 14);
  assert.ok(IRAQ_BORDER_WALL_OBSTACLES.length >= 8);
  assert.equal(resolveCircleObstacleCollision(-160, -455, 1.2, WORLD_OBSTACLES).collided, true);
  assert.equal(resolveCircleObstacleCollision(0, -455, 2.2, WORLD_OBSTACLES).collided, false); // North diplomatic gate
  assert.equal(resolveCircleObstacleCollision(-425, 0, 1.2, WORLD_OBSTACLES).collided, true);
  assert.equal(resolveCircleObstacleCollision(-425, -240, 2.2, WORLD_OBSTACLES).collided, false); // West diplomatic gate
  assert.equal(resolveCircleObstacleCollision(114, 970, 2.2, WORLD_OBSTACLES).collided, false); // South Gulf corridor gate

  // 3. Reserve Quantity Picker normalization
  const clamped = normalizeReserveSelection({ soldiers: 999, tanks: -3, humvees: 6 });
  assert.equal(clamped.soldiers, RESERVE_DEPLOY_LIMITS.maxSoldiers);
  assert.equal(clamped.tanks, 0);
  assert.equal(clamped.humvees, 6);

  // 4. Balanced mutual soldier combat (both sides use symmetric HP, finite range & cover protection)
  assert.equal(BALANCED_SOLDIER_STATS.allyHp, BALANCED_SOLDIER_STATS.enemyHp);
  const outOfRange = computeBalancedSoldierShot({
    attackerRole: 'infantry',
    distance: 260,
    targetInCover: false,
    targetHp: 100,
  });
  assert.equal(outOfRange.inRange, false);
  assert.equal(outOfRange.damage, 0);

  const openShot = computeBalancedSoldierShot({
    attackerRole: 'infantry',
    distance: 45,
    targetInCover: false,
    targetHp: 100,
  });
  const coverShot = computeBalancedSoldierShot({
    attackerRole: 'infantry',
    distance: 45,
    targetInCover: true,
    targetHp: 100,
  });
  assert.equal(openShot.inRange, true);
  assert.ok(openShot.damage > coverShot.damage);
  assert.equal(
    computeBalancedSoldierShot({
      attackerRole: 'sniper',
      distance: 40,
      targetInCover: false,
      targetHp: 20,
    }).killed,
    true,
  );

  // 5. Organized tactical squad slots & ambush cover positions
  const s0 = computeOrganizedSquadSlot({ index: 0, role: 'infantry', anchorX: 0, anchorZ: -40 });
  const s1 = computeOrganizedSquadSlot({ index: 1, role: 'infantry', anchorX: 0, anchorZ: -40 });
  const s2 = computeOrganizedSquadSlot({ index: 2, role: 'infantry', anchorX: 0, anchorZ: -40 });
  assert.ok(s1.x < s0.x && s2.x > s0.x); // Left flank, center, right flank
  const ambush = resolveTacticalAmbushWaypoints({
    unitX: -10,
    unitZ: -12,
    unitIndex: 1,
    targetX: 0,
    targetZ: -120,
    isSniper: false,
  });
  assert.equal(ambush.takeCover, true);

  // 6. Continuous realistic Underground Missile Tunnel Launch State Machine
  let state: {
    phase: 'retracted' | 'doors_opening' | 'emerging' | 'elevating' | 'launching' | 'retracting' | 'reloading';
    phaseTimer: number;
    doorProgress: number;
    emergeProgress: number;
    elevateProgress: number;
    firedCount: number;
  } = {
    phase: 'retracted',
    phaseTimer: 0,
    doorProgress: 0,
    emergeProgress: 0,
    elevateProgress: 0,
    firedCount: 0,
  };
  for (let i = 0; i < 360; i++) {
    const step = stepUndergroundTunnelLaunch({
      phase: state.phase,
      phaseTimer: state.phaseTimer,
      doorProgress: state.doorProgress,
      emergeProgress: state.emergeProgress,
      elevateProgress: state.elevateProgress,
      activeCommandOrWar: true,
      dt: 0.1,
    });
    state = {
      phase: step.phase,
      phaseTimer: step.phaseTimer,
      doorProgress: step.doorProgress,
      emergeProgress: step.emergeProgress,
      elevateProgress: step.elevateProgress,
      firedCount: state.firedCount + (step.shouldFireMissile ? 1 : 0),
    };
  }
  assert.ok(state.firedCount >= 2, `Expected continuous tunnel cycle to fire >= 2 missiles in 36s, fired ${state.firedCount}`);
});

test('military parade plaza with seating, 4 switchable parades, and active ballistic missile boost-arc-target flight', () => {
  // 1. Parade Plaza sits safely inside the 300,000 m² Mega-Base
  assert.ok(PARADE_PLAZA.seatPos[0] > FORTIFIED_TRAINING_BASE.minX && PARADE_PLAZA.seatPos[0] < FORTIFIED_TRAINING_BASE.maxX);
  assert.ok(PARADE_PLAZA.seatPos[2] > FORTIFIED_TRAINING_BASE.minZ && PARADE_PLAZA.seatPos[2] < FORTIFIED_TRAINING_BASE.maxZ);
  assert.equal(isNearParadeStand(PARADE_PLAZA.seatPos[0], PARADE_PLAZA.seatPos[2]), true);
  assert.equal(isNearParadeStand(0, 0), false);

  // 2. Switching across all 4 parades wraps cleanly forward and backward
  assert.equal(PARADE_PROGRAMS.length, 4);
  let mode = PARADE_PROGRAMS[0].id;
  const visited = new Set<string>([mode]);
  for (let i = 0; i < 4; i++) {
    mode = cycleParadeProgram(mode, 1);
    visited.add(mode);
  }
  assert.equal(visited.size, 4);
  assert.equal(mode, PARADE_PROGRAMS[0].id);
  assert.equal(cycleParadeProgram(PARADE_PROGRAMS[0].id, -1), PARADE_PROGRAMS[3].id);

  // 3. Parade unit & vehicle choreography moves along parade avenue cleanly
  const p0 = computeParadeUnitPose({ slotIndex: 0, totalSlots: 100, mode: 'infantry_march', paradeTime: 0 });
  const p1 = computeParadeUnitPose({ slotIndex: 0, totalSlots: 100, mode: 'infantry_march', paradeTime: 3 });
  assert.notEqual(p0.x, p1.x);
  const armorActive = computeParadeVehiclePose({ vehicleIndex: 2, mode: 'armor_column', paradeTime: 4 });
  const armorIdle = computeParadeVehiclePose({ vehicleIndex: 2, mode: 'honor_guard', paradeTime: 4 });
  assert.equal(armorActive.active, true);
  assert.equal(armorIdle.active, false);

  // 4. Ballistic missile actually launches upward, arcs high, and dives directly onto distant target
  let missile = {
    pos: { x: -355, y: 15, z: 710 },
    vel: { x: 0, y: 112, z: 0 },
  };
  const target = { x: -450, y: 2, z: -1580 };
  let reachedHighArc = false;
  let reachedTarget = false;
  for (let step = 0; step < 300; step++) {
    const next = computeBallisticMissileStep({
      pos: missile.pos,
      vel: missile.vel,
      target,
      elapsedFlight: step * 0.05,
      cruiseSpeed: 265,
      dt: 0.05,
    });
    missile = { pos: next.pos, vel: next.vel };
    if (step < 10) {
      assert.equal(next.climbingClear, true, 'Missile must climb cleanly upward out of silo without self-detonating');
    }
    if (missile.pos.y >= 140) reachedHighArc = true;
    if (Math.hypot(missile.pos.x - target.x, missile.pos.z - target.z) < 40 && missile.pos.y <= 15) {
      reachedTarget = true;
      break;
    }
  }
  assert.equal(reachedHighArc, true, 'Ballistic missile must climb into high trajectory arc');
  assert.equal(reachedTarget, true, 'Ballistic missile must reach and dive onto target');
});

test('parade plaza perimeter gates, custom parade staging/pace, diverse city house styles, selectable ballistic count, and intel recon drone orbits', () => {
  // 1. Parade Plaza Perimeter has 4 openable gates in walls & auto-open radius detection
  assert.equal(PARADE_GATE_SPECS.length, 4);
  for (const gate of PARADE_GATE_SPECS) {
    assert.equal(
      resolveCircleObstacleCollision(gate.cx, gate.cz, 0.85, WORLD_OBSTACLES).collided,
      false,
      `Parade gate ${gate.id} center must be passable`,
    );
    assert.equal(isPointNearParadeGate(gate.cx + 5, gate.cz, gate, 15), true);
    assert.equal(isPointNearParadeGate(gate.cx + 45, gate.cz, gate, 15), false);
  }
  assert.equal(
    resolveCircleObstacleCollision(PARADE_PERIMETER.minX, PARADE_PERIMETER.minZ + 12, 0.85, WORLD_OBSTACLES).collided,
    true,
    'Parade perimeter corner wall must block clipping',
  );

  // 2. Parade Staging is motionless; Custom Parade Config controls pace, rows, and armor
  const s0 = computeParadeStagingPose({ slotIndex: 5, totalSlots: 84 });
  assert.equal(s0.speed, 0);
  assert.equal(s0.yaw, 0);

  const slowPose = computeParadeUnitPose({
    slotIndex: 0,
    totalSlots: 84,
    mode: 'infantry_march',
    paradeTime: 2,
    custom: { ...DEFAULT_PARADE_CUSTOM_CONFIG, pace: 'slow' },
  });
  const briskPose = computeParadeUnitPose({
    slotIndex: 0,
    totalSlots: 84,
    mode: 'infantry_march',
    paradeTime: 2,
    custom: { ...DEFAULT_PARADE_CUSTOM_CONFIG, pace: 'brisk' },
  });
  assert.ok(briskPose.speed > slowPose.speed);
  assert.equal(
    computeParadeVehiclePose({
      vehicleIndex: 0,
      mode: 'infantry_march',
      paradeTime: 3,
      custom: { includeArmor: true },
    }).active,
    true,
  );
  assert.equal(
    computeParadeVehiclePose({
      vehicleIndex: 0,
      mode: 'infantry_march',
      paradeTime: 3,
      custom: { includeArmor: false },
    }).active,
    false,
  );

  // 3. Residential houses feature all 4 architectural styles & orientations
  const styles = new Set(RESIDENTIAL_HOUSE_SPECS.map((h) => h.style));
  const yaws = new Set(RESIDENTIAL_HOUSE_SPECS.map((h) => h.yawQuarter));
  assert.equal(styles.size, 4);
  assert.equal(yaws.size, 4);

  // 4. Selectable ballistic missile salvo count clamps cleanly & depletes strictly to 0
  assert.ok(BALLISTIC_COUNT_PRESETS.includes(1));
  assert.equal(normalizeBallisticCount(0), 1);
  assert.equal(normalizeBallisticCount(99), MAX_BALLISTIC_SALVO);
  const q1 = consumeBallisticQuota(2);
  assert.equal(q1.nextRemaining, 1);
  assert.equal(q1.keepCycleActive, true);
  const q2 = consumeBallisticQuota(q1.nextRemaining);
  assert.equal(q2.nextRemaining, 0);
  assert.equal(q2.keepCycleActive, false);

  // 5. Intelligence Reconnaissance Drones orbit smoothly above target site
  const d0 = computeIntelDroneOrbitPose({ index: 0, total: 3, elapsedTime: 0, targetX: -310, targetZ: -280 });
  const d1 = computeIntelDroneOrbitPose({ index: 0, total: 3, elapsedTime: 2.5, targetX: -310, targetZ: -280 });
  assert.ok(d0.y >= 45);
  assert.notEqual(d0.x, d1.x);
});



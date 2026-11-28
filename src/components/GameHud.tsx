import React, { useEffect, useRef, useState } from 'react';
import { getNationSpec } from '../game/nations';
import {
  BALLISTIC_COUNT_PRESETS,
  MAX_BALLISTIC_SALVO,
  PARADE_PROGRAMS,
  RESERVE_DEPLOY_LIMITS,
  WEAPON_ORDER,
  getWeaponStats,
} from '../game/rules';
import type {
  AlliedForceBranch,
  ConvoyDriveMode,
  HudSnapshot,
  NationId,
  ParadeCustomConfig,
  ParadeMode,
  PlayerJetType,
  ReserveDeploySelection,
  SquadOrder,
  SupportOpId,
  TankOrder,
  WeaponType,
} from '../game/types';
import { InGamePhone } from './InGamePhone';

type CommandMenuTab = 'parade' | 'ops' | 'forces' | 'weapons' | 'nations' | 'system';

interface GameHudProps {
  hud: HudSnapshot;
  onSelectWeapon: (w: WeaponType) => void;
  onSelectSquadOrder: (order: SquadOrder) => void;
  onTankOrder: (order: TankOrder, useCrosshair?: boolean) => void;
  onCycleTimeOfDay: () => void;
  onCycleWeather: () => void;
  onTriggerSupportOp: (op: SupportOpId) => void;
  onToggleMute: () => void;
  onToggleZoom: () => void;
  onOpenUpgrades: () => void;
  onPause: () => void;
  onVirtualFire: (firing: boolean) => void;
  onWalkInput: (x: number, y: number) => void;
  onFireSalvo: () => void;
  onLaunchJet: (jet: PlayerJetType) => void;
  onReturnGround: () => void;
  onJump: () => void;
  onToggleTank: () => void;
  onToggleThermal: () => void;
  onDeploySmoke: () => void;
  onLaunchNuke: () => void;
  onCancelNukeTargeting: () => void;
  onActivateSleeperCell: () => void;
  onToggleHqSeat: () => void;
  onToggleListening: () => void;
  onNegotiate: (stance: 'truce' | 'escalate') => void;
  onScanSecretSites: () => void;
  onToggleWeaponHolster: () => void;
  onMobilizeReserves: () => void;
  onDeployReserves: (selection: Partial<ReserveDeploySelection>) => void;
  onToggleConvoy: () => void;
  onSetConvoyDriveMode: (mode: ConvoyDriveMode) => void;
  onStartDiplomaticConvoy: (dest: NationId | 'home') => void;
  onDeclareWarNation: (id: NationId) => void;
  onMakePeaceNation: (id: NationId) => void;
  onSetPoetryTrack: (track: number) => void;
  onConvoyHorn: () => void;
  onToggleForeignSeat: () => void;
  onTalkForeignPresident: (topic: 'greet' | 'alliance' | 'trade') => void;
  onGoToParadeStand: () => void;
  onToggleParadeSeat: () => void;
  onSelectParadeMode: (mode: ParadeMode) => void;
  onCycleParadeMode: (dir: 1 | -1) => void;
  onToggleParadeActive: () => void;
  onSetParadeCustomConfig: (cfg: Partial<ParadeCustomConfig>) => void;
  onSetBallisticLaunchCount: (count: number) => void;
  onLaunchIntelDrones: () => void;
  onToggleIntelDroneMonitor: () => void;
  onCycleIntelDroneFeed: (dir: 1 | -1) => void;
  onAttachDroneMonitorCanvas: (canvas: HTMLCanvasElement | null) => void;
}

const MilitaryMissileSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M21 3L15.2 4.8L12.6 7.4L7.5 6.8L5.2 9.1L9.2 11.2L7.3 13.1L4.3 12.6L2.8 14.1L5.8 16.2L7.9 19.2L9.4 17.7L8.9 14.7L10.8 12.8L12.9 16.8L15.2 14.5L14.6 9.4L17.2 6.8L21 3Z" />
  </svg>
);

const SoldierHelmetSvg: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 3a8 8 0 0 0-8 8v3h16v-3a8 8 0 0 0-8-8Zm-6 13v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-2H6Z" />
  </svg>
);

const ShieldHeartSvg: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 2L4 5.5v6c0 5.2 3.4 9.9 8 11.5 4.6-1.6 8-6.3 8-11.5v-6L12 2zm0 6.2c.9-1 2.5-.9 3.3.1.8 1 .7 2.5-.3 3.4L12 14.8l-3-3.1c-1-.9-1.1-2.4-.3-3.4.8-1 2.4-1.1 3.3-.1z" />
  </svg>
);

const KillReticleSvg: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="7" />
    <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </svg>
);

const CreditsCoinSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="#22c55e" stroke="#bbf7d0" strokeWidth="1.5" />
    <polygon points="12,5.5 16.5,12 12,18.5 7.5,12" fill="#052e16" />
  </svg>
);

const TankSilhouetteSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M7 8h7v2h8v2h-8v2H5L3 11l4-3zm-2.5 7h15a2.5 2.5 0 0 1 0 5h-15a2.5 2.5 0 0 1 0-5zm2 1.8a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8zm4 0a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8zm4 0a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8zm4 0a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8z" />
  </svg>
);

const ConvoySuvSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M5 7h11l3 4h2.5a1.5 1.5 0 0 1 1.5 1.5V16h-2a2.5 2.5 0 0 1-5 0H9a2.5 2.5 0 0 1-5 0H2v-4l3-5zm1.2 1.8L4.6 11H10V8.8H6.2zm5.6 0V11h5.3l-1.7-2.2h-3.6z" />
  </svg>
);

const FighterJetSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 2l2.2 6.5L21 12v2.5l-6.8-1.8-.6 4.8L17 20v1.8L12 20.5 7 21.8V20l3.4-2.5-.6-4.8L3 14.5V12l6.8-3.5L12 2z" />
  </svg>
);

const IraqOfficialFlagSvg: React.FC<{ className?: string }> = ({ className = 'w-6 h-4 shrink-0' }) => (
  <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
    <rect width="24" height="5.33" y="0" fill="#ce1126" />
    <rect width="24" height="5.34" y="5.33" fill="#ffffff" />
    <rect width="24" height="5.33" y="10.67" fill="#111827" />
    <text x="12" y="9.4" textAnchor="middle" fill="#007a3d" fontSize="3.4" fontWeight="900">
      الله أكبر
    </text>
    <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
  </svg>
);

const PmfFlagSvg: React.FC<{ className?: string }> = ({ className = 'w-6 h-4 shrink-0' }) => (
  <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
    <rect width="24" height="16" fill="#f8fafc" />
    <path d="M7.5 11.5a5 5 0 0 1 0-7M16.5 11.5a5 5 0 0 0 0-7" fill="none" stroke="#15803d" strokeWidth="1.2" />
    <circle cx="12" cy="7.5" r="2.6" fill="#eab308" stroke="#1e293b" strokeWidth="0.6" />
    <path d="M9.5 6l2.5-2 2.5 2z" fill="#facc15" />
    <rect x="6.5" y="12.2" width="11" height="1.1" fill="#ce1126" />
    <rect x="6.5" y="13.3" width="11" height="1.1" fill="#111827" />
    <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
  </svg>
);

const CtuFlagSvg: React.FC<{ className?: string }> = ({ className = 'w-6 h-4 shrink-0' }) => (
  <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
    <rect width="24" height="16" fill="#0b0d11" />
    <circle cx="12" cy="8" r="5.6" fill="none" stroke="#eab308" strokeWidth="0.9" />
    <path d="M7.5 11.8L16.5 4.2M16.5 11.8L7.5 4.2" stroke="#facc15" strokeWidth="1.2" />
    <path d="M12 4.2l2.4 2.8-1 3.8h-2.8l-1-3.8L12 4.2z" fill="#eab308" />
    <rect x="10.8" y="6.6" width="2.4" height="0.9" fill="#ce1126" />
    <rect x="10.8" y="7.5" width="2.4" height="0.9" fill="#ffffff" />
    <rect x="10.8" y="8.4" width="2.4" height="0.9" fill="#111827" />
    <rect width="24" height="16" fill="none" stroke="rgba(250,204,21,0.45)" strokeWidth="1" />
  </svg>
);

const NationFlagSvg: React.FC<{ nationId: NationId; className?: string }> = ({
  nationId,
  className = 'w-6 h-4 shrink-0',
}) => {
  const spec = getNationSpec(nationId);
  const [c1, c2, c3] = spec.flagColors;

  if (spec.flagStyle === 'uae') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="5.33" y="0" fill="#00732f" />
        <rect width="24" height="5.34" y="5.33" fill="#ffffff" />
        <rect width="24" height="5.33" y="10.67" fill="#111827" />
        <rect width="6.5" height="16" x="0" y="0" fill="#ce1126" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'israel') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill="#ffffff" />
        <rect width="24" height="2.6" y="2" fill="#0038b8" />
        <rect width="24" height="2.6" y="11.4" fill="#0038b8" />
        <polygon points="12,5 14.8,10 9.2,10" fill="none" stroke="#0038b8" strokeWidth="1.1" />
        <polygon points="12,11 14.8,6 9.2,6" fill="none" stroke="#0038b8" strokeWidth="1.1" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'eu_stars') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill="#003399" />
        <circle cx="12" cy="8" r="4.5" fill="none" stroke="#ffcc00" strokeWidth="1.4" strokeDasharray="1.5 2.1" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'china') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill="#de2910" />
        <polygon points="5,3 5.9,5.2 8.2,5.3 6.4,6.7 7,9 5,7.7 3,9 3.6,6.7 1.8,5.3 4.1,5.2" fill="#ffde00" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'stripes_canton') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill="#ffffff" />
        <rect width="24" height="2.4" y="0" fill="#b22234" />
        <rect width="24" height="2.4" y="4.5" fill="#b22234" />
        <rect width="24" height="2.4" y="9.1" fill="#b22234" />
        <rect width="24" height="2.4" y="13.6" fill="#b22234" />
        <rect width="10.5" height="8.5" x="0" y="0" fill="#3c3b6e" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'saudi') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill="#006c35" />
        <rect x="5" y="5.5" width="14" height="2.2" rx="1" fill="#ffffff" />
        <rect x="6" y="10.2" width="12" height="1.5" rx="0.7" fill="#ffffff" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'qatar' || spec.flagStyle === 'bahrain') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill={c2} />
        <polygon points="0,0 7.5,0 10,2 7.5,4 10,6 7.5,8 10,10 7.5,12 10,14 7.5,16 0,16" fill="#ffffff" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
      <rect width="24" height="5.33" y="0" fill={c1} />
      <rect width="24" height="5.34" y="5.33" fill={c2} />
      <rect width="24" height="5.33" y="10.67" fill={c3} />
      <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
    </svg>
  );
};

const WeaponIconSvg: React.FC<{ weapon: WeaponType; className?: string }> = ({
  weapon,
  className = 'w-4 h-4',
}) => {
  switch (weapon) {
    case 'rifle':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M2 11h12l2-2h6v2.2h-4l-1 1.8h-3l-1 4h-2.4l.8-4H7l-3 4H2l1.8-4.5L2 11z" />
        </svg>
      );
    case 'manpads':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M2 13l15-5 4-2 1 2.2-3.5 1.8-13 5L2 13zm7 2.5h4l1.5 3.5H11l-2-3.5z" />
        </svg>
      );
    case 'heavy_aa':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M4 17l7-9 1.6 1.2-6 7.8H4zm5 0l8-11 2 1.4-7.4 9.6H9zm-6 1.5h18v2.2H3v-2.2z" />
        </svg>
      );
    case 'patriot':
    case 'thaad':
    case 's400':
    case 'hq9':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M5 17l5-10 3 1.5-4.2 8.5H5zm6 0l5-12 3 1.5L14.5 17H11zm-8 1.5h18V21H3v-2.5z" />
        </svg>
      );
    case 'laser':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="7" cy="12" r="4" fill="currentColor" />
          <path d="M11 12h11M15 8l3 2M15 16l3-2" />
        </svg>
      );
    case 'hypersonic':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M21 3l-8 4-3 5-5 1-2 2 4 2 2 4 2-2 1-5 5-3 4-8z" />
        </svg>
      );
  }
};

const OpIconSvg: React.FC<{ op: SupportOpId; className?: string }> = ({
  op,
  className = 'w-4 h-4',
}) => {
  switch (op) {
    case 'desert_tunnels':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M3 19v-7a9 9 0 0 1 18 0v7h-4v-6a5 5 0 0 0-10 0v6H3z" />
        </svg>
      );
    case 'joint_strike':
      return <FighterJetSvg className={className} />;
    case 'reinforce_50':
      return <SoldierHelmetSvg className={className} />;
    case 'swarm_drones':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 4l4 4-4 2-4-2 4-4zm-6 8l4 4-4 2-4-2 4-4zm12 0l4 4-4 2-4-2 4-4z" />
        </svg>
      );
    case 'paratroopers':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M4 11a8 8 0 0 1 16 0H4z" fill="currentColor" fillOpacity="0.3" />
          <path d="M6 11l6 7 6-7M12 18v3" />
        </svg>
      );
    case 'artillery_barrage':
      return <TankSilhouetteSvg className={className} />;
    case 'ew_jam':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 19v-7M8.5 8.5a5 5 0 0 1 7 0M5.5 5.5a9 9 0 0 1 13 0" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        </svg>
      );
    case 'naval_barrage':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M3 16l2 3h14l2-3H3zm4-3V8h4V5h2v3h4v5H7z" />
        </svg>
      );
  }
};

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  onSelectWeapon,
  onSelectSquadOrder,
  onTankOrder,
  onCycleTimeOfDay,
  onCycleWeather,
  onTriggerSupportOp,
  onToggleMute,
  onToggleZoom,
  onOpenUpgrades,
  onPause,
  onVirtualFire,
  onWalkInput,
  onFireSalvo,
  onLaunchJet,
  onReturnGround,
  onJump,
  onToggleTank,
  onToggleThermal,
  onDeploySmoke,
  onLaunchNuke,
  onCancelNukeTargeting,
  onActivateSleeperCell,
  onToggleHqSeat,
  onToggleListening,
  onNegotiate,
  onScanSecretSites,
  onToggleWeaponHolster,
  onMobilizeReserves,
  onDeployReserves,
  onToggleConvoy,
  onSetConvoyDriveMode,
  onStartDiplomaticConvoy,
  onDeclareWarNation,
  onMakePeaceNation,
  onSetPoetryTrack,
  onConvoyHorn,
  onToggleForeignSeat,
  onTalkForeignPresident,
  onGoToParadeStand,
  onToggleParadeSeat,
  onSelectParadeMode,
  onCycleParadeMode,
  onToggleParadeActive,
  onSetParadeCustomConfig,
  onSetBallisticLaunchCount,
  onLaunchIntelDrones,
  onToggleIntelDroneMonitor,
  onCycleIntelDroneFeed,
  onAttachDroneMonitorCanvas,
}) => {
  const radarCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const droneMonitorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stickRef = useRef<HTMLDivElement | null>(null);
  const stickPointerIdRef = useRef<number | null>(null);
  const [stickOffset, setStickOffset] = useState({ x: 0, y: 0 });

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<CommandMenuTab>('parade');
  const [showReservePicker, setShowReservePicker] = useState(false);
  const [reserveSoldiers, setReserveSoldiers] = useState(100);
  const [reserveTanks, setReserveTanks] = useState(4);
  const [reserveHumvees, setReserveHumvees] = useState(4);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phonePlaybackActive, setPhonePlaybackActive] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setShowReservePicker(false);
  }, [hud.combatMode]);

  useEffect(() => {
    onAttachDroneMonitorCanvas(hud.intelDroneMonitorOpen ? droneMonitorCanvasRef.current : null);
    return () => {
      onAttachDroneMonitorCanvas(null);
    };
  }, [hud.intelDroneMonitorOpen, onAttachDroneMonitorCanvas]);

  // Compact Top-Right Tactical Radar Scope
  useEffect(() => {
    const canvas = radarCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const rMax = cx - 3;

    ctx.clearRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(12, 20, 28, 0.58)';
    ctx.beginPath();
    ctx.arc(cx, cy, rMax, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, rMax, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, rMax * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - rMax, cy);
    ctx.lineTo(cx + rMax, cy);
    ctx.moveTo(cx, cy - rMax);
    ctx.lineTo(cx, cy + rMax);
    ctx.stroke();

    const sweepAngle = hud.radarAngle - Math.PI / 2;
    ctx.fillStyle = 'rgba(74, 222, 128, 0.24)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rMax, sweepAngle - 0.55, sweepAngle);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(134, 239, 172, 0.85)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAngle) * rMax, cy + Math.sin(sweepAngle) * rMax);
    ctx.stroke();

    for (const blip of hud.radarBlips) {
      if (blip.detectedStrength < 0.12) continue;
      const bx = cx + blip.x * (rMax - 7);
      const by = cy + blip.z * (rMax - 7);

      ctx.globalAlpha = Math.min(1, Math.max(0.4, blip.detectedStrength));
      if (blip.kind === 'embassy' || blip.kind === 'nation') {
        ctx.fillStyle = blip.atWar ? '#ef4444' : blip.kind === 'nation' ? '#fbbf24' : '#38bdf8';
        ctx.fillRect(bx - 2.5, by - 2.5, 5, 5);
      } else if (blip.kind === 'secret') {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.moveTo(bx, by - 3.6);
        ctx.lineTo(bx + 3.6, by);
        ctx.lineTo(bx, by + 3.6);
        ctx.lineTo(bx - 3.6, by);
        ctx.closePath();
        ctx.fill();
      } else if (blip.kind === 'naval') {
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(bx - 3, by - 2, 6, 4);
      } else if (blip.kind === 'armor') {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(bx - 2.5, by - 2.5, 5, 5);
      } else {
        ctx.fillStyle = blip.kind === 'soldier' ? '#fb923c' : '#ef4444';
        ctx.beginPath();
        ctx.arc(bx, by, blip.kind === 'soldier' ? 2.0 : 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }, [hud.radarAngle, hud.radarBlips]);

  const handleStickMove = (clientX: number, clientY: number) => {
    const el = stickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setStickOffset({ x: dx, y: dy });
    onWalkInput(dx / maxR, -dy / maxR);
  };

  const resetStick = (pointerId?: number) => {
    if (pointerId !== undefined && stickPointerIdRef.current !== pointerId) return;
    stickPointerIdRef.current = null;
    setStickOffset({ x: 0, y: 0 });
    onWalkInput(0, 0);
  };

  const hpPct = Math.max(15, Math.min(100, (hud.baseHp / hud.maxBaseHp) * 100));
  const locked = hud.lockedTarget;
  const lockPct = locked ? Math.round(locked.lockProgress * 100) : 0;

  const squadButtons: Array<{ id: SquadOrder; label: string }> = [
    { id: 'follow', label: 'اتبعني' },
    { id: 'advance', label: 'تقدّم' },
    { id: 'attack', label: 'هاجم' },
  ];

  const tankCommandButtons: Array<{
    id: TankOrder;
    label: string;
    dataAttr: Record<string, string>;
    activeCls: string;
  }> = [
    {
      id: 'hold',
      label: 'تثبيت',
      dataAttr: { 'data-tank-order-hold': 'true' },
      activeCls: 'bg-amber-400 border-amber-200 text-slate-950',
    },
    {
      id: 'move',
      label: 'تحرك',
      dataAttr: { 'data-tank-order-move': 'true' },
      activeCls: 'bg-sky-400 border-sky-200 text-slate-950',
    },
    {
      id: 'strike',
      label: 'قصف',
      dataAttr: { 'data-tank-order-strike': 'true' },
      activeCls: 'bg-red-500 border-red-200 text-white',
    },
  ];

  const opsItems: Array<{ id: SupportOpId; label: string }> = [
    { id: 'desert_tunnels', label: 'أنفاق 4km' },
    { id: 'joint_strike', label: 'عملية مشتركة' },
    { id: 'reinforce_50', label: 'دعم 50 جندي' },
    { id: 'swarm_drones', label: 'سرب مسيّرات' },
    { id: 'paratroopers', label: 'إنزال مظلي' },
    { id: 'artillery_barrage', label: 'قصف مدفعي' },
    { id: 'ew_jam', label: 'تشويش رادار' },
    { id: 'naval_barrage', label: 'قصف بحري' },
  ];

  const menuTabs: Array<{ id: CommandMenuTab; label: string }> = [
    { id: 'parade', label: 'الاستعراض' },
    { id: 'ops', label: 'العمليات' },
    { id: 'forces', label: 'القوات' },
    { id: 'weapons', label: 'الأسلحة' },
    { id: 'nations', label: 'الدول' },
    { id: 'system', label: 'النظام' },
  ];

  const activePresidentInfo = hud.activePresidentNation
    ? hud.nations.find((n) => n.id === hud.activePresidentNation) ?? null
    : null;
  const activeForeignNationId = hud.foreignSeatedNation ?? hud.nearForeignChair ?? hud.insideForeignPalace;
  const activeForeignNation = activeForeignNationId
    ? hud.nations.find((n) => n.id === activeForeignNationId) ?? null
    : null;
  const currentParadeLabel =
    PARADE_PROGRAMS.find((p) => p.id === hud.paradeMode)?.label ?? PARADE_PROGRAMS[0].label;

  const tankArmorPct = Math.max(0, Math.min(100, (hud.tankHp / Math.max(1, hud.maxTankHp)) * 100));

  const timeLabel = hud.timeOfDay === 'day' ? 'نهار' : hud.timeOfDay === 'sunset' ? 'غروب' : 'ليل';
  const weatherLabel =
    hud.weather === 'clear'
      ? 'صحو'
      : hud.weather === 'fog'
      ? 'ضباب'
      : hud.weather === 'rain'
      ? 'مطر'
      : 'عاصفة';

  return (
    <div
      dir="ltr"
      className="hud-scale-layer pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-2 sm:p-3.5"
    >
      {/* Thermal FLIR Visor Rim */}
      {hud.thermalActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border-2 sm:border-4 border-emerald-400/45 shadow-[inset_0_0_70px_rgba(16,185,129,0.22)]"
        />
      )}

      {/* Optical ADS Zoom Vignette */}
      {hud.isZoomed && (hud.combatMode === 'ground' || hud.combatMode === 'tank') && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border-[12px] sm:border-[24px] border-black/38 shadow-[inset_0_0_80px_rgba(0,0,0,0.65)]"
        />
      )}

      {/* TOP ROW — Minimal Numeric Counters + Top-Right Radar Only */}
      <div className="relative z-10 flex items-start justify-between gap-2 w-full">
        {/* TOP-LEFT: Base HP, Kills, Credits, Soldiers & Armor Counters */}
        <div className="flex items-start gap-1.5 sm:gap-2 flex-wrap">
          <div
            className="hud-top-destroyed flex flex-col gap-0.5 bg-[rgba(15,23,36,0.62)] border border-white/20 px-2 py-1 text-white min-w-[78px] sm:min-w-[100px]"
            aria-label={`سلامة القاعدة ${Math.round(hpPct)}% الأهداف ${hud.kills}`}
          >
            <div className="flex items-center justify-between gap-2 text-[10px] sm:text-xs font-black font-mono-tactical">
              <span className="flex items-center gap-1 text-emerald-300">
                <ShieldHeartSvg className="w-3.5 h-3.5" />
                {Math.round(hpPct)}%
              </span>
              <span className="flex items-center gap-0.5 text-amber-300">
                <KillReticleSvg className="w-3 h-3" />
                {hud.kills}
              </span>
            </div>
            <div className="w-full h-1.5 bg-black/50 overflow-hidden">
              <div className="h-full bg-[#4ade80]" style={{ width: `${hpPct}%` }} />
            </div>
          </div>

          <div
            className="hud-credits-pill flex items-center gap-1 bg-[rgba(15,23,36,0.62)] border border-white/20 px-2 py-1 text-white text-[10px] sm:text-xs font-black font-mono-tactical self-start"
            aria-label={`الرصيد ${hud.credits}`}
          >
            <CreditsCoinSvg className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{hud.credits}</span>
          </div>

          <div
            data-testid="allied-soldier-count"
            className="flex items-center gap-1 bg-[rgba(15,23,36,0.62)] border border-emerald-400/35 px-2 py-1 text-emerald-300 text-[10px] sm:text-xs font-black font-mono-tactical self-start"
            aria-label={`الجنود الحلفاء ${hud.alliedSoldiersAlive}`}
          >
            <SoldierHelmetSvg className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{hud.alliedSoldiersAlive}</span>
          </div>

          <div
            data-testid="allied-tank-count"
            className="flex items-center gap-1 bg-[rgba(15,23,36,0.62)] border border-amber-400/35 px-2 py-1 text-amber-300 text-[10px] sm:text-xs font-black font-mono-tactical self-start"
            aria-label={`الدبابات ${hud.alliedTanksAlive}`}
          >
            <TankSilhouetteSvg className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{hud.alliedTanksAlive}</span>
          </div>

          {hud.warDeclared && hud.enemySoldiersAlive > 0 && (
            <div
              data-testid="enemy-soldier-count"
              className="flex items-center gap-1 bg-[rgba(45,12,16,0.78)] border border-red-400/50 px-2 py-1 text-red-300 text-[10px] sm:text-xs font-black font-mono-tactical self-start"
              aria-label={`جنود العدو ${hud.enemySoldiersAlive}`}
            >
              <SoldierHelmetSvg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" />
              <span>{hud.enemySoldiersAlive}</span>
            </div>
          )}

          {hud.combatMode === 'ground' && hud.playerAltitudeM >= 1 && (
            <div
              data-testid="player-altitude"
              aria-label={`الارتفاع ${hud.playerAltitudeM} متر`}
              className="flex items-center gap-1 bg-[rgba(15,23,36,0.68)] border border-amber-400/50 px-2 py-1 text-amber-300"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M12 19V5M7 10l5-5 5 5" />
              </svg>
              <div className="w-7 h-1.5 bg-black/45 overflow-hidden">
                <div
                  className="h-full bg-amber-300"
                  style={{ width: `${Math.min(100, Math.max(12, hud.playerAltitudeM * 3))}%` }}
                />
              </div>
            </div>
          )}

          {hud.hqIntegrityPct < 100 && (
            <div
              data-testid="hq-integrity-badge"
              aria-label={`سلامة المقر ${hud.hqIntegrityPct}%`}
              className={`flex items-center gap-1.5 px-2 py-1 border ${
                hud.hqIntegrityPct < 45
                  ? 'bg-[rgba(65,12,16,0.78)] border-red-400/70 text-red-200'
                  : 'bg-[rgba(15,23,36,0.72)] border-amber-400/55 text-amber-200'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor" aria-hidden="true">
                <path d="M4 20V9l8-5 8 5v11h-5v-5H9v5H4z" />
              </svg>
              <div className="w-8 h-1.5 bg-black/45 overflow-hidden">
                <div
                  className={hud.hqIntegrityPct < 45 ? 'h-full bg-red-400' : 'h-full bg-amber-300'}
                  style={{ width: `${Math.max(5, hud.hqIntegrityPct)}%` }}
                />
              </div>
            </div>
          )}

          {hud.combatMode === 'tank' && (
            <div
              data-testid="tank-armor-badge"
              aria-label={`درع الدبابة ${Math.round(tankArmorPct)}%`}
              className="flex items-center gap-1.5 bg-[rgba(15,23,36,0.72)] border border-emerald-400/55 px-2 py-1 text-emerald-300"
            >
              <TankSilhouetteSvg className="w-4 h-4" />
              <div className="w-10 h-1.5 bg-black/45 overflow-hidden">
                <div className="h-full bg-emerald-400" style={{ width: `${tankArmorPct}%` }} />
              </div>
            </div>
          )}

          {hud.combatMode === 'convoy' && (
            <div
              data-testid="convoy-speed-badge"
              aria-label={`سرعة الموكب ${hud.convoySpeedKmh}`}
              className="flex items-center gap-1.5 bg-[rgba(15,23,36,0.78)] border border-amber-400/65 px-2 py-1 text-amber-200"
            >
              <ConvoySuvSvg className="w-4 h-4" />
              <div className="w-10 h-1.5 bg-black/45 overflow-hidden">
                <div
                  className="h-full bg-amber-300"
                  style={{ width: `${Math.min(100, Math.max(8, (hud.convoySpeedKmh / 140) * 100))}%` }}
                />
              </div>
            </div>
          )}

          {activePresidentInfo && (
            <div
              data-testid="president-welcome-badge"
              aria-label={`استقبال ${activePresidentInfo.nameAr}`}
              className="flex items-center gap-1.5 bg-[rgba(18,32,20,0.86)] border border-amber-300/80 px-2 py-1 text-amber-200"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-amber-300" fill="currentColor" aria-hidden="true">
                <path d="M3 18h18v2H3v-2zm1-2L2 7l5.5 4L12 4l4.5 7L22 7l-2 9H4z" />
              </svg>
              <NationFlagSvg nationId={activePresidentInfo.id} className="w-5 h-3.5" />
            </div>
          )}

          {(hud.combatMode === 'air' || hud.combatMode === 'takeoff' || hud.combatMode === 'landing') && (
            <div
              data-testid="air-telemetry-badge"
              aria-label={`السرعة ${hud.airSpeedKts} الارتفاع ${hud.airAltitudeM}`}
              className="flex items-center gap-1.5 bg-[rgba(15,23,36,0.68)] border border-sky-400/50 px-2 py-1 text-sky-200"
            >
              <FighterJetSvg className="w-4 h-4" />
              <div className="flex flex-col gap-0.5 w-10">
                <div className="w-full h-1 bg-black/45 overflow-hidden">
                  <div
                    className="h-full bg-sky-300"
                    style={{ width: `${Math.min(100, Math.max(10, (hud.airSpeedKts / 900) * 100))}%` }}
                  />
                </div>
                <div className="w-full h-1 bg-black/45 overflow-hidden">
                  <div
                    className="h-full bg-emerald-300"
                    style={{ width: `${Math.min(100, Math.max(8, (hud.airAltitudeM / 500) * 100))}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* TOP-RIGHT: Clean Radar Scope Only */}
        <div data-hud-interactive="true" className="pointer-events-auto flex items-start">
          <div className="hud-radar-box rounded-full bg-black/25 p-0.5 border border-white/20">
            <canvas
              ref={radarCanvasRef}
              width={96}
              height={96}
              className="hud-radar-canvas w-12 h-12 sm:w-16 sm:h-16 block rounded-full"
              aria-label="الرادار التكتيكي"
            />
          </div>
        </div>
      </div>

      {/* LOCKED TARGET BRACKET */}
      {locked && locked.onScreen && (
        <div
          className="hud-skylock-box pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
          style={{
            left: `${(locked.screenX * 100).toFixed(1)}%`,
            top: `${(locked.screenY * 100).toFixed(1)}%`,
          }}
        >
          <div className="relative w-11 h-11 sm:w-14 sm:h-14 flex items-center justify-center">
            <span className={`absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 ${locked.isLocked ? 'border-red-400' : 'border-amber-300'}`} />
            <span className={`absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 ${locked.isLocked ? 'border-red-400' : 'border-amber-300'}`} />
            <span className={`absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 ${locked.isLocked ? 'border-red-400' : 'border-amber-300'}`} />
            <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 ${locked.isLocked ? 'border-red-400' : 'border-amber-300'}`} />
            <span
              className={`w-2 h-2 rounded-full ${
                locked.isLocked ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : 'bg-amber-300'
              }`}
            />
          </div>
          <div className="mt-0.5 w-12 h-1.5 bg-black/60 border border-white/25 overflow-hidden flex flex-col">
            <div
              className={locked.isLocked ? 'h-full bg-red-500' : 'h-full bg-amber-300'}
              style={{ width: `${Math.max(8, lockPct)}%` }}
            />
          </div>
        </div>
      )}

      {/* CENTER CROSSHAIR */}
      <div
        className="hud-center-sight pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="hud-reticle-svg w-10 h-10 sm:w-13 sm:h-13">
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="none"
            stroke={hud.nukeTargetingActive ? '#f59e0b' : 'rgba(255,255,255,0.78)'}
            strokeWidth={hud.nukeTargetingActive ? '2.4' : '1.8'}
            strokeDasharray={hud.nukeTargetingActive ? '6 4' : undefined}
          />
          <circle
            cx="32"
            cy="32"
            r="2.4"
            fill={hud.nukeTargetingActive ? '#ef4444' : locked?.isLocked ? '#ef4444' : '#4ade80'}
          />
          <line x1="32" y1="4" x2="32" y2="14" stroke={hud.nukeTargetingActive ? '#fbbf24' : 'rgba(255,255,255,0.8)'} strokeWidth="1.6" />
          <line x1="32" y1="50" x2="32" y2="60" stroke={hud.nukeTargetingActive ? '#fbbf24' : 'rgba(255,255,255,0.8)'} strokeWidth="1.6" />
          <line x1="4" y1="32" x2="14" y2="32" stroke={hud.nukeTargetingActive ? '#fbbf24' : 'rgba(255,255,255,0.8)'} strokeWidth="1.6" />
          <line x1="50" y1="32" x2="60" y2="32" stroke={hud.nukeTargetingActive ? '#fbbf24' : 'rgba(255,255,255,0.8)'} strokeWidth="1.6" />
          {locked && !hud.nukeTargetingActive && (
            <circle
              cx="32"
              cy="32"
              r="22"
              fill="none"
              stroke={locked.isLocked ? '#ef4444' : '#facc15'}
              strokeWidth="2.4"
              strokeDasharray="138"
              strokeDashoffset={138 * (1 - locked.lockProgress)}
            />
          )}
        </svg>
      </div>

      {/* UNIFIED SINGLE-BUTTON COMMAND MENU DRAWER */}
      {menuOpen && (
        <div
          dir="rtl"
          data-hud-interactive="true"
          data-command-menu="true"
          className="pointer-events-auto absolute inset-0 z-30 flex items-end justify-end p-2 sm:p-4 bg-black/45"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="w-full max-w-[440px] max-h-[82vh] bg-[#0b131f] border-2 border-amber-400/70 shadow-2xl text-white flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header + 6 Organized Tabs */}
            <div className="flex items-center justify-between gap-2 px-2.5 py-2 border-b border-white/15 bg-[#0f1928]">
              <div className="flex items-center gap-1.5">
                <IraqOfficialFlagSvg className="w-5 h-3.5" />
                <span className="text-xs sm:text-sm font-black text-amber-300">مركز القيادة</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  tabIndex={-1}
                  data-phone-open-trigger="true"
                  aria-label="فتح الهاتف"
                  onClick={() => {
                    setMenuOpen(false);
                    setPhoneOpen(true);
                  }}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 border border-emerald-300/80 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  {phonePlaybackActive && (
                    <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
                  )}
                  <span>الهاتف</span>
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  data-command-menu-close="true"
                  aria-label="إغلاق القائمة"
                  onClick={() => setMenuOpen(false)}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-white/25 text-xs font-black cursor-pointer"
                >
                  إغلاق ×
                </button>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1 p-1.5 border-b border-white/15 bg-[#0e1726]">
              {menuTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    tabIndex={-1}
                    data-menu-tab={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-1.5 px-1 text-[10px] sm:text-xs font-black border cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-amber-400 border-amber-200 text-slate-950'
                        : 'bg-slate-900/90 border-white/15 text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Content Area */}
            <div className="p-2.5 overflow-y-auto space-y-2.5 flex-1">
              {/* TAB 1: PARADE PLAZA & CUSTOM PARADE BUILDER */}
              {activeTab === 'parade' && (
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-parade-goto="true"
                      onClick={() => {
                        onGoToParadeStand();
                        setMenuOpen(false);
                      }}
                      className="py-2 px-1.5 bg-amber-500 hover:bg-amber-400 border border-amber-200 text-slate-950 font-black text-[11px] cursor-pointer"
                    >
                      منصة الاستعراض
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-parade-seat="true"
                      onClick={() => {
                        onToggleParadeSeat();
                        setMenuOpen(false);
                      }}
                      className={`py-2 px-1.5 border font-black text-[11px] cursor-pointer ${
                        hud.paradeSeated
                          ? 'bg-rose-600 hover:bg-rose-500 border-rose-300 text-white'
                          : 'bg-sky-600 hover:bg-sky-500 border-sky-200 text-white'
                      }`}
                    >
                      {hud.paradeSeated ? 'قيام' : 'جلوس للمشاهدة'}
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-parade-toggle-active="true"
                      onClick={onToggleParadeActive}
                      className={`py-2 px-1.5 border font-black text-[11px] cursor-pointer ${
                        hud.paradeActive
                          ? 'bg-rose-600 hover:bg-rose-500 border-rose-200 text-white'
                          : 'bg-emerald-500 hover:bg-emerald-400 border-emerald-200 text-slate-950'
                      }`}
                    >
                      {hud.paradeActive ? 'إيقاف الاستعراض' : 'بدء الاستعراض'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {PARADE_PROGRAMS.map((program) => {
                      const active = hud.paradeMode === program.id;
                      return (
                        <button
                          key={program.id}
                          type="button"
                          tabIndex={-1}
                          data-parade-mode={program.id}
                          onClick={() => onSelectParadeMode(program.id)}
                          className={`py-2 px-2 border text-xs font-black text-center cursor-pointer transition-colors ${
                            active
                              ? 'bg-amber-400 border-amber-100 text-slate-950'
                              : 'bg-slate-900/90 hover:bg-slate-800 border-white/20 text-white'
                          }`}
                        >
                          {program.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Parade Configurator (تخصيص استعراض جديد) */}
                  <div className="bg-[#0e1726] border border-amber-400/30 p-2 space-y-1.5">
                    <div className="grid grid-cols-4 gap-1">
                      {(
                        [
                          { id: 'all', label: 'الكل' },
                          { id: 'iraq_army', label: 'الجيش' },
                          { id: 'pmf', label: 'الحشد' },
                          { id: 'ctu', label: 'مكافحة' },
                        ] as Array<{ id: 'all' | AlliedForceBranch; label: string }>
                      ).map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          tabIndex={-1}
                          data-parade-branch={b.id}
                          onClick={() => onSetParadeCustomConfig({ branchFilter: b.id })}
                          className={`py-1 border text-[10px] font-black cursor-pointer ${
                            hud.paradeCustomConfig.branchFilter === b.id
                              ? 'bg-amber-400 border-amber-100 text-slate-950'
                              : 'bg-slate-900 border-white/15 text-slate-200'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: 'slow', label: 'مسير بطيء' },
                          { id: 'normal', label: 'مسير نظامي' },
                          { id: 'brisk', label: 'مسير سريع' },
                        ] as const
                      ).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          tabIndex={-1}
                          data-parade-pace={p.id}
                          onClick={() => onSetParadeCustomConfig({ pace: p.id })}
                          className={`py-1 border text-[10px] font-black cursor-pointer ${
                            hud.paradeCustomConfig.pace === p.id
                              ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                              : 'bg-slate-900 border-white/15 text-slate-200'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-4 gap-1 items-center">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-parade-armor-toggle="true"
                        onClick={() =>
                          onSetParadeCustomConfig({ includeArmor: !hud.paradeCustomConfig.includeArmor })
                        }
                        className={`py-1 border text-[10px] font-black cursor-pointer ${
                          hud.paradeCustomConfig.includeArmor
                            ? 'bg-amber-500 border-amber-200 text-slate-950'
                            : 'bg-slate-900 border-white/15 text-slate-300'
                        }`}
                      >
                        المدرعات
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-parade-flyby-toggle="true"
                        onClick={() =>
                          onSetParadeCustomConfig({ includeFlyby: !hud.paradeCustomConfig.includeFlyby })
                        }
                        className={`py-1 border text-[10px] font-black cursor-pointer ${
                          hud.paradeCustomConfig.includeFlyby
                            ? 'bg-sky-400 border-sky-100 text-slate-950'
                            : 'bg-slate-900 border-white/15 text-slate-300'
                        }`}
                      >
                        عرض جوي
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() =>
                          onSetParadeCustomConfig({
                            formationRows: Math.max(3, hud.paradeCustomConfig.formationRows - 1),
                          })
                        }
                        className="py-1 bg-slate-900 border border-white/15 text-white text-[10px] font-black cursor-pointer"
                      >
                        صفوف - ({hud.paradeCustomConfig.formationRows})
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() =>
                          onSetParadeCustomConfig({
                            formationRows: Math.min(6, hud.paradeCustomConfig.formationRows + 1),
                          })
                        }
                        className="py-1 bg-slate-900 border border-white/15 text-white text-[10px] font-black cursor-pointer"
                      >
                        صفوف +
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: OPERATIONS & BALLISTIC TUNNELS & INTEL DRONES */}
              {activeTab === 'ops' && (
                <div className="space-y-2">
                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-reserves-trigger="true"
                      onClick={() => {
                        setMenuOpen(false);
                        setShowReservePicker(true);
                      }}
                      className="py-2 px-1.5 bg-emerald-600 hover:bg-emerald-500 border border-emerald-300 text-white font-black text-[11px] cursor-pointer"
                    >
                      تعبئة الاحتياط
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-nuke-trigger="true"
                      disabled={!hud.nukeReady && !hud.nukeTargetingActive}
                      onClick={() => {
                        onLaunchNuke();
                        setMenuOpen(false);
                      }}
                      className={`py-2 px-1.5 border font-black text-[11px] cursor-pointer ${
                        hud.nukeTargetingActive
                          ? 'bg-amber-400 border-red-400 text-slate-950'
                          : hud.nukeReady
                          ? 'bg-red-700 hover:bg-red-600 border-amber-300 text-white'
                          : 'bg-slate-900 border-white/15 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {hud.nukeTargetingActive ? 'تأكيد النووي' : 'نووي'}
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-sleeper-trigger="true"
                      disabled={!hud.sleeperReady}
                      onClick={() => {
                        onActivateSleeperCell();
                        setMenuOpen(false);
                      }}
                      className={`py-2 px-1.5 border font-black text-[11px] cursor-pointer ${
                        hud.sleeperReady
                          ? 'bg-rose-800 hover:bg-rose-700 border-rose-300 text-white'
                          : 'bg-slate-900 border-white/15 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      الخلية النائمة
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenUpgrades();
                      }}
                      className="py-2 px-1.5 bg-sky-700 hover:bg-sky-600 border border-sky-300 text-white font-black text-[11px] cursor-pointer"
                    >
                      التطوير [U]
                    </button>
                  </div>

                  {/* Selectable Ballistic Salvo Count + Intelligence Recon Drones & Live Monitor */}
                  <div className="bg-[#0e1726] border border-amber-400/35 p-1.5 flex items-center justify-between gap-1.5 flex-wrap">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-black text-amber-300 px-1">عدد الباليستي</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-ballistic-count-dec="true"
                        onClick={() => onSetBallisticLaunchCount(Math.max(1, hud.ballisticLaunchCount - 1))}
                        className="w-6 h-6 bg-slate-800 hover:bg-slate-700 border border-white/25 text-xs font-black cursor-pointer"
                      >
                        -
                      </button>
                      <span
                        data-ballistic-count-val="true"
                        className="w-6 text-center font-mono-tactical text-xs font-black text-amber-300"
                      >
                        {hud.ballisticLaunchCount}
                      </span>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-ballistic-count-inc="true"
                        onClick={() =>
                          onSetBallisticLaunchCount(
                            Math.min(MAX_BALLISTIC_SALVO, hud.ballisticLaunchCount + 1),
                          )
                        }
                        className="w-6 h-6 bg-slate-800 hover:bg-slate-700 border border-white/25 text-xs font-black cursor-pointer"
                      >
                        +
                      </button>
                      {BALLISTIC_COUNT_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          tabIndex={-1}
                          data-ballistic-preset={preset}
                          onClick={() => onSetBallisticLaunchCount(preset)}
                          className={`px-1.5 h-6 text-[10px] font-mono-tactical font-black border cursor-pointer ${
                            hud.ballisticLaunchCount === preset
                              ? 'bg-amber-400 border-amber-100 text-slate-950'
                              : 'bg-slate-900 border-white/20 text-slate-300'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-intel-drones-trigger="true"
                        onClick={() => {
                          onLaunchIntelDrones();
                          setMenuOpen(false);
                        }}
                        className="px-2 h-6 bg-cyan-600 hover:bg-cyan-500 border border-cyan-200 text-slate-950 text-[10px] font-black cursor-pointer"
                      >
                        مسيّرات الاستخبارات
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-drone-monitor-toggle="true"
                        onClick={() => {
                          onToggleIntelDroneMonitor();
                          setMenuOpen(false);
                        }}
                        className={`px-2 h-6 border text-[10px] font-black cursor-pointer ${
                          hud.intelDroneMonitorOpen
                            ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                            : 'bg-slate-800 border-cyan-300/60 text-cyan-200'
                        }`}
                      >
                        شاشة المراقبة
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {opsItems.map((op) => {
                      const pct = hud.supportCooldownPct[op.id];
                      const ready = pct <= 0;
                      return (
                        <button
                          key={op.id}
                          type="button"
                          tabIndex={-1}
                          data-op-id={op.id}
                          aria-label={op.label}
                          disabled={!ready}
                          onClick={() => {
                            onTriggerSupportOp(op.id);
                            setMenuOpen(false);
                          }}
                          className={`relative px-2 py-2 border flex items-center justify-start gap-1.5 text-[11px] font-black overflow-hidden ${
                            ready
                              ? 'bg-slate-800/95 hover:bg-emerald-500 hover:text-slate-950 text-white border-slate-500 cursor-pointer'
                              : 'bg-slate-900/75 text-slate-500 border-slate-800 cursor-not-allowed'
                          }`}
                        >
                          <OpIconSvg op={op.id} className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {op.id === 'desert_tunnels'
                              ? `${op.label} (${hud.ballisticLaunchCount})`
                              : op.label}
                          </span>
                          <span
                            className={`absolute bottom-0 left-0 h-0.5 ${ready ? 'bg-emerald-400' : 'bg-amber-400/60'}`}
                            style={{ width: `${Math.max(4, 100 - pct * 100)}%` }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: FORCES, VEHICLES & CONTEXTUAL COMMANDS */}
              {activeTab === 'forces' && (
                <div className="space-y-2">
                  {/* Infantry Squad Orders */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {squadButtons.map((btn) => {
                      const active = hud.squadOrder === btn.id;
                      return (
                        <button
                          key={btn.id}
                          type="button"
                          tabIndex={-1}
                          onClick={() => onSelectSquadOrder(btn.id)}
                          className={`py-2 px-2 border text-xs font-black cursor-pointer ${
                            active
                              ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                              : 'bg-slate-900 border-white/25 text-white hover:bg-slate-800'
                          }`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Tank Orders */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {tankCommandButtons.map((btn) => {
                      const active = hud.tankOrder === btn.id;
                      return (
                        <button
                          key={btn.id}
                          type="button"
                          tabIndex={-1}
                          {...btn.dataAttr}
                          onClick={() => onTankOrder(btn.id, btn.id !== 'hold')}
                          className={`py-2 px-2 border text-xs font-black cursor-pointer ${
                            active
                              ? btn.activeCls
                              : 'bg-slate-900 border-amber-300/35 text-amber-100 hover:bg-slate-800'
                          }`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Armor, Jet & Convoy Actions */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-tank-trigger="true"
                      onClick={() => {
                        onToggleTank();
                        setMenuOpen(false);
                      }}
                      className={`py-2 px-2 border text-xs font-black flex items-center justify-center gap-1 cursor-pointer ${
                        hud.combatMode === 'tank'
                          ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 border-emerald-300/60 text-white'
                      }`}
                    >
                      <TankSilhouetteSvg className="w-3.5 h-3.5" />
                      <span>{hud.combatMode === 'tank' ? 'ترجّل' : 'قيادة الدبابة'}</span>
                    </button>

                    {hud.combatMode === 'ground' || hud.combatMode === 'tank' || hud.combatMode === 'convoy' ? (
                      <button
                        type="button"
                        tabIndex={-1}
                        data-flight-trigger="true"
                        onClick={() => {
                          onLaunchJet('stealth_jet');
                          setMenuOpen(false);
                        }}
                        className="py-2 px-2 bg-sky-800/90 hover:bg-sky-700 border border-sky-300/70 text-white text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <FighterJetSvg className="w-3.5 h-3.5" />
                        <span>إقلاع المقاتلة</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        tabIndex={-1}
                        data-flight-trigger="true"
                        onClick={() => {
                          onReturnGround();
                          setMenuOpen(false);
                        }}
                        className="py-2 px-2 bg-amber-500 hover:bg-amber-400 border border-amber-200 text-slate-950 text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>هبوط</span>
                      </button>
                    )}

                    <button
                      type="button"
                      tabIndex={-1}
                      data-convoy-trigger="true"
                      onClick={() => {
                        onToggleConvoy();
                        setMenuOpen(false);
                      }}
                      className={`py-2 px-2 border text-xs font-black flex items-center justify-center gap-1 cursor-pointer ${
                        hud.combatMode === 'convoy'
                          ? 'bg-amber-400 border-amber-100 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 border-amber-300/60 text-amber-200'
                      }`}
                    >
                      <ConvoySuvSvg className="w-3.5 h-3.5" />
                      <span>{hud.combatMode === 'convoy' ? 'ترجّل الموكب' : 'ركوب الموكب'}</span>
                    </button>
                  </div>

                  {hud.combatMode === 'tank' && (
                    <button
                      type="button"
                      tabIndex={-1}
                      data-smoke-trigger="true"
                      onClick={() => {
                        onDeploySmoke();
                        setMenuOpen(false);
                      }}
                      className="w-full py-1.5 bg-slate-700 hover:bg-slate-600 border border-slate-300/60 text-white text-xs font-black cursor-pointer"
                    >
                      دخان تمويه الدبابة [Q]
                    </button>
                  )}

                  {hud.combatMode === 'convoy' && (
                    <div className="grid grid-cols-4 gap-1.5">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-convoy-drive-mode="true"
                        onClick={() =>
                          onSetConvoyDriveMode(hud.convoyDriveMode === 'chauffeur' ? 'manual' : 'chauffeur')
                        }
                        className={`py-1.5 border text-[11px] font-black cursor-pointer ${
                          hud.convoyDriveMode === 'chauffeur'
                            ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                            : 'bg-slate-800 border-white/35 text-white'
                        }`}
                      >
                        {hud.convoyDriveMode === 'chauffeur' ? 'سائق آلي' : 'يدوي'}
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-poetry-trigger="true"
                        onClick={() => onSetPoetryTrack((hud.poetryTrackIndex + 1) % 5)}
                        className="py-1.5 bg-slate-800 border border-amber-300/60 text-amber-200 text-[11px] font-black cursor-pointer"
                      >
                        قصيدة {hud.poetryTrackIndex > 0 ? hud.poetryTrackIndex : ''}
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-convoy-horn="true"
                        onClick={onConvoyHorn}
                        className="py-1.5 bg-slate-800 border border-white/35 text-white text-[11px] font-black cursor-pointer"
                      >
                        بوق
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-convoy-home="true"
                        onClick={() => {
                          onStartDiplomaticConvoy('home');
                          setMenuOpen(false);
                        }}
                        className="py-1.5 bg-sky-700 border border-sky-300/60 text-white text-[11px] font-black cursor-pointer"
                      >
                        المقر
                      </button>
                    </div>
                  )}

                  {/* Contextual HQ & Intel */}
                  {hud.combatMode === 'ground' &&
                    (hud.insideEmbassy || hud.nearIntelConsole || hud.nearHqDesk || hud.hqSeated) && (
                      <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-white/15">
                        {(hud.nearHqDesk || hud.hqSeated) && (
                          <button
                            type="button"
                            tabIndex={-1}
                            data-hq-seat="true"
                            onClick={onToggleHqSeat}
                            className="py-1.5 bg-amber-500 text-slate-950 border border-amber-200 text-[11px] font-black cursor-pointer"
                          >
                            {hud.hqSeated ? 'قيام' : 'كرسي القيادة'}
                          </button>
                        )}
                        <button
                          type="button"
                          tabIndex={-1}
                          data-listen-trigger="true"
                          onClick={onToggleListening}
                          className={`py-1.5 border text-[11px] font-black cursor-pointer ${
                            hud.listeningActive
                              ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                              : 'bg-slate-800 border-emerald-300/50 text-emerald-100'
                          }`}
                        >
                          تنصّت
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-truce-trigger="true"
                          onClick={() => onNegotiate('truce')}
                          className="py-1.5 bg-sky-800 border border-sky-300/50 text-sky-100 text-[11px] font-black cursor-pointer"
                        >
                          هدنة
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-escalate-trigger="true"
                          onClick={() => onNegotiate('escalate')}
                          className="py-1.5 bg-rose-900 border border-rose-300/50 text-rose-100 text-[11px] font-black cursor-pointer"
                        >
                          تصعيد
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-scan-secret="true"
                          onClick={onScanSecretSites}
                          className="py-1.5 bg-indigo-900 border border-indigo-300/50 text-indigo-100 text-[11px] font-black cursor-pointer"
                        >
                          رصد {hud.secretSitesRevealed}/{hud.secretSitesTotal}
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-intel-drones-trigger="true"
                          onClick={() => {
                            onLaunchIntelDrones();
                            setMenuOpen(false);
                          }}
                          className="py-1.5 bg-cyan-700 border border-cyan-300/60 text-white text-[11px] font-black cursor-pointer"
                        >
                          مسيّرات
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-drone-monitor-toggle="true"
                          onClick={() => {
                            onToggleIntelDroneMonitor();
                            setMenuOpen(false);
                          }}
                          className={`py-1.5 border text-[11px] font-black cursor-pointer ${
                            hud.intelDroneMonitorOpen
                              ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                              : 'bg-slate-800 border-cyan-300/50 text-cyan-100'
                          }`}
                        >
                          شاشة المراقبة
                        </button>
                      </div>
                    )}

                  {/* Contextual Foreign Palace Diplomacy */}
                  {hud.combatMode === 'ground' && (hud.nearForeignChair !== null || hud.foreignSeatedNation !== null) && (
                    <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-white/15">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-foreign-seat="true"
                        onClick={onToggleForeignSeat}
                        className="py-1.5 bg-amber-500 text-slate-950 border border-amber-200 text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>{hud.foreignSeatedNation ? 'قيام' : 'جلوس'}</span>
                        {activeForeignNation && <NationFlagSvg nationId={activeForeignNation.id} className="w-4 h-3" />}
                      </button>
                      {hud.foreignSeatedNation && activeForeignNation && !activeForeignNation.atWar && (
                        <>
                          <button
                            type="button"
                            tabIndex={-1}
                            data-foreign-talk="greet"
                            onClick={() => onTalkForeignPresident('greet')}
                            className="py-1.5 bg-sky-800 border border-sky-300/50 text-sky-100 text-[11px] font-black cursor-pointer"
                          >
                            ترحيب
                          </button>
                          <button
                            type="button"
                            tabIndex={-1}
                            data-foreign-talk="alliance"
                            onClick={() => onTalkForeignPresident('alliance')}
                            className="py-1.5 bg-emerald-800 border border-emerald-300/50 text-emerald-100 text-[11px] font-black cursor-pointer"
                          >
                            تحالف
                          </button>
                          <button
                            type="button"
                            tabIndex={-1}
                            data-foreign-talk="trade"
                            onClick={() => onTalkForeignPresident('trade')}
                            className="py-1.5 bg-amber-700 border border-amber-300/50 text-amber-100 text-[11px] font-black cursor-pointer"
                          >
                            اتفاق
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: WEAPONS */}
              {activeTab === 'weapons' && (
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-1.5">
                    {WEAPON_ORDER.map((w) => {
                      const s = getWeaponStats(w, hud.upgrades);
                      const selected = hud.activeWeapon === w;
                      const magPct = Math.max(0, Math.min(100, (hud.weaponMag[w] / Math.max(1, s.magSize)) * 100));
                      return (
                        <button
                          key={w}
                          type="button"
                          tabIndex={-1}
                          aria-label={s.shortLabel}
                          onClick={() => {
                            onSelectWeapon(w);
                            setMenuOpen(false);
                          }}
                          className={`relative px-2 py-2 border flex items-center justify-center gap-1.5 text-[11px] font-black cursor-pointer overflow-hidden ${
                            selected
                              ? 'bg-amber-400 border-amber-200 text-slate-950'
                              : 'bg-slate-800/90 border-slate-600 text-white hover:bg-slate-700'
                          }`}
                        >
                          <WeaponIconSvg weapon={w} className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{s.shortLabel}</span>
                          <span
                            className={`absolute bottom-0 left-0 h-0.5 ${selected ? 'bg-slate-950' : 'bg-amber-300'}`}
                            style={{ width: `${magPct}%` }}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-holster-trigger="true"
                      onClick={onToggleWeaponHolster}
                      className={`py-2 px-2 border text-xs font-black cursor-pointer ${
                        hud.weaponHolstered
                          ? 'bg-emerald-500 border-emerald-200 text-slate-950'
                          : 'bg-slate-800 border-white/30 text-white hover:bg-slate-700'
                      }`}
                    >
                      {hud.weaponHolstered ? 'إظهار السلاح' : 'إخفاء السلاح'}
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => {
                        onFireSalvo();
                        setMenuOpen(false);
                      }}
                      className="py-2 px-2 bg-rose-800/90 hover:bg-rose-700 border border-rose-300/60 text-white text-xs font-black cursor-pointer"
                    >
                      وابل المنظومات [F]
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-jump-trigger="true"
                      onClick={() => {
                        onJump();
                        setMenuOpen(false);
                      }}
                      className="py-2 px-2 bg-slate-800 hover:bg-slate-700 border border-white/30 text-white text-xs font-black cursor-pointer"
                    >
                      قفز [Shift]
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 5: 13 NATIONS DIPLOMACY & CONVOY */}
              {activeTab === 'nations' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {hud.nations.map((nation) => (
                    <div
                      key={nation.id}
                      data-nation-row={nation.id}
                      aria-label={nation.nameAr}
                      className={`flex items-center justify-between gap-2 px-2 py-1.5 border ${
                        nation.atWar
                          ? 'bg-red-950/80 border-red-500/70'
                          : nation.allied
                          ? 'bg-emerald-950/75 border-emerald-400/70'
                          : 'bg-slate-900/90 border-slate-700/80'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <NationFlagSvg nationId={nation.id} className="w-5 h-3.5" />
                        <span className="text-[11px] font-bold text-white whitespace-nowrap">
                          {nation.nameAr}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {!nation.atWar ? (
                          <>
                            <button
                              type="button"
                              tabIndex={-1}
                              data-nation-convoy={nation.id}
                              aria-label={`موكب إلى ${nation.nameAr}`}
                              onClick={() => {
                                onStartDiplomaticConvoy(nation.id);
                                setMenuOpen(false);
                              }}
                              className="px-2 h-6 bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-black flex items-center justify-center cursor-pointer"
                            >
                              موكب
                            </button>
                            <button
                              type="button"
                              tabIndex={-1}
                              data-nation-war={nation.id}
                              aria-label={`حرب ضد ${nation.nameAr}`}
                              onClick={() => onDeclareWarNation(nation.id)}
                              className="px-2 h-6 bg-red-700 hover:bg-red-600 text-white text-[10px] font-black flex items-center justify-center cursor-pointer"
                            >
                              حرب
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            tabIndex={-1}
                            data-nation-peace={nation.id}
                            aria-label={`سلام مع ${nation.nameAr}`}
                            onClick={() => onMakePeaceNation(nation.id)}
                            className="px-2.5 h-6 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[10px] font-black flex items-center justify-center cursor-pointer"
                          >
                            سلام
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 6: SYSTEM SETTINGS */}
              {activeTab === 'system' && (
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={onCycleTimeOfDay}
                    className="py-2 px-2 bg-slate-800 hover:bg-slate-700 border border-white/25 text-white text-xs font-black cursor-pointer"
                  >
                    الوقت: {timeLabel}
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={onCycleWeather}
                    className="py-2 px-2 bg-slate-800 hover:bg-slate-700 border border-white/25 text-white text-xs font-black cursor-pointer"
                  >
                    الطقس: {weatherLabel}
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => {
                      onToggleZoom();
                      setMenuOpen(false);
                    }}
                    className={`py-2 px-2 border text-xs font-black cursor-pointer ${
                      hud.isZoomed
                        ? 'bg-amber-400 border-amber-200 text-slate-950'
                        : 'bg-slate-800 hover:bg-slate-700 border-white/25 text-white'
                    }`}
                  >
                    المنظار [Z]
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-thermal-trigger="true"
                    onClick={() => {
                      onToggleThermal();
                      setMenuOpen(false);
                    }}
                    className={`py-2 px-2 border text-xs font-black cursor-pointer ${
                      hud.thermalActive
                        ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                        : 'bg-slate-800 hover:bg-slate-700 border-white/25 text-emerald-300'
                    }`}
                  >
                    حراري [X]
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={onToggleMute}
                    className="py-2 px-2 bg-slate-800 hover:bg-slate-700 border border-white/25 text-white text-xs font-black cursor-pointer"
                  >
                    {hud.muted ? 'تشغيل الصوت' : 'كتم الصوت'}
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => {
                      setMenuOpen(false);
                      setPhoneOpen(true);
                    }}
                    className="py-2 px-2 bg-emerald-700 hover:bg-emerald-600 border border-emerald-300/70 text-white text-xs font-black cursor-pointer"
                  >
                    الهاتف
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => {
                      setMenuOpen(false);
                      onPause();
                    }}
                    className="py-2 px-2 bg-rose-800 hover:bg-rose-700 border border-rose-300/60 text-white text-xs font-black cursor-pointer col-span-2"
                  >
                    إيقاف مؤقت
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RESERVE DEPLOYMENT QUANTITY PICKER MODAL */}
      {showReservePicker && (
        <div
          dir="rtl"
          data-hud-interactive="true"
          data-reserve-picker="true"
          className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-black/65 p-2"
        >
          <div className="w-full max-w-sm bg-[#0c1420] border-2 border-emerald-400/80 p-3 shadow-2xl text-white">
            <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-black text-emerald-300">
                  تعبئة الاحتياط
                </span>
                <div className="flex items-center gap-1">
                  <IraqOfficialFlagSvg className="w-5 h-3.5" />
                  <PmfFlagSvg className="w-5 h-3.5" />
                  <CtuFlagSvg className="w-5 h-3.5" />
                </div>
              </div>
              <button
                type="button"
                data-reserve-cancel="true"
                onClick={() => setShowReservePicker(false)}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 border border-white/25 text-xs font-bold cursor-pointer"
              >
                إغلاق
              </button>
            </div>

            <div className="space-y-2">
              {/* Soldiers count row */}
              <div className="bg-[#111c2b] border border-white/15 p-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <SoldierHelmetSvg className="w-4 h-4 text-emerald-300" />
                  <span className="text-xs font-black">الجنود</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-reserve-soldiers-dec="true"
                    onClick={() => setReserveSoldiers((v) => Math.max(0, v - 25))}
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 border border-white/25 font-black text-sm cursor-pointer"
                  >
                    -
                  </button>
                  <span
                    data-reserve-soldiers-val="true"
                    className="w-11 text-center font-mono-tactical font-black text-emerald-300 text-sm"
                  >
                    {reserveSoldiers}
                  </span>
                  <button
                    type="button"
                    data-reserve-soldiers-inc="true"
                    onClick={() =>
                      setReserveSoldiers((v) => Math.min(RESERVE_DEPLOY_LIMITS.maxSoldiers, v + 25))
                    }
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 border border-white/25 font-black text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  {[50, 100, 250].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setReserveSoldiers(preset)}
                      className={`px-1.5 py-0.5 text-[10px] font-mono-tactical font-black border cursor-pointer ${
                        reserveSoldiers === preset
                          ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                          : 'bg-slate-900 border-white/20 text-slate-300'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tanks count row */}
              <div className="bg-[#111c2b] border border-white/15 p-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <TankSilhouetteSvg className="w-4 h-4 text-amber-300" />
                  <span className="text-xs font-black">الدبابات</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-reserve-tanks-dec="true"
                    onClick={() => setReserveTanks((v) => Math.max(0, v - 1))}
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 border border-white/25 font-black text-sm cursor-pointer"
                  >
                    -
                  </button>
                  <span
                    data-reserve-tanks-val="true"
                    className="w-11 text-center font-mono-tactical font-black text-amber-300 text-sm"
                  >
                    {reserveTanks}
                  </span>
                  <button
                    type="button"
                    data-reserve-tanks-inc="true"
                    onClick={() =>
                      setReserveTanks((v) => Math.min(RESERVE_DEPLOY_LIMITS.maxTanks, v + 1))
                    }
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 border border-white/25 font-black text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  {[2, 4, 8].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setReserveTanks(preset)}
                      className={`px-1.5 py-0.5 text-[10px] font-mono-tactical font-black border cursor-pointer ${
                        reserveTanks === preset
                          ? 'bg-amber-400 border-amber-200 text-slate-950'
                          : 'bg-slate-900 border-white/20 text-slate-300'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Humvees count row */}
              <div className="bg-[#111c2b] border border-white/15 p-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <ConvoySuvSvg className="w-4 h-4 text-sky-300" />
                  <span className="text-xs font-black">الهمرات</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-reserve-humvees-dec="true"
                    onClick={() => setReserveHumvees((v) => Math.max(0, v - 1))}
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 border border-white/25 font-black text-sm cursor-pointer"
                  >
                    -
                  </button>
                  <span
                    data-reserve-humvees-val="true"
                    className="w-11 text-center font-mono-tactical font-black text-sky-300 text-sm"
                  >
                    {reserveHumvees}
                  </span>
                  <button
                    type="button"
                    data-reserve-humvees-inc="true"
                    onClick={() =>
                      setReserveHumvees((v) => Math.min(RESERVE_DEPLOY_LIMITS.maxHumvees, v + 1))
                    }
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 border border-white/25 font-black text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  {[2, 4, 8].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setReserveHumvees(preset)}
                      className={`px-1.5 py-0.5 text-[10px] font-mono-tactical font-black border cursor-pointer ${
                        reserveHumvees === preset
                          ? 'bg-sky-400 border-sky-200 text-slate-950'
                          : 'bg-slate-900 border-white/20 text-slate-300'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                data-reserve-confirm="true"
                onClick={() => {
                  onDeployReserves({
                    soldiers: reserveSoldiers,
                    tanks: reserveTanks,
                    humvees: reserveHumvees,
                  });
                  setShowReservePicker(false);
                }}
                className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm border border-emerald-200 cursor-pointer"
              >
                إنزال الاحتياط
              </button>
              <button
                type="button"
                data-reserve-all="true"
                onClick={() => {
                  onMobilizeReserves();
                  setShowReservePicker(false);
                }}
                className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs border border-amber-200 cursor-pointer"
              >
                الكل
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM ROW — Clean Walk Stick (Left) + Single Menu Button & Fire Circle (Right) */}
      <div className="relative z-10 flex items-end justify-between w-full gap-2">
        {/* BOTTOM-LEFT: Walk Thumbstick */}
        <div data-hud-interactive="true" className="pointer-events-auto flex items-end">
          <div
            ref={stickRef}
            aria-label="عصا الحركة"
            onPointerDown={(e) => {
              e.stopPropagation();
              stickPointerIdRef.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              handleStickMove(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (stickPointerIdRef.current !== e.pointerId) return;
              handleStickMove(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => resetStick(e.pointerId)}
            onPointerCancel={(e) => resetStick(e.pointerId)}
            className="touch-none relative w-16 h-16 sm:w-22 sm:h-22 rounded-full bg-white/10 border-2 border-white/45 flex items-center justify-center cursor-pointer shrink-0"
          >
            <div
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white/65 border border-white shadow-md pointer-events-none"
              style={{
                transform: `translate(${stickOffset.x}px, ${stickOffset.y}px)`,
              }}
            />
          </div>
        </div>

        {/* CENTER-BOTTOM MICRO-STRIPS (Strictly only when seated on parade stand or nuke targeting) */}
        <div data-hud-interactive="true" className="pointer-events-auto flex items-center gap-1.5">
          {hud.paradeSeated && (
            <div
              dir="rtl"
              data-parade-bar="true"
              className="flex items-center gap-1 bg-[rgba(11,19,31,0.9)] border border-amber-400/75 px-1.5 py-1 text-white"
            >
              <button
                type="button"
                tabIndex={-1}
                data-parade-toggle-active="true"
                onClick={onToggleParadeActive}
                className={`px-2 py-1 border text-[10px] sm:text-xs font-black cursor-pointer ${
                  hud.paradeActive
                    ? 'bg-rose-600 hover:bg-rose-500 border-rose-200 text-white'
                    : 'bg-emerald-500 hover:bg-emerald-400 border-emerald-200 text-slate-950'
                }`}
              >
                {hud.paradeActive ? 'إيقاف' : 'بدء'}
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-parade-prev="true"
                onClick={() => onCycleParadeMode(-1)}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-white/25 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                السابق
              </button>
              <span className="px-1.5 text-[10px] sm:text-xs font-black text-amber-300 whitespace-nowrap">
                {currentParadeLabel}
              </span>
              <button
                type="button"
                tabIndex={-1}
                data-parade-next="true"
                onClick={() => onCycleParadeMode(1)}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-white/25 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                التالي
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-parade-standup="true"
                onClick={onToggleParadeSeat}
                className="px-2 py-1 bg-slate-700 hover:bg-slate-600 border border-white/30 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                قيام
              </button>
            </div>
          )}

          {hud.nukeTargetingActive && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-nuke-trigger="true"
                onClick={onLaunchNuke}
                className="px-2.5 h-8 bg-amber-400 hover:bg-amber-300 border border-red-500 text-slate-950 text-xs font-black cursor-pointer"
              >
                إطلاق نووي
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-nuke-cancel="true"
                aria-label="إلغاء التحديد النووي"
                onClick={onCancelNukeTargeting}
                className="px-2 h-8 bg-black/80 hover:bg-red-600 border border-white/40 text-white text-xs font-black cursor-pointer"
              >
                ×
              </button>
            </div>
          )}
        </div>

        {/* BOTTOM-RIGHT: Single Organized Menu Button + Fire Circle */}
        <div data-hud-interactive="true" className="pointer-events-auto flex items-end gap-2">
          <button
            type="button"
            tabIndex={-1}
            data-command-menu-trigger="true"
            aria-label="فتح قائمة الأوامر"
            onClick={(e) => {
              e.currentTarget.blur();
              setMenuOpen((v) => !v);
            }}
            className={`px-3.5 h-10 sm:h-11 border-2 text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
              menuOpen
                ? 'bg-amber-400 border-amber-100 text-slate-950'
                : 'bg-[rgba(12,20,32,0.88)] hover:bg-amber-500/90 hover:text-slate-950 border-amber-300/80 text-amber-200'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span>القائمة</span>
            {phonePlaybackActive && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-fire-trigger="true"
            aria-label={hud.nukeTargetingActive ? 'تأكيد إطلاق النووي [Space]' : 'إطلاق النار [Space]'}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onVirtualFire(true);
            }}
            onPointerUp={() => onVirtualFire(false)}
            onPointerLeave={() => onVirtualFire(false)}
            onPointerCancel={() => onVirtualFire(false)}
            className={`hud-fire-circle w-15 h-15 sm:w-22 sm:h-22 rounded-full border-2 flex items-center justify-center cursor-pointer transition-colors ${
              hud.nukeTargetingActive
                ? 'bg-amber-500/80 border-red-400 text-slate-950 shadow-[0_0_18px_rgba(245,158,11,0.8)]'
                : 'bg-white/15 active:bg-amber-400/50 border-white/75 text-white'
            }`}
          >
            <MilitaryMissileSvg className="w-7 h-7 sm:w-10 sm:h-10" />
          </button>
        </div>
      </div>

      {/* LIVE INTELLIGENCE DRONE RECONNAISSANCE MONITOR */}
      {hud.intelDroneMonitorOpen && (
        <div
          dir="rtl"
          data-hud-interactive="true"
          data-drone-monitor-panel="true"
          className="pointer-events-auto absolute top-11 left-2 sm:top-14 sm:left-3.5 z-25 w-48 sm:w-64 bg-[#071019] border-2 border-cyan-400/85 shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-1.5 py-1 bg-[#0b1824] border-b border-cyan-400/30 text-white">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-[10px] font-black text-cyan-300">شاشة المراقبة</span>
            </div>
            <div className="flex items-center gap-1">
              {hud.intelDronesActiveCount > 0 ? (
                <>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-drone-prev="true"
                    onClick={() => onCycleIntelDroneFeed(-1)}
                    className="px-1.5 py-0.5 bg-slate-800 border border-white/20 text-[10px] font-black cursor-pointer"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-drone-next="true"
                    onClick={() => onCycleIntelDroneFeed(1)}
                    className="px-1.5 py-0.5 bg-slate-800 border border-white/20 text-[10px] font-black cursor-pointer"
                  >
                    ›
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  tabIndex={-1}
                  data-intel-drones-trigger="true"
                  onClick={onLaunchIntelDrones}
                  className="px-1.5 py-0.5 bg-cyan-500 text-slate-950 text-[10px] font-black cursor-pointer"
                >
                  إطلاق
                </button>
              )}
              <button
                type="button"
                tabIndex={-1}
                data-drone-monitor-close="true"
                onClick={onToggleIntelDroneMonitor}
                className="px-1.5 py-0.5 bg-rose-700 hover:bg-rose-600 text-white text-[10px] font-black cursor-pointer"
              >
                ×
              </button>
            </div>
          </div>
          <div className="relative w-full aspect-video bg-[#041016]">
            <canvas
              ref={droneMonitorCanvasRef}
              data-drone-monitor-canvas="true"
              width={256}
              height={144}
              className="w-full h-full block"
            />
          </div>
        </div>
      )}

      {/* PERSISTENT IN-GAME SMARTPHONE (always mounted so background media never pauses when hidden) */}
      <InGamePhone
        visible={phoneOpen}
        onHide={() => setPhoneOpen(false)}
        onPlaybackActiveChange={setPhonePlaybackActive}
      />
    </div>
  );
};

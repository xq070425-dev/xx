import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { CHOREOGRAPHY_PRESETS, DEFAULT_POSE, PUPPET_ROLES } from '../data/puppetData';
import { ChoreographyPresetId, PuppetPose, PuppetRoleId } from '../types/puppet';
import { soundEngine } from '../utils/soundEngine';
import { PuppetVector } from './PuppetVector';

interface StageSimulatorViewProps {
  selectedRoleId: PuppetRoleId;
  onSelectRole: (id: PuppetRoleId) => void;
  robeColorOverride: string | null;
  showProp: boolean;
}

type StageBackdrop = 'crimson' | 'nanyin' | 'night';

const BACKDROP_STYLES: Record<
  StageBackdrop,
  { label: string; bg: string; curtain: string; accent: string }
> = {
  crimson: {
    label: '嘉礼红幕',
    bg: 'from-[#3B100B] via-[#5B1710] to-[#240B08]',
    curtain: '#9E1F14',
    accent: '#E6C16C',
  },
  nanyin: {
    label: '南音素屏',
    bg: 'from-[#2A221B] via-[#3D3127] to-[#1D1712]',
    curtain: '#6B533B',
    accent: '#E7DEC8',
  },
  night: {
    label: '元宵夜戏',
    bg: 'from-[#0F172A] via-[#1E293B] to-[#0B1120]',
    curtain: '#7F1D1D',
    accent: '#FBBF24',
  },
};

export const StageSimulatorView: React.FC<StageSimulatorViewProps> = ({
  selectedRoleId,
  onSelectRole,
  robeColorOverride,
  showProp,
}) => {
  const role = PUPPET_ROLES.find((r) => r.id === selectedRoleId) ?? PUPPET_ROLES[0];

  const [activePreset, setActivePreset] = useState<ChoreographyPresetId>('bow');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [beatStep, setBeatStep] = useState<number>(0);
  const [backdrop, setBackdrop] = useState<StageBackdrop>('crimson');
  const [manualOverride, setManualOverride] = useState<boolean>(false);
  const [pose, setPose] = useState<PuppetPose>(DEFAULT_POSE);

  // Dragging state for the overhead control paddle (勾牌)
  const stageRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    basePaddleX: number;
    basePaddleY: number;
    velX: number;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    basePaddleX: 0,
    basePaddleY: 0,
    velX: 0,
  });

  const currentPresetObj =
    CHOREOGRAPHY_PRESETS.find((p) => p.id === activePreset) ?? CHOREOGRAPHY_PRESETS[0];

  // Animation loop for presets & subtle spring physics
  useEffect(() => {
    if (!isPlaying || manualOverride) return;

    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      const t = (now - startTime) / 1000;
      if (dragState.current.dragging) {
        rafId = requestAnimationFrame(animate);
        return;
      }

      let nextPose: PuppetPose = { ...DEFAULT_POSE };

      switch (activePreset) {
        case 'idle': {
          nextPose.paddleY = Math.sin(t * 1.6) * 2.5;
          nextPose.headNod = Math.sin(t * 1.2) * 2.5;
          nextPose.leftArmRaise = 12 + Math.sin(t * 1.6) * 3;
          nextPose.rightArmRaise = 12 + Math.sin(t * 1.6 + 0.5) * 3;
          break;
        }
        case 'bow': {
          const cycle = (Math.sin(t * 2.2) + 1) / 2; // 0..1
          nextPose.paddleY = cycle * 7;
          nextPose.torsoSway = cycle * 6;
          nextPose.headNod = cycle * 18;
          nextPose.leftArmRaise = 24 + cycle * 42;
          nextPose.leftForearmBend = 18 + cycle * 26;
          nextPose.rightArmRaise = 24 + cycle * 42;
          nextPose.rightForearmBend = 18 + cycle * 26;
          break;
        }
        case 'walk': {
          const walkFreq = 4.2;
          nextPose.paddleX = Math.sin(t * 1.1) * 22;
          nextPose.paddleY = Math.abs(Math.sin(t * walkFreq)) * -6;
          nextPose.paddleTilt = Math.cos(t * walkFreq) * 5;
          nextPose.torsoSway = Math.sin(t * walkFreq) * 4;
          nextPose.headTurn = Math.sin(t * 1.1) * 10;
          nextPose.leftLegLift = Math.max(0, Math.sin(t * walkFreq)) * 32;
          nextPose.rightLegLift = Math.max(0, -Math.sin(t * walkFreq)) * 32;
          nextPose.leftArmRaise = 16 + Math.max(0, -Math.sin(t * walkFreq)) * 22;
          nextPose.rightArmRaise = 16 + Math.max(0, Math.sin(t * walkFreq)) * 22;
          break;
        }
        case 'fan': {
          const wave = Math.sin(t * 3.0);
          nextPose.headNod = Math.sin(t * 1.8) * 7;
          nextPose.headTurn = Math.cos(t * 1.2) * 8;
          nextPose.torsoSway = Math.sin(t * 1.5) * 4;
          nextPose.rightArmRaise = 68 + wave * 12;
          nextPose.rightForearmBend = 24 + Math.cos(t * 5.2) * 14;
          nextPose.leftArmRaise = 18 + Math.sin(t * 1.5) * 6;
          break;
        }
        case 'blessing': {
          const beat = t * 4.8;
          nextPose.paddleY = Math.sin(beat * 2) * 5;
          nextPose.paddleTilt = Math.sin(beat) * 7;
          nextPose.torsoSway = Math.sin(beat) * 6;
          nextPose.headNod = Math.sin(beat * 2) * 8;
          nextPose.leftArmRaise = 52 + Math.sin(beat) * 28;
          nextPose.rightArmRaise = 52 - Math.sin(beat) * 28;
          nextPose.leftForearmBend = 24;
          nextPose.rightForearmBend = 24;
          nextPose.leftLegLift = Math.max(0, Math.sin(beat)) * 24;
          nextPose.rightLegLift = Math.max(0, -Math.sin(beat)) * 24;
          break;
        }
        case 'drunk': {
          const sway = Math.sin(t * 1.9);
          nextPose.paddleX = sway * 18;
          nextPose.paddleTilt = sway * 14;
          nextPose.torsoSway = sway * 13;
          nextPose.headNod = 10 + Math.cos(t * 2.8) * 10;
          nextPose.headTurn = -sway * 10;
          nextPose.leftArmRaise = 35 + Math.cos(t * 2.4) * 32;
          nextPose.rightArmRaise = 48 + Math.sin(t * 2.4) * 28;
          nextPose.leftLegLift = Math.max(0, sway) * 20;
          nextPose.rightLegLift = Math.max(0, -sway) * 20;
          break;
        }
      }

      setPose(nextPose);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [activePreset, isPlaying, manualOverride]);

  // Audio accompaniment sync
  useEffect(() => {
    if (audioEnabled && isPlaying) {
      soundEngine.startLoop(currentPresetObj.cadenceBpm, (step) => {
        setBeatStep(step);
      });
    } else {
      soundEngine.stopLoop();
    }
    return () => {
      soundEngine.stopLoop();
    };
  }, [audioEnabled, isPlaying, currentPresetObj.cadenceBpm]);

  // Direct dragging handlers on the wooden control paddle (勾牌)
  const handlePaddlePointerDown = (e: React.PointerEvent<SVGGElement>) => {
    e.preventDefault();
    setManualOverride(true);
    dragState.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      basePaddleX: pose.paddleX,
      basePaddleY: pose.paddleY,
      velX: 0,
    };

    const handleMove = (moveEvent: PointerEvent) => {
      if (!dragState.current.dragging) return;
      const dx = (moveEvent.clientX - dragState.current.startX) * 0.35;
      const dy = (moveEvent.clientY - dragState.current.startY) * 0.35;
      const nextX = Math.max(-36, Math.min(36, dragState.current.basePaddleX + dx));
      const nextY = Math.max(-20, Math.min(20, dragState.current.basePaddleY + dy));
      const tilt = Math.max(-16, Math.min(16, dx * 0.35));
      const walkPhase = nextX * 0.25;

      setPose((prev) => ({
        ...prev,
        paddleX: nextX,
        paddleY: nextY,
        paddleTilt: tilt,
        torsoSway: tilt * 0.65,
        leftLegLift: Math.max(0, Math.sin(walkPhase)) * 28,
        rightLegLift: Math.max(0, -Math.sin(walkPhase)) * 28,
      }));
    };

    const handleUp = () => {
      dragState.current.dragging = false;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleSelectPreset = (id: ChoreographyPresetId) => {
    setManualOverride(false);
    setActivePreset(id);
    setIsPlaying(true);
  };

  const updateManualSlider = (key: keyof PuppetPose, val: number) => {
    setManualOverride(true);
    setPose((prev) => ({ ...prev, [key]: val }));
  };

  const handleResetPose = () => {
    setManualOverride(false);
    setActivePreset('idle');
    setPose(DEFAULT_POSE);
  };

  const stageTheme = BACKDROP_STYLES[backdrop];

  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#DED3C1]">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#6B5B4B] tracking-wide">
            <span>第三幕 · 戏台演绎</span>
            <span aria-hidden="true">/</span>
            <span>物理牵引模拟与锣鼓伴奏</span>
          </div>
          <h1 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-bold text-[#1C1612]">
            古戏台悬丝操控模拟
          </h1>
        </div>

        {/* Quick Role Switcher on Stage */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {PUPPET_ROLES.map((r) => {
            const active = r.id === role.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelectRole(r.id)}
                className={`px-3 py-1.5 rounded-md text-xs whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#8E1C0E] text-[#FBF8F1] border-[#8E1C0E] font-semibold'
                    : 'bg-[#FBF8F1] text-[#4A3B32] border-[#D8CBB8] hover:border-[#8E1C0E]'
                }`}
              >
                {r.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* LEFT ZONE: Interactive Wooden Theater Stage (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div
            ref={stageRef}
            className={`relative rounded-xl border-4 border-[#5C3A1B] bg-gradient-to-b ${stageTheme.bg} overflow-hidden shadow-lg flex flex-col justify-between min-h-[540px]`}
          >
            {/* Stage Eaves & Lanterns */}
            <div className="relative z-10 flex items-center justify-between px-5 pt-4 pb-2 border-b border-white/10">
              <div className="text-xs text-[#FBF8F1]/85 font-editorial tracking-wider">
                泉州古戏台 · {role.title}
              </div>

              <div className="flex items-center gap-2">
                {(Object.keys(BACKDROP_STYLES) as StageBackdrop[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setBackdrop(key)}
                    className={`px-2.5 py-1 rounded text-[11px] transition-colors ${
                      backdrop === key
                        ? 'bg-[#C99A4E] text-[#1C1612] font-semibold'
                        : 'bg-black/30 text-[#FBF8F1]/80 hover:bg-black/50'
                    }`}
                  >
                    {BACKDROP_STYLES[key].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Decorative Embroidered Backdrop Banner & Side Curtains */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-10 h-12 pointer-events-none flex justify-between px-6 opacity-90"
            >
              <div
                className="w-10 h-14 rounded-b-full border border-[#E6C16C]/50 flex items-center justify-center text-[11px] font-editorial text-[#E6C16C] shadow-md"
                style={{ backgroundColor: stageTheme.curtain }}
              >
                嘉礼
              </div>
              <div
                className="w-10 h-14 rounded-b-full border border-[#E6C16C]/50 flex items-center justify-center text-[11px] font-editorial text-[#E6C16C] shadow-md"
                style={{ backgroundColor: stageTheme.curtain }}
              >
                赐福
              </div>
            </div>

            {/* Central Articulated Puppet + Interactive Paddle */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-2">
              <div className="w-full max-w-[380px] h-[430px]">
                <PuppetVector
                  role={role}
                  pose={pose}
                  showStrings={true}
                  showPaddle={true}
                  robeColorOverride={robeColorOverride ?? undefined}
                  showProp={showProp}
                  articulatedSheetSrc={
                    role.id === 'zhongkui'
                      ? '/assets/aistudio/2bc612cf691f6431e651b2afc48b258f_ed47796a.jpg'
                      : undefined
                  }
                  caishenSheetSrc={
                    role.id === 'caishen'
                      ? '/assets/aistudio/769e7bb6e9f9cf00861d70cb147a07b9_0ebe9e49.jpg'
                      : undefined
                  }
                  wenchouSheetSrc={
                    role.id === 'wenchou'
                      ? '/assets/aistudio/5760dcd65a50a63c456cdb033806a707_ca8e8ea2.png'
                      : undefined
                  }
                  onPaddlePointerDown={handlePaddlePointerDown}
                />
              </div>
            </div>

            {/* Wooden Stage Floor & Live Readout */}
            <div className="relative z-10 bg-[#3B210E] border-t-2 border-[#86562E] px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#E7DEC8]">
              <span>直接拖拽上方「勾牌」可水平行步、倾斜摇摆</span>
              <div className="flex items-center gap-4 font-mono-tabular">
                <span>勾牌偏移 ({pose.paddleX.toFixed(0)}, {pose.paddleY.toFixed(0)})</span>
                <span>身倾 {pose.torsoSway.toFixed(0)}°</span>
              </div>
            </div>
          </div>

          {/* Percussion & Playback Bar */}
          <div className="bg-[#FFFDF9] border border-[#DED3C1] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (manualOverride) setManualOverride(false);
                  setIsPlaying((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#8E1C0E] hover:bg-[#731409] text-[#FBF8F1] text-xs font-semibold rounded-lg transition-colors"
              >
                {isPlaying && !manualOverride ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>暂停演绎</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>开始演绎</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetPose}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F2ECE0] hover:bg-[#E7DEC8] text-[#1C1612] text-xs font-medium rounded-lg border border-[#D8CBB8] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>复位定式</span>
              </button>
            </div>

            {/* Traditional Min-Nan Percussion Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAudioEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  audioEnabled
                    ? 'bg-[#C99A4E] text-[#1C1612] border-[#8C6526]'
                    : 'bg-[#FBF8F1] text-[#4A3B32] border-[#D8CBB8] hover:border-[#8E1C0E]'
                }`}
              >
                {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>
                  {audioEnabled ? `锣鼓伴奏中 (${beatStep + 1}/4拍)` : '开启锣鼓伴奏'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => soundEngine.playSmallGong()}
                className="px-2.5 py-2 text-xs font-medium bg-[#F5EFE2] hover:bg-[#EAE0D0] text-[#1C1612] border border-[#D8CBB8] rounded-lg"
              >
                敲小锣
              </button>
              <button
                type="button"
                onClick={() => soundEngine.playDrum()}
                className="px-2.5 py-2 text-xs font-medium bg-[#F5EFE2] hover:bg-[#EAE0D0] text-[#1C1612] border border-[#D8CBB8] rounded-lg"
              >
                击堂鼓
              </button>
              <button
                type="button"
                onClick={() => soundEngine.playWoodblock()}
                className="px-2.5 py-2 text-xs font-medium bg-[#F5EFE2] hover:bg-[#EAE0D0] text-[#1C1612] border border-[#D8CBB8] rounded-lg"
              >
                响拍板
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT ZONE: Choreography Presets & Individual String Sliders (5 cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          {/* Classical Action Presets */}
          <div className="bg-[#FFFDF9] border border-[#DED3C1] rounded-xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-lg font-bold text-[#1C1612]">
                经典嘉礼戏身段程式
              </h2>
              <span className="text-xs font-mono-tabular text-[#6B5B4B]">
                节拍 {currentPresetObj.cadenceBpm} BPM
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {CHOREOGRAPHY_PRESETS.map((preset) => {
                const selected = !manualOverride && activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`p-3 rounded-lg border text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1C0E] ${
                      selected
                        ? 'bg-[#8E1C0E] text-[#FBF8F1] border-[#8E1C0E] shadow-sm'
                        : 'bg-[#FBF8F1] text-[#1C1612] border-[#DED3C1] hover:border-[#8E1C0E]'
                    }`}
                  >
                    <div className="font-editorial font-bold text-sm">{preset.name}</div>
                    <div
                      className={`mt-0.5 text-[11px] truncate ${
                        selected ? 'text-[#FBF8F1]/80' : 'text-[#6B5B4B]'
                      }`}
                    >
                      {preset.operaSource}
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-sm text-[#4A3B32] bg-[#F5EFE2] rounded-lg p-3.5 leading-relaxed">
              {manualOverride
                ? '当前处于手动单丝精细微调模式，可随时拖动滑杆或拖拽舞台上方勾牌。'
                : currentPresetObj.description}
            </p>
          </div>

          {/* Individual String Pull Sliders */}
          <div className="bg-[#FFFDF9] border border-[#DED3C1] rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-editorial text-base font-bold text-[#1C1612]">
                单线精细牵引滑杆
              </h3>
              <span className="text-xs text-[#6B5B4B]">
                {manualOverride ? '手动控丝中' : '拖动滑杆接管操控'}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="slider-head" className="font-medium text-[#2F2418]">
                    耳际天平线 · 点首俯仰
                  </label>
                  <span className="font-mono-tabular text-[#8E1C0E] font-semibold">
                    {pose.headNod.toFixed(0)}°
                  </span>
                </div>
                <input
                  id="slider-head"
                  type="range"
                  min={-18}
                  max={24}
                  value={pose.headNod}
                  onChange={(e) => updateManualSlider('headNod', Number(e.target.value))}
                  className="w-full puppet-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="slider-left-arm" className="font-medium text-[#2F2418]">
                    左手腕线 · 扬袖抬举
                  </label>
                  <span className="font-mono-tabular text-[#8E1C0E] font-semibold">
                    {pose.leftArmRaise.toFixed(0)}°
                  </span>
                </div>
                <input
                  id="slider-left-arm"
                  type="range"
                  min={-10}
                  max={105}
                  value={pose.leftArmRaise}
                  onChange={(e) => updateManualSlider('leftArmRaise', Number(e.target.value))}
                  className="w-full puppet-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="slider-right-arm" className="font-medium text-[#2F2418]">
                    右手腕线 · 执扇挥袖
                  </label>
                  <span className="font-mono-tabular text-[#8E1C0E] font-semibold">
                    {pose.rightArmRaise.toFixed(0)}°
                  </span>
                </div>
                <input
                  id="slider-right-arm"
                  type="range"
                  min={-10}
                  max={105}
                  value={pose.rightArmRaise}
                  onChange={(e) => updateManualSlider('rightArmRaise', Number(e.target.value))}
                  className="w-full puppet-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="slider-left-leg" className="font-medium text-[#2F2418]">
                      左膝行步线
                    </label>
                    <span className="font-mono-tabular text-[#8E1C0E] font-semibold">
                      {pose.leftLegLift.toFixed(0)}°
                    </span>
                  </div>
                  <input
                    id="slider-left-leg"
                    type="range"
                    min={0}
                    max={45}
                    value={pose.leftLegLift}
                    onChange={(e) => updateManualSlider('leftLegLift', Number(e.target.value))}
                    className="w-full puppet-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <label htmlFor="slider-right-leg" className="font-medium text-[#2F2418]">
                      右膝行步线
                    </label>
                    <span className="font-mono-tabular text-[#8E1C0E] font-semibold">
                      {pose.rightLegLift.toFixed(0)}°
                    </span>
                  </div>
                  <input
                    id="slider-right-leg"
                    type="range"
                    min={0}
                    max={45}
                    value={pose.rightLegLift}
                    onChange={(e) => updateManualSlider('rightLegLift', Number(e.target.value))}
                    className="w-full puppet-slider"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <label htmlFor="slider-sway" className="font-medium text-[#2F2418]">
                    大腰线 · 躯干俯仰摇曳
                  </label>
                  <span className="font-mono-tabular text-[#8E1C0E] font-semibold">
                    {pose.torsoSway.toFixed(0)}°
                  </span>
                </div>
                <input
                  id="slider-sway"
                  type="range"
                  min={-16}
                  max={16}
                  value={pose.torsoSway}
                  onChange={(e) => updateManualSlider('torsoSway', Number(e.target.value))}
                  className="w-full puppet-slider"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

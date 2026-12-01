import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Layers, RotateCcw, Sparkles } from 'lucide-react';
import {
  ASSEMBLY_PARTS,
  CRAFT_PROCESS_STEPS,
  DEFAULT_POSE,
  PUPPET_ROLES,
  RIGGING_STRING_NODES,
} from '../data/puppetData';
import {
  AssemblyPartId,
  PuppetPose,
  PuppetRoleId,
  RiggingStringNode,
} from '../types/puppet';
import { PuppetVector } from './PuppetVector';
import {
  loadZhongkuiExplodedParts,
  ZhongkuiExplodedParts,
} from './UploadedPuppetImage';

interface CraftWorkshopViewProps {
  selectedRoleId: PuppetRoleId;
  robeColorOverride: string | null;
  onChangeRobeColor: (color: string | null) => void;
  showProp: boolean;
  onToggleProp: (val: boolean) => void;
  onProceedToStage: () => void;
}

const ROBE_SWATCHES = [
  { label: '原角本色', value: null, hex: '#8E1C0E' },
  { label: '朱红财神袍', value: '#C8321C', hex: '#C8321C' },
  { label: '石青文生衫', value: '#24587A', hex: '#24587A' },
  { label: '海棠闺门衣', value: '#A82E4C', hex: '#A82E4C' },
  { label: '古铜老生蟒', value: '#5B4535', hex: '#5B4535' },
];

export const CraftWorkshopView: React.FC<CraftWorkshopViewProps> = ({
  selectedRoleId,
  robeColorOverride,
  onChangeRobeColor,
  showProp,
  onToggleProp,
  onProceedToStage,
}) => {
  const role = PUPPET_ROLES.find((r) => r.id === selectedRoleId) ?? PUPPET_ROLES[0];
  const [workshopMode, setWorkshopMode] = useState<'assembly' | 'rigging'>('assembly');

  // Exploded assembly state
  const [assembledParts, setAssembledParts] = useState<AssemblyPartId[]>(['head']);
  const [activePartId, setActivePartId] = useState<AssemblyPartId>('head');
  const [activeCraftStep, setActiveCraftStep] = useState<number>(4);
  const [sheetParts, setSheetParts] = useState<ZhongkuiExplodedParts | null>(null);

  useEffect(() => {
    let active = true;
    loadZhongkuiExplodedParts()
      .then((parts) => {
        if (active) setSheetParts(parts);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // String rigging state
  const [activeStringId, setActiveStringId] = useState<string>('head-center');

  const isPartAssembled = (id: AssemblyPartId) => assembledParts.includes(id);

  const togglePart = (id: AssemblyPartId) => {
    setActivePartId(id);
    setAssembledParts((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  };

  const handleAssembleAll = () => {
    setAssembledParts(['head', 'torso', 'arms', 'legs', 'costume']);
    setActivePartId('costume');
  };

  const handleExplodeAll = () => {
    setAssembledParts([]);
    setActivePartId('head');
  };

  const activePartSpec =
    ASSEMBLY_PARTS.find((p) => p.id === activePartId) ?? ASSEMBLY_PARTS[0];
  const activeCraftSpec =
    CRAFT_PROCESS_STEPS.find((s) => s.step === activeCraftStep) ?? CRAFT_PROCESS_STEPS[0];

  const activeString: RiggingStringNode =
    RIGGING_STRING_NODES.find((n) => n.id === activeStringId) ?? RIGGING_STRING_NODES[0];

  // Live micro-pose preview when user selects a rigging string in the Rigging tab
  const riggingPreviewPose: PuppetPose = useMemo(() => {
    const base = { ...DEFAULT_POSE };
    switch (activeStringId) {
      case 'head-center':
        return { ...base, paddleY: -8, headNod: -6 };
      case 'ear-left':
        return { ...base, headNod: 8, headTurn: -12, paddleTilt: -6 };
      case 'ear-right':
        return { ...base, headNod: 8, headTurn: 12, paddleTilt: 6 };
      case 'brow-eye':
        return { ...base, headNod: 12 };
      case 'shoulder-left':
        return { ...base, leftArmRaise: 28, torsoSway: 4 };
      case 'shoulder-right':
        return { ...base, rightArmRaise: 28, torsoSway: -4 };
      case 'hand-left':
        return { ...base, leftArmRaise: 62, leftForearmBend: 28 };
      case 'hand-right':
      case 'prop-fan':
        return { ...base, rightArmRaise: 68, rightForearmBend: 30 };
      case 'waist-back':
        return { ...base, torsoSway: 10, headNod: 14, leftArmRaise: 40, rightArmRaise: 40 };
      case 'leg-left':
        return { ...base, leftLegLift: 32, paddleTilt: 4 };
      case 'leg-right':
        return { ...base, rightLegLift: 32, paddleTilt: -4 };
      default:
        return base;
    }
  }, [activeStringId]);

  const effectiveRobeColor = robeColorOverride ?? role.colorPrimary;

  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8 sm:py-10">
      {/* Header + Sub-mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#DED3C1]">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#6B5B4B] tracking-wide">
            <span>第二幕 · 工艺解密</span>
            <span aria-hidden="true">/</span>
            <span>当前选角：{role.title}</span>
          </div>
          <h1 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-bold text-[#1C1612]">
            木偶拆解拼装与悬丝机关图谱
          </h1>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-[#EDE4D3] rounded-lg self-start md:self-auto">
          <button
            type="button"
            onClick={() => setWorkshopMode('assembly')}
            className={`px-4 py-2 text-xs sm:text-sm rounded-md whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1C0E] ${
              workshopMode === 'assembly'
                ? 'bg-[#8E1C0E] text-[#FBF8F1] font-semibold shadow-sm'
                : 'text-[#4A3B32] hover:text-[#1C1612] font-medium'
            }`}
          >
            拆解拼装与换装
          </button>
          <button
            type="button"
            onClick={() => setWorkshopMode('rigging')}
            className={`px-4 py-2 text-xs sm:text-sm rounded-md whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1C0E] ${
              workshopMode === 'rigging'
                ? 'bg-[#8E1C0E] text-[#FBF8F1] font-semibold shadow-sm'
                : 'text-[#4A3B32] hover:text-[#1C1612] font-medium'
            }`}
          >
            勾牌与悬丝解密
          </button>
        </div>
      </div>

      {workshopMode === 'assembly' ? (
        <div className="mt-8 space-y-8">
          {/* Interactive Exploded Workbench (Left) + Part Inspector & Dressing (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Exploded Assembly Interactive SVG (Inspired directly by Screenshot 3) */}
            <div className="lg:col-span-7 bg-[#F5EFE2] border border-[#D8CBB8] rounded-xl p-5 sm:p-6 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs sm:text-sm text-[#4A3B32]">
                  点击图中拆解部件或下方顺序按钮进行拼装（进度{' '}
                  <span className="font-mono-tabular font-bold text-[#8E1C0E]">
                    {assembledParts.length}/5
                  </span>
                  ）
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExplodeAll}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4A3B32] bg-[#FBF8F1] hover:bg-[#EDE4D3] border border-[#D8CBB8] rounded transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>全部拆解</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAssembleAll}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#FBF8F1] bg-[#8E1C0E] hover:bg-[#731409] rounded transition-colors"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>一键完装</span>
                  </button>
                </div>
              </div>

              {/* Exploded Diagram SVG — Powered by extracted cutouts from uploaded puppet parts sheet */}
              <div className="my-4 w-full flex justify-center">
                <svg
                  viewBox="0 0 620 460"
                  className="w-full max-w-[620px] h-auto select-none"
                  role="img"
                  aria-label="提线木偶拆解拼装图"
                >
                  <defs>
                    <filter id="part-active-glow" x="-12%" y="-12%" width="124%" height="124%">
                      <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#8E1C0E" floodOpacity="0.6" />
                    </filter>
                  </defs>

                  {/* Central vertical dashed axis */}
                  <line
                    x1={310}
                    y1={14}
                    x2={310}
                    y2={394}
                    stroke="#B9A68B"
                    strokeWidth={1.2}
                    strokeDasharray="4 4"
                  />

                  {/* Dashed assembly guide lines */}
                  {!isPartAssembled('arms') && (
                    <>
                      <line x1={180} y1={190} x2={258} y2={190} stroke="#9E896D" strokeWidth={1.2} strokeDasharray="4 3" />
                      <line x1={444} y1={165} x2={362} y2={190} stroke="#9E896D" strokeWidth={1.2} strokeDasharray="4 3" />
                    </>
                  )}
                  {!isPartAssembled('legs') && (
                    <line x1={196} y1={336} x2={274} y2={330} stroke="#9E896D" strokeWidth={1.2} strokeDasharray="4 3" />
                  )}
                  {!isPartAssembled('costume') && (
                    <line x1={426} y1={305} x2={358} y2={245} stroke="#9E896D" strokeWidth={1.2} strokeDasharray="4 3" />
                  )}

                  {/* Target Silhouette Slot on Center Axis */}
                  <g opacity={0.18} pointerEvents="none">
                    <circle cx={310} cy={118} r={34} fill="none" stroke="#6B5B4B" strokeDasharray="3 3" />
                    <rect x={262} y={176} width={96} height={132} rx={22} fill="none" stroke="#6B5B4B" strokeDasharray="3 3" />
                    <rect x={268} y={312} width={84} height={48} rx={8} fill="none" stroke="#6B5B4B" strokeDasharray="3 3" />
                  </g>

                  {/* PART 2: TORSO (中空竹编笼腹) + 勾牌 */}
                  <g
                    onClick={() => togglePart('torso')}
                    className="cursor-pointer transition-transform duration-300"
                    transform={isPartAssembled('torso') ? 'translate(0, 0)' : 'translate(0, 6)'}
                  >
                    <path
                      d="M 272 178 Q 310 166 348 178 L 352 268 Q 310 286 268 268 Z"
                      fill="#E89E3C"
                      stroke={activePartId === 'torso' ? '#8E1C0E' : '#1C1612'}
                      strokeWidth={activePartId === 'torso' ? 2.6 : 1.6}
                    />
                    <path
                      d="M 278 195 L 342 195 M 275 218 L 345 218 M 273 242 L 347 242 M 292 175 L 288 274 M 310 172 L 310 278 M 328 175 L 332 274"
                      stroke="#A15D16"
                      strokeWidth={1}
                      opacity={0.55}
                    />
                    <path d="M 272 178 L 296 184 L 292 242 L 266 230 Z" fill="#4B9CD3" stroke="#1C1612" strokeWidth={1.3} />
                    <path d="M 348 178 L 324 184 L 328 242 L 354 230 Z" fill="#4B9CD3" stroke="#1C1612" strokeWidth={1.3} />
                    <circle cx={278} cy={188} r={3} fill="#FBF8F1" />
                    <circle cx={342} cy={188} r={3} fill="#FBF8F1" />
                    <circle cx={310} cy={266} r={3} fill="#FBF8F1" />
                    {!isPartAssembled('costume') && (
                      <text x={310} y={295} textAnchor="middle" className="text-[11px] fill-[#4A3B32] font-medium">
                        竹编笼腹躯干
                      </text>
                    )}
                  </g>

                  {/* Extracted Wooden Control Paddle (勾牌) from uploaded sheet */}
                  {sheetParts && (
                    <g opacity={0.95} pointerEvents="none">
                      <image
                        href={sheetParts.paddle}
                        x={248}
                        y={402}
                        width={124}
                        height={44}
                        preserveAspectRatio="xMidYMid meet"
                      />
                      <text x={310} y={456} textAnchor="middle" className="text-[10.5px] fill-[#6B5B4B] font-medium">
                        木质勾牌（操线托板）
                      </text>
                    </g>
                  )}

                  {/* PART 4: LEGS & BOOTS (extracted bootL & bootR) */}
                  <g
                    onClick={() => togglePart('legs')}
                    className="cursor-pointer transition-transform duration-300"
                    filter={activePartId === 'legs' ? 'url(#part-active-glow)' : undefined}
                    transform={
                      isPartAssembled('legs')
                        ? 'translate(0, 0)'
                        : 'translate(-164, 6)'
                    }
                  >
                    {sheetParts && (
                      <>
                        <image
                          href={sheetParts.bootL}
                          x={262}
                          y={312}
                          width={46}
                          height={46}
                          preserveAspectRatio="xMidYMid meet"
                        />
                        <image
                          href={sheetParts.bootR}
                          x={312}
                          y={312}
                          width={46}
                          height={46}
                          preserveAspectRatio="xMidYMid meet"
                        />
                      </>
                    )}
                    {!isPartAssembled('legs') && (
                      <text x={310} y={376} textAnchor="middle" className="text-[11px] fill-[#4A3B32] font-medium">
                        木节双腿与朝靴
                      </text>
                    )}
                  </g>

                  {/* PART 3: ARMS, UPPER ARMS, WIDE SLEEVES & HANDS (extracted cutouts) */}
                  <g
                    onClick={() => togglePart('arms')}
                    className="cursor-pointer transition-transform duration-300"
                    filter={activePartId === 'arms' ? 'url(#part-active-glow)' : undefined}
                  >
                    {sheetParts && (
                      <>
                        {/* Left Arm Assembly */}
                        <g>
                          <image
                            href={sheetParts.upperArmL}
                            x={isPartAssembled('arms') ? 236 : 56}
                            y={isPartAssembled('arms') ? 174 : 74}
                            width={isPartAssembled('arms') ? 38 : 48}
                            height={isPartAssembled('arms') ? 50 : 62}
                            preserveAspectRatio="xMidYMid meet"
                            opacity={isPartAssembled('arms') ? 0 : 1}
                          />
                          <image
                            href={sheetParts.handL}
                            x={isPartAssembled('arms') ? 180 : 126}
                            y={isPartAssembled('arms') ? 210 : 188}
                            width={isPartAssembled('arms') ? 32 : 38}
                            height={isPartAssembled('arms') ? 28 : 34}
                            transform={
                              isPartAssembled('arms')
                                ? 'rotate(24 196 224)'
                                : undefined
                            }
                            preserveAspectRatio="xMidYMid meet"
                          />
                          <image
                            href={sheetParts.sleeveL}
                            x={isPartAssembled('arms') ? 210 : 54}
                            y={isPartAssembled('arms') ? 168 : 150}
                            width={isPartAssembled('arms') ? 56 : 56}
                            height={isPartAssembled('arms') ? 94 : 96}
                            transform={
                              isPartAssembled('arms')
                                ? 'rotate(56 238 215)'
                                : undefined
                            }
                            preserveAspectRatio="xMidYMid meet"
                          />
                        </g>

                        {/* Right Arm Assembly */}
                        <g>
                          <image
                            href={sheetParts.upperArmR}
                            x={isPartAssembled('arms') ? 346 : 514}
                            y={isPartAssembled('arms') ? 174 : 46}
                            width={isPartAssembled('arms') ? 38 : 48}
                            height={isPartAssembled('arms') ? 50 : 62}
                            preserveAspectRatio="xMidYMid meet"
                            opacity={isPartAssembled('arms') ? 0 : 1}
                          />
                          <image
                            href={sheetParts.handR}
                            x={isPartAssembled('arms') ? 408 : 454}
                            y={isPartAssembled('arms') ? 210 : 148}
                            width={isPartAssembled('arms') ? 32 : 38}
                            height={isPartAssembled('arms') ? 28 : 34}
                            transform={
                              isPartAssembled('arms')
                                ? 'rotate(-24 424 224)'
                                : undefined
                            }
                            preserveAspectRatio="xMidYMid meet"
                          />
                          <image
                            href={sheetParts.sleeveR}
                            x={isPartAssembled('arms') ? 354 : 510}
                            y={isPartAssembled('arms') ? 168 : 114}
                            width={isPartAssembled('arms') ? 56 : 56}
                            height={isPartAssembled('arms') ? 94 : 96}
                            transform={
                              isPartAssembled('arms')
                                ? 'rotate(-56 382 215)'
                                : undefined
                            }
                            preserveAspectRatio="xMidYMid meet"
                          />
                        </g>
                      </>
                    )}

                    {!isPartAssembled('arms') && (
                      <>
                        <text x={110} y={264} textAnchor="middle" className="text-[11px] fill-[#4A3B32] font-medium">
                          左臂与宽袖
                        </text>
                        <text x={512} y={226} textAnchor="middle" className="text-[11px] fill-[#4A3B32] font-medium">
                          右臂与宽袖
                        </text>
                      </>
                    )}
                  </g>

                  {/* PART 5: OUTER COSTUME ROBE (extracted robe) */}
                  <g
                    onClick={() => togglePart('costume')}
                    className="cursor-pointer transition-all duration-300"
                    filter={activePartId === 'costume' ? 'url(#part-active-glow)' : undefined}
                    transform={
                      isPartAssembled('costume')
                        ? 'translate(0, 0)'
                        : 'translate(184, 62) scale(0.92)'
                    }
                    style={{ transformOrigin: '310px 250px' }}
                  >
                    {sheetParts && (
                      <image
                        href={sheetParts.robe}
                        x={242}
                        y={176}
                        width={136}
                        height={146}
                        preserveAspectRatio="xMidYMid meet"
                      />
                    )}
                    {!isPartAssembled('costume') && (
                      <text x={310} y={342} textAnchor="middle" className="text-[11.5px] fill-[#4A3B32] font-medium">
                        红袍补服与腰带
                      </text>
                    )}
                  </g>

                  {/* PART 1: HEAD & HAT (extracted head) */}
                  <g
                    onClick={() => togglePart('head')}
                    className="cursor-pointer transition-transform duration-300"
                    filter={activePartId === 'head' ? 'url(#part-active-glow)' : undefined}
                    transform={
                      isPartAssembled('head')
                        ? 'translate(0, 0)'
                        : 'translate(310, 96) scale(0.84) translate(-310, -124)'
                    }
                  >
                    {sheetParts && (
                      <image
                        href={sheetParts.head}
                        x={242}
                        y={36}
                        width={136}
                        height={176}
                        preserveAspectRatio="xMidYMid meet"
                      />
                    )}
                    {!isPartAssembled('head') && (
                      <text x={310} y={226} textAnchor="middle" className="text-[11.5px] fill-[#4A3B32] font-medium">
                        冠帽偶头与须髯
                      </text>
                    )}
                  </g>
                </svg>
              </div>

              {/* Assembly Sequence Order Strip (Inspired by Screenshot 3 bottom bar) */}
              <div className="pt-4 border-t border-[#DED3C1]">
                <div className="text-xs font-medium text-[#6B5B4B] mb-2.5">
                  传统组装顺序：头部 → 躯干 → 手臂 → 腿脚 → 戏服（点击切换拼装状态）
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {ASSEMBLY_PARTS.map((part) => {
                    const assembled = isPartAssembled(part.id);
                    const isCurrent = activePartId === part.id;
                    return (
                      <button
                        key={part.id}
                        type="button"
                        onClick={() => togglePart(part.id)}
                        className={`px-2 py-2 rounded-lg border text-xs font-medium flex flex-col items-center gap-1 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1C0E] ${
                          assembled
                            ? 'bg-[#8E1C0E] text-[#FBF8F1] border-[#8E1C0E]'
                            : isCurrent
                              ? 'bg-[#FFFDF9] text-[#8E1C0E] border-[#8E1C0E]'
                              : 'bg-[#FBF8F1] text-[#4A3B32] border-[#D8CBB8] hover:border-[#8E1C0E]'
                        }`}
                      >
                        <span className="font-mono-tabular text-[11px] opacity-85">
                          0{part.stepOrder}
                        </span>
                        <span className="truncate max-w-full">{part.name.slice(0, 4)}</span>
                        {assembled && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Active Part Details + Costume Dressing */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              {/* Part Spec Inspector */}
              <div className="bg-[#FFFDF9] border border-[#DED3C1] rounded-xl p-6">
                <div className="flex items-center justify-between text-xs text-[#6B5B4B]">
                  <span>{activePartSpec.traditionalTerm}</span>
                  <span className="font-mono-tabular">
                    工序第 {activePartSpec.stepOrder} 步
                  </span>
                </div>
                <h2 className="mt-2 font-editorial text-2xl font-bold text-[#1C1612]">
                  {activePartSpec.name}
                </h2>
                <p className="mt-3 text-sm text-[#3B3028] leading-relaxed">
                  {activePartSpec.description}
                </p>

                <div className="mt-5 pt-4 border-t border-[#EAE0D0] space-y-3 text-sm">
                  <div>
                    <span className="text-xs text-[#6B5B4B] block">选材与工艺</span>
                    <span className="mt-0.5 font-medium text-[#1C1612] block">
                      {activePartSpec.material}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-[#6B5B4B] block">枢纽与穿线原理</span>
                    <span className="mt-0.5 font-medium text-[#8E1C0E] block">
                      {activePartSpec.jointMechanism}
                    </span>
                  </div>
                </div>
              </div>

              {/* Costume Dressing Controls */}
              <div className="bg-[#FFFDF9] border border-[#DED3C1] rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-base font-bold text-[#1C1612]">
                    戏服换装与道具配饰
                  </h3>
                  <span className="text-xs text-[#6B5B4B]">实时同步至戏台演绎</span>
                </div>

                <div className="mt-4 grid grid-cols-5 gap-2">
                  {ROBE_SWATCHES.map((swatch) => {
                    const active = robeColorOverride === swatch.value;
                    return (
                      <button
                        key={swatch.label}
                        type="button"
                        onClick={() => onChangeRobeColor(swatch.value)}
                        className={`p-2 rounded-lg border text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1C0E] ${
                          active
                            ? 'border-[#8E1C0E] bg-[#F5EFE2] font-semibold'
                            : 'border-[#DED3C1] hover:border-[#8E1C0E]/60'
                        }`}
                      >
                        <span
                          className="block w-6 h-6 rounded-full mx-auto border border-[#1C1612]/20"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <span className="mt-1.5 block text-[11px] text-[#2F2418] truncate">
                          {swatch.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 pt-4 border-t border-[#EAE0D0] flex items-center justify-between">
                  <span className="text-sm text-[#3B3028]">
                    随身手头道具（{role.propName}）
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleProp(!showProp)}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      showProp
                        ? 'bg-[#8E1C0E] text-[#FBF8F1]'
                        : 'bg-[#EDE4D3] text-[#4A3B32]'
                    }`}
                  >
                    {showProp ? '已佩戴道具' : '暂卸道具'}
                  </button>
                </div>
              </div>

              {/* Next Stage CTA */}
              <div className="flex items-center justify-between gap-4 bg-[#F2ECE0] border border-[#D8CBB8] rounded-xl p-5">
                <span className="text-sm text-[#3B3028]">
                  完成偶身造物？切换至「勾牌悬丝」或直接登台演绎
                </span>
                <button
                  type="button"
                  onClick={onProceedToStage}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#8E1C0E] hover:bg-[#731409] text-[#FBF8F1] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>前往戏台演绎</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 6-Step Craftsmanship Process Strip (Bottom of Workshop) */}
          <div className="bg-[#FFFDF9] border border-[#DED3C1] rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#EAE0D0]">
              <h3 className="font-editorial text-lg font-bold text-[#1C1612]">
                非遗造偶六道古法工序
              </h3>
              <span className="text-xs text-[#6B5B4B]">点击工序步骤查看匠人工具与耗时</span>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {CRAFT_PROCESS_STEPS.map((step) => {
                const active = step.step === activeCraftStep;
                return (
                  <button
                    key={step.step}
                    type="button"
                    onClick={() => setActiveCraftStep(step.step)}
                    className={`text-left p-3.5 rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1C0E] ${
                      active
                        ? 'bg-[#8E1C0E] text-[#FBF8F1] border-[#8E1C0E]'
                        : 'bg-[#FBF8F1] text-[#1C1612] border-[#DED3C1] hover:border-[#8E1C0E]'
                    }`}
                  >
                    <div className="font-mono-tabular text-xs opacity-75">0{step.step}</div>
                    <div className="mt-1 font-editorial font-bold text-sm">{step.title}</div>
                    <div className={`mt-0.5 text-xs ${active ? 'text-[#FBF8F1]/80' : 'text-[#6B5B4B]'}`}>
                      {step.durationDays}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 bg-[#F5EFE2] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-[#1C1612]">
                  {activeCraftSpec.step}. {activeCraftSpec.title} · {activeCraftSpec.subtitle}
                </div>
                <p className="mt-1 text-sm text-[#4A3B32]">{activeCraftSpec.detail}</p>
              </div>
              <div className="text-xs text-[#6B5B4B] shrink-0 sm:text-right">
                <div>传统工具：{activeCraftSpec.tools}</div>
                <div className="mt-0.5 font-mono-tabular">工期：{activeCraftSpec.durationDays}</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* SUB-MODE 2: Control Paddle (勾牌) & String-to-Joint Explorer */
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Live String-Highlighted Puppet Preview */}
          <div className="lg:col-span-6 bg-[#231A16] text-[#FBF8F1] border border-[#4A3B32] rounded-xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-[#D8CBB8]">
              <span>实时丝线牵引示踪图</span>
              <span className="font-mono-tabular text-[#E6C16C]">
                当前聚焦：{activeString.name}
              </span>
            </div>

            <div className="w-full max-w-[360px] h-[440px] mx-auto my-3">
              <PuppetVector
                role={role}
                pose={riggingPreviewPose}
                showStrings={true}
                showPaddle={true}
                highlightedStringId={activeString.id}
                robeColorOverride={robeColorOverride ?? undefined}
                showProp={showProp}
                puppetImageSrc="/assets/aistudio/cb3d2d7a51291f971bde18995ff34368_c328ed88.png"
              />
            </div>

            <div className="bg-[#18110E] border border-[#3E3028] rounded-lg p-4">
              <div className="flex items-center justify-between text-xs text-[#D8CBB8]">
                <span className="flex items-center gap-1.5 font-semibold text-[#E6C16C]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{activeString.name}</span>
                </span>
                <span className="font-mono-tabular">
                  钩位：{activeString.boardPosition} · 静态张力 {activeString.tensionN.toFixed(1)} N
                </span>
              </div>
              <p className="mt-2 text-sm text-[#F5EFE2]/90 leading-relaxed">
                {activeString.actionEffect}
              </p>
            </div>
          </div>

          {/* Right: Interactive String Matrix & Paddle Anatomy */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="bg-[#FFFDF9] border border-[#DED3C1] rounded-xl p-6">
              <h2 className="font-editorial text-xl font-bold text-[#1C1612]">
                勾牌十六丝核心牵引矩阵
              </h2>
              <p className="mt-1.5 text-sm text-[#4A3B32] leading-relaxed">
                艺人左手托举木质「勾牌」稳住重心，十指弹拨前排指钩与翼钩丝线。点击下方任意悬丝，观察左侧木偶对应关节与牵引轨迹的实时响应。
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {RIGGING_STRING_NODES.map((node) => {
                  const isActive = node.id === activeStringId;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setActiveStringId(node.id)}
                      className={`text-left p-3 rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1C0E] ${
                        isActive
                          ? 'bg-[#8E1C0E] text-[#FBF8F1] border-[#8E1C0E]'
                          : 'bg-[#FBF8F1] text-[#1C1612] border-[#DED3C1] hover:border-[#8E1C0E]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">{node.name}</span>
                        <span className={isActive ? 'text-[#FBF8F1]/80' : 'text-[#6B5B4B]'}>
                          {node.group}
                        </span>
                      </div>
                      <div
                        className={`mt-1 text-xs ${
                          isActive ? 'text-[#FBF8F1]/85' : 'text-[#4A3B32]'
                        }`}
                      >
                        系于：{node.targetJoint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 bg-[#F2ECE0] border border-[#D8CBB8] rounded-xl p-5">
              <div className="text-sm text-[#3B3028]">
                掌握丝线规律后，前往戏台亲自执掌勾牌演绎！
              </div>
              <button
                type="button"
                onClick={onProceedToStage}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#8E1C0E] hover:bg-[#731409] text-[#FBF8F1] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>登台实操演绎</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

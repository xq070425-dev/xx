import React, { useMemo, useState } from 'react';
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

              {/* Exploded Diagram SVG */}
              <div className="my-4 w-full flex justify-center">
                <svg
                  viewBox="0 0 620 460"
                  className="w-full max-w-[620px] h-auto select-none"
                  role="img"
                  aria-label="提线木偶拆解拼装图"
                >
                  {/* Central vertical dashed axis */}
                  <line
                    x1={310}
                    y1={36}
                    x2={310}
                    y2={420}
                    stroke="#B9A68B"
                    strokeWidth={1.2}
                    strokeDasharray="4 4"
                  />

                  {/* Dashed assembly guide lines */}
                  {!isPartAssembled('arms') && (
                    <>
                      <line x1={182} y1={185} x2={255} y2={185} stroke="#9E896D" strokeWidth={1.2} strokeDasharray="4 3" />
                      <line x1={438} y1={185} x2={365} y2={185} stroke="#9E896D" strokeWidth={1.2} strokeDasharray="4 3" />
                    </>
                  )}
                  {!isPartAssembled('legs') && (
                    <>
                      <line x1={170} y1={315} x2={265} y2={285} stroke="#9E896D" strokeWidth={1.2} strokeDasharray="4 3" />
                    </>
                  )}
                  {!isPartAssembled('costume') && (
                    <line x1={445} y1={320} x2={360} y2={265} stroke="#9E896D" strokeWidth={1.2} strokeDasharray="4 3" />
                  )}

                  {/* Target Silhouette Slot on Center Axis */}
                  <g opacity={0.18} pointerEvents="none">
                    <circle cx={310} cy={112} r={28} fill="none" stroke="#6B5B4B" strokeDasharray="3 3" />
                    <rect x={268} y={154} width={84} height={116} rx={22} fill="none" stroke="#6B5B4B" strokeDasharray="3 3" />
                    <rect x={274} y={276} width={72} height={98} rx={8} fill="none" stroke="#6B5B4B" strokeDasharray="3 3" />
                  </g>

                  {/* PART 2: TORSO (中空竹编笼腹) */}
                  <g
                    onClick={() => togglePart('torso')}
                    className="cursor-pointer transition-transform duration-300"
                    transform={
                      isPartAssembled('torso')
                        ? 'translate(0, 0)'
                        : 'translate(0, 8)'
                    }
                  >
                    {/* Inner orange tunic / bamboo cage */}
                    <path
                      d="M 272 158 Q 310 144 348 158 L 352 252 Q 310 272 268 252 Z"
                      fill="#E89E3C"
                      stroke={activePartId === 'torso' ? '#8E1C0E' : '#1C1612'}
                      strokeWidth={activePartId === 'torso' ? 2.6 : 1.6}
                    />
                    {/* Bamboo weave lattice lines */}
                    <path
                      d="M 278 175 L 342 175 M 275 198 L 345 198 M 273 222 L 347 222 M 292 155 L 288 258 M 310 152 L 310 262 M 328 155 L 332 258"
                      stroke="#A15D16"
                      strokeWidth={1}
                      opacity={0.55}
                    />
                    {/* Blue inner vest flaps */}
                    <path d="M 272 158 L 296 164 L 292 222 L 266 210 Z" fill="#4B9CD3" stroke="#1C1612" strokeWidth={1.3} />
                    <path d="M 348 158 L 324 164 L 328 222 L 354 210 Z" fill="#4B9CD3" stroke="#1C1612" strokeWidth={1.3} />
                    {/* Assembly pin dots */}
                    <circle cx={278} cy={168} r={3} fill="#FBF8F1" />
                    <circle cx={342} cy={168} r={3} fill="#FBF8F1" />
                    <circle cx={310} cy={248} r={3} fill="#FBF8F1" />
                    <text x={310} y={272} textAnchor="middle" className="text-[11px] fill-[#4A3B32] font-medium">
                      竹编笼腹躯干
                    </text>
                  </g>

                  {/* PART 4: LEGS & BOOTS */}
                  <g
                    onClick={() => togglePart('legs')}
                    className="cursor-pointer transition-transform duration-300"
                    transform={
                      isPartAssembled('legs')
                        ? 'translate(0, 0)'
                        : 'translate(-155, 18)'
                    }
                  >
                    {/* Left Leg */}
                    <rect
                      x={282}
                      y={266}
                      width={22}
                      height={48}
                      rx={6}
                      fill={
                        role.id === 'wukong'
                          ? '#D99344'
                          : role.id === 'wenchou'
                            ? '#FBF8F1'
                            : effectiveRobeColor
                      }
                      stroke={activePartId === 'legs' ? '#8E1C0E' : '#1C1612'}
                      strokeWidth={1.6}
                    />
                    <path
                      d="M 281 314 L 305 314 L 306 364 L 278 364 Z"
                      fill={role.id === 'wukong' ? '#D99344' : '#1F1916'}
                      stroke="#1C1612"
                      strokeWidth={1.5}
                    />
                    <path
                      d="M 277 362 Q 292 368 307 362 L 307 368 Q 292 373 277 368 Z"
                      fill={role.id === 'wukong' ? '#D99344' : '#FBF8F1'}
                      stroke="#1C1612"
                      strokeWidth={1.2}
                    />
                    {/* Right Leg */}
                    <rect
                      x={316}
                      y={266}
                      width={22}
                      height={48}
                      rx={6}
                      fill={
                        role.id === 'wukong'
                          ? '#D99344'
                          : role.id === 'wenchou'
                            ? '#FBF8F1'
                            : effectiveRobeColor
                      }
                      stroke={activePartId === 'legs' ? '#8E1C0E' : '#1C1612'}
                      strokeWidth={1.6}
                    />
                    <path
                      d="M 315 314 L 339 314 L 342 364 L 314 364 Z"
                      fill={role.id === 'wukong' ? '#D99344' : '#1F1916'}
                      stroke="#1C1612"
                      strokeWidth={1.5}
                    />
                    <path
                      d="M 313 362 Q 328 368 343 362 L 343 368 Q 328 373 313 368 Z"
                      fill={role.id === 'wukong' ? '#D99344' : '#FBF8F1'}
                      stroke="#1C1612"
                      strokeWidth={1.2}
                    />
                    <circle cx={293} cy={274} r={2.8} fill="#FBF8F1" />
                    <circle cx={327} cy={274} r={2.8} fill="#FBF8F1" />
                    {!isPartAssembled('legs') && (
                      <text x={310} y={392} textAnchor="middle" className="text-[11px] fill-[#4A3B32] font-medium">
                        {role.id === 'wukong' ? '猴王四肢与尾节' : '木节双腿与朝靴'}
                      </text>
                    )}
                  </g>

                  {/* PART 3: ARMS & WIDE SLEEVES */}
                  <g
                    onClick={() => togglePart('arms')}
                    className="cursor-pointer transition-transform duration-300"
                  >
                    {/* Left Arm */}
                    <g
                      transform={
                        isPartAssembled('arms')
                          ? 'translate(0, 0)'
                          : 'translate(-118, 12)'
                      }
                    >
                      <path
                        d="M 272 162 L 210 176 L 216 212 L 274 196 Z"
                        fill={role.id === 'wukong' ? '#D99344' : role.id === 'zhongkui' ? '#C82D24' : '#4B9CD3'}
                        stroke={activePartId === 'arms' ? '#8E1C0E' : '#1C1612'}
                        strokeWidth={1.6}
                      />
                      <rect
                        x={168}
                        y={182}
                        width={44}
                        height={22}
                        rx={8}
                        fill={role.id === 'wukong' ? '#D99344' : role.id === 'zhongkui' ? '#C82D24' : '#4B9CD3'}
                        stroke="#1C1612"
                        strokeWidth={1.5}
                      />
                      <path
                        d="M 168 186 L 154 188 Q 148 193 154 199 L 168 201 Z"
                        fill={role.id === 'wukong' ? '#D99344' : '#F6D8BE'}
                        stroke="#1C1612"
                        strokeWidth={1.4}
                      />
                      <circle cx={264} cy={176} r={2.8} fill="#FBF8F1" />
                      <circle cx={214} cy={193} r={2.8} fill="#FBF8F1" />
                    </g>

                    {/* Right Arm */}
                    <g
                      transform={
                        isPartAssembled('arms')
                          ? 'translate(0, 0)'
                          : 'translate(118, 12)'
                      }
                    >
                      <path
                        d="M 348 162 L 410 176 L 404 212 L 346 196 Z"
                        fill={role.id === 'wukong' ? '#D99344' : role.id === 'zhongkui' ? '#C82D24' : '#4B9CD3'}
                        stroke={activePartId === 'arms' ? '#8E1C0E' : '#1C1612'}
                        strokeWidth={1.6}
                      />
                      <rect
                        x={408}
                        y={182}
                        width={44}
                        height={22}
                        rx={8}
                        fill={role.id === 'wukong' ? '#D99344' : role.id === 'zhongkui' ? '#C82D24' : '#4B9CD3'}
                        stroke="#1C1612"
                        strokeWidth={1.5}
                      />
                      <path
                        d="M 452 186 L 466 188 Q 472 193 466 199 L 452 201 Z"
                        fill={role.id === 'wukong' ? '#D99344' : '#F6D8BE'}
                        stroke="#1C1612"
                        strokeWidth={1.4}
                      />
                      <circle cx={356} cy={176} r={2.8} fill="#FBF8F1" />
                      <circle cx={406} cy={193} r={2.8} fill="#FBF8F1" />
                    </g>
                    {!isPartAssembled('arms') && (
                      <>
                        <text x={115} y={232} textAnchor="middle" className="text-[11px] fill-[#4A3B32] font-medium">
                          左袖与护腕
                        </text>
                        <text x={505} y={232} textAnchor="middle" className="text-[11px] fill-[#4A3B32] font-medium">
                          右袖与护腕
                        </text>
                      </>
                    )}
                  </g>

                  {/* PART 5: OUTER COSTUME ROBE, BELT & PROP */}
                  <g
                    onClick={() => togglePart('costume')}
                    className="cursor-pointer transition-all duration-300"
                    transform={
                      isPartAssembled('costume')
                        ? 'translate(0, 0)'
                        : 'translate(182, 58) scale(0.86)'
                    }
                    style={{ transformOrigin: '310px 250px' }}
                  >
                    {role.id === 'wukong' ? (
                      <>
                        {/* Wukong red battle skirt + belt + golden staff */}
                        <path
                          d="M 272 222 L 348 222 L 358 270 L 325 276 L 295 276 L 262 270 Z"
                          fill="#E33B3B"
                          stroke={activePartId === 'costume' ? '#D9A441' : '#1C1612'}
                          strokeWidth={2}
                        />
                        <rect x={270} y={216} width={80} height={12} fill="#1C1612" />
                        {showProp && (
                          <g transform={isPartAssembled('costume') ? 'translate(466, 190) rotate(12)' : 'translate(310, 345) rotate(90)'}>
                            <rect x={-4} y={-54} width={8} height={108} rx={3} fill="#C8321C" stroke="#1C1612" strokeWidth={1.3} />
                            <rect x={-4.5} y={-54} width={9} height={14} rx={2} fill="#F3C63F" stroke="#1C1612" strokeWidth={1.2} />
                            <rect x={-4.5} y={40} width={9} height={14} rx={2} fill="#F3C63F" stroke="#1C1612" strokeWidth={1.2} />
                          </g>
                        )}
                      </>
                    ) : (
                      <>
                        {/* Standard Wide Robe Body & Sleeves */}
                        <path
                          d="M 270 154 Q 310 146 350 154 L 354 240 L 368 332 Q 310 344 252 332 L 266 240 Z"
                          fill={effectiveRobeColor}
                          stroke={activePartId === 'costume' ? '#D9A441' : '#1C1612'}
                          strokeWidth={activePartId === 'costume' ? 2.6 : 1.7}
                          opacity={0.96}
                        />
                        {isPartAssembled('costume') && (
                          <>
                            <path d="M 272 158 L 204 176 L 210 218 L 274 198 Z" fill={effectiveRobeColor} stroke="#1C1612" strokeWidth={1.6} />
                            <path d="M 348 158 L 416 176 L 410 218 L 346 198 Z" fill={effectiveRobeColor} stroke="#1C1612" strokeWidth={1.6} />
                          </>
                        )}
                        {role.id !== 'wenchou' && (
                          <>
                            <rect x={288} y={176} width={44} height={36} rx={3} fill="#1D4E89" stroke="#D9A441" strokeWidth={2.2} />
                            <circle cx={310} cy={191} r={9} fill="#F4C430" />
                            <path d="M 292 206 Q 310 196 328 206 L 328 210 L 292 210 Z" fill="#56B881" />
                            <path
                              d="M 255 306 Q 282 296 310 306 Q 338 296 365 306 L 367 331 Q 310 342 253 331 Z"
                              fill={role.id === 'zhongkui' ? '#D9E27B' : '#2F88B8'}
                              stroke="#1C1612"
                              strokeWidth={1.3}
                            />
                            <path
                              d="M 266 226 Q 310 240 354 226 L 355 236 Q 310 250 265 236 Z"
                              fill="#78522E"
                              stroke="#1C1612"
                              strokeWidth={1.4}
                            />
                          </>
                        )}
                        {role.id === 'wenchou' && (
                          <rect x={302} y={224} width={32} height={36} rx={6} fill="#D93B2B" stroke="#1C1612" strokeWidth={1.4} />
                        )}
                        {role.id === 'caishen' && (
                          <rect x={332} y={232} width={16} height={22} rx={2} fill="#D42F1E" stroke="#1C1612" strokeWidth={1.2} />
                        )}
                        {showProp && (
                          <g
                            transform={
                              isPartAssembled('costume')
                                ? 'translate(460, 188) rotate(-14)'
                                : 'translate(335, 368)'
                            }
                          >
                            <path
                              d="M 0 2 L -18 -26 A 30 30 0 0 1 18 -26 Z"
                              fill="#F4D37C"
                              stroke="#78350F"
                              strokeWidth={1.4}
                            />
                            <line x1={0} y1={2} x2={-8} y2={-24} stroke="#8C6526" strokeWidth={0.9} />
                            <line x1={0} y1={2} x2={0} y2={-26} stroke="#8C6526" strokeWidth={0.9} />
                            <line x1={0} y1={2} x2={8} y2={-24} stroke="#8C6526" strokeWidth={0.9} />
                          </g>
                        )}
                      </>
                    )}

                    {!isPartAssembled('costume') && (
                      <text x={310} y={398} textAnchor="middle" className="text-[12px] fill-[#4A3B32] font-medium">
                        {role.id === 'wukong' ? '红腰裙与金箍棒' : '戏袍补服与道具'}
                      </text>
                    )}
                  </g>

                  {/* PART 1: HEAD & HAT */}
                  <g
                    onClick={() => togglePart('head')}
                    className="cursor-pointer transition-transform duration-300"
                    transform={
                      isPartAssembled('head')
                        ? 'translate(0, 0)'
                        : 'translate(0, -46)'
                    }
                  >
                    {role.id === 'wukong' ? (
                      <>
                        <path d="M 284 114 Q 280 82 310 76 Q 340 82 336 114 Q 334 138 310 140 Q 286 138 284 114 Z" fill="#D99344" stroke="#1C1612" strokeWidth={1.7} />
                        <path d="M 290 104 Q 300 92 310 102 Q 320 92 330 104 Q 332 124 310 128 Q 288 124 290 104 Z" fill="#E33B3B" stroke="#1C1612" strokeWidth={1.3} />
                        <ellipse cx={310} cy={124} rx={15} ry={11} fill="#FBE5CC" />
                        <circle cx={301} cy={110} r={5} fill="#FACC15" stroke="#1C1612" strokeWidth={1.2} />
                        <circle cx={319} cy={110} r={5} fill="#FACC15" stroke="#1C1612" strokeWidth={1.2} />
                        <circle cx={301} cy={110} r={2.8} fill="#1C1612" />
                        <circle cx={319} cy={110} r={2.8} fill="#1C1612" />
                      </>
                    ) : (
                      <>
                        <ellipse cx={280} cy={112} rx={6} ry={9} fill="#F9DEC9" stroke="#1C1612" strokeWidth={1.4} />
                        <ellipse cx={340} cy={112} rx={6} ry={9} fill="#F9DEC9" stroke="#1C1612" strokeWidth={1.4} />
                        <ellipse
                          cx={310}
                          cy={110}
                          rx={27}
                          ry={28}
                          fill="#FCE5D2"
                          stroke={activePartId === 'head' ? '#8E1C0E' : '#1C1612'}
                          strokeWidth={activePartId === 'head' ? 2.5 : 1.7}
                        />
                        {role.id === 'zhongkui' ? (
                          <>
                            <path d="M 288 96 Q 300 104 310 92 Q 320 104 332 96 L 330 110 L 290 110 Z" fill="#C82D24" />
                            <circle cx={300} cy={108} r={4.5} fill="#FFF" stroke="#1C1612" strokeWidth={1.3} />
                            <circle cx={320} cy={108} r={4.5} fill="#FFF" stroke="#1C1612" strokeWidth={1.3} />
                            <circle cx={300} cy={108} r={2.4} fill="#1C1612" />
                            <circle cx={320} cy={108} r={2.4} fill="#1C1612" />
                            <path d="M 285 116 L 274 122 L 282 132 L 276 146 L 296 150 L 310 162 L 324 150 L 344 146 L 338 132 L 346 122 L 335 116 Z" fill="#1E1916" />
                            <path d="M 288 90 Q 262 82 270 64 Q 282 70 290 80 Z" fill="#F3C63F" stroke="#1C1612" strokeWidth={1.4} />
                            <path d="M 332 90 Q 358 82 350 64 Q 338 70 330 80 Z" fill="#F3C63F" stroke="#1C1612" strokeWidth={1.4} />
                            <path d="M 287 94 L 291 68 Q 310 60 329 68 L 333 94 Z" fill="#F3C63F" stroke="#1C1612" strokeWidth={1.6} />
                            <circle cx={310} cy={79} r={5} fill="#0EA5E9" stroke="#1C1612" strokeWidth={1.4} />
                          </>
                        ) : (
                          <>
                            <path d="M 292 100 Q 298 95 304 100" fill="none" stroke="#1C1612" strokeWidth={2.2} strokeLinecap="round" />
                            <path d="M 316 100 Q 322 95 328 100" fill="none" stroke="#1C1612" strokeWidth={2.2} strokeLinecap="round" />
                            <circle cx={298} cy={107} r={4} fill="#1C1612" />
                            <circle cx={322} cy={107} r={4} fill="#1C1612" />
                            <ellipse cx={310} cy={115} rx={6} ry={5} fill="#D4261A" stroke="#1C1612" strokeWidth={1.1} />
                            <path d="M 301 126 Q 310 133 319 126" fill="none" stroke="#1C1612" strokeWidth={1.8} strokeLinecap="round" />
                            {role.id === 'wenchou' ? (
                              <>
                                <path d="M 278 96 L 286 86 L 334 86 L 342 96 L 336 104 L 284 104 Z" fill="#368BC1" stroke="#1C1612" strokeWidth={1.4} />
                                <path d="M 290 90 L 296 64 Q 310 58 324 64 L 330 90 Z" fill="#368BC1" stroke="#1C1612" strokeWidth={1.5} />
                                <path d="M 292 88 Q 310 80 328 88" fill="none" stroke="#FBF8F1" strokeWidth={3} strokeLinecap="round" />
                              </>
                            ) : (
                              <>
                                <ellipse cx={270} cy={86} rx={16} ry={8.5} transform="rotate(-12 270 86)" fill="#D42F1E" stroke="#1C1612" strokeWidth={1.4} />
                                <ellipse cx={350} cy={86} rx={16} ry={8.5} transform="rotate(12 350 86)" fill="#D42F1E" stroke="#1C1612" strokeWidth={1.4} />
                                <path d="M 285 94 L 289 68 Q 310 60 331 68 L 335 94 Z" fill="#D42F1E" stroke="#1C1612" strokeWidth={1.6} />
                                <path d="M 283 94 Q 310 88 337 94" fill="none" stroke="#F4D37C" strokeWidth={4.5} strokeLinecap="round" />
                                <circle cx={310} cy={79} r={5} fill="#34D399" stroke="#F4D37C" strokeWidth={1.8} />
                              </>
                            )}
                          </>
                        )}
                      </>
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

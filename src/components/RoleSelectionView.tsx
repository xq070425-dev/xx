import React, { useState } from 'react';
import { ArrowRight, Info, Play } from 'lucide-react';
import { PUPPET_ROLES } from '../data/puppetData';
import { PuppetRole, PuppetRoleId } from '../types/puppet';
import { UploadedPuppetImage } from './UploadedPuppetImage';

interface RoleSelectionViewProps {
  selectedRoleId: PuppetRoleId;
  onSelectRole: (roleId: PuppetRoleId) => void;
  onProceedToCraft: () => void;
  onProceedToStage?: () => void;
}

const ALLOCATION_LABELS: {
  key: keyof PuppetRole['stringAllocation'];
  label: string;
  color: string;
}[] = [
  { key: 'headAndFace', label: '头面与眉眼', color: '#C8321C' },
  { key: 'shouldersAndArms', label: '肩臂承重', color: '#B58438' },
  { key: 'handsAndFingers', label: '手腕与指节', color: '#24587A' },
  { key: 'torsoAndWaist', label: '竹笼腰腹', color: '#6D4C3D' },
  { key: 'legsAndFeet', label: '膝足台步', color: '#3E7B5A' },
  { key: 'propsAndTricks', label: '机关与道具', color: '#7C3AED' },
];

export const RoleSelectionView: React.FC<RoleSelectionViewProps> = ({
  selectedRoleId,
  onSelectRole,
  onProceedToCraft,
  onProceedToStage,
}) => {
  const role = PUPPET_ROLES.find((r) => r.id === selectedRoleId) ?? PUPPET_ROLES[0];
  const [activeHotspotId, setActiveHotspotId] = useState<string>(role.hotspots[0].id);

  const activeHotspot =
    role.hotspots.find((h) => h.id === activeHotspotId) ?? role.hotspots[0];

  const handleRoleSwitch = (id: PuppetRoleId) => {
    onSelectRole(id);
    const nextRole = PUPPET_ROLES.find((r) => r.id === id);
    if (nextRole) {
      setActiveHotspotId(nextRole.hotspots[0].id);
    }
  };

  const selectedIndex = PUPPET_ROLES.findIndex((r) => r.id === role.id);

  return (
    <div className="w-full">
      {/* HERO LINEUP CANVAS — Framed by Min-Nan Red-Brick & Parchment Backdrop */}
      <section className="relative w-full bg-[#F6EFE2] overflow-hidden border-b-4 border-[#8C6526]/60">
        <img
          src="/assets/aistudio/1_3770ace8.jpg"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />

        <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-14 pt-8 pb-12">
          {/* Top Row: Left Calligraphic Emblem + Vertical Character Essay Annotation */}
          <div className="flex flex-col lg:flex-row items-start justify-between gap-8 min-h-[170px]">
            {/* Left Vertical Emblem ("木偶录 · 一偶一角") */}
            <div className="flex items-start gap-4 shrink-0">
              <div className="relative flex flex-col items-center">
                <div className="flex items-center gap-2.5">
                  <span
                    className="text-[11px] tracking-[0.25em] text-[#19110D] border border-[#19110D]/55 rounded-full px-1 py-2 leading-none"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    泉州嘉礼
                  </span>
                  <h1
                    className="font-calligraphy text-5xl sm:text-6xl text-[#19110D] leading-none tracking-wider select-none"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    木偶录
                  </h1>
                  <span
                    className="text-[11px] tracking-[0.25em] text-[#19110D] border border-[#19110D]/55 rounded-full px-1 py-2 leading-none"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    匠心悬丝
                  </span>
                </div>
                <div className="mt-2 pt-1.5 border-t border-[#19110D]/50 text-xs font-editorial font-semibold tracking-widest text-[#19110D]">
                  【一偶一角】
                </div>
              </div>

              {/* Vertical Editorial Callout for Active Character */}
              <div className="hidden sm:flex items-start gap-4 pl-6 border-l border-[#19110D]/25">
                <div
                  className="text-sm font-editorial font-bold text-[#8E1C0E] tracking-widest h-[185px]"
                  style={{ writingMode: 'vertical-rl' }}
                >
                  {role.eraTag}
                </div>
                <div
                  className="font-editorial text-xl font-extrabold text-[#19110D] tracking-widest h-[185px]"
                  style={{ writingMode: 'vertical-rl' }}
                >
                  {role.title}
                </div>
                <div className="flex gap-3 h-[185px]">
                  {role.verticalNotes.map((line, i) => (
                    <p
                      key={i}
                      className="text-[15px] text-[#19110D] font-bold leading-relaxed tracking-wider"
                      style={{ writingMode: 'vertical-rl' }}
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {/* Top-Right Quick Action & Role Indicator */}
            <div className="flex flex-col sm:items-end gap-2.5 self-stretch sm:self-auto">
              <div className="text-xs text-[#4A3B32] font-medium tracking-wider">
                点击下方任意木偶尊像切换选角 · 共四尊经典角色
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onProceedToCraft}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#19110D] hover:bg-[#2F211B] text-[#FBF8F1] text-xs font-semibold rounded border border-[#19110D] transition-colors"
                >
                  <span>拆解「{role.title}」</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {onProceedToStage && (
                  <button
                    type="button"
                    onClick={onProceedToStage}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#FBF8F1]/95 hover:bg-white text-[#8E1C0E] text-xs font-semibold rounded border border-[#8E1C0E]/35 shadow-sm transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>直接登台演绎</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Horizontal 4-Character Lineup Stage */}
          <div className="mt-6 lg:mt-4 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-start">
            {PUPPET_ROLES.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleRoleSwitch(item.id)}
                  aria-pressed={isSelected}
                  className={`group relative flex flex-col items-center text-center focus-visible:outline-none rounded-xl pt-3 pb-2 transition-opacity duration-200 ${
                    isSelected ? 'opacity-100' : 'opacity-92 hover:opacity-100'
                  }`}
                >
                  {/* Vertical Dotted Pointer Above Selected Role */}
                  <div className="h-7 flex flex-col items-center justify-end mb-1 shrink-0">
                    {isSelected && (
                      <>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#19110D] ring-2 ring-[#FBF8F1]" />
                        <span className="w-[1.5px] h-5 border-l-2 border-dotted border-[#19110D]" />
                      </>
                    )}
                  </div>

                  {/* Uniform Puppet Container (identical size & standing baseline; scales up from bottom when selected) */}
                  <div
                    className={`relative z-10 w-full max-w-[270px] h-[280px] sm:h-[305px] flex items-end justify-center shrink-0 origin-bottom transition-transform duration-200 ease-out ${
                      isSelected ? 'scale-[1.09]' : 'group-hover:scale-[1.03]'
                    }`}
                  >
                    {isSelected && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 220 120"
                        className="absolute -top-6 inset-x-0 w-full h-24 pointer-events-none z-20"
                      >
                        <rect x="62" y="4" width="96" height="7" rx="3" fill="#5C3A1B" stroke="#2D1A0B" strokeWidth="1.2" />
                        <line x1="110" y1="11" x2="110" y2="54" stroke="#6B4F35" strokeWidth="1.3" opacity="0.85" />
                        <line x1="78" y1="11" x2="54" y2="112" stroke="#6B4F35" strokeWidth="1.1" opacity="0.75" />
                        <line x1="142" y1="11" x2="166" y2="112" stroke="#6B4F35" strokeWidth="1.1" opacity="0.75" />
                      </svg>
                    )}
                    <UploadedPuppetImage
                      roleId={item.id}
                      alt={`${item.title} 提线木偶`}
                      className="w-full h-full object-contain object-bottom select-none"
                    />
                  </div>

                  {/* 3D Isometric Glowing Red-White Pedestal (identical position across all 4) */}
                  <div className="relative -mt-6 w-[160px] sm:w-[180px] h-[68px] pointer-events-none shrink-0">
                    <svg viewBox="0 0 180 78" className="w-full h-full drop-shadow-md">
                      <defs>
                        <linearGradient id={`ped-top-${item.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={isSelected ? '#FFF4DF' : '#FCD9CD'} />
                          <stop offset="100%" stopColor={isSelected ? '#F5A68C' : '#EE7A64'} />
                        </linearGradient>
                        <linearGradient id={`ped-left-${item.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={isSelected ? '#F9735B' : '#E34631'} />
                          <stop offset="100%" stopColor="#B82213" />
                        </linearGradient>
                        <linearGradient id={`ped-right-${item.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={isSelected ? '#FDE4DC' : '#F49D8B'} />
                          <stop offset="100%" stopColor="#C8301D" />
                        </linearGradient>
                      </defs>
                      <polygon
                        points="90,4 166,24 90,44 14,24"
                        fill={`url(#ped-top-${item.id})`}
                        stroke={isSelected ? '#FBF8F1' : 'rgba(255,255,255,0.45)'}
                        strokeWidth={isSelected ? 2 : 1}
                      />
                      <polygon
                        points="14,24 90,44 90,74 14,54"
                        fill={`url(#ped-left-${item.id})`}
                      />
                      <polygon
                        points="90,44 166,24 166,54 90,74"
                        fill={`url(#ped-right-${item.id})`}
                      />
                    </svg>
                  </div>

                  {/* Fixed-height Vertical Chinese Name + Vertical Romanized Name beneath Pedestal */}
                  <div className="mt-2 flex items-start justify-center gap-1.5 h-[126px] shrink-0">
                    <span
                      className={`font-calligraphy text-2xl sm:text-[26px] tracking-widest leading-none ${
                        isSelected ? 'text-[#19110D]' : 'text-[#28140E]'
                      }`}
                      style={{ writingMode: 'vertical-rl' }}
                    >
                      {item.title}
                    </span>
                    <span
                      className="font-mono-tabular text-[9px] tracking-[0.18em] text-[#19110D]/80 uppercase pt-0.5"
                      style={{ writingMode: 'vertical-rl' }}
                    >
                      {item.romanizedName}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* LOWER DOSSIER & STRING DATA VISUALIZATION ON ARCHIVAL PAPER */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Selected Role Detail & Anatomical Hotspots */}
          <div className="lg:col-span-6 bg-[#FFFDF9] border border-[#DED3C1] rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#6B5B4B]">
                <span>{role.hangdang}</span>
                <span className="font-mono-tabular">
                  偶高 {role.heightCm} cm · 重 {role.weightGrams} g · 悬丝 {role.stringCount} 条
                </span>
              </div>

              <h2 className="mt-2 font-editorial text-2xl font-bold text-[#1C1612]">
                {role.title} · 工艺构造解析
              </h2>
              <p className="mt-2.5 text-sm text-[#3B3028] leading-relaxed">
                {role.summary}
              </p>

              <div className="mt-4 pt-4 border-t border-[#EAE0D0] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs text-[#6B5B4B] block">唱腔与伴奏特征</span>
                  <span className="mt-0.5 font-medium text-[#1C1612] block">{role.vocalStyle}</span>
                </div>
                <div>
                  <span className="text-xs text-[#6B5B4B] block">经典剧目</span>
                  <span className="mt-0.5 font-medium text-[#1C1612] block">
                    {role.repertoire.join(' · ')}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Anatomical Parts Selector */}
            <div className="mt-6 pt-5 border-t border-[#EAE0D0]">
              <div className="text-xs font-medium text-[#6B5B4B] mb-2.5">
                点选部位查看材料与制作绝活
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {role.hotspots.map((spot, idx) => {
                  const active = spot.id === activeHotspot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setActiveHotspotId(spot.id)}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium text-left transition-colors ${
                        active
                          ? 'bg-[#8E1C0E] text-[#FBF8F1] border-[#8E1C0E]'
                          : 'bg-[#F5EFE2] text-[#2F2418] border-[#D8CBB8] hover:border-[#8E1C0E]'
                      }`}
                    >
                      <span className="font-mono-tabular opacity-75 mr-1">0{idx + 1}</span>
                      <span className="truncate">{spot.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 bg-[#F5EFE2] border border-[#D8CBB8] rounded-lg p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-editorial text-sm font-bold text-[#1C1612]">
                    <Info className="w-4 h-4 text-[#8E1C0E]" />
                    <span>{activeHotspot.label}</span>
                  </span>
                  <span className="text-xs text-[#6B5B4B]">{activeHotspot.material}</span>
                </div>
                <p className="mt-1.5 text-sm text-[#4A3B32]">{activeHotspot.craftNote}</p>
              </div>
            </div>
          </div>

          {/* Right: String Allocation Data Visualization + Next Step CTA */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="bg-[#FFFDF9] border border-[#DED3C1] rounded-xl p-6 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-lg font-bold text-[#1C1612]">
                  「{role.title}」悬丝部位分布图谱
                </h3>
                <span className="text-xs font-mono-tabular font-semibold text-[#8E1C0E]">
                  合计 {role.stringCount} 条丝线
                </span>
              </div>

              <div className="mt-4 h-4 w-full rounded-md overflow-hidden flex bg-[#EDE4D3]">
                {ALLOCATION_LABELS.map((cat) => {
                  const val = role.stringAllocation[cat.key];
                  const pct = (val / role.stringCount) * 100;
                  return (
                    <div
                      key={cat.key}
                      style={{ width: `${pct}%`, backgroundColor: cat.color }}
                      title={`${cat.label}: ${val}条`}
                      className="h-full transition-all duration-300 border-r border-[#FBF8F1]/40 last:border-r-0"
                    />
                  );
                })}
              </div>

              <div className="mt-5 space-y-3.5">
                {ALLOCATION_LABELS.map((cat) => {
                  const count = role.stringAllocation[cat.key];
                  const pct = Math.round((count / role.stringCount) * 100);
                  return (
                    <div key={cat.key} className="grid grid-cols-12 items-center gap-3 text-xs sm:text-sm">
                      <div className="col-span-4 flex items-center gap-2 text-[#2F2418]">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="truncate">{cat.label}</span>
                      </div>
                      <div className="col-span-6 h-2.5 bg-[#EDE4D3] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${(count / 8) * 100}%`,
                            backgroundColor: cat.color,
                          }}
                        />
                      </div>
                      <div className="col-span-2 text-right font-mono-tabular text-[#1C1612] font-semibold">
                        {count}条 <span className="text-[#6B5B4B] font-normal">({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#F2ECE0] border border-[#D8CBB8] rounded-xl p-5">
              <div className="text-sm text-[#3B3028]">
                已选定 <strong className="text-[#8E1C0E]">{role.title}</strong>，前往工坊拆解构造并学习穿线
              </div>
              <button
                type="button"
                onClick={onProceedToCraft}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#8E1C0E] hover:bg-[#731409] text-[#FBF8F1] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>进入工艺解密</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

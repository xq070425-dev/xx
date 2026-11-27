import React, { useRef } from 'react';
import { ArrowRight, CheckCircle2, Compass, Layers, Play, Users } from 'lucide-react';
import { HERITAGE_METRICS } from '../data/puppetData';
import { NavSection } from '../types/puppet';

interface HeroBriefingViewProps {
  onNavigate: (section: NavSection) => void;
  completedSections: Record<NavSection, boolean>;
}

export const HeroBriefingView: React.FC<HeroBriefingViewProps> = ({
  onNavigate,
  completedSections,
}) => {
  const missionRef = useRef<HTMLElement>(null);

  const handleJoinTroupe = () => {
    missionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const missionChapters: {
    id: NavSection;
    index: string;
    title: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'roles',
      index: '01',
      title: '认识生旦净末丑木偶行当',
      desc: '对比五大行当悬丝配置、身高配重与代表剧目，选定传习角色。',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'craft',
      index: '02',
      title: '拆解造偶工艺与勾牌悬丝',
      desc: '按传统顺序拼装偶头、竹编笼腹、四肢与吉庆戏服，解析三十六丝牵引路径。',
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: 'stage',
      index: '03',
      title: '执掌勾牌登台演绎嘉礼戏',
      desc: '实时拖拽勾牌与调节提线滑杆，驱动木偶行步、拜年、摇扇并伴奏南音锣鼓。',
      icon: <Play className="w-4 h-4" />,
    },
    {
      id: 'heritage',
      index: '04',
      title: '溯源泉州嘉礼戏千年脉络',
      desc: '浏览自秦汉入闽至列入世界非遗保护名册的时间轴与七百古本剧目分布。',
      icon: <Compass className="w-4 h-4" />,
    },
  ];

  return (
    <div className="w-full">
      {/* Screen 1 Inspiration: Vermilion Lacquer Exhibition Hero */}
      <section className="relative w-full min-h-[78vh] vermilion-lacquer text-[#1C1612] flex flex-col items-center justify-center px-6 py-16 overflow-hidden">
        {/* Subtle Min-Nan architectural & puppet line-art backdrop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 680"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-[0.14]"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Swallowtail Min-Nan Rooflines */}
          <path
            d="M 40 520 Q 190 470 340 510 L 580 510 Q 740 460 910 515 L 1160 500"
            fill="none"
            stroke="#FBF8F1"
            strokeWidth="2"
          />
          <path
            d="M 120 480 Q 220 430 330 465 M 820 468 Q 950 418 1090 462"
            fill="none"
            stroke="#FBF8F1"
            strokeWidth="1.5"
          />
          {/* Giant Puppet Silhouette & Control Strings */}
          <g transform="translate(600, 320)" stroke="#FBF8F1" fill="none" strokeWidth="1.6">
            <line x1="-80" y1="-280" x2="-40" y2="-110" strokeDasharray="4 4" />
            <line x1="0" y1="-290" x2="0" y2="-155" strokeDasharray="4 4" />
            <line x1="80" y1="-280" x2="40" y2="-110" strokeDasharray="4 4" />
            <line x1="-130" y1="-260" x2="-155" y2="-15" strokeDasharray="4 4" />
            <line x1="130" y1="-260" x2="155" y2="-15" strokeDasharray="4 4" />
            {/* Stylized Outline of Puppet Hat & Wide Sleeves */}
            <circle cx="0" cy="-110" r="38" />
            <ellipse cx="-60" cy="-140" rx="26" ry="12" transform="rotate(-14 -60 -140)" />
            <ellipse cx="60" cy="-140" rx="26" ry="12" transform="rotate(14 60 -140)" />
            <path d="M -50 -62 L -165 -20 L -152 30 L -42 2 L -46 115 L 46 115 L 42 2 L 152 30 L 165 -20 L 50 -62 Z" />
            <path d="M -32 115 L -36 200 M 32 115 L 36 200" />
          </g>
        </svg>

        <div className="relative z-10 max-w-3xl mx-auto text-center flex flex-col items-center">
          <p className="text-xs sm:text-sm tracking-[0.28em] text-[#FBF8F1]/90 font-medium mb-4">
            国家级非物质文化遗产 · 泉州嘉礼戏信息可视化
          </p>

          <h1 className="font-calligraphy text-6xl sm:text-7xl md:text-8xl text-[#19110D] leading-none tracking-wider drop-shadow-[0_2px_0_rgba(251,248,241,0.22)]">
            指尖悬丝
          </h1>

          <p className="mt-5 font-editorial text-lg sm:text-xl text-[#19110D]/90 font-semibold tracking-wide max-w-xl text-balance">
            解密泉州提线木偶非遗技艺——选角、造偶与戏台交互设计
          </p>

          {/* Framed CTA matching reference screenshot 1 */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={handleJoinTroupe}
              className="group relative inline-flex items-center gap-3 px-9 py-3.5 bg-[#D93D26]/40 hover:bg-[#19110D] text-[#19110D] hover:text-[#FBF8F1] border-2 border-[#19110D] transition-all duration-200 font-editorial text-base font-semibold tracking-widest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBF8F1]"
            >
              <span>加入戏班</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('stage')}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#FBF8F1] border border-[#FBF8F1]/60 hover:bg-[#FBF8F1]/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBF8F1]"
            >
              <span>直入戏台试演</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quantitative Heritage Metrics Strip */}
      <section className="w-full bg-[#F2ECE0] border-y border-[#D8CBB8]">
        <div className="max-w-[1280px] mx-auto px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {HERITAGE_METRICS.map((metric) => (
            <div key={metric.label} className="flex flex-col border-r last:border-r-0 border-[#D8CBB8]/70 pr-4">
              <span className="text-xs font-medium text-[#6B5B4B] tracking-wide">{metric.label}</span>
              <span className="mt-1 font-editorial text-2xl sm:text-3xl font-bold text-[#8E1C0E] tabular-nums">
                {metric.value}
              </span>
              <span className="mt-0.5 text-xs text-[#4A3B32]">{metric.unit}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Screen 2 Inspiration: Heritage Workshop Mission Briefing */}
      <section
        ref={missionRef}
        className="relative w-full vermilion-lacquer text-[#19110D] px-6 py-16 sm:py-20 border-b border-[#8E1C0E]"
      >
        <div className="max-w-[1120px] mx-auto">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs tracking-[0.22em] text-[#FBF8F1]/90 uppercase">
              Heritage Workshop Mission
            </p>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-bold text-[#19110D] text-balance">
              · 百年木偶工坊传承任务 ·
            </h2>
            <p className="mt-3 text-base text-[#19110D]/90 leading-relaxed">
              承老艺人殷切嘱托，踏入泉州百年嘉礼木偶工坊。依次完成选角、造偶、控丝与溯源，体悟“十六至三十六丝”牵动乾坤的非遗绝学。
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
            {missionChapters.map((chapter) => {
              const isDone = completedSections[chapter.id];
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => onNavigate(chapter.id)}
                  className="text-left bg-[#FBF8F1] hover:bg-[#FFFDF9] p-6 rounded-lg border border-[#19110D]/20 shadow-sm hover:shadow-md transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19110D]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tabular text-sm font-bold text-[#8E1C0E]">
                        {chapter.index}.
                      </span>
                      <span className="text-[#8E1C0E]">{chapter.icon}</span>
                      <h3 className="font-editorial text-lg font-bold text-[#1C1612] group-hover:text-[#8E1C0E] transition-colors">
                        {chapter.title}
                      </h3>
                    </div>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#166534] shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>已研习</span>
                      </span>
                    ) : (
                      <ArrowRight className="w-4 h-4 text-[#6B5B4B] group-hover:translate-x-1 group-hover:text-[#8E1C0E] transition-all shrink-0" />
                    )}
                  </div>
                  <p className="mt-2.5 text-sm text-[#4A3B32] leading-relaxed pl-7">
                    {chapter.desc}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate('roles')}
              className="inline-flex items-center gap-3 px-10 py-3.5 bg-[#19110D] hover:bg-[#2F211B] text-[#FBF8F1] border border-[#19110D] transition-colors font-editorial text-base font-semibold tracking-widest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBF8F1]"
            >
              <span>进入工坊 · 开启选角</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

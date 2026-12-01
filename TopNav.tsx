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
      {/* Screen 1: Min-Nan Parchment Puppeteer Hero */}
      <section className="relative w-full min-h-[78vh] bg-[#F8F1E4] text-[#1C1612] flex items-center px-6 py-16 overflow-hidden border-b border-[#D8CBB8]">
        <img
          src="/assets/aistudio/image_dd30fa64.png"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />

        <div className="relative z-10 w-full max-w-[1260px] mx-auto sm:px-6 lg:px-14">
          <div className="max-w-[460px] mx-auto md:ml-36 lg:ml-40 xl:ml-48 md:mr-0 text-center md:text-left flex flex-col items-center md:items-start bg-[#F8F1E4]/80 md:bg-transparent backdrop-blur-[2px] md:backdrop-blur-none rounded-2xl p-6 sm:p-8 md:p-0">
            <p className="text-xs sm:text-sm tracking-[0.28em] text-[#8E1C0E] font-semibold mb-4">
              国家级非物质文化遗产 · 泉州嘉礼戏信息可视化
            </p>

            <h1 className="font-calligraphy text-6xl sm:text-7xl md:text-8xl text-[#19110D] leading-none tracking-wider">
              指尖悬丝
            </h1>

            <p className="mt-5 font-editorial text-lg sm:text-xl text-[#3B3028] font-semibold tracking-wide max-w-lg text-balance">
              解密泉州提线木偶非遗技艺——选角、造偶与戏台交互设计
            </p>

            {/* Framed CTA */}
            <div className="mt-9 flex flex-wrap items-center justify-center md:justify-start gap-4">
              <button
                type="button"
                onClick={handleJoinTroupe}
                className="group relative inline-flex items-center gap-3 px-9 py-3.5 bg-[#8E1C0E] hover:bg-[#731409] text-[#FBF8F1] border-2 border-[#8E1C0E] transition-all duration-200 font-editorial text-base font-semibold tracking-widest shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1C0E]"
              >
                <span>加入戏班</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('stage')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#8E1C0E] bg-[#FBF8F1]/90 hover:bg-white border border-[#8E1C0E]/50 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1C0E]"
              >
                <span>直入戏台试演</span>
              </button>
            </div>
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

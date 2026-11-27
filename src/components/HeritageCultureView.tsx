import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { HERITAGE_TIMELINE, REPERTOIRE_CATEGORIES } from '../data/puppetData';

interface HeritageCultureViewProps {
  onExploreStage: () => void;
}

const REGIONAL_COMPARISON = [
  {
    tradition: '泉州提线木偶（嘉礼戏）',
    strings: '16–36 条蚕丝/尼龙线',
    torso: '中空竹篾编织「笼腹」',
    music: '独有【傀儡调】与泉州南音',
    highlight: '线数最繁密，指尖可演绎斟酒、拔剑、开扇等细微绝技',
  },
  {
    tradition: '晋江布袋木偶（掌中戏）',
    strings: '无悬丝 · 五指直接套入偶衣',
    torso: '布身内空，食指撑头',
    music: '南曲 / 笼吹',
    highlight: '短打武戏迅捷凌厉，擅长飞抛木偶与腾空翻滚',
  },
  {
    tradition: '广东高州木偶（杖头）',
    strings: '单根木杖撑头 + 两根铁签控手',
    torso: '硬木肩架外披戏袍',
    music: '粤剧梆黄腔',
    highlight: '造型高大醒目，擅长广府大戏与甩发喷火特技',
  },
  {
    tradition: '陕西华阴皮影戏',
    strings: '三根竹签平推影偶关节',
    torso: '牛皮镂空雕刻敷彩',
    music: '华阴老腔 / 碗碗腔',
    highlight: '灯光透影映于白布亮子，平面剪影感极强',
  },
];

export const HeritageCultureView: React.FC<HeritageCultureViewProps> = ({
  onExploreStage,
}) => {
  const [activeTimelineIndex, setActiveTimelineIndex] = useState<number>(3);
  const [selectedCategory, setSelectedCategory] = useState<string>(REPERTOIRE_CATEGORIES[0].name);

  const activeTimeline = HERITAGE_TIMELINE[activeTimelineIndex];

  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-10">
      {/* Editorial Header */}
      <div className="pb-6 border-b border-[#DED3C1] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#6B5B4B] tracking-wide">
            <span>第四幕 · 文化溯源</span>
            <span aria-hidden="true">/</span>
            <span>历史流变、剧目分布与地域流派对比</span>
          </div>
          <h1 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-bold text-[#1C1612]">
            千年“嘉礼戏”文化脉络与信息图谱
          </h1>
        </div>

        <button
          type="button"
          onClick={onExploreStage}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#8E1C0E] hover:bg-[#731409] text-[#FBF8F1] text-xs sm:text-sm font-semibold rounded-lg transition-colors self-start md:self-auto"
        >
          <span>返回戏台体验演绎</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Section 1: Interactive Dynastic Timeline */}
      <div className="bg-[#FFFDF9] border border-[#DED3C1] rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-[#EAE0D0]">
          <h2 className="font-editorial text-xl font-bold text-[#1C1612]">
            一、由汉入闽两千年传承时间轴
          </h2>
          <span className="text-xs text-[#6B5B4B]">点击朝代节点阅读史料与里程碑</span>
        </div>

        {/* Interactive Horizontal Node Rail */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {HERITAGE_TIMELINE.map((item, idx) => {
            const isSelected = idx === activeTimelineIndex;
            return (
              <button
                key={item.dynasty}
                type="button"
                onClick={() => setActiveTimelineIndex(idx)}
                className={`text-left p-3.5 rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1C0E] ${
                  isSelected
                    ? 'bg-[#8E1C0E] text-[#FBF8F1] border-[#8E1C0E]'
                    : 'bg-[#FBF8F1] text-[#1C1612] border-[#DED3C1] hover:border-[#8E1C0E]'
                }`}
              >
                <div className="font-mono-tabular text-[11px] opacity-80">0{idx + 1}</div>
                <div className="mt-1 font-editorial font-bold text-sm">{item.dynasty}</div>
                <div
                  className={`mt-1 text-[11px] truncate ${
                    isSelected ? 'text-[#FBF8F1]/85' : 'text-[#6B5B4B]'
                  }`}
                >
                  {item.milestoneStat}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Era Essay Card */}
        <div className="mt-6 bg-[#F5EFE2] border border-[#D8CBB8] rounded-lg p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B5B4B]">
            <span>{activeTimeline.period}</span>
            <span className="font-semibold text-[#8E1C0E]">{activeTimeline.milestoneStat}</span>
          </div>
          <h3 className="mt-2 font-editorial text-xl font-bold text-[#1C1612]">
            {activeTimeline.title}
          </h3>
          <p className="mt-3 text-sm sm:text-[15px] text-[#3B3028] leading-relaxed max-w-3xl">
            {activeTimeline.summary}
          </p>
        </div>
      </div>

      {/* Section 2: 700+ Traditional Repertoire Distribution Data Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#DED3C1] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-bold text-[#1C1612]">
                二、现存七百余出古本剧目题材分布
              </h2>
              <span className="text-xs font-mono-tabular text-[#8E1C0E] font-semibold">
                统计样本 710 出
              </span>
            </div>
            <p className="mt-2 text-sm text-[#4A3B32]">
              泉州提线木偶保留了大量宋元南戏与明清古本抄本，题材横跨民俗礼仪、忠义历史与南音爱情故事。
            </p>
          </div>

          <div className="mt-6 space-y-4">
            {REPERTOIRE_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    isSelected
                      ? 'bg-[#F5EFE2] border-[#8E1C0E]'
                      : 'bg-transparent border-[#EAE0D0] hover:border-[#D8CBB8]'
                  }`}
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#1C1612]">{cat.name}</span>
                    <span className="font-mono-tabular text-[#8E1C0E] font-semibold">
                      {cat.count} 出 ({cat.share}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full bg-[#EDE4D3] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C8321C] rounded-full transition-all duration-300"
                      style={{ width: `${(cat.count / 200) * 100}%` }}
                    />
                  </div>
                  <div className="mt-1.5 text-xs text-[#6B5B4B]">
                    代表作：{cat.sample}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Regional Puppetry Comparison Matrix */}
        <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#DED3C1] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h2 className="font-editorial text-xl font-bold text-[#1C1612]">
              三、中国四大传统木偶与皮影对比
            </h2>
            <p className="mt-2 text-sm text-[#4A3B32]">
              从机械操控维度看，泉州提线木偶以“悬丝最多、竹骨最轻、声腔最古”独树一帜。
            </p>
          </div>

          <div className="mt-6 divide-y divide-[#EAE0D0]">
            {REGIONAL_COMPARISON.map((row, index) => (
              <div key={row.tradition} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <h3
                    className={`font-editorial font-bold text-base ${
                      index === 0 ? 'text-[#8E1C0E]' : 'text-[#1C1612]'
                    }`}
                  >
                    {row.tradition}
                  </h3>
                  <span className="text-xs font-mono-tabular text-[#6B5B4B]">
                    {row.strings}
                  </span>
                </div>
                <div className="mt-1.5 text-xs text-[#6B5B4B]">
                  偶体构造：{row.torso} · 声腔：{row.music}
                </div>
                <p className="mt-1.5 text-sm text-[#3B3028]">{row.highlight}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

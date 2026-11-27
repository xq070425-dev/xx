import React from 'react';
import { NavSection } from '../types/puppet';

interface TopNavProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'home', label: '首页' },
  { id: 'roles', label: '选角鉴赏' },
  { id: 'craft', label: '工艺解密' },
  { id: 'stage', label: '戏台演绎' },
  { id: 'heritage', label: '文化溯源' },
];

export const TopNav: React.FC<TopNavProps> = ({ activeSection, onNavigate }) => {
  const primaryActionTarget: NavSection = activeSection === 'stage' ? 'craft' : 'stage';
  const primaryActionLabel = activeSection === 'stage' ? '返回工坊' : '登台演绎';

  return (
    <header className="sticky top-0 z-50 w-full bg-[#C99A4E] border-b border-[#8C6526]/40 shadow-sm">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-calligraphy text-2xl sm:text-[26px] text-[#1C1612] tracking-wide whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1612] rounded px-1"
        >
          指尖悬丝
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="主导航"
          className="flex items-center gap-3 sm:gap-7 overflow-x-auto no-scrollbar py-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1612] rounded ${
                  isActive
                    ? 'font-bold text-[#1C1612]'
                    : 'font-medium text-[#2F2418]/85 hover:text-[#1C1612]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#8E1C0E] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="hidden sm:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(primaryActionTarget)}
            className="px-4 py-1.5 text-xs font-semibold text-[#FBF8F1] bg-[#8E1C0E] hover:bg-[#731409] rounded border border-[#5D1007]/40 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1612]"
          >
            {primaryActionLabel}
          </button>
        </div>
      </div>
    </header>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CraftWorkshopView } from './components/CraftWorkshopView';
import { HeritageCultureView } from './components/HeritageCultureView';
import { HeroBriefingView } from './components/HeroBriefingView';
import { RoleSelectionView } from './components/RoleSelectionView';
import { StageSimulatorView } from './components/StageSimulatorView';
import { TopNav } from './components/TopNav';
import { NavSection, PuppetRoleId } from './types/puppet';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [selectedRoleId, setSelectedRoleId] = useState<PuppetRoleId>('caishen');
  const [robeColorOverride, setRobeColorOverride] = useState<string | null>(null);
  const [showProp, setShowProp] = useState<boolean>(true);
  const [completedSections, setCompletedSections] = useState<Record<NavSection, boolean>>({
    home: true,
    roles: false,
    craft: false,
    stage: false,
    heritage: false,
  });

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    setCompletedSections((prev) => ({ ...prev, [section]: true }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col paper-texture text-[#1C1612]">
      <TopNav activeSection={activeSection} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeSection === 'home' && (
          <HeroBriefingView
            onNavigate={handleNavigate}
            completedSections={completedSections}
          />
        )}

        {activeSection === 'roles' && (
          <RoleSelectionView
            selectedRoleId={selectedRoleId}
            onSelectRole={(roleId) => {
              setSelectedRoleId(roleId);
              setRobeColorOverride(null);
            }}
            onProceedToCraft={() => handleNavigate('craft')}
            onProceedToStage={() => handleNavigate('stage')}
          />
        )}

        {activeSection === 'craft' && (
          <CraftWorkshopView
            selectedRoleId={selectedRoleId}
            robeColorOverride={robeColorOverride}
            onChangeRobeColor={setRobeColorOverride}
            showProp={showProp}
            onToggleProp={setShowProp}
            onProceedToStage={() => handleNavigate('stage')}
          />
        )}

        {activeSection === 'stage' && (
          <StageSimulatorView
            selectedRoleId={selectedRoleId}
            onSelectRole={(roleId) => {
              setSelectedRoleId(roleId);
              setRobeColorOverride(null);
            }}
            robeColorOverride={robeColorOverride}
            showProp={showProp}
          />
        )}

        {activeSection === 'heritage' && (
          <HeritageCultureView onExploreStage={() => handleNavigate('stage')} />
        )}
      </main>

      <footer className="border-t border-[#DED3C1] bg-[#F2ECE0] text-[#4A3B32]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="font-editorial">
            指尖悬丝 · 泉州提线木偶（嘉礼戏）非遗信息可视化交互体验
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('roles')}
              className="hover:text-[#8E1C0E] transition-colors"
            >
              选角鉴赏
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('craft')}
              className="hover:text-[#8E1C0E] transition-colors"
            >
              工艺解密
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('stage')}
              className="hover:text-[#8E1C0E] transition-colors"
            >
              戏台演绎
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('heritage')}
              className="hover:text-[#8E1C0E] transition-colors"
            >
              文化溯源
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

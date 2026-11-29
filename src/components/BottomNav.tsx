'use client';

import React from 'react';
import { Compass, Wrench, History } from 'lucide-react';

export type NavTab = 'overview' | 'maintenance' | 'history';

interface BottomNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export function BottomNav({ currentTab, onSelectTab }: BottomNavProps) {
  const tabs = [
    {
      id: 'overview' as NavTab,
      label: 'Overview',
      icon: Compass,
    },
    {
      id: 'maintenance' as NavTab,
      label: 'Maintenance',
      icon: Wrench,
    },
    {
      id: 'history' as NavTab,
      label: 'History',
      icon: History,
    },
  ];

  return (
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#121824]/95 backdrop-blur-md border-t border-[#232d3d] pb-safe">
        <div className="max-w-md mx-auto px-4 flex items-center justify-around h-16">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`flex-1 min-h-[44px] flex flex-col items-center justify-center py-1 transition-all rounded-xl focus:outline-none ${isActive
                      ? 'text-[#c4863e] font-bold'
                      : 'text-slate-400 hover:text-slate-200 font-medium'
              }`}
                aria-label={tab.label}
                aria-current={isActive ? 'page' : undefined}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 stroke-[2.2]' : 'stroke-[1.8]'}`} />
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-amber-400 rounded-full shadow-[0_0_4px_#f59e0b]" />
                  )}
                </div>
                <span className="text-[11px] mt-1 tracking-tight leading-none">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      );
}

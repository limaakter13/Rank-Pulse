import React from 'react';
import { TabRoute } from '../types';

interface BottomNavProps {
  activeTab: TabRoute;
  onNavigate: (tab: TabRoute) => void;
  cartCount: number;
}

const MOBILE_TABS: { id: TabRoute; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'services', label: 'Services', icon: 'layers' },
  { id: 'checkout', label: 'Checkout', icon: 'shopping_bag' },
  { id: 'connect', label: 'Connect', icon: 'support_agent' },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onNavigate, cartCount }) => {
  return (
    <nav
      aria-label="Mobile Tab Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-50 pb-safe bg-[#f8f9ff]/90 backdrop-blur-xl shadow-[0_-1px_12px_rgba(11,28,48,0.06)] border-t border-[#e5eeff]"
    >
      <div className="grid grid-cols-4 items-center h-14 px-2">
        {MOBILE_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] h-11 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                isActive ? 'text-accent font-bold' : 'text-[#45464d] hover:text-[#0b1c30]'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <span
                  className={`material-symbols-outlined text-[21px] ${
                    isActive ? 'material-symbols-filled' : ''
                  }`}
                >
                  {tab.icon}
                </span>
                {tab.id === 'checkout' && cartCount > 0 && (
                  <span className="absolute -top-1 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-accent text-white text-[10px] leading-4 font-bold tabular-nums text-center">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="font-display text-[11px] leading-[13px] tracking-[0.02em] whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

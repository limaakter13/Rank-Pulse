import React from 'react';
import { STITCH_ASSETS } from '../data/services';
import { StorefrontSettings, TabRoute } from '../types';
import { BrandImage } from './BrandImage';

interface HeaderProps {
  activeTab: TabRoute;
  onNavigate: (tab: TabRoute) => void;
  cartCount: number;
  settings: StorefrontSettings;
  isAdmin: boolean;
}

const NAV_ITEMS: { id: TabRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'checkout', label: 'Checkout' },
  { id: 'connect', label: 'Connect' },
  { id: 'admin', label: 'Admin' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onNavigate,
  cartCount,
  settings,
  isAdmin,
}) => {
  const whatsappUrl = `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    `Hi ${settings.brandName}, I would like to discuss your growth service packages.`
  )}`;
  const telHref = `tel:${settings.phoneDisplay.replace(/[^+\d]/g, '')}`;

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#f8f9ff]/90 backdrop-blur-xl border-b border-[#e5eeff] pt-safe">
      {/* Mobile Header */}
      <div className="md:hidden h-14 px-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg pr-1"
        >
          <BrandImage
            src={STITCH_ASSETS.logoUrl}
            alt={`${settings.brandName} Logo`}
            className="h-8 w-8 rounded-lg object-contain shrink-0"
            fallbackType="logo"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-display text-[16px] leading-tight font-semibold text-[#0b1c30] truncate">
              {settings.brandName}
            </span>
            <span className="font-display text-[11px] leading-tight font-bold text-[#45464d] truncate">
              {settings.brandSub}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <a
            aria-label="WhatsApp Strategist"
            className="w-11 h-11 flex items-center justify-center rounded-full bg-[#6ffbbe] text-[#002113] hover:bg-[#4edea3] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1c30]"
            href={whatsappUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            <span className="material-symbols-outlined text-[20px]">chat</span>
          </a>
          <a
            aria-label="Call Agency"
            className="w-11 h-11 flex items-center justify-center rounded-full bg-[#e2dfff] text-[#0f0069] hover:bg-[#c3c0ff] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1c30]"
            href={telHref}
          >
            <span className="material-symbols-outlined text-[20px]">call</span>
          </a>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            aria-label="Admin Portal Login"
            className={`w-11 h-11 flex items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              activeTab === 'admin'
                ? 'bg-accent text-white'
                : isAdmin
                ? 'bg-[#0b1c30] text-[#6ffbbe]'
                : 'bg-[#eff4ff] text-[#0b1c30]'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
          </button>
        </div>
      </div>

      {/* Desktop Top Bar */}
      <div className="hidden md:flex max-w-6xl mx-auto h-16 px-6 items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-lg font-extrabold tracking-tight text-[#0b1c30] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md px-1"
        >
          {settings.brandName}
        </button>

        <nav aria-label="Primary Navigation" className="flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md px-1 ${
                  isActive
                    ? 'text-accent font-semibold'
                    : 'text-[#45464d] hover:text-[#0b1c30]'
                }`}
              >
                {item.label}
                {item.id === 'checkout' && cartCount > 0 && (
                  <span className="ml-1.5 text-xs font-mono tabular-nums text-accent">
                    ({cartCount})
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1 -bottom-0.5 h-0.5 bg-accent rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(cartCount > 0 ? 'checkout' : 'connect')}
            className="h-10 px-4 rounded-xl bg-black text-white font-display text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#131b2e] active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {cartCount > 0 ? `Review Checkout (${cartCount})` : 'Book Strategy Call'}
          </button>
        </div>
      </div>
    </header>
  );
};

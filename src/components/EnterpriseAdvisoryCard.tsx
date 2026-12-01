import React from 'react';
import { StorefrontSettings } from '../types';

interface EnterpriseAdvisoryCardProps {
  settings: StorefrontSettings;
  onOpenBrief?: () => void;
}

export const EnterpriseAdvisoryCard: React.FC<EnterpriseAdvisoryCardProps> = ({
  settings,
  onOpenBrief,
}) => {
  const whatsappClean = settings.whatsappNumber.replace(/[^0-9]/g, '');
  const telHref = `tel:${settings.phoneDisplay.replace(/[^+\d]/g, '')}`;

  return (
    <aside aria-label={settings.advisoryEyebrow || 'Enterprise Inquiries'}>
      <div className="bg-black text-white rounded-xl p-4 sm:p-5 shadow-xl flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-[#6ffbbe] text-[#002113] flex items-center justify-center shrink-0 mt-0.5">
            <span className="material-symbols-outlined text-[18px]">hub</span>
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="font-display text-[11px] font-bold text-[#dae2fd] tracking-[0.04em]">
              {settings.advisoryEyebrow}
            </span>
            <p className="text-[14px] text-white font-medium leading-snug mt-0.5">
              {settings.advisoryHeadline}
            </p>
            <span className="text-[12px] text-[#9aa3ba] leading-[18px] mt-0.5">
              {settings.advisorySubheadline}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <a
            className="h-10 px-3 flex items-center justify-center gap-1.5 rounded-lg bg-[#6ffbbe] text-[#002113] font-display text-[12px] font-semibold hover:bg-[#4edea3] transition-colors whitespace-nowrap"
            href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
              `Hi ${settings.brandName}, I'd like to discuss a custom agency package tailored for my business.`
            )}`}
            rel="noopener noreferrer"
            target="_blank"
          >
            <span className="material-symbols-outlined text-[16px]">chat</span>
            <span>WhatsApp</span>
          </a>

          {onOpenBrief ? (
            <button
              type="button"
              onClick={onOpenBrief}
              className="h-10 px-3 flex items-center justify-center gap-1.5 rounded-lg bg-[#eff4ff] text-[#0b1c30] font-display text-[12px] font-semibold hover:bg-[#e5eeff] transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">call</span>
              <span>Call / Brief</span>
            </button>
          ) : (
            <a
              className="h-10 px-3 flex items-center justify-center gap-1.5 rounded-lg bg-[#eff4ff] text-[#0b1c30] font-display text-[12px] font-semibold hover:bg-[#e5eeff] transition-colors whitespace-nowrap"
              href={telHref}
            >
              <span className="material-symbols-outlined text-[16px]">call</span>
              <span>Call Now</span>
            </a>
          )}
        </div>
      </div>
    </aside>
  );
};

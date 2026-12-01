import React from 'react';
import { ServicePackage, StorefrontSettings } from '../types';

interface ServiceCardProps {
  pkg: ServicePackage;
  settings: StorefrontSettings;
  inCartQty: number;
  onOrderNow: (pkg: ServicePackage) => void;
  onInspect: (pkg: ServicePackage) => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  pkg,
  settings,
  inCartQty,
  onOrderNow,
  onInspect,
}) => {
  const kickerColorClass =
    pkg.kickerVariant === 'warm'
      ? 'text-[#ae3200]'
      : pkg.kickerVariant === 'high'
      ? 'text-[#0b1c30]'
      : 'text-[#45464d]';

  const cadenceIconColorClass =
    pkg.cadenceIconTone === 'accent'
      ? 'text-accent'
      : pkg.cadenceIconTone === 'mint'
      ? 'text-[#005236]'
      : 'text-[#0b1c30]';

  const hasSecondary = pkg.secondaryAction.type !== 'none';
  const whatsappClean = settings.whatsappNumber.replace(/[^0-9]/g, '');
  const telHref = `tel:${settings.phoneDisplay.replace(/[^+\d]/g, '')}`;
  const formattedPrice = `${settings.currencySymbol}${pkg.price.toLocaleString()}`;

  return (
    <article className="flex flex-col bg-white rounded-xl p-4 sm:p-5 shadow-[0_1px_4px_rgba(11,28,48,0.05)] hover:shadow-[0_6px_18px_rgba(11,28,48,0.07)] transition-shadow duration-200 relative">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-display font-bold tracking-[0.03em]">
            <span className={kickerColorClass}>{pkg.kicker}</span>
            <span aria-hidden="true" className="text-[#c6c6cd]">
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-[#45464d] font-semibold">
              <span className={`material-symbols-outlined text-[14px] ${cadenceIconColorClass}`}>
                {pkg.cadenceIcon}
              </span>
              {pkg.cadenceLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onInspect(pkg)}
            className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md"
          >
            <h2 className="font-display text-[18px] leading-snug font-semibold text-[#0b1c30] pt-0.5 group-hover:text-accent transition-colors">
              {pkg.title}
            </h2>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onInspect(pkg)}
          aria-label={`Inspect ${pkg.shortTitle} deliverables`}
          className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0 hover:bg-accent/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="material-symbols-outlined text-[24px]">{pkg.icon}</span>
        </button>
      </div>

      {/* Pricing Bar */}
      <div className="flex items-baseline gap-1.5 pb-3 mb-3 border-b border-[#e5eeff]">
        <span className="font-display text-[32px] leading-[38px] font-extrabold tracking-[-0.03em] text-[#0b1c30] tabular-nums">
          {formattedPrice}
        </span>
        <span className="text-[12px] text-[#45464d]">{pkg.billingUnit}</span>
        <span className="ml-auto font-display text-[11px] font-bold text-[#45464d] whitespace-nowrap">
          {pkg.cycleTag}
        </span>
      </div>

      {/* Deliverables List */}
      <ul className="flex flex-col gap-2.5 mb-5 flex-1">
        {pkg.deliverables.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="w-5 h-5 rounded-full bg-[#6ffbbe] flex items-center justify-center shrink-0 text-[#002113] mt-0.5"
            >
              <span className="material-symbols-outlined text-[13px] font-bold">check</span>
            </span>
            <span className="text-[14px] leading-[21px] text-[#0b1c30]">
              <span className="font-semibold">{item.lead}</span>
              {item.detail.startsWith(',') ? item.detail : ` ${item.detail}`}
            </span>
          </li>
        ))}
      </ul>

      {/* Action Buttons */}
      <div className={hasSecondary ? 'grid grid-cols-2 gap-2 pt-1' : 'pt-1'}>
        <button
          type="button"
          onClick={() => onOrderNow(pkg)}
          className="h-12 px-3 flex items-center justify-center gap-1.5 rounded-xl bg-black text-white font-display text-[14px] font-semibold shadow-sm hover:bg-[#131b2e] active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span>{inCartQty > 0 ? `Add Another (${inCartQty})` : 'Order Now'}</span>
          <span className="material-symbols-outlined text-[18px]">
            {inCartQty > 0 ? 'add_shopping_cart' : 'arrow_forward'}
          </span>
        </button>

        {pkg.secondaryAction.type === 'whatsapp' && (
          <a
            className="h-12 px-3 flex items-center justify-center gap-1.5 rounded-xl bg-[#6ffbbe] text-[#002113] font-display text-[14px] font-semibold hover:bg-[#4edea3] active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1c30]"
            href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
              pkg.secondaryAction.whatsappMessage ||
                `Hi ${settings.brandName}, interested in ${pkg.title} (${formattedPrice})`
            )}`}
            rel="noopener noreferrer"
            target="_blank"
          >
            <span className="material-symbols-outlined text-[18px]">chat</span>
            <span>{pkg.secondaryAction.label || 'WhatsApp Scope'}</span>
          </a>
        )}

        {pkg.secondaryAction.type === 'call' && (
          <a
            className="h-12 px-3 flex items-center justify-center gap-1.5 rounded-xl bg-[#e2dfff] text-[#0f0069] font-display text-[14px] font-semibold hover:bg-[#c3c0ff] active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b1c30]"
            href={telHref}
          >
            <span className="material-symbols-outlined text-[18px]">call</span>
            <span>{pkg.secondaryAction.label || 'Call to Discuss'}</span>
          </a>
        )}
      </div>
    </article>
  );
};

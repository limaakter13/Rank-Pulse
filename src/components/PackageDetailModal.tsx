import React, { useEffect } from 'react';
import { ServicePackage, StorefrontSettings } from '../types';

interface PackageDetailModalProps {
  pkg: ServicePackage | null;
  settings: StorefrontSettings;
  onClose: () => void;
  onAddAndCheckout: (pkg: ServicePackage) => void;
}

export const PackageDetailModal: React.FC<PackageDetailModalProps> = ({
  pkg,
  settings,
  onClose,
  onAddAndCheckout,
}) => {
  useEffect(() => {
    if (!pkg) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [pkg, onClose]);

  if (!pkg) return null;

  const formattedPrice = `${settings.currencySymbol}${pkg.price.toLocaleString()}`;
  const whatsappClean = settings.whatsappNumber.replace(/[^0-9]/g, '');

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#0b1c30]/50 backdrop-blur-sm p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-pkg-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-t-3xl md:rounded-2xl shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:hidden w-10 h-1.5 bg-[#dce9ff] rounded-full mx-auto mt-3 mb-1 shrink-0" />

        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">{pkg.icon}</span>
              </div>
              <div>
                <div className="text-[11px] font-display font-bold text-[#ae3200]">
                  {pkg.kicker} · {pkg.cadenceLabel}
                </div>
                <h2
                  id="modal-pkg-title"
                  className="font-display text-xl font-bold text-[#0b1c30] leading-snug"
                >
                  {pkg.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close package scope"
              className="w-10 h-10 rounded-full bg-[#eff4ff] text-[#45464d] hover:text-[#0b1c30] flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <div className="flex items-baseline gap-2 pb-4 mb-4 border-b border-[#e5eeff]">
            <span className="font-display text-3xl font-extrabold text-[#0b1c30] tabular-nums">
              {formattedPrice}
            </span>
            <span className="text-xs text-[#45464d]">{pkg.billingUnit}</span>
            <span className="ml-auto text-xs font-display font-bold text-[#005236]">
              {pkg.cycleTag}
            </span>
          </div>

          <p className="text-sm text-[#45464d] leading-relaxed mb-5">{pkg.summary}</p>

          {pkg.expectedOutputs.length > 0 && (
            <div className="mb-5">
              <h3 className="font-display text-xs font-bold text-[#0b1c30] tracking-wide mb-2.5">
                Expected Deliverables &amp; Handover
              </h3>
              <ul className="flex flex-col gap-2">
                {pkg.expectedOutputs.map((out, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#0b1c30]">
                    <span className="w-5 h-5 rounded-full bg-[#6ffbbe] text-[#002113] flex items-center justify-center shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[13px] font-bold">check</span>
                    </span>
                    <span>{out}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {pkg.slaHighlight && (
            <div className="bg-[#eff4ff] rounded-xl p-3.5 text-xs text-[#0b1c30] leading-relaxed">
              <span className="font-display font-bold block mb-0.5">SLA Guarantee</span>
              <span className="text-[#45464d]">{pkg.slaHighlight}</span>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 border-t border-[#e5eeff] bg-[#f8f9ff] grid grid-cols-1 sm:grid-cols-2 gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onAddAndCheckout(pkg)}
            className="h-12 px-4 rounded-xl bg-black text-white font-display text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#131b2e] active:scale-[0.98] transition-all"
          >
            <span>Add &amp; Proceed to Checkout</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
          <a
            href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
              `Hi ${settings.brandName}, I have a question about the ${pkg.title} (${formattedPrice}) scope.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 px-4 rounded-xl bg-[#6ffbbe] text-[#002113] font-display text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#4edea3] transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">chat</span>
            <span>Ask Strategist on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { STITCH_ASSETS } from '../data/services';
import { ServiceCategory, ServicePackage, StorefrontSettings } from '../types';
import { BrandImage } from './BrandImage';

interface HomeViewProps {
  packages: ServicePackage[];
  settings: StorefrontSettings;
  onBrowseServices: (category?: ServiceCategory) => void;
  onAddToCart: (pkg: ServicePackage) => void;
  onInspectPackage: (pkg: ServicePackage) => void;
  onGoToConnect: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  packages,
  settings,
  onBrowseServices,
  onAddToCart,
  onInspectPackage,
  onGoToConnect,
}) => {
  const activePackages = packages.filter((p) => p.active !== false);
  const featuredPackages = activePackages.slice(0, 2);

  return (
    <div className="max-w-6xl mx-auto w-full px-4 md:px-6 pt-5 md:pt-8 pb-10 flex flex-col gap-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-[#e5eeff] flex flex-col justify-between gap-6">
          <div>
            <span className="font-display text-[12px] font-bold tracking-[0.04em] text-accent block mb-2">
              {settings.heroEyebrow}
            </span>
            <h1
              className="font-display text-[30px] sm:text-[42px] leading-[1.12] font-extrabold tracking-[-0.03em] text-[#0b1c30] mb-4"
              style={{ textWrap: 'balance' }}
            >
              {settings.heroHeadline}
            </h1>
            <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#45464d] max-w-xl">
              {settings.heroSubheadline}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onBrowseServices('all')}
              className="h-12 px-6 rounded-xl bg-black text-white font-display text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#131b2e] active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <span>{settings.heroPrimaryCta}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
            <button
              type="button"
              onClick={onGoToConnect}
              className="h-12 px-5 rounded-xl bg-[#dce9ff] text-[#0b1c30] font-display text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#d3e4fe] active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">support_agent</span>
              <span>{settings.heroSecondaryCta}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#e5eeff] bg-[#eff4ff] min-h-[240px]">
          <BrandImage
            src={settings.heroImageUrl || STITCH_ASSETS.heroStudioUrl}
            alt={`${settings.brandName} digital growth analytics desk inside modern studio`}
            className="w-full h-full object-cover lg:h-full"
            fallbackType="hero"
          />
        </div>
      </section>

      {/* Full-width Verified KPI Strip */}
      {settings.metrics.length > 0 && (
        <section
          aria-label="Verified Performance Benchmarks"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          {settings.metrics.map((metric, idx) => (
            <div
              key={`${metric.label}-${idx}`}
              className="bg-white rounded-xl p-4 sm:p-5 border border-[#e5eeff] flex flex-col gap-1"
            >
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#0b1c30] tabular-nums tracking-tight">
                {metric.value}
              </span>
              <span className="font-display text-xs font-bold text-accent">{metric.label}</span>
              <span className="text-xs text-[#45464d] leading-snug mt-0.5">{metric.context}</span>
            </div>
          ))}
        </section>
      )}

      {/* Quick Category Launchpad + Popular Packages */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="font-display text-[11px] font-bold tracking-[0.04em] text-accent block">
              {settings.popularEyebrow}
            </span>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0b1c30]">
              {settings.popularHeading}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onBrowseServices('all')}
            className="text-sm font-display font-semibold text-[#0b1c30] hover:text-accent inline-flex items-center gap-1 self-start sm:self-auto transition-colors"
          >
            <span>View all {activePackages.length} packages</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>

        {/* Category Quick Links */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {settings.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onBrowseServices(cat.id)}
              className="shrink-0 px-3.5 py-2 rounded-lg bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold hover:bg-[#dce9ff] transition-colors whitespace-nowrap"
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {featuredPackages.map((pkg) => (
            <article
              key={pkg.id}
              className="bg-white rounded-xl p-5 border border-[#e5eeff] flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="text-[11px] font-display font-bold text-[#ae3200]">
                      {pkg.kicker} · {pkg.cadenceLabel}
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectPackage(pkg)}
                      className="text-left hover:text-accent transition-colors"
                    >
                      <h3 className="font-display text-lg font-semibold text-[#0b1c30] mt-0.5">
                        {pkg.title}
                      </h3>
                    </button>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px]">{pkg.icon}</span>
                  </div>
                </div>

                <p className="text-sm text-[#45464d] leading-relaxed mb-3">{pkg.summary}</p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#e5eeff]">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-2xl font-extrabold text-[#0b1c30] tabular-nums">
                    {settings.currencySymbol}
                    {pkg.price.toLocaleString()}
                  </span>
                  <span className="text-xs text-[#45464d]">{pkg.billingUnit}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectPackage(pkg)}
                    className="h-10 px-3 rounded-xl bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold hover:bg-[#dce9ff] transition-colors whitespace-nowrap"
                  >
                    Scope
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToCart(pkg)}
                    className="h-10 px-4 rounded-xl bg-black text-white font-display text-xs font-semibold hover:bg-[#131b2e] active:scale-[0.98] transition-all whitespace-nowrap"
                  >
                    Order Now
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Editorial Delivery Workflow & Adjacent Case Proof */}
      {(settings.deliverySteps.length > 0 || settings.caseStudies.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {settings.deliverySteps.length > 0 && (
            <div
              className={`${
                settings.caseStudies.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
              } bg-white rounded-2xl p-5 sm:p-6 border border-[#e5eeff]`}
            >
              <span className="font-display text-[11px] font-bold tracking-[0.04em] text-accent block mb-1">
                {settings.deliveryEyebrow}
              </span>
              <h2 className="font-display text-xl font-bold text-[#0b1c30] mb-5">
                {settings.deliveryHeading}
              </h2>

              <div className="flex flex-col divide-y divide-[#e5eeff]">
                {settings.deliverySteps.map((item, idx) => (
                  <div key={`${item.step}-${idx}`} className="py-3.5 first:pt-0 last:pb-0">
                    <h3 className="font-display text-sm font-bold text-[#0b1c30] mb-1">
                      {item.step}
                    </h3>
                    <p className="text-sm text-[#45464d] leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {settings.caseStudies.length > 0 && (
            <div
              className={`${
                settings.deliverySteps.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'
              } flex flex-col gap-4`}
            >
              {settings.caseStudies.map((cs, idx) => (
                <div
                  key={`${cs.client}-${idx}`}
                  className="bg-[#eff4ff] rounded-2xl p-5 border border-[#dce9ff] flex flex-col gap-2"
                >
                  <div className="text-[11px] font-display font-bold text-[#005236]">
                    {cs.client} · {cs.packageUsed}
                  </div>
                  <p className="text-sm text-[#0b1c30] leading-relaxed">{cs.beforeAfter}</p>
                  <div className="font-display text-sm font-extrabold text-accent pt-1">
                    {cs.outcome}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { CartItem, ServiceCategory, ServicePackage, StorefrontSettings } from '../types';
import { EnterpriseAdvisoryCard } from './EnterpriseAdvisoryCard';
import { ServiceCard } from './ServiceCard';

interface ServicesCatalogViewProps {
  packages: ServicePackage[];
  settings: StorefrontSettings;
  cart: CartItem[];
  onAddToCart: (pkg: ServicePackage) => void;
  onInspectPackage: (pkg: ServicePackage) => void;
  onGoToCheckout: () => void;
  onGoToConnect: () => void;
  initialCategory?: ServiceCategory;
}

export const ServicesCatalogView: React.FC<ServicesCatalogViewProps> = ({
  packages,
  settings,
  cart,
  onAddToCart,
  onInspectPackage,
  onGoToCheckout,
  onGoToConnect,
  initialCategory = 'all',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');

  const categoryTabs = useMemo(
    () => [{ id: 'all', label: 'All Packages' }, ...settings.categories],
    [settings.categories]
  );

  const activePackages = useMemo(
    () => packages.filter((pkg) => pkg.active !== false),
    [packages]
  );

  const filteredPackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activePackages.filter((pkg) => {
      const matchesCategory = selectedCategory === 'all' || pkg.category === selectedCategory;
      const matchesSearch =
        !q ||
        pkg.title.toLowerCase().includes(q) ||
        pkg.keywords.toLowerCase().includes(q) ||
        pkg.deliverables.some(
          (d) => d.lead.toLowerCase().includes(q) || d.detail.toLowerCase().includes(q)
        );
      return matchesCategory && matchesSearch;
    });
  }, [activePackages, selectedCategory, searchQuery]);

  const getQtyInCart = (id: string) =>
    cart.find((item) => item.packageId === id)?.quantity ?? 0;

  const totalBagItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalBagAmount = cart.reduce((sum, item) => {
    const pkg = packages.find((p) => p.id === item.packageId);
    return sum + (pkg ? pkg.price * item.quantity : 0);
  }, 0);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-4 md:px-6 pt-4 md:pt-6 pb-8">
      {/* Header & Filter Sub-bar */}
      <section className="flex flex-col gap-3 mb-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="font-display text-[11px] font-bold tracking-[0.04em] text-accent block">
              {settings.catalogTagline}
            </span>
            <h1 className="font-display text-[24px] md:text-[30px] leading-tight font-bold tracking-[-0.02em] text-[#0b1c30]">
              {settings.catalogHeading}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 bg-[#dce9ff] px-3 py-1.5 rounded-lg shrink-0">
            <span className="material-symbols-outlined text-[15px] text-[#005236]">
              event_available
            </span>
            <span className="font-display text-[11px] font-bold text-[#0b1c30] whitespace-nowrap">
              {settings.availabilityBadge}
            </span>
          </div>
        </div>

        {/* Search Input + Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 mt-1">
          <div className="relative flex items-center w-full md:max-w-md">
            <span className="material-symbols-outlined absolute left-3 text-[20px] text-[#76777d] pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={settings.searchPlaceholder}
              aria-label="Search service packages"
              className="w-full h-12 pl-10 pr-10 rounded-xl bg-white text-[#0b1c30] text-[14px] placeholder:text-[#76777d] shadow-sm border border-[#e5eeff] focus:outline-none focus:ring-2 focus:ring-accent transition-all"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 w-8 h-8 flex items-center justify-center rounded-lg text-[#76777d] hover:text-[#0b1c30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Service Categories"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 -mx-4 px-4 md:mx-0 md:px-0"
          >
            {categoryTabs.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 px-4 py-2 rounded-full font-display text-[12px] font-semibold whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isActive
                      ? 'bg-accent text-white shadow-sm'
                      : 'bg-[#dce9ff] text-[#45464d] hover:bg-[#d3e4fe] hover:text-[#0b1c30]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Count and Guarantee Indicator */}
      <div className="pt-1 pb-4 flex items-center justify-between gap-4 border-b border-[#e5eeff] mb-5">
        <span className="font-display text-[12px] font-semibold text-[#45464d] tabular-nums">
          Showing {filteredPackages.length} enterprise{' '}
          {filteredPackages.length === 1 ? 'package' : 'packages'}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="material-symbols-outlined material-symbols-filled text-[16px] text-[#005236]">
            verified
          </span>
          <span className="font-display text-[12px] font-semibold text-[#45464d]">
            {settings.guaranteeText}
          </span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          className={`${
            totalBagItems > 0 || settings.showAdvisoryCard ? 'lg:col-span-8' : 'lg:col-span-12'
          } grid grid-cols-1 md:grid-cols-2 gap-4`}
        >
          {filteredPackages.map((pkg) => (
            <ServiceCard
              key={pkg.id}
              pkg={pkg}
              settings={settings}
              inCartQty={getQtyInCart(pkg.id)}
              onOrderNow={onAddToCart}
              onInspect={onInspectPackage}
            />
          ))}

          {filteredPackages.length === 0 && (
            <div className="md:col-span-2 flex flex-col items-center justify-center py-12 px-6 text-center bg-white rounded-xl border border-[#e5eeff]">
              <div className="w-14 h-14 rounded-full bg-[#e5eeff] flex items-center justify-center text-[#76777d] mb-3">
                <span className="material-symbols-outlined text-[28px]">search_off</span>
              </div>
              <h3 className="font-display text-[16px] font-semibold text-[#0b1c30] mb-1">
                No services found
              </h3>
              <p className="text-[13px] text-[#45464d] max-w-xs mb-5">
                Try searching for another keyword or reset the category filter tabs above.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2.5 rounded-xl bg-[#dce9ff] text-[#0b1c30] font-display text-[12px] font-semibold hover:bg-[#d3e4fe] transition-colors"
              >
                View All Packages
              </button>
            </div>
          )}
        </section>

        {(totalBagItems > 0 || settings.showAdvisoryCard) && (
          <div className="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-22">
            {totalBagItems > 0 && (
              <div className="bg-white rounded-xl p-4 sm:p-5 border border-[#e5eeff] shadow-sm flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xs font-bold text-accent">
                    Active Package Bag
                  </span>
                  <span className="font-display text-xs font-bold text-[#0b1c30] tabular-nums">
                    {totalBagItems} {totalBagItems === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#e5eeff] pt-3">
                  <span className="text-sm text-[#45464d]">Estimated Subtotal</span>
                  <span className="font-display text-2xl font-extrabold text-[#0b1c30] tabular-nums">
                    {settings.currencySymbol}
                    {totalBagAmount.toLocaleString()}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onGoToCheckout}
                  className="w-full h-11 rounded-xl bg-accent text-white font-display text-sm font-semibold flex items-center justify-center gap-1.5 hover:opacity-90 active:scale-[0.98] transition-all"
                >
                  <span>Proceed to Checkout</span>
                  <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                </button>
              </div>
            )}

            {settings.showAdvisoryCard && (
              <EnterpriseAdvisoryCard settings={settings} onOpenBrief={onGoToConnect} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

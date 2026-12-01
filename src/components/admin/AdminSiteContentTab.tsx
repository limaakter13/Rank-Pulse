import React from 'react';
import { DEFAULT_STOREFRONT_SETTINGS } from '../../data/services';
import { CategoryFilterOption, ServicePackage, StorefrontSettings } from '../../types';

interface AdminSiteContentTabProps {
  brandForm: StorefrontSettings;
  setBrandForm: React.Dispatch<React.SetStateAction<StorefrontSettings>>;
  saving: boolean;
  onSave: (e: React.FormEvent) => Promise<void>;
  packages: ServicePackage[];
  onExportClientKit: () => void;
  onCopyRateCard: () => void;
}

const ACCENT_PRESETS = ['#ff5a1f', '#4b41e1', '#059669', '#0b1c30', '#e11d48', '#d97706'];

function StringListEditor({
  title,
  items,
  maxItems,
  placeholder,
  onChange,
}: {
  title: string;
  items: string[];
  maxItems: number;
  placeholder: string;
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="bg-[#f8f9ff] rounded-xl p-3.5 border border-[#e5eeff] flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="font-display text-xs font-bold text-[#0b1c30]">
          {title} ({items.length})
        </span>
        {items.length < maxItems && (
          <button
            type="button"
            onClick={() => onChange([...items, ''])}
            className="text-xs font-display font-bold text-accent hover:underline"
          >
            + Add
          </button>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        {items.map((val, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <input
              type="text"
              value={val}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
              placeholder={placeholder}
              className="flex-1 h-9 px-3 rounded-lg bg-white border border-[#dce9ff] text-xs"
            />
            <button
              type="button"
              disabled={items.length <= 1}
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="w-9 h-9 rounded-lg bg-white border border-[#dce9ff] text-[#45464d] hover:text-[#ba1a1a] disabled:opacity-40 flex items-center justify-center"
              aria-label={`Remove ${title} item`}
            >
              <span className="material-symbols-outlined text-[15px]">delete</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export const AdminSiteContentTab: React.FC<AdminSiteContentTabProps> = ({
  brandForm,
  setBrandForm,
  saving,
  onSave,
  onExportClientKit,
  onCopyRateCard,
}) => {
  const updateCategory = (idx: number, patch: Partial<CategoryFilterOption>) => {
    const next = [...brandForm.categories];
    next[idx] = { ...next[idx], ...patch };
    setBrandForm({ ...brandForm, categories: next });
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form onSubmit={onSave} className="lg:col-span-8 flex flex-col gap-5">
        {/* Card 1: Brand, Theme & Channels */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e5eeff] flex flex-col gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#0b1c30]">
              Brand, Theme &amp; Contact Channels
            </h2>
            <p className="text-xs text-[#45464d]">
              Customize agency identity, accent color, currency, bundle pricing, and footer copy.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Agency Brand Name
              </label>
              <input
                type="text"
                required
                value={brandForm.brandName}
                onChange={(e) => setBrandForm({ ...brandForm, brandName: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Mobile Header Subtitle
              </label>
              <input
                type="text"
                required
                value={brandForm.brandSub}
                onChange={(e) => setBrandForm({ ...brandForm, brandSub: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-display text-xs font-semibold mb-1.5">
                Primary Theme Accent Color
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(brandForm.accentColor) ? brandForm.accentColor : '#ff5a1f'}
                  onChange={(e) => setBrandForm({ ...brandForm, accentColor: e.target.value })}
                  aria-label="Pick theme accent color"
                  className="w-11 h-10 rounded-lg border border-[#dce9ff] bg-white p-1 cursor-pointer"
                />
                <input
                  type="text"
                  value={brandForm.accentColor}
                  onChange={(e) => setBrandForm({ ...brandForm, accentColor: e.target.value })}
                  placeholder="#ff5a1f"
                  className="w-28 h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm font-mono"
                />
                <div className="flex items-center gap-1.5 flex-wrap">
                  {ACCENT_PRESETS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setBrandForm({ ...brandForm, accentColor: hex })}
                      aria-label={`Set accent color ${hex}`}
                      className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${
                        brandForm.accentColor.toLowerCase() === hex
                          ? 'border-[#0b1c30] scale-110'
                          : 'border-white shadow-sm'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Currency Symbol
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={brandForm.currencySymbol}
                onChange={(e) => setBrandForm({ ...brandForm, currencySymbol: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Multi-Package Bundle Discount (%)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={brandForm.bundleDiscountPct}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, bundleDiscountPct: Number(e.target.value) })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                WhatsApp Number (digits only)
              </label>
              <input
                type="text"
                value={brandForm.whatsappNumber}
                onChange={(e) => setBrandForm({ ...brandForm, whatsappNumber: e.target.value })}
                placeholder="14155550194"
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Phone Display
              </label>
              <input
                type="text"
                value={brandForm.phoneDisplay}
                onChange={(e) => setBrandForm({ ...brandForm, phoneDisplay: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Contact Email
              </label>
              <input
                type="email"
                value={brandForm.contactEmail}
                onChange={(e) => setBrandForm({ ...brandForm, contactEmail: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Footer Tagline
              </label>
              <input
                type="text"
                value={brandForm.footerTagline}
                onChange={(e) => setBrandForm({ ...brandForm, footerTagline: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Service Catalog Copy & Dynamic Categories */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e5eeff] flex flex-col gap-4">
          <h2 className="font-display text-base font-bold text-[#0b1c30]">
            Catalog Copy, Categories &amp; Advisory Card
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Catalog Eyebrow Tagline
              </label>
              <input
                type="text"
                value={brandForm.catalogTagline}
                onChange={(e) => setBrandForm({ ...brandForm, catalogTagline: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Catalog Main Heading
              </label>
              <input
                type="text"
                value={brandForm.catalogHeading}
                onChange={(e) => setBrandForm({ ...brandForm, catalogHeading: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Availability Indicator Badge
              </label>
              <input
                type="text"
                value={brandForm.availabilityBadge}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, availabilityBadge: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Guarantee Line Text
              </label>
              <input
                type="text"
                value={brandForm.guaranteeText}
                onChange={(e) => setBrandForm({ ...brandForm, guaranteeText: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-display text-xs font-semibold mb-1">
                Catalog Search Placeholder
              </label>
              <input
                type="text"
                value={brandForm.searchPlaceholder}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, searchPlaceholder: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
          </div>

          {/* Dynamic Categories Manager */}
          <div className="bg-[#f8f9ff] rounded-xl p-3.5 border border-[#e5eeff] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-bold text-[#0b1c30]">
                Catalog Filter Categories ({brandForm.categories.length})
              </span>
              {brandForm.categories.length < 15 && (
                <button
                  type="button"
                  onClick={() =>
                    setBrandForm({
                      ...brandForm,
                      categories: [
                        ...brandForm.categories,
                        { id: `cat-${brandForm.categories.length + 1}`, label: 'New Category' },
                      ],
                    })
                  }
                  className="text-xs font-display font-bold text-accent hover:underline"
                >
                  + Add Category
                </button>
              )}
            </div>
            <div className="flex flex-col gap-2">
              {brandForm.categories.map((cat, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={cat.label}
                    onChange={(e) => {
                      const label = e.target.value;
                      updateCategory(idx, { label });
                    }}
                    placeholder="Display Label (e.g. Paid Ads)"
                    className="col-span-6 h-9 px-3 rounded-lg bg-white border border-[#dce9ff] text-xs"
                  />
                  <input
                    type="text"
                    value={cat.id}
                    onChange={(e) =>
                      updateCategory(idx, {
                        id: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
                      })
                    }
                    placeholder="slug (e.g. ads)"
                    className="col-span-5 h-9 px-3 rounded-lg bg-white border border-[#dce9ff] text-xs font-mono"
                  />
                  <button
                    type="button"
                    disabled={brandForm.categories.length <= 1}
                    onClick={() =>
                      setBrandForm({
                        ...brandForm,
                        categories: brandForm.categories.filter((_, i) => i !== idx),
                      })
                    }
                    className="col-span-1 h-9 rounded-lg bg-white border border-[#dce9ff] text-[#45464d] hover:text-[#ba1a1a] disabled:opacity-40 flex items-center justify-center"
                    aria-label="Remove category"
                  >
                    <span className="material-symbols-outlined text-[15px]">delete</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#e5eeff] flex flex-col gap-3">
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-display font-bold text-[#0b1c30]">
              <input
                type="checkbox"
                checked={brandForm.showAdvisoryCard}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, showAdvisoryCard: e.target.checked })
                }
                className="w-4 h-4 accent-[#0b1c30]"
              />
              <span>Show Enterprise Advisory Sidebar Card on Catalog</span>
            </label>

            {brandForm.showAdvisoryCard && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-display text-xs font-semibold mb-1">
                    Advisory Eyebrow
                  </label>
                  <input
                    type="text"
                    value={brandForm.advisoryEyebrow}
                    onChange={(e) =>
                      setBrandForm({ ...brandForm, advisoryEyebrow: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
                  />
                </div>
                <div>
                  <label className="block font-display text-xs font-semibold mb-1">
                    Advisory Headline
                  </label>
                  <input
                    type="text"
                    value={brandForm.advisoryHeadline}
                    onChange={(e) =>
                      setBrandForm({ ...brandForm, advisoryHeadline: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-display text-xs font-semibold mb-1">
                    Advisory Subheadline
                  </label>
                  <input
                    type="text"
                    value={brandForm.advisorySubheadline}
                    onChange={(e) =>
                      setBrandForm({ ...brandForm, advisorySubheadline: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Card 3: Checkout Page Copy */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e5eeff] flex flex-col gap-4">
          <h2 className="font-display text-base font-bold text-[#0b1c30]">
            Checkout &amp; Onboarding Copy
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Checkout Eyebrow
              </label>
              <input
                type="text"
                value={brandForm.checkoutEyebrow}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, checkoutEyebrow: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Checkout Page Heading
              </label>
              <input
                type="text"
                value={brandForm.checkoutHeading}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, checkoutHeading: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Order Form Heading
              </label>
              <input
                type="text"
                value={brandForm.checkoutFormHeading}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, checkoutFormHeading: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Submit Order Button Text
              </label>
              <input
                type="text"
                value={brandForm.checkoutSubmitLabel}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, checkoutSubmitLabel: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-display text-xs font-semibold mb-1">
                Order Form Subheading
              </label>
              <input
                type="text"
                value={brandForm.checkoutFormSubheading}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, checkoutFormSubheading: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
          </div>
        </div>

        {/* Card 4: Connect Copy & Booking Slots */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e5eeff] flex flex-col gap-4">
          <h2 className="font-display text-base font-bold text-[#0b1c30]">
            Connect Page Copy &amp; Scheduler Options
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Connect Eyebrow
              </label>
              <input
                type="text"
                value={brandForm.connectEyebrow}
                onChange={(e) => setBrandForm({ ...brandForm, connectEyebrow: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Connect Heading
              </label>
              <input
                type="text"
                value={brandForm.connectHeading}
                onChange={(e) => setBrandForm({ ...brandForm, connectHeading: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Desk Card Label
              </label>
              <input
                type="text"
                value={brandForm.connectDeskLabel}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, connectDeskLabel: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Desk Card Title
              </label>
              <input
                type="text"
                value={brandForm.connectDeskTitle}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, connectDeskTitle: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-display text-xs font-semibold mb-1">
                Desk Card Subtitle
              </label>
              <input
                type="text"
                value={brandForm.connectDeskSubtitle}
                onChange={(e) =>
                  setBrandForm({ ...brandForm, connectDeskSubtitle: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <StringListEditor
              title="Day Slots"
              items={brandForm.connectDaySlots}
              maxItems={10}
              placeholder="e.g. Tomorrow"
              onChange={(next) => setBrandForm({ ...brandForm, connectDaySlots: next })}
            />
            <StringListEditor
              title="Time Slots"
              items={brandForm.connectTimeSlots}
              maxItems={10}
              placeholder="e.g. 10:00 AM PST"
              onChange={(next) => setBrandForm({ ...brandForm, connectTimeSlots: next })}
            />
            <StringListEditor
              title="Focus Options"
              items={brandForm.connectFocusOptions}
              maxItems={12}
              placeholder="e.g. Technical & On-Page SEO"
              onChange={(next) => setBrandForm({ ...brandForm, connectFocusOptions: next })}
            />
            <StringListEditor
              title="Budget Tiers"
              items={brandForm.connectBudgetTiers}
              maxItems={8}
              placeholder="e.g. $1,000 – $2,500 / mo"
              onChange={(next) => setBrandForm({ ...brandForm, connectBudgetTiers: next })}
            />
          </div>

          <StringListEditor
            title="Included Perks Checklist"
            items={brandForm.connectPerks}
            maxItems={8}
            placeholder="Dedicated Slack or WhatsApp sprint channel"
            onChange={(next) => setBrandForm({ ...brandForm, connectPerks: next })}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl p-4 border border-[#e5eeff]">
          <button
            type="button"
            onClick={() => setBrandForm(DEFAULT_STOREFRONT_SETTINGS)}
            className="h-10 px-4 rounded-xl bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold"
          >
            Reset All to Defaults
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-10 px-5 rounded-xl bg-black text-white font-display text-xs font-semibold hover:bg-[#131b2e] disabled:opacity-60"
          >
            {saving ? 'Saving Storefront...' : 'Save All Site Settings'}
          </button>
        </div>
      </form>

      {/* Client Resale Toolkit */}
      <aside className="lg:col-span-4 bg-black text-white rounded-2xl p-5 flex flex-col gap-4 lg:sticky lg:top-22">
        <div>
          <span className="font-display text-[11px] font-bold text-[#6ffbbe] block mb-1">
            Client Resale Toolkit
          </span>
          <h3 className="font-display text-base font-bold mb-1">
            Package &amp; Export for Clients
          </h3>
          <p className="text-xs text-[#9aa3ba] leading-relaxed">
            Export your entire catalog and custom white-label storefront settings as JSON or copy a
            client-ready rate card.
          </p>
        </div>

        <button
          type="button"
          onClick={onExportClientKit}
          className="h-11 px-4 rounded-xl bg-[#6ffbbe] text-[#002113] font-display text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#4edea3] transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">download</span>
          <span>Export Client Config (JSON)</span>
        </button>

        <button
          type="button"
          onClick={onCopyRateCard}
          className="h-11 px-4 rounded-xl bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#dce9ff] transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">content_copy</span>
          <span>Copy Client Rate Card</span>
        </button>
      </aside>
    </section>
  );
};

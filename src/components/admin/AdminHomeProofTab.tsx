import React from 'react';
import { STITCH_ASSETS } from '../../data/services';
import { StorefrontSettings } from '../../types';
import { BrandImage } from '../BrandImage';

interface AdminHomeProofTabProps {
  brandForm: StorefrontSettings;
  setBrandForm: React.Dispatch<React.SetStateAction<StorefrontSettings>>;
  saving: boolean;
  onSave: (e: React.FormEvent) => Promise<void>;
}

export const AdminHomeProofTab: React.FC<AdminHomeProofTabProps> = ({
  brandForm,
  setBrandForm,
  saving,
  onSave,
}) => {
  return (
    <form onSubmit={onSave} className="flex flex-col gap-5">
      {/* Hero Copy & Image */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e5eeff] flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#0b1c30]">
              Home Page Hero &amp; Visual Studio Image
            </h2>
            <p className="text-xs text-[#45464d]">
              Customize your landing headline, CTAs, and hero image URL.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="h-10 px-5 rounded-xl bg-black text-white font-display text-xs font-semibold hover:bg-[#131b2e] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Home Content'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-display text-xs font-semibold mb-1">Hero Eyebrow</label>
              <input
                type="text"
                value={brandForm.heroEyebrow}
                onChange={(e) => setBrandForm({ ...brandForm, heroEyebrow: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-display text-xs font-semibold mb-1">
                Hero Headline *
              </label>
              <input
                type="text"
                required
                value={brandForm.heroHeadline}
                onChange={(e) => setBrandForm({ ...brandForm, heroHeadline: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-display text-xs font-semibold mb-1">
                Hero Subheadline *
              </label>
              <textarea
                rows={2}
                required
                value={brandForm.heroSubheadline}
                onChange={(e) => setBrandForm({ ...brandForm, heroSubheadline: e.target.value })}
                className="w-full p-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm resize-none"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Primary CTA Label
              </label>
              <input
                type="text"
                value={brandForm.heroPrimaryCta}
                onChange={(e) => setBrandForm({ ...brandForm, heroPrimaryCta: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Secondary CTA Label
              </label>
              <input
                type="text"
                value={brandForm.heroSecondaryCta}
                onChange={(e) => setBrandForm({ ...brandForm, heroSecondaryCta: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="font-display text-xs font-semibold">Hero Image URL</label>
                <button
                  type="button"
                  onClick={() =>
                    setBrandForm({ ...brandForm, heroImageUrl: STITCH_ASSETS.heroStudioUrl })
                  }
                  className="text-[11px] font-display font-semibold text-accent hover:underline"
                >
                  Use Studio Asset
                </button>
              </div>
              <input
                type="text"
                value={brandForm.heroImageUrl}
                onChange={(e) => setBrandForm({ ...brandForm, heroImageUrl: e.target.value })}
                placeholder="/src/assets/images/..."
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
          </div>

          <div className="lg:col-span-4 rounded-xl overflow-hidden border border-[#e5eeff] bg-[#eff4ff] aspect-[4/3]">
            <BrandImage
              src={brandForm.heroImageUrl || STITCH_ASSETS.heroStudioUrl}
              alt="Hero preview"
              className="w-full h-full object-cover"
              fallbackType="hero"
            />
          </div>
        </div>
      </div>

      {/* KPI Metrics Strip Editor */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e5eeff] flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-[#0b1c30]">
              Verified KPI Metrics Strip ({brandForm.metrics.length})
            </h3>
            <p className="text-xs text-[#45464d]">
              Up to 8 performance highlights displayed beneath the hero.
            </p>
          </div>
          {brandForm.metrics.length < 8 && (
            <button
              type="button"
              onClick={() =>
                setBrandForm({
                  ...brandForm,
                  metrics: [
                    ...brandForm.metrics,
                    { value: '+90%', label: 'New Metric', context: 'Verified benchmark' },
                  ],
                })
              }
              className="text-xs font-display font-bold text-accent hover:underline"
            >
              + Add Metric
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {brandForm.metrics.map((m, idx) => (
            <div
              key={idx}
              className="bg-[#f8f9ff] rounded-xl p-3 border border-[#dce9ff] flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={m.value}
                  onChange={(e) => {
                    const next = [...brandForm.metrics];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setBrandForm({ ...brandForm, metrics: next });
                  }}
                  placeholder="+142%"
                  className="w-28 h-9 px-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs font-bold"
                />
                <input
                  type="text"
                  value={m.label}
                  onChange={(e) => {
                    const next = [...brandForm.metrics];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setBrandForm({ ...brandForm, metrics: next });
                  }}
                  placeholder="Metric Label"
                  className="flex-1 h-9 px-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setBrandForm({
                      ...brandForm,
                      metrics: brandForm.metrics.filter((_, i) => i !== idx),
                    })
                  }
                  className="w-9 h-9 rounded-lg bg-white border border-[#dce9ff] text-[#45464d] hover:text-[#ba1a1a] flex items-center justify-center"
                  aria-label="Remove metric"
                >
                  <span className="material-symbols-outlined text-[15px]">delete</span>
                </button>
              </div>
              <input
                type="text"
                value={m.context}
                onChange={(e) => {
                  const next = [...brandForm.metrics];
                  next[idx] = { ...next[idx], context: e.target.value };
                  setBrandForm({ ...brandForm, metrics: next });
                }}
                placeholder="Supporting benchmark context..."
                className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Section Headings */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e5eeff] grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block font-display text-xs font-semibold mb-1">
            Popular Packages Eyebrow
          </label>
          <input
            type="text"
            value={brandForm.popularEyebrow}
            onChange={(e) => setBrandForm({ ...brandForm, popularEyebrow: e.target.value })}
            className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
          />
        </div>
        <div>
          <label className="block font-display text-xs font-semibold mb-1">
            Popular Packages Heading
          </label>
          <input
            type="text"
            value={brandForm.popularHeading}
            onChange={(e) => setBrandForm({ ...brandForm, popularHeading: e.target.value })}
            className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
          />
        </div>
        <div>
          <label className="block font-display text-xs font-semibold mb-1">
            Delivery Process Eyebrow
          </label>
          <input
            type="text"
            value={brandForm.deliveryEyebrow}
            onChange={(e) => setBrandForm({ ...brandForm, deliveryEyebrow: e.target.value })}
            className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
          />
        </div>
        <div>
          <label className="block font-display text-xs font-semibold mb-1">
            Delivery Process Heading
          </label>
          <input
            type="text"
            value={brandForm.deliveryHeading}
            onChange={(e) => setBrandForm({ ...brandForm, deliveryHeading: e.target.value })}
            className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
          />
        </div>
      </div>

      {/* Delivery Steps & Case Studies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-[#e5eeff] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#0b1c30]">
              Delivery Workflow Steps ({brandForm.deliverySteps.length})
            </h3>
            {brandForm.deliverySteps.length < 8 && (
              <button
                type="button"
                onClick={() =>
                  setBrandForm({
                    ...brandForm,
                    deliverySteps: [
                      ...brandForm.deliverySteps,
                      { step: `0${brandForm.deliverySteps.length + 1}. New Step`, detail: '' },
                    ],
                  })
                }
                className="text-xs font-display font-bold text-accent hover:underline"
              >
                + Add Step
              </button>
            )}
          </div>
          {brandForm.deliverySteps.map((st, idx) => (
            <div
              key={idx}
              className="bg-[#f8f9ff] rounded-xl p-3 border border-[#dce9ff] flex flex-col gap-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={st.step}
                  onChange={(e) => {
                    const next = [...brandForm.deliverySteps];
                    next[idx] = { ...next[idx], step: e.target.value };
                    setBrandForm({ ...brandForm, deliverySteps: next });
                  }}
                  placeholder="Step title"
                  className="flex-1 h-9 px-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setBrandForm({
                      ...brandForm,
                      deliverySteps: brandForm.deliverySteps.filter((_, i) => i !== idx),
                    })
                  }
                  className="w-9 h-9 rounded-lg bg-white border border-[#dce9ff] text-[#45464d] hover:text-[#ba1a1a] flex items-center justify-center"
                  aria-label="Remove delivery step"
                >
                  <span className="material-symbols-outlined text-[15px]">delete</span>
                </button>
              </div>
              <textarea
                rows={2}
                value={st.detail}
                onChange={(e) => {
                  const next = [...brandForm.deliverySteps];
                  next[idx] = { ...next[idx], detail: e.target.value };
                  setBrandForm({ ...brandForm, deliverySteps: next });
                }}
                placeholder="Step explanation..."
                className="w-full p-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs resize-none"
              />
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#e5eeff] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#0b1c30]">
              Client Case Studies ({brandForm.caseStudies.length})
            </h3>
            {brandForm.caseStudies.length < 10 && (
              <button
                type="button"
                onClick={() =>
                  setBrandForm({
                    ...brandForm,
                    caseStudies: [
                      ...brandForm.caseStudies,
                      {
                        client: 'Client Name',
                        packageUsed: 'SEO Sprint',
                        beforeAfter: 'Summary of transformation...',
                        outcome: '+120% qualified leads',
                      },
                    ],
                  })
                }
                className="text-xs font-display font-bold text-accent hover:underline"
              >
                + Add Case Study
              </button>
            )}
          </div>
          {brandForm.caseStudies.map((cs, idx) => (
            <div
              key={idx}
              className="bg-[#f8f9ff] rounded-xl p-3 border border-[#dce9ff] flex flex-col gap-2"
            >
              <div className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={cs.client}
                  onChange={(e) => {
                    const next = [...brandForm.caseStudies];
                    next[idx] = { ...next[idx], client: e.target.value };
                    setBrandForm({ ...brandForm, caseStudies: next });
                  }}
                  placeholder="Client Name"
                  className="col-span-6 h-9 px-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs font-semibold"
                />
                <input
                  type="text"
                  value={cs.packageUsed}
                  onChange={(e) => {
                    const next = [...brandForm.caseStudies];
                    next[idx] = { ...next[idx], packageUsed: e.target.value };
                    setBrandForm({ ...brandForm, caseStudies: next });
                  }}
                  placeholder="Package Used"
                  className="col-span-5 h-9 px-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setBrandForm({
                      ...brandForm,
                      caseStudies: brandForm.caseStudies.filter((_, i) => i !== idx),
                    })
                  }
                  className="col-span-1 h-9 rounded-lg bg-white border border-[#dce9ff] text-[#45464d] hover:text-[#ba1a1a] flex items-center justify-center"
                  aria-label="Remove case study"
                >
                  <span className="material-symbols-outlined text-[15px]">delete</span>
                </button>
              </div>
              <textarea
                rows={2}
                value={cs.beforeAfter}
                onChange={(e) => {
                  const next = [...brandForm.caseStudies];
                  next[idx] = { ...next[idx], beforeAfter: e.target.value };
                  setBrandForm({ ...brandForm, caseStudies: next });
                }}
                placeholder="Before & after transformation..."
                className="w-full p-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs resize-none"
              />
              <input
                type="text"
                value={cs.outcome}
                onChange={(e) => {
                  const next = [...brandForm.caseStudies];
                  next[idx] = { ...next[idx], outcome: e.target.value };
                  setBrandForm({ ...brandForm, caseStudies: next });
                }}
                placeholder="Outcome highlight (e.g. +186% organic inquiries)"
                className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs font-bold text-accent"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="h-11 px-6 rounded-xl bg-black text-white font-display text-xs font-semibold hover:bg-[#131b2e] disabled:opacity-60"
        >
          {saving ? 'Saving Home Content...' : 'Save Home & Proof Content'}
        </button>
      </div>
    </form>
  );
};

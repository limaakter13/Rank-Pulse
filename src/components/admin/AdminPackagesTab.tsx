import React, { useState } from 'react';
import { deletePackage, seedDefaultPackages, upsertPackage } from '../../lib/firestoreStore';
import { DeliverableItem, ServicePackage, StorefrontSettings } from '../../types';

interface AdminPackagesTabProps {
  packages: ServicePackage[];
  packagesFromFirestore: boolean;
  settings: StorefrontSettings;
  onShowToast: (msg: string) => void;
}

const ICON_OPTIONS = [
  'query_stats',
  'desktop_mac',
  'edit_note',
  'troubleshoot',
  'share_reviews',
  'rocket_launch',
  'campaign',
  'code',
  'design_services',
  'analytics',
  'monitoring',
  'auto_awesome',
];

const CADENCE_ICON_OPTIONS = ['sync', 'done_all', 'article', 'analytics', 'trending_up', 'bolt'];

function createEmptyPackage(
  sortOrder: number,
  currencySymbol: string,
  defaultCategory: string
): ServicePackage {
  const uid = Date.now().toString(36);
  return {
    id: `pkg-${uid}`,
    slug: `pkg-${uid}`,
    category: defaultCategory || 'seo',
    kicker: 'Growth Sprint',
    kickerVariant: 'warm',
    cadenceLabel: 'Monthly Retainer',
    cadenceIcon: 'sync',
    cadenceIconTone: 'accent',
    title: '',
    shortTitle: '',
    icon: 'rocket_launch',
    price: 299,
    priceDisplay: `${currencySymbol}299`,
    billingUnit: '/ month',
    billingType: 'monthly',
    cycleTag: '30-Day Cycles',
    deliverables: [{ lead: 'Core deliverable', detail: 'included in sprint' }],
    keywords: 'seo growth marketing',
    secondaryAction: {
      type: 'whatsapp',
      label: 'WhatsApp Scope',
      whatsappMessage: '',
    },
    summary: '',
    slaHighlight: 'Dedicated strategist & weekly milestone updates.',
    expectedOutputs: ['Weekly performance summary & asset handover'],
    active: true,
    sortOrder,
  };
}

export const AdminPackagesTab: React.FC<AdminPackagesTabProps> = ({
  packages,
  packagesFromFirestore,
  settings,
  onShowToast,
}) => {
  const [editingPkg, setEditingPkg] = useState<ServicePackage | null>(null);
  const [isNewPkg, setIsNewPkg] = useState(false);
  const [savingPkg, setSavingPkg] = useState(false);
  const [pkgError, setPkgError] = useState('');
  const [confirmDeletePkgId, setConfirmDeletePkgId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const defaultCat = settings.categories[0]?.id || 'seo';

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      await seedDefaultPackages(settings.currencySymbol);
      onShowToast('Synced default 5 packages to Firestore');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Failed to seed packages');
    } finally {
      setSeeding(false);
    }
  };

  const handleOpenNewPackage = () => {
    setPkgError('');
    setIsNewPkg(true);
    setEditingPkg(createEmptyPackage(packages.length + 1, settings.currencySymbol, defaultCat));
  };

  const handleOpenEditPackage = (pkg: ServicePackage) => {
    setPkgError('');
    setIsNewPkg(false);
    setEditingPkg({
      ...pkg,
      deliverables: pkg.deliverables.map((d) => ({ ...d })),
      expectedOutputs: [...pkg.expectedOutputs],
      secondaryAction: { ...pkg.secondaryAction },
    });
  };

  const handleDuplicatePackage = (pkg: ServicePackage) => {
    setPkgError('');
    setIsNewPkg(true);
    const uid = Date.now().toString(36).slice(-4);
    setEditingPkg({
      ...pkg,
      id: `${pkg.id}-copy-${uid}`,
      slug: `${pkg.slug}-copy-${uid}`,
      title: `${pkg.title} (Copy)`,
      shortTitle: `${pkg.shortTitle} Copy`,
      sortOrder: packages.length + 1,
      deliverables: pkg.deliverables.map((d) => ({ ...d })),
      expectedOutputs: [...pkg.expectedOutputs],
      secondaryAction: { ...pkg.secondaryAction },
    });
  };

  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPkg) return;
    setPkgError('');

    const trimmedTitle = editingPkg.title.trim();
    if (trimmedTitle.length < 2) {
      setPkgError('Package title must be at least 2 characters.');
      return;
    }

    if (editingPkg.price < 0 || Number.isNaN(editingPkg.price)) {
      setPkgError('Price must be a valid non-negative number.');
      return;
    }

    if (!packagesFromFirestore && isNewPkg) {
      await seedDefaultPackages(settings.currencySymbol);
    }

    setSavingPkg(true);
    try {
      const slugBase =
        trimmedTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 60) || editingPkg.id;

      const resolvedSummary =
        editingPkg.summary.trim().length >= 5
          ? editingPkg.summary.trim()
          : `${trimmedTitle} fixed-scope sprint package.`;

      await upsertPackage(
        {
          ...editingPkg,
          id: isNewPkg ? `${slugBase}-${Date.now().toString(36).slice(-4)}` : editingPkg.id,
          slug: slugBase,
          title: trimmedTitle,
          shortTitle:
            editingPkg.shortTitle.trim().length >= 2
              ? editingPkg.shortTitle.trim()
              : trimmedTitle.slice(0, 40),
          summary: resolvedSummary,
        },
        settings.currencySymbol,
        isNewPkg
      );
      setEditingPkg(null);
      onShowToast(isNewPkg ? 'Package published to catalog' : 'Package changes saved');
    } catch (err) {
      setPkgError(err instanceof Error ? err.message : 'Failed to save package.');
    } finally {
      setSavingPkg(false);
    }
  };

  const handleTogglePackageActive = async (pkg: ServicePackage) => {
    try {
      if (!packagesFromFirestore) {
        await seedDefaultPackages(settings.currencySymbol);
      }
      await upsertPackage(
        { ...pkg, active: pkg.active === false },
        settings.currencySymbol,
        false
      );
      onShowToast(pkg.active === false ? `${pkg.shortTitle} published` : `${pkg.shortTitle} hidden`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Unable to update package visibility');
    }
  };

  const handleDeletePackage = async (pkgId: string) => {
    try {
      await deletePackage(pkgId);
      setConfirmDeletePkgId(null);
      onShowToast('Package removed from catalog');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Unable to delete package');
    }
  };

  const categoryChoices = React.useMemo(() => {
    if (!editingPkg) return settings.categories;
    const exists = settings.categories.some((c) => c.id === editingPkg.category);
    return exists
      ? settings.categories
      : [...settings.categories, { id: editingPkg.category, label: editingPkg.category }];
  }, [settings.categories, editingPkg]);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl p-4 border border-[#e5eeff]">
        <div>
          <h2 className="font-display text-base font-bold text-[#0b1c30]">
            Service Catalog Manager
          </h2>
          <p className="text-xs text-[#45464d]">
            {packagesFromFirestore
              ? 'Live synced with Firestore. Changes update the customer catalog immediately.'
              : 'Displaying built-in starter catalog. Sync defaults or add a package to start live editing.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!packagesFromFirestore && (
            <button
              type="button"
              onClick={handleSeedDefaults}
              disabled={seeding}
              className="h-10 px-4 rounded-xl bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold hover:bg-[#dce9ff] transition-colors whitespace-nowrap"
            >
              {seeding ? 'Syncing...' : 'Sync Default 5 Packages'}
            </button>
          )}
          <button
            type="button"
            onClick={handleOpenNewPackage}
            className="h-10 px-4 rounded-xl bg-black text-white font-display text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#131b2e] transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[17px]">add</span>
            <span>Add New Package</span>
          </button>
        </div>
      </div>

      {/* Package Editor Form */}
      {editingPkg && (
        <form
          onSubmit={handleSavePackage}
          className="bg-white rounded-2xl p-5 sm:p-6 border-2 border-accent/40 shadow-sm flex flex-col gap-4"
        >
          <div className="flex items-center justify-between border-b border-[#e5eeff] pb-3">
            <h3 className="font-display text-base font-bold text-[#0b1c30]">
              {isNewPkg ? 'Create Service Package' : `Edit: ${editingPkg.title}`}
            </h3>
            <button
              type="button"
              onClick={() => setEditingPkg(null)}
              className="w-8 h-8 rounded-lg bg-[#eff4ff] flex items-center justify-center text-[#45464d] hover:text-[#0b1c30]"
              aria-label="Close package editor"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-display text-xs font-semibold mb-1">
                Package Title *
              </label>
              <input
                type="text"
                required
                value={editingPkg.title}
                onChange={(e) => setEditingPkg({ ...editingPkg, title: e.target.value })}
                placeholder="Enterprise Link Authority Sprint"
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Short Title (Cart &amp; Chips)
              </label>
              <input
                type="text"
                value={editingPkg.shortTitle}
                onChange={(e) => setEditingPkg({ ...editingPkg, shortTitle: e.target.value })}
                placeholder="Authority Sprint"
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">Category</label>
              <select
                value={editingPkg.category}
                onChange={(e) => setEditingPkg({ ...editingPkg, category: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              >
                {categoryChoices.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Price ({settings.currencySymbol}) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={editingPkg.price}
                onChange={(e) => setEditingPkg({ ...editingPkg, price: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Billing Type
              </label>
              <select
                value={editingPkg.billingType}
                onChange={(e) =>
                  setEditingPkg({
                    ...editingPkg,
                    billingType: e.target.value as 'monthly' | 'one-time',
                    billingUnit: e.target.value === 'monthly' ? '/ month' : 'one-time project',
                  })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              >
                <option value="monthly">Monthly Retainer</option>
                <option value="one-time">One-Time Project</option>
              </select>
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Billing Unit Label
              </label>
              <input
                type="text"
                value={editingPkg.billingUnit}
                onChange={(e) => setEditingPkg({ ...editingPkg, billingUnit: e.target.value })}
                placeholder="/ month or flat investment"
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Editorial Kicker
              </label>
              <input
                type="text"
                value={editingPkg.kicker}
                onChange={(e) => setEditingPkg({ ...editingPkg, kicker: e.target.value })}
                placeholder="High Impact"
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Kicker Tone
              </label>
              <select
                value={editingPkg.kickerVariant}
                onChange={(e) =>
                  setEditingPkg({
                    ...editingPkg,
                    kickerVariant: e.target.value as ServicePackage['kickerVariant'],
                  })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              >
                <option value="warm">Warm Accent</option>
                <option value="high">High Contrast Dark</option>
                <option value="neutral">Neutral Slate</option>
                <option value="subtle">Subtle Slate</option>
              </select>
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Cadence Label
              </label>
              <input
                type="text"
                value={editingPkg.cadenceLabel}
                onChange={(e) => setEditingPkg({ ...editingPkg, cadenceLabel: e.target.value })}
                placeholder="Monthly Retainer"
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Cadence Icon &amp; Tone
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={editingPkg.cadenceIcon}
                  onChange={(e) => setEditingPkg({ ...editingPkg, cadenceIcon: e.target.value })}
                  className="h-10 px-2 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-xs"
                >
                  {CADENCE_ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
                <select
                  value={editingPkg.cadenceIconTone}
                  onChange={(e) =>
                    setEditingPkg({
                      ...editingPkg,
                      cadenceIconTone: e.target.value as ServicePackage['cadenceIconTone'],
                    })
                  }
                  className="h-10 px-2 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-xs"
                >
                  <option value="accent">Accent</option>
                  <option value="mint">Mint</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">Cycle Tag</label>
              <input
                type="text"
                value={editingPkg.cycleTag}
                onChange={(e) => setEditingPkg({ ...editingPkg, cycleTag: e.target.value })}
                placeholder="10-14 Day Delivery"
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Package Icon
              </label>
              <select
                value={editingPkg.icon}
                onChange={(e) => setEditingPkg({ ...editingPkg, icon: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Display Order (Sort)
              </label>
              <input
                type="number"
                min={0}
                max={10000}
                value={editingPkg.sortOrder ?? 100}
                onChange={(e) =>
                  setEditingPkg({ ...editingPkg, sortOrder: Number(e.target.value) })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm tabular-nums"
              />
            </div>

            <div className="flex items-end pb-1">
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-display font-semibold text-[#0b1c30]">
                <input
                  type="checkbox"
                  checked={editingPkg.active !== false}
                  onChange={(e) => setEditingPkg({ ...editingPkg, active: e.target.checked })}
                  className="w-4 h-4 accent-[#0b1c30]"
                />
                <span>Visible on Live Storefront</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Package Summary (Modal &amp; Home Featured)
              </label>
              <textarea
                rows={2}
                value={editingPkg.summary}
                onChange={(e) => setEditingPkg({ ...editingPkg, summary: e.target.value })}
                placeholder="Describe what this sprint delivers and the business outcome..."
                className="w-full p-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm resize-none"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                SLA Guarantee Highlight
              </label>
              <textarea
                rows={2}
                value={editingPkg.slaHighlight}
                onChange={(e) => setEditingPkg({ ...editingPkg, slaHighlight: e.target.value })}
                placeholder="Guaranteed delivery timeline or review SLA..."
                className="w-full p-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm resize-none"
              />
            </div>
          </div>

          {/* Dynamic Deliverables Checklist */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-xs font-semibold text-[#0b1c30]">
                Card Deliverables Checklist ({editingPkg.deliverables.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setEditingPkg({
                    ...editingPkg,
                    deliverables: [
                      ...editingPkg.deliverables,
                      { lead: '', detail: '' },
                    ].slice(0, 10),
                  })
                }
                className="text-xs font-display font-bold text-accent hover:underline"
              >
                + Add Deliverable
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {editingPkg.deliverables.map((deliv: DeliverableItem, idx: number) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={deliv.lead}
                    onChange={(e) => {
                      const next = [...editingPkg.deliverables];
                      next[idx] = { ...next[idx], lead: e.target.value };
                      setEditingPkg({ ...editingPkg, deliverables: next });
                    }}
                    placeholder="Bold lead (e.g. 20 Pages)"
                    className="sm:col-span-5 h-9 px-3 rounded-lg bg-[#f8f9ff] border border-[#dce9ff] text-xs"
                  />
                  <input
                    type="text"
                    value={deliv.detail}
                    onChange={(e) => {
                      const next = [...editingPkg.deliverables];
                      next[idx] = { ...next[idx], detail: e.target.value };
                      setEditingPkg({ ...editingPkg, deliverables: next });
                    }}
                    placeholder="Detail (e.g. comprehensive technical audit)"
                    className="sm:col-span-6 h-9 px-3 rounded-lg bg-[#f8f9ff] border border-[#dce9ff] text-xs"
                  />
                  <button
                    type="button"
                    disabled={editingPkg.deliverables.length <= 1}
                    onClick={() => {
                      const next = editingPkg.deliverables.filter((_, i) => i !== idx);
                      setEditingPkg({ ...editingPkg, deliverables: next });
                    }}
                    className="sm:col-span-1 h-9 rounded-lg bg-[#eff4ff] text-[#45464d] hover:text-[#ba1a1a] disabled:opacity-40 flex items-center justify-center"
                    aria-label="Remove deliverable"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Expected Outputs Editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-xs font-semibold text-[#0b1c30]">
                Expected Outputs &amp; Handover (Scope Modal) ({editingPkg.expectedOutputs.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setEditingPkg({
                    ...editingPkg,
                    expectedOutputs: [...editingPkg.expectedOutputs, ''].slice(0, 10),
                  })
                }
                className="text-xs font-display font-bold text-accent hover:underline"
              >
                + Add Output
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {editingPkg.expectedOutputs.map((out, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={out}
                    onChange={(e) => {
                      const next = [...editingPkg.expectedOutputs];
                      next[idx] = e.target.value;
                      setEditingPkg({ ...editingPkg, expectedOutputs: next });
                    }}
                    placeholder="Deliverable handover artifact..."
                    className="flex-1 h-9 px-3 rounded-lg bg-[#f8f9ff] border border-[#dce9ff] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditingPkg({
                        ...editingPkg,
                        expectedOutputs: editingPkg.expectedOutputs.filter((_, i) => i !== idx),
                      })
                    }
                    className="h-9 w-9 rounded-lg bg-[#eff4ff] text-[#45464d] hover:text-[#ba1a1a] flex items-center justify-center"
                    aria-label="Remove expected output"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Secondary Action & Search Keywords */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Secondary Button Action
              </label>
              <select
                value={editingPkg.secondaryAction.type}
                onChange={(e) =>
                  setEditingPkg({
                    ...editingPkg,
                    secondaryAction: {
                      ...editingPkg.secondaryAction,
                      type: e.target.value as 'whatsapp' | 'call' | 'none',
                      label:
                        e.target.value === 'whatsapp'
                          ? 'WhatsApp Scope'
                          : e.target.value === 'call'
                          ? 'Call to Discuss'
                          : '',
                    },
                  })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              >
                <option value="whatsapp">WhatsApp Scope</option>
                <option value="call">Call to Discuss</option>
                <option value="none">None (Full-width Order Now)</option>
              </select>
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Secondary Button Label
              </label>
              <input
                type="text"
                disabled={editingPkg.secondaryAction.type === 'none'}
                value={editingPkg.secondaryAction.label}
                onChange={(e) =>
                  setEditingPkg({
                    ...editingPkg,
                    secondaryAction: { ...editingPkg.secondaryAction, label: e.target.value },
                  })
                }
                placeholder="WhatsApp Scope"
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Search Keywords
              </label>
              <input
                type="text"
                value={editingPkg.keywords}
                onChange={(e) => setEditingPkg({ ...editingPkg, keywords: e.target.value })}
                placeholder="seo audit schema speed"
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
          </div>

          {editingPkg.secondaryAction.type === 'whatsapp' && (
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Prefilled WhatsApp Message
              </label>
              <input
                type="text"
                value={editingPkg.secondaryAction.whatsappMessage || ''}
                onChange={(e) =>
                  setEditingPkg({
                    ...editingPkg,
                    secondaryAction: {
                      ...editingPkg.secondaryAction,
                      whatsappMessage: e.target.value,
                    },
                  })
                }
                placeholder={`Hi ${settings.brandName}, I'd like to review the scope for ${editingPkg.title || 'this package'}.`}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
          )}

          {pkgError && (
            <div className="rounded-xl bg-[#ffdad6] text-[#93000a] px-3.5 py-2.5 text-xs font-medium">
              {pkgError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditingPkg(null)}
              className="h-10 px-4 rounded-xl bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingPkg}
              className="h-10 px-5 rounded-xl bg-black text-white font-display text-xs font-semibold hover:bg-[#131b2e] disabled:opacity-60"
            >
              {savingPkg ? 'Saving...' : isNewPkg ? 'Publish Package' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {/* Packages List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {packages.map((pkg) => {
          const isHidden = pkg.active === false;
          return (
            <article
              key={pkg.id}
              className={`bg-white rounded-xl p-4 border transition-colors flex flex-col justify-between gap-3 ${
                isHidden ? 'border-[#c6c6cd] opacity-75' : 'border-[#e5eeff]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-display font-bold text-[#45464d]">
                    #{pkg.sortOrder ?? 100} · {pkg.category.toUpperCase()} · {pkg.cycleTag} ·{' '}
                    <span className={isHidden ? 'text-[#ba1a1a]' : 'text-[#005236]'}>
                      {isHidden ? 'Hidden' : 'Live'}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#0b1c30] truncate mt-0.5">
                    {pkg.title}
                  </h3>
                  <div className="font-display text-lg font-extrabold text-[#0b1c30] tabular-nums mt-1">
                    {settings.currencySymbol}
                    {pkg.price.toLocaleString()}{' '}
                    <span className="text-xs font-normal text-[#45464d]">{pkg.billingUnit}</span>
                  </div>
                </div>

                <div className="w-9 h-9 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">{pkg.icon}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#e5eeff]">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleOpenEditPackage(pkg)}
                    className="h-9 px-3 rounded-lg bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold hover:bg-[#dce9ff] transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicatePackage(pkg)}
                    className="h-9 px-3 rounded-lg bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold hover:bg-[#dce9ff] transition-colors"
                  >
                    Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePackageActive(pkg)}
                    className="h-9 px-3 rounded-lg bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold hover:bg-[#dce9ff] transition-colors"
                  >
                    {isHidden ? 'Publish' : 'Hide'}
                  </button>
                </div>

                {packagesFromFirestore && (
                  <>
                    {confirmDeletePkgId === pkg.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeletePackage(pkg.id)}
                          className="h-9 px-3 rounded-lg bg-[#ba1a1a] text-white font-display text-xs font-semibold"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeletePkgId(null)}
                          className="h-9 px-2.5 rounded-lg bg-[#eff4ff] text-[#45464d] font-display text-xs font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeletePkgId(pkg.id)}
                        className="h-9 px-3 rounded-lg text-[#ba1a1a] hover:bg-[#ffdad6]/60 font-display text-xs font-semibold transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

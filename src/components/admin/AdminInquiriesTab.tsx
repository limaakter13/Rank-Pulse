import React, { useState } from 'react';
import {
  deleteConsultation,
  submitConsultationToFirestore,
  updateConsultationFull,
} from '../../lib/firestoreStore';
import { ConsultationRecord, ConsultationStatus, StorefrontSettings } from '../../types';

interface AdminInquiriesTabProps {
  consultations: ConsultationRecord[];
  settings: StorefrontSettings;
  adminUid: string;
  onShowToast: (msg: string) => void;
}

function createEmptyInquiry(settings: StorefrontSettings): ConsultationRecord {
  return {
    requestId: `CALL-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString(),
    name: '',
    email: '',
    preferredDay: settings.connectDaySlots[0] || 'Tomorrow',
    preferredTime: settings.connectTimeSlots[0] || '10:00 AM PST',
    focusAreas: settings.connectFocusOptions[0]
      ? [settings.connectFocusOptions[0]]
      : ['Technical & On-Page SEO'],
    budgetRange: settings.connectBudgetTiers[0] || '$500 – $1,000 / mo',
    notes: '',
    status: 'pending',
  };
}

export const AdminInquiriesTab: React.FC<AdminInquiriesTabProps> = ({
  consultations,
  settings,
  adminUid,
  onShowToast,
}) => {
  const [confirmDeleteConsultId, setConfirmDeleteConsultId] = useState<string | null>(null);
  const [editingInquiry, setEditingInquiry] = useState<ConsultationRecord | null>(null);
  const [isNewInquiry, setIsNewInquiry] = useState(false);
  const [customFocusInput, setCustomFocusInput] = useState('');
  const [savingInquiry, setSavingInquiry] = useState(false);
  const [inquiryError, setInquiryError] = useState('');

  const handleQuickStatusChange = async (
    req: ConsultationRecord,
    status: ConsultationStatus
  ) => {
    try {
      await updateConsultationFull({ ...req, status });
      onShowToast(`Inquiry ${req.requestId} marked ${status}`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Unable to update inquiry');
    }
  };

  const handleOpenNew = () => {
    setInquiryError('');
    setCustomFocusInput('');
    setIsNewInquiry(true);
    setEditingInquiry(createEmptyInquiry(settings));
  };

  const handleOpenEdit = (req: ConsultationRecord) => {
    setInquiryError('');
    setCustomFocusInput('');
    setIsNewInquiry(false);
    setEditingInquiry({
      ...req,
      focusAreas: [...req.focusAreas],
    });
  };

  const toggleFocusArea = (area: string) => {
    if (!editingInquiry) return;
    const exists = editingInquiry.focusAreas.includes(area);
    const next = exists
      ? editingInquiry.focusAreas.filter((f) => f !== area)
      : [...editingInquiry.focusAreas, area].slice(0, 10);
    setEditingInquiry({ ...editingInquiry, focusAreas: next });
  };

  const handleAddCustomFocus = () => {
    if (!editingInquiry || !customFocusInput.trim()) return;
    const val = customFocusInput.trim().slice(0, 80);
    if (!editingInquiry.focusAreas.includes(val)) {
      setEditingInquiry({
        ...editingInquiry,
        focusAreas: [...editingInquiry.focusAreas, val].slice(0, 10),
      });
    }
    setCustomFocusInput('');
  };

  const handleSaveInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInquiry) return;
    setInquiryError('');

    if (!editingInquiry.name.trim() || !editingInquiry.email.trim()) {
      setInquiryError('Prospect name and email are required.');
      return;
    }

    setSavingInquiry(true);
    try {
      const payload: ConsultationRecord = {
        ...editingInquiry,
        focusAreas:
          editingInquiry.focusAreas.length > 0
            ? editingInquiry.focusAreas
            : ['Custom Growth Strategy'],
      };
      if (isNewInquiry) {
        await submitConsultationToFirestore(payload, adminUid);
        onShowToast(`Added inquiry ${payload.requestId}`);
      } else {
        await updateConsultationFull(payload);
        onShowToast(`Updated inquiry ${payload.requestId}`);
      }
      setEditingInquiry(null);
    } catch (err) {
      setInquiryError(err instanceof Error ? err.message : 'Failed to save inquiry.');
    } finally {
      setSavingInquiry(false);
    }
  };

  const handleDeleteConsultation = async (requestId: string) => {
    try {
      await deleteConsultation(requestId);
      setConfirmDeleteConsultId(null);
      onShowToast(`Inquiry ${requestId} deleted`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Unable to delete inquiry');
    }
  };

  const focusChipPool = editingInquiry
    ? Array.from(new Set([...settings.connectFocusOptions, ...editingInquiry.focusAreas]))
    : settings.connectFocusOptions;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl p-4 border border-[#e5eeff]">
        <div>
          <h2 className="font-display text-base font-bold text-[#0b1c30]">
            Discovery Calls &amp; Custom Scope Inquiries ({consultations.length})
          </h2>
          <p className="text-xs text-[#45464d]">
            Edit scheduled slots, focus areas, budget ranges, or log manual discovery leads.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenNew}
          className="h-10 px-4 rounded-xl bg-black text-white font-display text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#131b2e] transition-colors whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[17px]">add</span>
          <span>Log Inquiry</span>
        </button>
      </div>

      {/* Create / Edit Inquiry Form */}
      {editingInquiry && (
        <form
          onSubmit={handleSaveInquiry}
          className="bg-white rounded-2xl p-5 sm:p-6 border-2 border-accent/40 shadow-sm flex flex-col gap-4"
        >
          <div className="flex items-center justify-between border-b border-[#e5eeff] pb-3">
            <div>
              <span className="text-[11px] font-display font-bold text-accent block">
                {editingInquiry.requestId}
              </span>
              <h3 className="font-display text-base font-bold text-[#0b1c30]">
                {isNewInquiry ? 'Create Inquiry' : `Edit Inquiry: ${editingInquiry.name}`}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEditingInquiry(null)}
              className="w-8 h-8 rounded-lg bg-[#eff4ff] flex items-center justify-center text-[#45464d] hover:text-[#0b1c30]"
              aria-label="Close inquiry editor"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Prospect Name *
              </label>
              <input
                type="text"
                required
                value={editingInquiry.name}
                onChange={(e) => setEditingInquiry({ ...editingInquiry, name: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Prospect Email *
              </label>
              <input
                type="email"
                required
                value={editingInquiry.email}
                onChange={(e) => setEditingInquiry({ ...editingInquiry, email: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">Status</label>
              <select
                value={editingInquiry.status}
                onChange={(e) =>
                  setEditingInquiry({
                    ...editingInquiry,
                    status: e.target.value as ConsultationStatus,
                  })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              >
                <option value="pending">Pending</option>
                <option value="scheduled">Scheduled</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Preferred Day
              </label>
              <input
                type="text"
                value={editingInquiry.preferredDay}
                onChange={(e) =>
                  setEditingInquiry({ ...editingInquiry, preferredDay: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Preferred Time
              </label>
              <input
                type="text"
                value={editingInquiry.preferredTime}
                onChange={(e) =>
                  setEditingInquiry({ ...editingInquiry, preferredTime: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Budget Range
              </label>
              <input
                type="text"
                value={editingInquiry.budgetRange}
                onChange={(e) =>
                  setEditingInquiry({ ...editingInquiry, budgetRange: e.target.value })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
          </div>

          <div>
            <span className="block font-display text-xs font-semibold mb-2">Focus Areas</span>
            <div className="flex flex-wrap gap-2 mb-2">
              {focusChipPool.map((opt) => {
                const active = editingInquiry.focusAreas.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleFocusArea(opt)}
                    className={`px-3 py-1.5 rounded-lg font-display text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#e2dfff] text-[#0f0069] ring-1 ring-[#4b41e1]'
                        : 'bg-[#f8f9ff] text-[#45464d] border border-[#dce9ff]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 max-w-sm">
              <input
                type="text"
                value={customFocusInput}
                onChange={(e) => setCustomFocusInput(e.target.value)}
                placeholder="Add custom focus area..."
                className="flex-1 h-9 px-3 rounded-lg bg-[#f8f9ff] border border-[#dce9ff] text-xs"
              />
              <button
                type="button"
                onClick={handleAddCustomFocus}
                className="h-9 px-3 rounded-lg bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold"
              >
                Add
              </button>
            </div>
          </div>

          <div>
            <label className="block font-display text-xs font-semibold mb-1">
              Domain &amp; Strategist Notes
            </label>
            <textarea
              rows={2}
              value={editingInquiry.notes}
              onChange={(e) => setEditingInquiry({ ...editingInquiry, notes: e.target.value })}
              className="w-full p-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm resize-none"
            />
          </div>

          {inquiryError && (
            <div className="rounded-xl bg-[#ffdad6] text-[#93000a] px-3.5 py-2.5 text-xs font-medium">
              {inquiryError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditingInquiry(null)}
              className="h-10 px-4 rounded-xl bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingInquiry}
              className="h-10 px-5 rounded-xl bg-black text-white font-display text-xs font-semibold hover:bg-[#131b2e] disabled:opacity-60"
            >
              {savingInquiry ? 'Saving...' : isNewInquiry ? 'Save Inquiry' : 'Update Inquiry'}
            </button>
          </div>
        </form>
      )}

      {consultations.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-[#e5eeff] text-center text-sm text-[#45464d]">
          No strategy call requests yet. Submissions from the Connect tab appear here in real time.
        </div>
      ) : (
        consultations.map((c) => (
          <article
            key={c.requestId}
            className="bg-white rounded-xl p-4 sm:p-5 border border-[#e5eeff] flex flex-col gap-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#e5eeff]">
              <div>
                <div className="text-xs font-display font-bold text-accent">
                  {c.requestId} · {c.preferredDay} at {c.preferredTime}
                </div>
                <h3 className="font-display text-base font-bold text-[#0b1c30]">
                  {c.name} ({c.email})
                </h3>
                <div className="text-xs text-[#45464d] mt-0.5">
                  Budget: {c.budgetRange} · Focus: {c.focusAreas.join(', ')}
                </div>
              </div>

              <select
                value={c.status}
                onChange={(e) =>
                  handleQuickStatusChange(c, e.target.value as ConsultationStatus)
                }
                aria-label={`Inquiry status for ${c.requestId}`}
                className="h-9 px-3 rounded-lg bg-[#eff4ff] border border-[#dce9ff] font-display text-xs font-semibold text-[#0b1c30] self-start"
              >
                <option value="pending">Pending</option>
                <option value="scheduled">Scheduled</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            {c.notes && (
              <p className="text-xs text-[#45464d] bg-[#f8f9ff] rounded-lg p-2.5">{c.notes}</p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(c)}
                  className="h-9 px-3 rounded-lg bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#dce9ff]"
                >
                  <span className="material-symbols-outlined text-[15px]">edit</span>
                  <span>Edit Inquiry</span>
                </button>
                <a
                  href={`mailto:${c.email}?subject=${encodeURIComponent(
                    `${settings.brandName} Strategy Call (${c.preferredDay} at ${c.preferredTime})`
                  )}`}
                  className="h-9 px-3 rounded-lg bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#dce9ff]"
                >
                  <span className="material-symbols-outlined text-[15px]">mail</span>
                  <span>Send Calendar Invite</span>
                </a>
              </div>

              {confirmDeleteConsultId === c.requestId ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDeleteConsultation(c.requestId)}
                    className="h-9 px-3 rounded-lg bg-[#ba1a1a] text-white font-display text-xs font-semibold"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteConsultId(null)}
                    className="h-9 px-2.5 rounded-lg bg-[#eff4ff] text-[#45464d] font-display text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteConsultId(c.requestId)}
                  className="h-9 px-3 rounded-lg text-[#ba1a1a] hover:bg-[#ffdad6]/60 font-display text-xs font-semibold"
                >
                  Remove
                </button>
              )}
            </div>
          </article>
        ))
      )}
    </section>
  );
};

import React, { useEffect, useState } from 'react';
import { STITCH_ASSETS } from '../data/services';
import { ConsultationRecord, StorefrontSettings } from '../types';
import { BrandImage } from './BrandImage';

interface ConnectViewProps {
  settings: StorefrontSettings;
  consultations: ConsultationRecord[];
  onBookConsultation: (record: ConsultationRecord) => Promise<void>;
}

export const ConnectView: React.FC<ConnectViewProps> = ({
  settings,
  consultations,
  onBookConsultation,
}) => {
  const daySlots = settings.connectDaySlots;
  const timeSlots = settings.connectTimeSlots;
  const focusOptions = settings.connectFocusOptions;
  const budgetTiers = settings.connectBudgetTiers;

  const [selectedDay, setSelectedDay] = useState(daySlots[0] || '');
  const [selectedTime, setSelectedTime] = useState(timeSlots[0] || '');
  const [selectedFocus, setSelectedFocus] = useState<string[]>(
    focusOptions[0] ? [focusOptions[0]] : []
  );
  const [budgetRange, setBudgetRange] = useState(budgetTiers[0] || '');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<ConsultationRecord | null>(null);

  useEffect(() => {
    if (daySlots.length > 0 && !daySlots.includes(selectedDay)) {
      setSelectedDay(daySlots[0]);
    }
  }, [daySlots, selectedDay]);

  useEffect(() => {
    if (timeSlots.length > 0 && !timeSlots.includes(selectedTime)) {
      setSelectedTime(timeSlots[0]);
    }
  }, [timeSlots, selectedTime]);

  useEffect(() => {
    if (budgetTiers.length > 0 && !budgetTiers.includes(budgetRange)) {
      setBudgetRange(budgetTiers[0]);
    }
  }, [budgetTiers, budgetRange]);

  const whatsappClean = settings.whatsappNumber.replace(/[^0-9]/g, '');
  const telHref = `tel:${settings.phoneDisplay.replace(/[^+\d]/g, '')}`;

  const toggleFocus = (item: string) => {
    setSelectedFocus((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim()) {
      setError('Please enter your name and work email.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }

    const record: ConsultationRecord = {
      requestId: `CALL-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      name: name.trim(),
      email: email.trim(),
      preferredDay: selectedDay || daySlots[0] || 'Tomorrow',
      preferredTime: selectedTime || timeSlots[0] || '10:00 AM',
      focusAreas: selectedFocus.length > 0 ? selectedFocus : ['Custom Growth Strategy'],
      budgetRange: budgetRange || budgetTiers[0] || 'Custom',
      notes: notes.trim(),
      status: 'pending',
    };

    setSubmitting(true);
    try {
      await onBookConsultation(record);
      setConfirmed(record);
      setName('');
      setEmail('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-4 md:px-6 pt-4 md:pt-6 pb-10">
      <div className="mb-5">
        <span className="font-display text-[11px] font-bold tracking-[0.04em] text-accent block">
          {settings.connectEyebrow}
        </span>
        <h1 className="font-display text-[24px] md:text-[30px] font-bold tracking-[-0.02em] text-[#0b1c30]">
          {settings.connectHeading}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-black text-white rounded-2xl p-5 shadow-md flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <BrandImage
                src={STITCH_ASSETS.avatarUrl}
                alt={settings.connectDeskLabel}
                className="w-12 h-12 rounded-full object-cover shrink-0 border-2 border-[#6ffbbe]"
                fallbackType="avatar"
              />
              <div>
                <span className="font-display text-[11px] font-bold text-[#6ffbbe]">
                  {settings.connectDeskLabel}
                </span>
                <h2 className="font-display text-lg font-bold text-white leading-snug">
                  {settings.connectDeskTitle}
                </h2>
                <p className="text-xs text-[#9aa3ba]">{settings.connectDeskSubtitle}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              <a
                href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                  `Hi ${settings.brandName}, I'd like to discuss a custom package (${selectedFocus.join(
                    ', '
                  )}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-4 rounded-xl bg-[#6ffbbe] text-[#002113] font-display text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#4edea3] transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">chat</span>
                <span>Message on WhatsApp</span>
              </a>

              <a
                href={telHref}
                className="h-12 px-4 rounded-xl bg-[#eff4ff] text-[#0b1c30] font-display text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#dce9ff] transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">call</span>
                <span>Call {settings.phoneDisplay}</span>
              </a>
            </div>
          </div>

          {settings.connectPerks.length > 0 && (
            <div className="bg-white rounded-2xl p-5 border border-[#e5eeff] flex flex-col gap-3">
              <h3 className="font-display text-sm font-bold text-[#0b1c30]">
                Included in every enterprise scope
              </h3>
              <ul className="flex flex-col gap-2 text-sm text-[#45464d]">
                {settings.connectPerks.map((perk, idx) => (
                  <li key={`${perk}-${idx}`} className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-[#005236]">
                      verified
                    </span>
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {consultations.length > 0 && (
            <div className="bg-[#eff4ff] rounded-2xl p-4 border border-[#dce9ff]">
              <h3 className="font-display text-xs font-bold text-[#0b1c30] mb-2">
                Your Scheduled Requests ({consultations.length})
              </h3>
              <div className="flex flex-col gap-2">
                {consultations.map((c) => (
                  <div key={c.requestId} className="bg-white rounded-xl p-3 text-xs">
                    <div className="font-display font-bold text-accent">
                      {c.requestId} · {c.preferredDay} at {c.preferredTime}
                    </div>
                    <div className="text-[#0b1c30] font-medium mt-0.5">
                      {c.focusAreas.join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right Column */}
        <section className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-[#e5eeff] shadow-sm">
          {confirmed && (
            <div className="mb-5 rounded-xl bg-[#6ffbbe]/25 border border-[#4edea3] p-4 flex items-start gap-3">
              <span className="material-symbols-outlined text-[#005236] text-[22px] shrink-0">
                event_available
              </span>
              <div className="text-sm">
                <div className="font-display font-bold text-[#002113]">
                  Discovery call requested ({confirmed.requestId})
                </div>
                <p className="text-[#005236] mt-0.5">
                  Reserved for {confirmed.preferredDay} at {confirmed.preferredTime}. Calendar
                  invite sent to {confirmed.email}.
                </p>
              </div>
            </div>
          )}

          <h2 className="font-display text-lg font-bold text-[#0b1c30] mb-1">
            Schedule a 20-Minute Scope Review
          </h2>
          <p className="text-xs text-[#45464d] mb-5">
            Select a time slot and the deliverables you want us to audit beforehand.
          </p>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {/* Day Picker */}
            <div>
              <span className="block font-display text-xs font-semibold text-[#0b1c30] mb-2">
                Preferred Day
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {daySlots.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`h-10 px-3 rounded-xl font-display text-xs font-semibold transition-colors ${
                      selectedDay === day
                        ? 'bg-accent text-white'
                        : 'bg-[#eff4ff] text-[#0b1c30] hover:bg-[#dce9ff]'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Picker */}
            <div>
              <span className="block font-display text-xs font-semibold text-[#0b1c30] mb-2">
                Time Window
              </span>
              <div className="grid grid-cols-3 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTime(slot)}
                    className={`h-10 px-2 rounded-xl font-display text-xs font-semibold tabular-nums transition-colors ${
                      selectedTime === slot
                        ? 'bg-black text-white'
                        : 'bg-[#eff4ff] text-[#0b1c30] hover:bg-[#dce9ff]'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Focus Areas */}
            <div>
              <span className="block font-display text-xs font-semibold text-[#0b1c30] mb-2">
                Focus Areas
              </span>
              <div className="flex flex-wrap gap-2">
                {focusOptions.map((opt) => {
                  const active = selectedFocus.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleFocus(opt)}
                      className={`px-3 py-2 rounded-lg font-display text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#e2dfff] text-[#0f0069] ring-1 ring-[#4b41e1]'
                          : 'bg-[#f8f9ff] text-[#45464d] border border-[#dce9ff] hover:text-[#0b1c30]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Budget Tier */}
            <div>
              <span className="block font-display text-xs font-semibold text-[#0b1c30] mb-2">
                Estimated Monthly / Sprint Budget
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {budgetTiers.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setBudgetRange(tier)}
                    className={`h-10 px-3 rounded-xl font-display text-xs font-semibold tabular-nums transition-colors ${
                      budgetRange === tier
                        ? 'bg-[#0b1c30] text-white'
                        : 'bg-[#eff4ff] text-[#0b1c30] hover:bg-[#dce9ff]'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label
                  htmlFor="connect-name"
                  className="block font-display text-xs font-semibold text-[#0b1c30] mb-1"
                >
                  Your Name *
                </label>
                <input
                  id="connect-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Lee"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              <div>
                <label
                  htmlFor="connect-email"
                  className="block font-display text-xs font-semibold text-[#0b1c30] mb-1"
                >
                  Work Email *
                </label>
                <input
                  id="connect-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan@brand.io"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="connect-notes"
                className="block font-display text-xs font-semibold text-[#0b1c30] mb-1"
              >
                Website URL &amp; Context
              </label>
              <textarea
                id="connect-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share your domain and what growth bottleneck you want to solve first..."
                className="w-full p-3.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-accent resize-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-[#ffdad6] text-[#93000a] px-3.5 py-2.5 text-xs font-medium flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">error</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-black text-white font-display text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#131b2e] active:scale-[0.98] disabled:opacity-60 transition-all"
            >
              <span>{submitting ? 'Sending Request...' : 'Request Discovery Call'}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

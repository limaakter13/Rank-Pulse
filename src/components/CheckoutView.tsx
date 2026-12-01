import React, { useState } from 'react';
import { CartItem, OrderRecord, ServicePackage, StorefrontSettings } from '../types';

interface CheckoutViewProps {
  packages: ServicePackage[];
  settings: StorefrontSettings;
  cart: CartItem[];
  orders: OrderRecord[];
  onUpdateQty: (packageId: string, delta: number) => void;
  onRemoveItem: (packageId: string) => void;
  onQuickAddPackage: (packageId: string) => void;
  onBrowseServices: () => void;
  onCompleteOrder: (order: OrderRecord) => Promise<void>;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  packages,
  settings,
  cart,
  orders,
  onUpdateQty,
  onRemoveItem,
  onQuickAddPackage,
  onBrowseServices,
  onCompleteOrder,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const detailedItems = cart
    .map((item) => {
      const pkg = packages.find((p) => p.id === item.packageId);
      return pkg ? { pkg, quantity: item.quantity } : null;
    })
    .filter((entry): entry is { pkg: ServicePackage; quantity: number } => Boolean(entry));

  const totalUnits = detailedItems.reduce((sum, item) => sum + item.quantity, 0);
  const monthlySubtotal = detailedItems
    .filter((i) => i.pkg.billingType === 'monthly')
    .reduce((sum, i) => sum + i.pkg.price * i.quantity, 0);
  const oneTimeSubtotal = detailedItems
    .filter((i) => i.pkg.billingType === 'one-time')
    .reduce((sum, i) => sum + i.pkg.price * i.quantity, 0);

  const rawSubtotal = monthlySubtotal + oneTimeSubtotal;
  const discountRate = Math.max(0, settings.bundleDiscountPct) / 100;
  const bundleDiscount = totalUnits >= 2 ? Math.round(rawSubtotal * discountRate) : 0;
  const grandTotalDueToday = Math.max(0, rawSubtotal - bundleDiscount);

  const whatsappClean = settings.whatsappNumber.replace(/[^0-9]/g, '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (detailedItems.length === 0) {
      setFormError('Please add at least one service package before submitting.');
      return;
    }

    if (!customerName.trim() || !email.trim()) {
      setFormError('Full name and work email are required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setFormError('Please enter a valid work email address.');
      return;
    }

    const orderId = `RP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: OrderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      email: email.trim(),
      websiteUrl: websiteUrl.trim() || 'Not specified',
      company: company.trim() || 'Independent / Direct',
      notes: notes.trim(),
      items: detailedItems.map((entry) => ({
        id: entry.pkg.id,
        title: entry.pkg.shortTitle,
        price: entry.pkg.price,
        billingType: entry.pkg.billingType,
        quantity: entry.quantity,
      })),
      monthlyTotal: monthlySubtotal,
      oneTimeTotal: oneTimeSubtotal,
      bundleDiscount,
      grandTotalDueToday,
      status: 'new',
    };

    setSubmitting(true);
    try {
      await onCompleteOrder(newOrder);
      setLatestOrder(newOrder);
      setCustomerName('');
      setEmail('');
      setWebsiteUrl('');
      setCompany('');
      setNotes('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit order right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyReceipt = (order: OrderRecord) => {
    const lines = [
      `${settings.brandName} Order Confirmation: ${order.orderId}`,
      `Client: ${order.customerName} (${order.email})`,
      `Website: ${order.websiteUrl}`,
      `Packages:`,
      ...order.items.map(
        (i) =>
          `- ${i.title} x${i.quantity} (${settings.currencySymbol}${(
            i.price * i.quantity
          ).toLocaleString()}${i.billingType === 'monthly' ? '/mo' : ''})`
      ),
      order.bundleDiscount > 0
        ? `Bundle Discount (${settings.bundleDiscountPct}%): -${settings.currencySymbol}${order.bundleDiscount.toLocaleString()}`
        : '',
      `Total Initial Scope: ${settings.currencySymbol}${order.grandTotalDueToday.toLocaleString()}`,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard?.writeText(lines);
    setCopiedId(order.orderId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-4 md:px-6 pt-4 md:pt-6 pb-10">
      <div className="mb-5">
        <span className="font-display text-[11px] font-bold tracking-[0.04em] text-accent block">
          {settings.checkoutEyebrow}
        </span>
        <h1 className="font-display text-[24px] md:text-[30px] font-bold tracking-[-0.02em] text-[#0b1c30]">
          {settings.checkoutHeading}
        </h1>
      </div>

      {/* Confirmation State */}
      {latestOrder && (
        <section className="mb-6 bg-white rounded-2xl p-5 sm:p-6 border border-[#6ffbbe] shadow-sm">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-[#6ffbbe] text-[#002113] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">check_circle</span>
            </div>
            <div className="flex-1">
              <div className="text-xs font-display font-bold text-[#005236]">
                Order Logged · {latestOrder.orderId}
              </div>
              <h2 className="font-display text-lg font-bold text-[#0b1c30]">
                Kickoff brief received for {latestOrder.customerName}
              </h2>
              <p className="text-sm text-[#45464d] mt-0.5">
                Your lead growth strategist will send your onboarding workspace and sprint schedule
                to <span className="font-medium text-[#0b1c30]">{latestOrder.email}</span> within 4
                business hours.
              </p>
            </div>
          </div>

          <div className="bg-[#f8f9ff] rounded-xl p-4 mb-4 flex flex-col gap-2 text-sm">
            {latestOrder.items.map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="flex items-center justify-between">
                <span className="text-[#0b1c30] font-medium">
                  {item.title} × {item.quantity}
                </span>
                <span className="font-display font-bold tabular-nums text-[#0b1c30]">
                  {settings.currencySymbol}
                  {(item.price * item.quantity).toLocaleString()}
                  {item.billingType === 'monthly' ? '/mo' : ''}
                </span>
              </div>
            ))}
            {latestOrder.bundleDiscount > 0 && (
              <div className="flex items-center justify-between text-[#005236] font-medium pt-1 border-t border-[#e5eeff]">
                <span>Multi-Package Bundle Discount ({settings.bundleDiscountPct}%)</span>
                <span className="tabular-nums">
                  -{settings.currencySymbol}
                  {latestOrder.bundleDiscount.toLocaleString()}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between font-display font-extrabold text-base pt-2 border-t border-[#dce9ff]">
              <span>Total Initial Scope</span>
              <span className="tabular-nums">
                {settings.currencySymbol}
                {latestOrder.grandTotalDueToday.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                `Hi ${settings.brandName}, I just submitted Order ${latestOrder.orderId} (${settings.currencySymbol}${latestOrder.grandTotalDueToday}) for ${latestOrder.websiteUrl}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 px-4 rounded-xl bg-[#6ffbbe] text-[#002113] font-display text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#4edea3] transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">chat</span>
              <span>Fast-Track via WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => handleCopyReceipt(latestOrder)}
              className="h-11 px-4 rounded-xl bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#dce9ff] transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">content_copy</span>
              <span>
                {copiedId === latestOrder.orderId ? 'Copied Summary' : 'Copy Order Summary'}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Main Bag + Form Grid */}
      {detailedItems.length === 0 ? (
        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-[#e5eeff] text-center flex flex-col items-center">
          <div className="w-14 h-14 rounded-full bg-[#eff4ff] text-accent flex items-center justify-center mb-3">
            <span className="material-symbols-outlined text-[28px]">shopping_bag</span>
          </div>
          <h2 className="font-display text-lg font-bold text-[#0b1c30] mb-1">
            Your package bag is empty
          </h2>
          <p className="text-sm text-[#45464d] max-w-md mb-5">
            {settings.bundleDiscountPct > 0
              ? `Add 2 or more packages to automatically unlock a ${settings.bundleDiscountPct}% multi-service bundle discount on your first sprint.`
              : 'Select any package from our catalog to begin onboarding.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {packages
              .filter((p) => p.active !== false)
              .slice(0, 3)
              .map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => onQuickAddPackage(pkg.id)}
                  className="h-10 px-3.5 rounded-xl bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold hover:bg-[#dce9ff] transition-colors"
                >
                  + {pkg.shortTitle} ({settings.currencySymbol}
                  {pkg.price.toLocaleString()})
                </button>
              ))}
          </div>
          <button
            type="button"
            onClick={onBrowseServices}
            className="h-12 px-6 rounded-xl bg-black text-white font-display text-sm font-semibold hover:bg-[#131b2e] transition-colors"
          >
            Browse Full Service Catalog
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Selected Packages List */}
          <section className="lg:col-span-7 flex flex-col gap-3">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display text-base font-bold text-[#0b1c30]">
                Selected Packages ({totalUnits})
              </h2>
              {totalUnits === 1 && settings.bundleDiscountPct > 0 && (
                <button
                  type="button"
                  onClick={onBrowseServices}
                  className="text-xs font-display font-semibold text-accent hover:underline"
                >
                  + Add 1 more for {settings.bundleDiscountPct}% bundle savings
                </button>
              )}
            </div>

            {detailedItems.map(({ pkg, quantity }) => (
              <article
                key={pkg.id}
                className="bg-white rounded-xl p-4 border border-[#e5eeff] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px]">{pkg.icon}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-display font-bold text-[#45464d]">
                      {pkg.cadenceLabel} · {pkg.cycleTag}
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#0b1c30] truncate">
                      {pkg.title}
                    </h3>
                    <div className="text-xs text-[#45464d] mt-0.5 tabular-nums">
                      {settings.currencySymbol}
                      {pkg.price.toLocaleString()} {pkg.billingUnit}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#e5eeff]">
                  <div className="flex items-center gap-1 bg-[#eff4ff] rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(pkg.id, -1)}
                      aria-label={`Decrease quantity of ${pkg.shortTitle}`}
                      className="w-8 h-8 rounded-md flex items-center justify-center text-[#0b1c30] hover:bg-white transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">remove</span>
                    </button>
                    <span className="w-7 text-center font-display text-sm font-bold tabular-nums text-[#0b1c30]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(pkg.id, 1)}
                      aria-label={`Increase quantity of ${pkg.shortTitle}`}
                      className="w-8 h-8 rounded-md flex items-center justify-center text-[#0b1c30] hover:bg-white transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">add</span>
                    </button>
                  </div>

                  <div className="text-right min-w-[74px]">
                    <div className="font-display text-base font-extrabold text-[#0b1c30] tabular-nums">
                      {settings.currencySymbol}
                      {(pkg.price * quantity).toLocaleString()}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(pkg.id)}
                      className="text-[11px] font-medium text-[#76777d] hover:text-[#ba1a1a] transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}

            {/* Investment Breakdown */}
            <div className="bg-white rounded-xl p-5 border border-[#e5eeff] mt-1 flex flex-col gap-2.5">
              <h3 className="font-display text-sm font-bold text-[#0b1c30] pb-2 border-b border-[#e5eeff]">
                Investment Breakdown
              </h3>
              {oneTimeSubtotal > 0 && (
                <div className="flex items-center justify-between text-sm text-[#45464d]">
                  <span>One-time sprints &amp; builds</span>
                  <span className="font-display font-semibold text-[#0b1c30] tabular-nums">
                    {settings.currencySymbol}
                    {oneTimeSubtotal.toLocaleString()}
                  </span>
                </div>
              )}
              {monthlySubtotal > 0 && (
                <div className="flex items-center justify-between text-sm text-[#45464d]">
                  <span>First-month retainers</span>
                  <span className="font-display font-semibold text-[#0b1c30] tabular-nums">
                    {settings.currencySymbol}
                    {monthlySubtotal.toLocaleString()}/mo
                  </span>
                </div>
              )}
              {bundleDiscount > 0 && (
                <div className="flex items-center justify-between text-sm text-[#005236] font-medium">
                  <span>Multi-package bundle savings ({settings.bundleDiscountPct}%)</span>
                  <span className="font-display font-bold tabular-nums">
                    -{settings.currencySymbol}
                    {bundleDiscount.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-2.5 border-t border-[#e5eeff]">
                <span className="font-display text-sm font-bold text-[#0b1c30]">
                  Total Initial Scope
                </span>
                <span className="font-display text-2xl font-extrabold text-[#0b1c30] tabular-nums">
                  {settings.currencySymbol}
                  {grandTotalDueToday.toLocaleString()}
                </span>
              </div>
            </div>
          </section>

          {/* Onboarding & Order Submission Form */}
          <section className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-[#e5eeff] shadow-sm">
            <h2 className="font-display text-base font-bold text-[#0b1c30] mb-1">
              {settings.checkoutFormHeading}
            </h2>
            <p className="text-xs text-[#45464d] mb-4">{settings.checkoutFormSubheading}</p>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block font-display text-xs font-semibold text-[#0b1c30] mb-1"
                >
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block font-display text-xs font-semibold text-[#0b1c30] mb-1"
                >
                  Work Email *
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="checkout-website"
                    className="block font-display text-xs font-semibold text-[#0b1c30] mb-1"
                  >
                    Website URL
                  </label>
                  <input
                    id="checkout-website"
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yoursite.com"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-company"
                    className="block font-display text-xs font-semibold text-[#0b1c30] mb-1"
                  >
                    Company
                  </label>
                  <input
                    id="checkout-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Northstar Inc."
                    className="w-full h-11 px-3.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-notes"
                  className="block font-display text-xs font-semibold text-[#0b1c30] mb-1"
                >
                  Target Goals or Competitors
                </label>
                <textarea
                  id="checkout-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share priority pages, CMS stack, or target launch window..."
                  className="w-full p-3.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#ffdad6] text-[#93000a] px-3.5 py-2.5 text-xs font-medium flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">error</span>
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-xl bg-black text-white font-display text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#131b2e] active:scale-[0.98] disabled:opacity-60 transition-all mt-1"
              >
                <span>{submitting ? 'Submitting Order...' : settings.checkoutSubmitLabel}</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </form>
          </section>
        </div>
      )}

      {/* Recent Orders History */}
      {orders.length > 0 && (
        <section className="mt-8 pt-6 border-t border-[#e5eeff]">
          <h2 className="font-display text-sm font-bold text-[#0b1c30] mb-3">
            Your Submitted Orders ({orders.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {orders.map((ord) => (
              <div
                key={ord.orderId}
                className="bg-white rounded-xl p-4 border border-[#e5eeff] flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="font-display text-xs font-bold text-accent">
                    {ord.orderId} · {ord.status.replace('_', ' ')} ·{' '}
                    {new Date(ord.createdAt).toLocaleDateString()}
                  </div>
                  <div className="font-display text-sm font-semibold text-[#0b1c30] truncate">
                    {ord.items.map((i) => `${i.title} (${i.quantity})`).join(', ')}
                  </div>
                  <div className="text-xs text-[#45464d] truncate">
                    {ord.customerName} · {ord.websiteUrl}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-display text-base font-extrabold text-[#0b1c30] tabular-nums">
                    {settings.currencySymbol}
                    {ord.grandTotalDueToday.toLocaleString()}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyReceipt(ord)}
                    className="text-[11px] font-display font-semibold text-[#4b41e1] hover:underline"
                  >
                    {copiedId === ord.orderId ? 'Copied' : 'Copy Summary'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

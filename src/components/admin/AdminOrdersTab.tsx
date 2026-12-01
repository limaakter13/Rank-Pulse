import React, { useState } from 'react';
import {
  deleteOrder,
  submitOrderToFirestore,
  updateOrderFull,
} from '../../lib/firestoreStore';
import {
  OrderLineItem,
  OrderRecord,
  OrderStatus,
  ServicePackage,
  StorefrontSettings,
} from '../../types';

interface AdminOrdersTabProps {
  orders: OrderRecord[];
  packages: ServicePackage[];
  settings: StorefrontSettings;
  adminUid: string;
  onShowToast: (msg: string) => void;
}

function recalculateOrderTotals(
  items: OrderLineItem[],
  bundleDiscount: number
): Pick<OrderRecord, 'monthlyTotal' | 'oneTimeTotal' | 'grandTotalDueToday'> {
  const monthlyTotal = items
    .filter((i) => i.billingType === 'monthly')
    .reduce((sum, i) => sum + Number(i.price || 0) * Number(i.quantity || 1), 0);
  const oneTimeTotal = items
    .filter((i) => i.billingType === 'one-time')
    .reduce((sum, i) => sum + Number(i.price || 0) * Number(i.quantity || 1), 0);
  const grandTotalDueToday = Math.max(0, monthlyTotal + oneTimeTotal - Math.max(0, bundleDiscount));
  return { monthlyTotal, oneTimeTotal, grandTotalDueToday };
}

function createEmptyOrder(packages: ServicePackage[]): OrderRecord {
  const starterPkg = packages[0];
  const initialItem: OrderLineItem = starterPkg
    ? {
        id: starterPkg.id,
        title: starterPkg.shortTitle,
        price: starterPkg.price,
        billingType: starterPkg.billingType,
        quantity: 1,
      }
    : {
        id: 'custom-sprint',
        title: 'Custom Growth Sprint',
        price: 500,
        billingType: 'one-time',
        quantity: 1,
      };
  const totals = recalculateOrderTotals([initialItem], 0);

  return {
    orderId: `RP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString(),
    customerName: '',
    email: '',
    websiteUrl: '',
    company: '',
    notes: '',
    items: [initialItem],
    monthlyTotal: totals.monthlyTotal,
    oneTimeTotal: totals.oneTimeTotal,
    bundleDiscount: 0,
    grandTotalDueToday: totals.grandTotalDueToday,
    status: 'new',
  };
}

export const AdminOrdersTab: React.FC<AdminOrdersTabProps> = ({
  orders,
  packages,
  settings,
  adminUid,
  onShowToast,
}) => {
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);
  const [editingOrder, setEditingOrder] = useState<OrderRecord | null>(null);
  const [isNewOrder, setIsNewOrder] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');

  const filteredOrders =
    orderStatusFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === orderStatusFilter);

  const handleQuickStatusChange = async (order: OrderRecord, status: OrderStatus) => {
    try {
      await updateOrderFull({ ...order, status });
      onShowToast(`Order ${order.orderId} marked ${status.replace('_', ' ')}`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Unable to update order');
    }
  };

  const handleOpenNewOrder = () => {
    setOrderError('');
    setIsNewOrder(true);
    setEditingOrder(createEmptyOrder(packages));
  };

  const handleOpenEditOrder = (order: OrderRecord) => {
    setOrderError('');
    setIsNewOrder(false);
    setEditingOrder({
      ...order,
      items: order.items.map((item) => ({ ...item })),
    });
  };

  const applyItemsChange = (nextItems: OrderLineItem[], discountVal: number) => {
    if (!editingOrder) return;
    const totals = recalculateOrderTotals(nextItems, discountVal);
    setEditingOrder({
      ...editingOrder,
      items: nextItems,
      bundleDiscount: discountVal,
      ...totals,
    });
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    setOrderError('');

    if (!editingOrder.customerName.trim() || !editingOrder.email.trim()) {
      setOrderError('Customer name and email are required.');
      return;
    }

    if (editingOrder.items.length === 0) {
      setOrderError('Order must contain at least 1 line item.');
      return;
    }

    setSavingOrder(true);
    try {
      if (isNewOrder) {
        await submitOrderToFirestore(editingOrder, adminUid);
        onShowToast(`Created order ${editingOrder.orderId}`);
      } else {
        await updateOrderFull(editingOrder);
        onShowToast(`Updated order ${editingOrder.orderId}`);
      }
      setEditingOrder(null);
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : 'Failed to save order.');
    } finally {
      setSavingOrder(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      await deleteOrder(orderId);
      setConfirmDeleteOrderId(null);
      onShowToast(`Order ${orderId} deleted`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Unable to delete order');
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl p-4 border border-[#e5eeff]">
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="font-display text-base font-bold text-[#0b1c30]">
            Client Orders ({filteredOrders.length})
          </h2>
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['all', 'new', 'in_progress', 'delivered', 'archived'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setOrderStatusFilter(st)}
                className={`h-8 px-3 rounded-lg font-display text-xs font-semibold transition-colors whitespace-nowrap ${
                  orderStatusFilter === st
                    ? 'bg-[#0b1c30] text-white'
                    : 'bg-[#eff4ff] text-[#45464d] hover:text-[#0b1c30]'
                }`}
              >
                {st === 'all' ? 'All' : st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenNewOrder}
          className="h-10 px-4 rounded-xl bg-black text-white font-display text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#131b2e] transition-colors whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[17px]">add</span>
          <span>Create Order</span>
        </button>
      </div>

      {/* Create / Edit Order Form */}
      {editingOrder && (
        <form
          onSubmit={handleSaveOrder}
          className="bg-white rounded-2xl p-5 sm:p-6 border-2 border-accent/40 shadow-sm flex flex-col gap-4"
        >
          <div className="flex items-center justify-between border-b border-[#e5eeff] pb-3">
            <div>
              <span className="text-[11px] font-display font-bold text-accent block">
                {editingOrder.orderId}
              </span>
              <h3 className="font-display text-base font-bold text-[#0b1c30]">
                {isNewOrder ? 'Create Client Order' : `Edit Order: ${editingOrder.customerName}`}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEditingOrder(null)}
              className="w-8 h-8 rounded-lg bg-[#eff4ff] flex items-center justify-center text-[#45464d] hover:text-[#0b1c30]"
              aria-label="Close order editor"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Client Name *
              </label>
              <input
                type="text"
                required
                value={editingOrder.customerName}
                onChange={(e) =>
                  setEditingOrder({ ...editingOrder, customerName: e.target.value })
                }
                placeholder="Alex Rivera"
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">
                Client Email *
              </label>
              <input
                type="email"
                required
                value={editingOrder.email}
                onChange={(e) => setEditingOrder({ ...editingOrder, email: e.target.value })}
                placeholder="alex@company.com"
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">Status</label>
              <select
                value={editingOrder.status}
                onChange={(e) =>
                  setEditingOrder({ ...editingOrder, status: e.target.value as OrderStatus })
                }
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              >
                <option value="new">New</option>
                <option value="in_progress">In Progress</option>
                <option value="delivered">Delivered</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="block font-display text-xs font-semibold mb-1">Company</label>
              <input
                type="text"
                value={editingOrder.company}
                onChange={(e) => setEditingOrder({ ...editingOrder, company: e.target.value })}
                placeholder="Northstar Inc."
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-display text-xs font-semibold mb-1">Website URL</label>
              <input
                type="text"
                value={editingOrder.websiteUrl}
                onChange={(e) =>
                  setEditingOrder({ ...editingOrder, websiteUrl: e.target.value })
                }
                placeholder="https://clientdomain.com"
                className="w-full h-10 px-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
              />
            </div>
          </div>

          {/* Line Items Editor */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-xs font-semibold text-[#0b1c30]">
                Order Line Items ({editingOrder.items.length})
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const pkg = packages.find((p) => p.id === e.target.value);
                    if (pkg) {
                      const next = [
                        ...editingOrder.items,
                        {
                          id: pkg.id,
                          title: pkg.shortTitle,
                          price: pkg.price,
                          billingType: pkg.billingType,
                          quantity: 1,
                        },
                      ].slice(0, 15);
                      applyItemsChange(next, editingOrder.bundleDiscount);
                    }
                    e.target.value = '';
                  }}
                  aria-label="Add package from catalog"
                  className="h-8 px-2.5 rounded-lg bg-[#eff4ff] border border-[#dce9ff] text-xs font-display font-semibold"
                >
                  <option value="" disabled>
                    + Add Catalog Package
                  </option>
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortTitle} ({settings.currencySymbol}
                      {p.price})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const customItem: OrderLineItem = {
                      id: `custom-${Date.now().toString(36).slice(-4)}`,
                      title: 'Custom Line Item',
                      price: 100,
                      billingType: 'one-time',
                      quantity: 1,
                    };
                    applyItemsChange(
                      [...editingOrder.items, customItem].slice(0, 15),
                      editingOrder.bundleDiscount
                    );
                  }}
                  className="text-xs font-display font-bold text-accent hover:underline"
                >
                  + Custom Line Item
                </button>
              </div>
            </div>

            {editingOrder.items.map((item, idx) => (
              <div key={`${item.id}-${idx}`} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...editingOrder.items];
                    next[idx] = { ...next[idx], title: e.target.value };
                    applyItemsChange(next, editingOrder.bundleDiscount);
                  }}
                  placeholder="Service title"
                  className="sm:col-span-5 h-9 px-3 rounded-lg bg-[#f8f9ff] border border-[#dce9ff] text-xs"
                />
                <input
                  type="number"
                  min={0}
                  value={item.price}
                  onChange={(e) => {
                    const next = [...editingOrder.items];
                    next[idx] = { ...next[idx], price: Number(e.target.value) };
                    applyItemsChange(next, editingOrder.bundleDiscount);
                  }}
                  placeholder="Price"
                  className="sm:col-span-2 h-9 px-3 rounded-lg bg-[#f8f9ff] border border-[#dce9ff] text-xs tabular-nums"
                />
                <select
                  value={item.billingType}
                  onChange={(e) => {
                    const next = [...editingOrder.items];
                    next[idx] = {
                      ...next[idx],
                      billingType: e.target.value as 'monthly' | 'one-time',
                    };
                    applyItemsChange(next, editingOrder.bundleDiscount);
                  }}
                  className="sm:col-span-2 h-9 px-2 rounded-lg bg-[#f8f9ff] border border-[#dce9ff] text-xs"
                >
                  <option value="monthly">/mo</option>
                  <option value="one-time">one-time</option>
                </select>
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => {
                    const next = [...editingOrder.items];
                    next[idx] = { ...next[idx], quantity: Math.max(1, Number(e.target.value)) };
                    applyItemsChange(next, editingOrder.bundleDiscount);
                  }}
                  placeholder="Qty"
                  className="sm:col-span-2 h-9 px-3 rounded-lg bg-[#f8f9ff] border border-[#dce9ff] text-xs tabular-nums"
                />
                <button
                  type="button"
                  disabled={editingOrder.items.length <= 1}
                  onClick={() => {
                    const next = editingOrder.items.filter((_, i) => i !== idx);
                    applyItemsChange(next, editingOrder.bundleDiscount);
                  }}
                  className="sm:col-span-1 h-9 rounded-lg bg-[#eff4ff] text-[#45464d] hover:text-[#ba1a1a] disabled:opacity-40 flex items-center justify-center"
                  aria-label="Remove order line item"
                >
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
            ))}
          </div>

          {/* Totals & Discount (Auto-calculated + Overridable) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#f8f9ff] rounded-xl p-3 border border-[#e5eeff]">
            <div>
              <label className="block font-display text-[11px] font-semibold mb-1">
                Monthly ({settings.currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                value={editingOrder.monthlyTotal}
                onChange={(e) =>
                  setEditingOrder({ ...editingOrder, monthlyTotal: Number(e.target.value) })
                }
                className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block font-display text-[11px] font-semibold mb-1">
                One-Time ({settings.currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                value={editingOrder.oneTimeTotal}
                onChange={(e) =>
                  setEditingOrder({ ...editingOrder, oneTimeTotal: Number(e.target.value) })
                }
                className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block font-display text-[11px] font-semibold mb-1">
                Discount ({settings.currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                value={editingOrder.bundleDiscount}
                onChange={(e) => applyItemsChange(editingOrder.items, Number(e.target.value))}
                className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block font-display text-[11px] font-semibold mb-1">
                Due Today ({settings.currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                value={editingOrder.grandTotalDueToday}
                onChange={(e) =>
                  setEditingOrder({
                    ...editingOrder,
                    grandTotalDueToday: Number(e.target.value),
                  })
                }
                className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#dce9ff] text-xs font-bold tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block font-display text-xs font-semibold mb-1">
              Project Notes &amp; Internal Context
            </label>
            <textarea
              rows={2}
              value={editingOrder.notes}
              onChange={(e) => setEditingOrder({ ...editingOrder, notes: e.target.value })}
              placeholder="Client brief, goals, or internal sprint notes..."
              className="w-full p-3 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm resize-none"
            />
          </div>

          {orderError && (
            <div className="rounded-xl bg-[#ffdad6] text-[#93000a] px-3.5 py-2.5 text-xs font-medium">
              {orderError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditingOrder(null)}
              className="h-10 px-4 rounded-xl bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingOrder}
              className="h-10 px-5 rounded-xl bg-black text-white font-display text-xs font-semibold hover:bg-[#131b2e] disabled:opacity-60"
            >
              {savingOrder ? 'Saving...' : isNewOrder ? 'Create Order' : 'Save Order Changes'}
            </button>
          </div>
        </form>
      )}

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-[#e5eeff] text-center text-sm text-[#45464d]">
          No orders match this status yet. Submit via Checkout or click &ldquo;Create Order&rdquo;
          above.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredOrders.map((ord) => (
            <article
              key={ord.orderId}
              className="bg-white rounded-xl p-4 sm:p-5 border border-[#e5eeff] flex flex-col gap-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#e5eeff]">
                <div>
                  <div className="text-xs font-display font-bold text-accent">
                    {ord.orderId} · {new Date(ord.createdAt).toLocaleString()}
                  </div>
                  <h3 className="font-display text-base font-bold text-[#0b1c30]">
                    {ord.customerName}
                    {ord.company ? ` — ${ord.company}` : ''}
                  </h3>
                  <div className="text-xs text-[#45464d]">
                    {ord.email} · {ord.websiteUrl || 'No URL provided'}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 self-start sm:self-center">
                  <span className="font-display text-xl font-extrabold text-[#0b1c30] tabular-nums">
                    {settings.currencySymbol}
                    {ord.grandTotalDueToday.toLocaleString()}
                  </span>
                  <select
                    value={ord.status}
                    onChange={(e) =>
                      handleQuickStatusChange(ord, e.target.value as OrderStatus)
                    }
                    aria-label={`Order status for ${ord.orderId}`}
                    className="h-9 px-3 rounded-lg bg-[#eff4ff] border border-[#dce9ff] font-display text-xs font-semibold text-[#0b1c30]"
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="delivered">Delivered</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1 text-sm">
                {ord.items.map((item, idx) => (
                  <div key={`${item.id}-${idx}`} className="flex justify-between text-[#0b1c30]">
                    <span>
                      {item.title} × {item.quantity}
                    </span>
                    <span className="font-display font-semibold tabular-nums">
                      {settings.currencySymbol}
                      {(item.price * item.quantity).toLocaleString()}
                      {item.billingType === 'monthly' ? '/mo' : ''}
                    </span>
                  </div>
                ))}
                {ord.bundleDiscount > 0 && (
                  <div className="flex justify-between text-xs text-[#005236] font-semibold">
                    <span>Discount applied</span>
                    <span>
                      -{settings.currencySymbol}
                      {ord.bundleDiscount.toLocaleString()}
                    </span>
                  </div>
                )}
                {ord.notes && (
                  <p className="text-xs text-[#45464d] bg-[#f8f9ff] rounded-lg p-2.5 mt-2">
                    Notes: {ord.notes}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEditOrder(ord)}
                    className="h-9 px-3 rounded-lg bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#dce9ff]"
                  >
                    <span className="material-symbols-outlined text-[15px]">edit</span>
                    <span>Edit Order</span>
                  </button>
                  <a
                    href={`mailto:${ord.email}?subject=${encodeURIComponent(
                      `Kickoff Update for ${ord.orderId}`
                    )}`}
                    className="h-9 px-3 rounded-lg bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#dce9ff]"
                  >
                    <span className="material-symbols-outlined text-[15px]">mail</span>
                    <span>Email Client</span>
                  </a>
                </div>

                {confirmDeleteOrderId === ord.orderId ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(ord.orderId)}
                      className="h-9 px-3 rounded-lg bg-[#ba1a1a] text-white font-display text-xs font-semibold"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteOrderId(null)}
                      className="h-9 px-2.5 rounded-lg bg-[#eff4ff] text-[#45464d] font-display text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteOrderId(ord.orderId)}
                    className="h-9 px-3 rounded-lg text-[#ba1a1a] hover:bg-[#ffdad6]/60 font-display text-xs font-semibold"
                  >
                    Delete Order
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

import { signInWithPopup, signOut, User } from 'firebase/auth';
import React, { useEffect, useState } from 'react';
import { auth, googleProvider, SUPER_ADMIN_EMAIL } from '../lib/firebase';
import {
  addAdminMember,
  removeAdminMember,
  saveStorefrontSettings,
  subscribeAdmins,
  subscribeAllConsultations,
  subscribeAllOrders,
} from '../lib/firestoreStore';
import {
  AdminMember,
  ConsultationRecord,
  OrderRecord,
  ServicePackage,
  StorefrontSettings,
} from '../types';
import { AdminHomeProofTab } from './admin/AdminHomeProofTab';
import { AdminInquiriesTab } from './admin/AdminInquiriesTab';
import { AdminOrdersTab } from './admin/AdminOrdersTab';
import { AdminPackagesTab } from './admin/AdminPackagesTab';
import { AdminSiteContentTab } from './admin/AdminSiteContentTab';

interface AdminViewProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecking: boolean;
  packages: ServicePackage[];
  packagesFromFirestore: boolean;
  settings: StorefrontSettings;
  onShowToast: (msg: string) => void;
}

type AdminSection = 'packages' | 'orders' | 'inquiries' | 'content' | 'home' | 'team';

export const AdminView: React.FC<AdminViewProps> = ({
  user,
  authReady,
  isAdmin,
  adminChecking,
  packages,
  packagesFromFirestore,
  settings,
  onShowToast,
}) => {
  const [activeSection, setActiveSection] = useState<AdminSection>('packages');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Admin Firestore collections
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [admins, setAdmins] = useState<AdminMember[]>([]);

  // Storefront settings draft shared across Site Content & Home tabs
  const [brandForm, setBrandForm] = useState<StorefrontSettings>(settings);
  const [savingBrand, setSavingBrand] = useState(false);

  // Team admin add form
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [teamError, setTeamError] = useState('');

  useEffect(() => {
    setBrandForm(settings);
  }, [settings]);

  useEffect(() => {
    if (!isAdmin) return;
    const unsubOrders = subscribeAllOrders(setOrders, (err) => onShowToast(err.message));
    const unsubConsults = subscribeAllConsultations(setConsultations, (err) =>
      onShowToast(err.message)
    );
    const unsubAdmins = subscribeAdmins(setAdmins, (err) => onShowToast(err.message));

    return () => {
      unsubOrders();
      unsubConsults();
      unsubAdmins();
    };
  }, [isAdmin, onShowToast]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    onShowToast('Signed out of Admin Portal');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBrand(true);
    try {
      await saveStorefrontSettings(brandForm);
      onShowToast('Storefront content & branding saved');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Failed to save storefront settings');
    } finally {
      setSavingBrand(false);
    }
  };

  const handleExportClientKit = () => {
    const bundle = {
      exportedAt: new Date().toISOString(),
      storefrontSettings: brandForm,
      servicePackages: packages,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${brandForm.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-client-kit.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Exported client white-label bundle JSON');
  };

  const handleCopyRateCard = () => {
    const activeList = packages.filter((p) => p.active !== false);
    const md = [
      `# ${brandForm.brandName} — Service Packages & Rate Card`,
      `Contact: ${brandForm.contactEmail} | ${brandForm.phoneDisplay}`,
      `Multi-Package Bundle Savings: ${brandForm.bundleDiscountPct}% off when combining 2+ packages`,
      '',
      ...activeList.map(
        (p) =>
          `## ${p.title} — ${brandForm.currencySymbol}${p.price.toLocaleString()} ${p.billingUnit} (${p.cycleTag})\n` +
          p.deliverables.map((d) => `- **${d.lead}** ${d.detail}`).join('\n')
      ),
    ].join('\n');
    navigator.clipboard?.writeText(md);
    onShowToast('Copied formatted client rate card');
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamError('');
    const normalized = newAdminEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setTeamError('Enter a valid Google account email address.');
      return;
    }
    if (!user?.email) return;

    setAddingAdmin(true);
    try {
      await addAdminMember(normalized, user.email);
      setNewAdminEmail('');
      onShowToast(`Added ${normalized} as Admin`);
    } catch (err) {
      setTeamError(err instanceof Error ? err.message : 'Failed to add admin');
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (admin: AdminMember) => {
    try {
      await removeAdminMember(admin.id);
      onShowToast(`Removed ${admin.email}`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Failed to remove admin');
    }
  };

  if (!authReady || adminChecking) {
    return (
      <div className="max-w-4xl mx-auto w-full px-4 md:px-6 py-16 text-center">
        <div className="bg-white rounded-2xl p-8 border border-[#e5eeff] inline-flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[32px] text-accent animate-spin">
            progress_activity
          </span>
          <span className="font-display text-sm font-semibold text-[#0b1c30]">
            Verifying admin session...
          </span>
        </div>
      </div>
    );
  }

  // Unauthenticated Login Screen
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto w-full px-4 md:px-6 pt-6 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          <section className="md:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-[#e5eeff] shadow-sm flex flex-col justify-between gap-6">
            <div>
              <span className="font-display text-[11px] font-bold tracking-[0.04em] text-accent block mb-1.5">
                Agency Operations &amp; Reseller Backend
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0b1c30] mb-3">
                Admin Portal Sign-In
              </h1>
              <p className="text-sm text-[#45464d] leading-relaxed mb-6">
                Sign in with your authorized Google account to manage packages, categories,
                orders, inquiries, frontend copy, theme colors, and team admins.
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl bg-[#ffdad6] text-[#93000a] px-4 py-3 text-xs font-medium"
                >
                  {authError}
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={signingIn}
                className="w-full sm:w-auto h-12 px-6 rounded-xl bg-black text-white font-display text-sm font-semibold flex items-center justify-center gap-2.5 hover:bg-[#131b2e] active:scale-[0.98] disabled:opacity-60 transition-all"
              >
                <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
                <span>{signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}</span>
              </button>
            </div>

            <div className="pt-4 border-t border-[#e5eeff] text-xs text-[#45464d]">
              Primary owner account:{' '}
              <span className="font-semibold text-[#0b1c30]">{SUPER_ADMIN_EMAIL}</span>
            </div>
          </section>

          <aside className="md:col-span-5 bg-black text-white rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div>
              <span className="font-display text-[11px] font-bold text-[#6ffbbe] block mb-1">
                Built for Client Delivery &amp; Resale
              </span>
              <h2 className="font-display text-lg font-bold mb-3">
                What you control inside Admin
              </h2>
              <ul className="flex flex-col gap-2.5 text-sm text-[#dae2fd]">
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[18px] text-[#6ffbbe] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>Edit every frontend headline, CTA, metric, step, and booking option</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[18px] text-[#6ffbbe] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>Create, edit, duplicate, hide, or delete packages &amp; categories</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[18px] text-[#6ffbbe] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>Full CRUD on client orders, line items, discounts, and call inquiries</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[18px] text-[#6ffbbe] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>Live accent color picker &amp; one-click JSON client kit export</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // Authenticated but NOT Admin
  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto w-full px-4 py-12">
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#e5eeff] shadow-sm text-center">
          <div className="w-12 h-12 rounded-full bg-[#ffdad6] text-[#93000a] flex items-center justify-center mx-auto mb-3">
            <span className="material-symbols-outlined text-[24px]">lock</span>
          </div>
          <h1 className="font-display text-xl font-bold text-[#0b1c30] mb-1">
            Admin Access Required
          </h1>
          <p className="text-sm text-[#45464d] mb-5">
            You are signed in as <span className="font-semibold text-[#0b1c30]">{user.email}</span>,
            which is not currently listed as an administrator. Ask the primary owner (
            {SUPER_ADMIN_EMAIL}) to add your email in Team Admins.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="h-11 px-4 rounded-xl bg-black text-white font-display text-xs font-semibold hover:bg-[#131b2e] transition-colors"
            >
              Switch Account
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="h-11 px-4 rounded-xl bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold hover:bg-[#dce9ff] transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Admin KPI computations
  const activePackagesCount = packages.filter((p) => p.active !== false).length;
  const openOrders = orders.filter((o) => o.status === 'new' || o.status === 'in_progress');
  const pipelineValue = orders
    .filter((o) => o.status !== 'archived')
    .reduce((sum, o) => sum + o.grandTotalDueToday, 0);
  const pendingInquiries = consultations.filter((c) => c.status === 'pending').length;

  return (
    <div className="max-w-6xl mx-auto w-full px-4 md:px-6 pt-4 md:pt-6 pb-12 flex flex-col gap-6">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-display text-[11px] font-bold tracking-[0.04em] text-accent block">
            Signed in as {user.email}
          </span>
          <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#0b1c30]">
            Admin Backend &amp; Storefront Editor
          </h1>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleCopyRateCard}
            className="h-10 px-3.5 rounded-xl bg-[#eff4ff] text-[#0b1c30] font-display text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#dce9ff] transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">description</span>
            <span>Copy Rate Card</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="h-10 px-3.5 rounded-xl bg-black text-white font-display text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#131b2e] transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl p-4 border border-[#e5eeff]">
          <span className="text-xs font-display font-bold text-[#45464d]">Active Packages</span>
          <div className="font-display text-2xl font-extrabold text-[#0b1c30] tabular-nums mt-1">
            {activePackagesCount} / {packages.length}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-[#e5eeff]">
          <span className="text-xs font-display font-bold text-[#45464d]">Open Client Orders</span>
          <div className="font-display text-2xl font-extrabold text-accent tabular-nums mt-1">
            {openOrders.length}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-[#e5eeff]">
          <span className="text-xs font-display font-bold text-[#45464d]">Order Pipeline</span>
          <div className="font-display text-2xl font-extrabold text-[#005236] tabular-nums mt-1">
            {settings.currencySymbol}
            {pipelineValue.toLocaleString()}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-[#e5eeff]">
          <span className="text-xs font-display font-bold text-[#45464d]">Pending Calls</span>
          <div className="font-display text-2xl font-extrabold text-[#0b1c30] tabular-nums mt-1">
            {pendingInquiries}
          </div>
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div
        role="tablist"
        aria-label="Admin Management Sections"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1"
      >
        {(
          [
            { id: 'packages', label: `Packages (${packages.length})`, icon: 'layers' },
            { id: 'orders', label: `Orders (${orders.length})`, icon: 'shopping_bag' },
            { id: 'inquiries', label: `Inquiries (${consultations.length})`, icon: 'support_agent' },
            { id: 'content', label: 'Site Content & Brand', icon: 'palette' },
            { id: 'home', label: 'Home & Proof', icon: 'home' },
            { id: 'team', label: `Team Admins (${admins.length + 1})`, icon: 'group' },
          ] as const
        ).map((tab) => {
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveSection(tab.id)}
              className={`shrink-0 h-10 px-4 rounded-full font-display text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                active
                  ? 'bg-accent text-white shadow-sm'
                  : 'bg-[#dce9ff] text-[#45464d] hover:bg-[#d3e4fe] hover:text-[#0b1c30]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeSection === 'packages' && (
        <AdminPackagesTab
          packages={packages}
          packagesFromFirestore={packagesFromFirestore}
          settings={settings}
          onShowToast={onShowToast}
        />
      )}

      {activeSection === 'orders' && (
        <AdminOrdersTab
          orders={orders}
          packages={packages}
          settings={settings}
          adminUid={user.uid}
          onShowToast={onShowToast}
        />
      )}

      {activeSection === 'inquiries' && (
        <AdminInquiriesTab
          consultations={consultations}
          settings={settings}
          adminUid={user.uid}
          onShowToast={onShowToast}
        />
      )}

      {activeSection === 'content' && (
        <AdminSiteContentTab
          brandForm={brandForm}
          setBrandForm={setBrandForm}
          saving={savingBrand}
          onSave={handleSaveSettings}
          packages={packages}
          onExportClientKit={handleExportClientKit}
          onCopyRateCard={handleCopyRateCard}
        />
      )}

      {activeSection === 'home' && (
        <AdminHomeProofTab
          brandForm={brandForm}
          setBrandForm={setBrandForm}
          saving={savingBrand}
          onSave={handleSaveSettings}
        />
      )}

      {activeSection === 'team' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-[#e5eeff] flex flex-col gap-3">
            <h2 className="font-display text-base font-bold text-[#0b1c30]">
              Authorized Admin Accounts
            </h2>

            <div className="rounded-xl p-3.5 bg-[#eff4ff] flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-sm font-bold text-[#0b1c30]">
                  {SUPER_ADMIN_EMAIL}
                </div>
                <div className="text-xs text-[#005236] font-semibold">
                  Primary Owner · Protected
                </div>
              </div>
              <span className="material-symbols-outlined text-[#005236] text-[20px]">verified</span>
            </div>

            {admins.map((adm) => (
              <div
                key={adm.id}
                className="rounded-xl p-3.5 border border-[#e5eeff] flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-display text-sm font-semibold text-[#0b1c30]">
                    {adm.email}
                  </div>
                  <div className="text-xs text-[#45464d]">Added by {adm.addedByEmail}</div>
                </div>
                {adm.email.toLowerCase() !== SUPER_ADMIN_EMAIL.toLowerCase() && (
                  <button
                    type="button"
                    onClick={() => handleRemoveAdmin(adm)}
                    className="h-9 px-3 rounded-lg text-[#ba1a1a] hover:bg-[#ffdad6]/60 font-display text-xs font-semibold"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddAdmin}
            className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-[#e5eeff] flex flex-col gap-3"
          >
            <h3 className="font-display text-base font-bold text-[#0b1c30]">
              Grant Admin Access to a Client or Teammate
            </h3>
            <p className="text-xs text-[#45464d]">
              Enter their Google account email so they can sign in and manage packages, orders,
              inquiries, and branding.
            </p>
            <input
              type="email"
              required
              value={newAdminEmail}
              onChange={(e) => setNewAdminEmail(e.target.value)}
              placeholder="client-admin@company.com"
              className="w-full h-11 px-3.5 rounded-xl bg-[#f8f9ff] border border-[#dce9ff] text-sm"
            />
            {teamError && (
              <div className="rounded-xl bg-[#ffdad6] text-[#93000a] px-3 py-2 text-xs">
                {teamError}
              </div>
            )}
            <button
              type="submit"
              disabled={addingAdmin}
              className="h-11 px-4 rounded-xl bg-black text-white font-display text-xs font-semibold hover:bg-[#131b2e] disabled:opacity-60"
            >
              {addingAdmin ? 'Adding...' : 'Add Admin Account'}
            </button>
          </form>
        </section>
      )}
    </div>
  );
};

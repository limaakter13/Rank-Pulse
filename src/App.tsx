import { onAuthStateChanged, User } from 'firebase/auth';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminView } from './components/AdminView';
import { BottomNav } from './components/BottomNav';
import { CheckoutView } from './components/CheckoutView';
import { ConnectView } from './components/ConnectView';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { PackageDetailModal } from './components/PackageDetailModal';
import { ServicesCatalogView } from './components/ServicesCatalogView';
import { DEFAULT_STOREFRONT_SETTINGS, SERVICE_PACKAGES } from './data/services';
import { auth } from './lib/firebase';
import {
  checkIsUserAdmin,
  submitConsultationToFirestore,
  submitOrderToFirestore,
  subscribeMyOrders,
  subscribePackages,
  subscribeStorefrontSettings,
} from './lib/firestoreStore';
import {
  CartItem,
  ConsultationRecord,
  OrderRecord,
  ServiceCategory,
  ServicePackage,
  StorefrontSettings,
  TabRoute,
} from './types';

const STORAGE_KEYS = {
  cart: 'rankpulse_cart_v1',
  orders: 'rankpulse_orders_v1',
  consultations: 'rankpulse_consultations_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabRoute>('services');
  const [catalogCategory, setCatalogCategory] = useState<ServiceCategory>('all');

  // Auth & Admin state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);

  // Live Firestore catalog & white-label settings (with starter fallbacks)
  const [packages, setPackages] = useState<ServicePackage[]>(SERVICE_PACKAGES);
  const [packagesFromFirestore, setPackagesFromFirestore] = useState(false);
  const [settings, setSettings] = useState<StorefrontSettings>(DEFAULT_STOREFRONT_SETTINGS);

  // Cart & client session submissions
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [localOrders, setLocalOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.orders, [])
  );
  const [myFirestoreOrders, setMyFirestoreOrders] = useState<OrderRecord[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>(() =>
    readStorage<ConsultationRecord[]>(STORAGE_KEYS.consultations, [])
  );

  const [inspectedPkg, setInspectedPkg] = useState<ServicePackage | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  // Auth state listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setAdminChecking(true);
        try {
          const adminFlag = await checkIsUserAdmin(nextUser);
          setIsAdmin(adminFlag);
        } catch {
          setIsAdmin(false);
        } finally {
          setAdminChecking(false);
        }
      } else {
        setIsAdmin(false);
        setAdminChecking(false);
        setMyFirestoreOrders([]);
      }
    });
    return () => unsub();
  }, []);

  // Subscribe to public packages & storefront settings
  useEffect(() => {
    const unsubPackages = subscribePackages(
      (list, fromFs) => {
        if (fromFs) {
          setPackages(list);
          setPackagesFromFirestore(true);
        } else {
          setPackages(SERVICE_PACKAGES);
          setPackagesFromFirestore(false);
        }
      },
      (err) => {
        console.error('Packages subscription error:', err);
      }
    );

    const unsubSettings = subscribeStorefrontSettings(
      (nextSettings) => {
        setSettings(nextSettings);
      },
      (err) => {
        console.error('Settings subscription error:', err);
      }
    );

    return () => {
      unsubPackages();
      unsubSettings();
    };
  }, []);

  // Apply live admin-configured theme accent color
  useEffect(() => {
    if (/^#[0-9a-fA-F]{6}$/.test(settings.accentColor)) {
      document.documentElement.style.setProperty('--color-accent', settings.accentColor);
    }
  }, [settings.accentColor]);

  // Subscribe to signed-in user's own orders
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;
    const unsub = subscribeMyOrders(
      user.uid,
      (list) => setMyFirestoreOrders(list),
      (err) => console.error('My orders subscription error:', err)
    );
    return () => unsub();
  }, [authReady, user]);

  // Persist cart & local copies
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(localOrders));
    } catch {
      // ignore
    }
  }, [localOrders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.consultations, JSON.stringify(consultations));
    } catch {
      // ignore
    }
  }, [consultations]);

  const handleNavigate = (tab: TabRoute) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBrowseServices = (category: ServiceCategory = 'all') => {
    setCatalogCategory(category);
    handleNavigate('services');
  };

  const handleAddToCart = (pkg: ServicePackage) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.packageId === pkg.id);
      if (existing) {
        return prev.map((item) =>
          item.packageId === pkg.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { packageId: pkg.id, quantity: 1 }];
    });
    showToast(
      `${pkg.shortTitle} (${settings.currencySymbol}${pkg.price.toLocaleString()}) added to checkout`
    );
  };

  const handleQuickAddById = (packageId: string) => {
    const pkg = packages.find((p) => p.id === packageId);
    if (pkg) handleAddToCart(pkg);
  };

  const handleAddAndCheckout = (pkg: ServicePackage) => {
    handleAddToCart(pkg);
    setInspectedPkg(null);
    handleNavigate('checkout');
  };

  const handleUpdateQty = (packageId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.packageId === packageId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (packageId: string) => {
    setCart((prev) => prev.filter((item) => item.packageId !== packageId));
  };

  const handleCompleteOrder = async (order: OrderRecord) => {
    const ownerUid = user && user.emailVerified ? user.uid : '';
    await submitOrderToFirestore(order, ownerUid);
    setLocalOrders((prev) => [order, ...prev]);
    setCart([]);
    showToast(`Order ${order.orderId} submitted`);
  };

  const handleBookConsultation = async (record: ConsultationRecord) => {
    const ownerUid = user && user.emailVerified ? user.uid : '';
    await submitConsultationToFirestore(record, ownerUid);
    setConsultations((prev) => [record, ...prev]);
    showToast(`Discovery call requested for ${record.preferredDay}`);
  };

  // Merge user's Firestore orders and local session orders without duplicates
  const mergedCustomerOrders = [
    ...myFirestoreOrders,
    ...localOrders.filter((lo) => !myFirestoreOrders.some((fo) => fo.orderId === lo.orderId)),
  ];

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9ff] text-[#0b1c30]">
      <Header
        activeTab={activeTab}
        onNavigate={handleNavigate}
        cartCount={cartCount}
        settings={settings}
        isAdmin={isAdmin}
      />

      <main className="flex-1 flex flex-col w-full pt-14 md:pt-16 pb-20 md:pb-10">
        {activeTab === 'home' && (
          <HomeView
            packages={packages}
            settings={settings}
            onBrowseServices={handleBrowseServices}
            onAddToCart={handleAddToCart}
            onInspectPackage={setInspectedPkg}
            onGoToConnect={() => handleNavigate('connect')}
          />
        )}

        {activeTab === 'services' && (
          <ServicesCatalogView
            key={catalogCategory}
            packages={packages}
            settings={settings}
            cart={cart}
            initialCategory={catalogCategory}
            onAddToCart={handleAddToCart}
            onInspectPackage={setInspectedPkg}
            onGoToCheckout={() => handleNavigate('checkout')}
            onGoToConnect={() => handleNavigate('connect')}
          />
        )}

        {activeTab === 'checkout' && (
          <CheckoutView
            packages={packages}
            settings={settings}
            cart={cart}
            orders={mergedCustomerOrders}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onQuickAddPackage={handleQuickAddById}
            onBrowseServices={() => handleBrowseServices('all')}
            onCompleteOrder={handleCompleteOrder}
          />
        )}

        {activeTab === 'connect' && (
          <ConnectView
            settings={settings}
            consultations={consultations}
            onBookConsultation={handleBookConsultation}
          />
        )}

        {activeTab === 'admin' && (
          <AdminView
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            adminChecking={adminChecking}
            packages={packages}
            packagesFromFirestore={packagesFromFirestore}
            settings={settings}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-[#e5eeff] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-6 text-xs text-[#45464d]">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-[#0b1c30]">
              {settings.brandName} {settings.brandSub}
            </span>
            <span aria-hidden="true">·</span>
            <span>{settings.footerTagline}</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="hover:text-[#0b1c30] transition-colors"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleBrowseServices('all')}
              className="hover:text-[#0b1c30] transition-colors"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('checkout')}
              className="hover:text-[#0b1c30] transition-colors"
            >
              Checkout
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('connect')}
              className="hover:text-[#0b1c30] transition-colors"
            >
              Connect
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              className="hover:text-[#0b1c30] font-semibold transition-colors"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>

      <BottomNav activeTab={activeTab} onNavigate={handleNavigate} cartCount={cartCount} />

      <PackageDetailModal
        pkg={inspectedPkg}
        settings={settings}
        onClose={() => setInspectedPkg(null)}
        onAddAndCheckout={handleAddAndCheckout}
      />

      {/* Interactive Quick Cart Toast Feedback */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-18 md:bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-200 flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#213145] text-[#eaf1ff] shadow-xl ${
          toastMessage
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <span className="material-symbols-outlined text-[18px] text-[#4edea3]">check_circle</span>
        <span className="font-display text-[12px] font-semibold whitespace-nowrap">
          {toastMessage || ''}
        </span>
        {activeTab !== 'checkout' && cartCount > 0 && toastMessage && (
          <button
            type="button"
            onClick={() => handleNavigate('checkout')}
            className="ml-1 text-[11px] font-display font-bold text-[#6ffbbe] hover:underline whitespace-nowrap"
          >
            View Bag
          </button>
        )}
      </div>
    </div>
  );
}

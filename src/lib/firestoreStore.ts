import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_STOREFRONT_SETTINGS, SERVICE_PACKAGES } from '../data/services';
import {
  AdminMember,
  CaseStudyItem,
  CategoryFilterOption,
  ConsultationRecord,
  DeliveryStepItem,
  MetricItem,
  OrderRecord,
  ServicePackage,
  StorefrontSettings,
} from '../types';
import {
  db,
  emailToDocId,
  handleFirestoreError,
  OperationType,
  SUPER_ADMIN_EMAIL,
} from './firebase';

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

function docToServicePackage(data: Record<string, unknown>, id: string): ServicePackage {
  const deliverablesRaw = Array.isArray(data.deliverables) ? data.deliverables : [];
  const expectedOutputsRaw = Array.isArray(data.expectedOutputs) ? data.expectedOutputs : [];
  const actionType =
    data.secondaryActionType === 'whatsapp' || data.secondaryActionType === 'call'
      ? data.secondaryActionType
      : 'none';

  return {
    id: String(data.id || id),
    slug: String(data.slug || id),
    category: String(data.category || 'seo'),
    kicker: String(data.kicker || 'Growth Package'),
    kickerVariant: (data.kickerVariant as ServicePackage['kickerVariant']) || 'warm',
    cadenceLabel: String(data.cadenceLabel || 'Monthly Retainer'),
    cadenceIcon: String(data.cadenceIcon || 'sync'),
    cadenceIconTone: (data.cadenceIconTone as ServicePackage['cadenceIconTone']) || 'accent',
    title: String(data.title || 'Untitled Package'),
    shortTitle: String(data.shortTitle || data.title || 'Package'),
    icon: String(data.icon || 'query_stats'),
    price: Number(data.price || 0),
    priceDisplay: String(data.priceDisplay || `$${Number(data.price || 0)}`),
    billingUnit: String(data.billingUnit || '/ month'),
    billingType: data.billingType === 'one-time' ? 'one-time' : 'monthly',
    cycleTag: String(data.cycleTag || '30-Day Cycles'),
    deliverables: deliverablesRaw.map((d) => {
      const item = (d || {}) as Record<string, unknown>;
      return {
        lead: String(item.lead || ''),
        detail: String(item.detail || ''),
      };
    }),
    keywords: String(data.keywords || ''),
    secondaryAction: {
      type: actionType,
      label: String(data.secondaryActionLabel || ''),
      whatsappMessage: String(data.whatsappMessage || ''),
    },
    summary: String(data.summary || ''),
    slaHighlight: String(data.slaHighlight || ''),
    expectedOutputs: expectedOutputsRaw.map((item) => String(item)),
    active: data.active !== false,
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 100,
  };
}

function packageToFirestorePayload(
  pkg: ServicePackage,
  currencySymbol: string,
  isCreate: boolean
): Record<string, unknown> {
  const safeId = pkg.id.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const safeCategory =
    pkg.category.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 40) || 'seo';

  const cleanDeliverables = pkg.deliverables
    .filter((d) => d.lead.trim() || d.detail.trim())
    .slice(0, 10)
    .map((d) => ({
      lead: d.lead.trim().slice(0, 100),
      detail: d.detail.trim().slice(0, 180),
    }));

  if (cleanDeliverables.length === 0) {
    cleanDeliverables.push({ lead: 'Dedicated deliverable', detail: 'included in sprint' });
  }

  const cleanOutputs = pkg.expectedOutputs
    .map((o) => o.trim().slice(0, 180))
    .filter(Boolean)
    .slice(0, 10);

  const safePrice = Math.max(0, Math.min(1000000, Number(pkg.price) || 0));

  const payload: Record<string, unknown> = {
    id: safeId,
    slug: safeId,
    category: safeCategory,
    kicker: pkg.kicker.trim().slice(0, 60) || 'Growth Package',
    kickerVariant: pkg.kickerVariant,
    cadenceLabel: pkg.cadenceLabel.trim().slice(0, 60) || 'Sprint Package',
    cadenceIcon: pkg.cadenceIcon.trim().slice(0, 40) || 'sync',
    cadenceIconTone: pkg.cadenceIconTone,
    title: pkg.title.trim().slice(0, 140),
    shortTitle: (pkg.shortTitle || pkg.title).trim().slice(0, 80),
    icon: pkg.icon.trim().slice(0, 40) || 'query_stats',
    price: safePrice,
    priceDisplay: `${currencySymbol}${safePrice.toLocaleString()}`.slice(0, 24),
    billingUnit: pkg.billingUnit.trim().slice(0, 48) || '/ month',
    billingType: pkg.billingType,
    cycleTag: pkg.cycleTag.trim().slice(0, 48) || '30-Day Cycles',
    deliverables: cleanDeliverables,
    keywords: pkg.keywords.trim().slice(0, 300),
    secondaryActionType: pkg.secondaryAction.type,
    secondaryActionLabel: (pkg.secondaryAction.label || '').trim().slice(0, 40),
    whatsappMessage: (pkg.secondaryAction.whatsappMessage || '').trim().slice(0, 400),
    summary: pkg.summary.trim().slice(0, 600) || pkg.title.trim().slice(0, 600),
    slaHighlight: pkg.slaHighlight.trim().slice(0, 300),
    expectedOutputs: cleanOutputs,
    active: pkg.active !== false,
    sortOrder: Math.max(0, Math.min(10000, Number(pkg.sortOrder ?? 100))),
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    payload.createdAt = serverTimestamp();
  }

  return payload;
}

function asStringArray(raw: unknown, fallback: string[], maxItems: number): string[] {
  if (!Array.isArray(raw)) return fallback;
  const list = raw.map((x) => String(x)).filter(Boolean).slice(0, maxItems);
  return list.length > 0 ? list : fallback;
}

export function subscribePackages(
  onData: (packages: ServicePackage[], fromFirestore: boolean) => void,
  onError?: (err: Error) => void
) {
  const path = 'packages';
  const q = query(collection(db, path), orderBy('sortOrder', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData([], false);
        return;
      }
      const list = snapshot.docs.map((d) =>
        docToServicePackage(d.data() as Record<string, unknown>, d.id)
      );
      onData(list, true);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        if (onError) onError(e as Error);
      }
    }
  );
}

export function subscribeStorefrontSettings(
  onData: (settings: StorefrontSettings) => void,
  onError?: (err: Error) => void
) {
  const path = 'settings/storefront';
  return onSnapshot(
    doc(db, 'settings', 'storefront'),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(DEFAULT_STOREFRONT_SETTINGS);
        return;
      }
      const d = snapshot.data() as Record<string, unknown>;
      const def = DEFAULT_STOREFRONT_SETTINGS;

      const categories: CategoryFilterOption[] = Array.isArray(d.categories) && d.categories.length > 0
        ? (d.categories as Record<string, unknown>[]).map((c) => ({
            id: String(c.id || 'seo'),
            label: String(c.label || 'Category'),
          }))
        : def.categories;

      const metrics: MetricItem[] = Array.isArray(d.metrics)
        ? (d.metrics as Record<string, unknown>[]).map((m) => ({
            value: String(m.value || ''),
            label: String(m.label || ''),
            context: String(m.context || ''),
          }))
        : def.metrics;

      const deliverySteps: DeliveryStepItem[] = Array.isArray(d.deliverySteps)
        ? (d.deliverySteps as Record<string, unknown>[]).map((s) => ({
            step: String(s.step || ''),
            detail: String(s.detail || ''),
          }))
        : def.deliverySteps;

      const caseStudies: CaseStudyItem[] = Array.isArray(d.caseStudies)
        ? (d.caseStudies as Record<string, unknown>[]).map((cs) => ({
            client: String(cs.client || ''),
            packageUsed: String(cs.packageUsed || ''),
            beforeAfter: String(cs.beforeAfter || ''),
            outcome: String(cs.outcome || ''),
          }))
        : def.caseStudies;

      onData({
        brandName: String(d.brandName || def.brandName),
        brandSub: String(d.brandSub || def.brandSub),
        accentColor: String(d.accentColor || def.accentColor),
        currencySymbol: String(d.currencySymbol || def.currencySymbol),
        bundleDiscountPct:
          typeof d.bundleDiscountPct === 'number' ? d.bundleDiscountPct : def.bundleDiscountPct,
        whatsappNumber: String(d.whatsappNumber ?? def.whatsappNumber),
        phoneDisplay: String(d.phoneDisplay || def.phoneDisplay),
        contactEmail: String(d.contactEmail || def.contactEmail),
        footerTagline: String(d.footerTagline || def.footerTagline),

        catalogTagline: String(d.catalogTagline || def.catalogTagline),
        catalogHeading: String(d.catalogHeading || def.catalogHeading),
        availabilityBadge: String(d.availabilityBadge || def.availabilityBadge),
        guaranteeText: String(d.guaranteeText || def.guaranteeText),
        searchPlaceholder: String(d.searchPlaceholder || def.searchPlaceholder),
        categories,
        showAdvisoryCard:
          typeof d.showAdvisoryCard === 'boolean' ? d.showAdvisoryCard : def.showAdvisoryCard,
        advisoryEyebrow: String(d.advisoryEyebrow || def.advisoryEyebrow),
        advisoryHeadline: String(d.advisoryHeadline || def.advisoryHeadline),
        advisorySubheadline: String(d.advisorySubheadline || def.advisorySubheadline),

        heroEyebrow: String(d.heroEyebrow || def.heroEyebrow),
        heroHeadline: String(d.heroHeadline || def.heroHeadline),
        heroSubheadline: String(d.heroSubheadline || def.heroSubheadline),
        heroPrimaryCta: String(d.heroPrimaryCta || def.heroPrimaryCta),
        heroSecondaryCta: String(d.heroSecondaryCta || def.heroSecondaryCta),
        heroImageUrl: String(d.heroImageUrl || def.heroImageUrl),
        metrics,
        popularEyebrow: String(d.popularEyebrow || def.popularEyebrow),
        popularHeading: String(d.popularHeading || def.popularHeading),
        deliveryEyebrow: String(d.deliveryEyebrow || def.deliveryEyebrow),
        deliveryHeading: String(d.deliveryHeading || def.deliveryHeading),
        deliverySteps,
        caseStudies,

        checkoutEyebrow: String(d.checkoutEyebrow || def.checkoutEyebrow),
        checkoutHeading: String(d.checkoutHeading || def.checkoutHeading),
        checkoutFormHeading: String(d.checkoutFormHeading || def.checkoutFormHeading),
        checkoutFormSubheading: String(d.checkoutFormSubheading || def.checkoutFormSubheading),
        checkoutSubmitLabel: String(d.checkoutSubmitLabel || def.checkoutSubmitLabel),

        connectEyebrow: String(d.connectEyebrow || def.connectEyebrow),
        connectHeading: String(d.connectHeading || def.connectHeading),
        connectDeskLabel: String(d.connectDeskLabel || def.connectDeskLabel),
        connectDeskTitle: String(d.connectDeskTitle || def.connectDeskTitle),
        connectDeskSubtitle: String(d.connectDeskSubtitle || def.connectDeskSubtitle),
        connectPerks: Array.isArray(d.connectPerks)
          ? d.connectPerks.map((x) => String(x)).slice(0, 8)
          : def.connectPerks,
        connectDaySlots: asStringArray(d.connectDaySlots, def.connectDaySlots, 10),
        connectTimeSlots: asStringArray(d.connectTimeSlots, def.connectTimeSlots, 10),
        connectFocusOptions: asStringArray(d.connectFocusOptions, def.connectFocusOptions, 12),
        connectBudgetTiers: asStringArray(d.connectBudgetTiers, def.connectBudgetTiers, 8),
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (e) {
        if (onError) onError(e as Error);
      }
    }
  );
}

export async function seedDefaultPackages(currencySymbol = '$'): Promise<void> {
  const path = 'packages';
  try {
    const batch = writeBatch(db);
    SERVICE_PACKAGES.forEach((pkg, idx) => {
      const ref = doc(db, path, pkg.id);
      const payload = packageToFirestorePayload(
        { ...pkg, active: true, sortOrder: idx + 1 },
        currencySymbol,
        true
      );
      batch.set(ref, payload);
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertPackage(
  pkg: ServicePackage,
  currencySymbol: string,
  isCreate: boolean
): Promise<void> {
  const safeId = pkg.id.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const path = `packages/${safeId}`;
  try {
    const ref = doc(db, 'packages', safeId);
    const payload = packageToFirestorePayload({ ...pkg, id: safeId }, currencySymbol, isCreate);
    if (isCreate) {
      await setDoc(ref, payload);
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deletePackage(packageId: string): Promise<void> {
  const path = `packages/${packageId}`;
  try {
    await deleteDoc(doc(db, 'packages', packageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveStorefrontSettings(settings: StorefrontSettings): Promise<void> {
  const path = 'settings/storefront';
  const def = DEFAULT_STOREFRONT_SETTINGS;

  const cleanCategories = settings.categories
    .map((c) => ({
      id: c.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 40),
      label: c.label.trim().slice(0, 40),
    }))
    .filter((c) => c.id && c.label && c.id !== 'all')
    .slice(0, 15);

  if (cleanCategories.length === 0) {
    cleanCategories.push(...def.categories);
  }

  const cleanDaySlots = settings.connectDaySlots.map((s) => s.trim().slice(0, 60)).filter(Boolean).slice(0, 10);
  const cleanTimeSlots = settings.connectTimeSlots.map((s) => s.trim().slice(0, 60)).filter(Boolean).slice(0, 10);
  const cleanFocus = settings.connectFocusOptions.map((s) => s.trim().slice(0, 80)).filter(Boolean).slice(0, 12);
  const cleanBudgets = settings.connectBudgetTiers.map((s) => s.trim().slice(0, 60)).filter(Boolean).slice(0, 8);

  try {
    await setDoc(doc(db, 'settings', 'storefront'), {
      brandName: settings.brandName.trim().slice(0, 60) || def.brandName,
      brandSub: settings.brandSub.trim().slice(0, 40) || def.brandSub,
      accentColor: /^#[0-9a-fA-F]{6}$/.test(settings.accentColor.trim())
        ? settings.accentColor.trim()
        : def.accentColor,
      currencySymbol: settings.currencySymbol.trim().slice(0, 6) || '$',
      bundleDiscountPct: Math.max(0, Math.min(50, Number(settings.bundleDiscountPct) || 0)),
      whatsappNumber: settings.whatsappNumber.trim().slice(0, 32),
      phoneDisplay: settings.phoneDisplay.trim().slice(0, 32),
      contactEmail: settings.contactEmail.trim().slice(0, 120),
      footerTagline: settings.footerTagline.trim().slice(0, 140),

      catalogTagline: settings.catalogTagline.trim().slice(0, 80) || def.catalogTagline,
      catalogHeading: settings.catalogHeading.trim().slice(0, 80) || def.catalogHeading,
      availabilityBadge: settings.availabilityBadge.trim().slice(0, 40) || def.availabilityBadge,
      guaranteeText: settings.guaranteeText.trim().slice(0, 60) || def.guaranteeText,
      searchPlaceholder: settings.searchPlaceholder.trim().slice(0, 80) || def.searchPlaceholder,
      categories: cleanCategories,
      showAdvisoryCard: Boolean(settings.showAdvisoryCard),
      advisoryEyebrow: settings.advisoryEyebrow.trim().slice(0, 60),
      advisoryHeadline: settings.advisoryHeadline.trim().slice(0, 140),
      advisorySubheadline: settings.advisorySubheadline.trim().slice(0, 160),

      heroEyebrow: settings.heroEyebrow.trim().slice(0, 80),
      heroHeadline: settings.heroHeadline.trim().slice(0, 180) || def.heroHeadline,
      heroSubheadline: settings.heroSubheadline.trim().slice(0, 400) || def.heroSubheadline,
      heroPrimaryCta: settings.heroPrimaryCta.trim().slice(0, 50) || def.heroPrimaryCta,
      heroSecondaryCta: settings.heroSecondaryCta.trim().slice(0, 50) || def.heroSecondaryCta,
      heroImageUrl: (() => {
        const raw = settings.heroImageUrl.trim().slice(0, 500);
        return raw.startsWith('https://') || raw.startsWith('http://') || raw.startsWith('/')
          ? raw
          : def.heroImageUrl;
      })(),
      metrics: settings.metrics
        .filter((m) => m.value.trim() || m.label.trim())
        .slice(0, 8)
        .map((m) => ({
          value: m.value.trim().slice(0, 40),
          label: m.label.trim().slice(0, 80),
          context: m.context.trim().slice(0, 160),
        })),
      popularEyebrow: settings.popularEyebrow.trim().slice(0, 60),
      popularHeading: settings.popularHeading.trim().slice(0, 80),
      deliveryEyebrow: settings.deliveryEyebrow.trim().slice(0, 60),
      deliveryHeading: settings.deliveryHeading.trim().slice(0, 80),
      deliverySteps: settings.deliverySteps
        .filter((s) => s.step.trim() || s.detail.trim())
        .slice(0, 8)
        .map((s) => ({
          step: s.step.trim().slice(0, 80),
          detail: s.detail.trim().slice(0, 300),
        })),
      caseStudies: settings.caseStudies
        .filter((cs) => cs.client.trim() || cs.outcome.trim())
        .slice(0, 10)
        .map((cs) => ({
          client: cs.client.trim().slice(0, 80),
          packageUsed: cs.packageUsed.trim().slice(0, 100),
          beforeAfter: cs.beforeAfter.trim().slice(0, 240),
          outcome: cs.outcome.trim().slice(0, 120),
        })),

      checkoutEyebrow: settings.checkoutEyebrow.trim().slice(0, 60),
      checkoutHeading: settings.checkoutHeading.trim().slice(0, 80),
      checkoutFormHeading: settings.checkoutFormHeading.trim().slice(0, 80),
      checkoutFormSubheading: settings.checkoutFormSubheading.trim().slice(0, 200),
      checkoutSubmitLabel: settings.checkoutSubmitLabel.trim().slice(0, 60),

      connectEyebrow: settings.connectEyebrow.trim().slice(0, 60),
      connectHeading: settings.connectHeading.trim().slice(0, 80),
      connectDeskLabel: settings.connectDeskLabel.trim().slice(0, 60),
      connectDeskTitle: settings.connectDeskTitle.trim().slice(0, 100),
      connectDeskSubtitle: settings.connectDeskSubtitle.trim().slice(0, 160),
      connectPerks: settings.connectPerks
        .map((p) => p.trim().slice(0, 140))
        .filter(Boolean)
        .slice(0, 8),
      connectDaySlots: cleanDaySlots.length > 0 ? cleanDaySlots : def.connectDaySlots,
      connectTimeSlots: cleanTimeSlots.length > 0 ? cleanTimeSlots : def.connectTimeSlots,
      connectFocusOptions: cleanFocus.length > 0 ? cleanFocus : def.connectFocusOptions,
      connectBudgetTiers: cleanBudgets.length > 0 ? cleanBudgets : def.connectBudgetTiers,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitOrderToFirestore(
  order: OrderRecord,
  ownerUid: string
): Promise<void> {
  const path = `orders/${order.orderId}`;
  try {
    await setDoc(doc(db, 'orders', order.orderId), {
      orderId: order.orderId,
      ownerUid: ownerUid || '',
      customerName: order.customerName.trim().slice(0, 100),
      email: order.email.trim().slice(0, 140),
      websiteUrl: order.websiteUrl.trim().slice(0, 240),
      company: order.company.trim().slice(0, 120),
      notes: order.notes.trim().slice(0, 1500),
      items: order.items.slice(0, 15).map((item) => ({
        id: item.id,
        title: item.title.slice(0, 80),
        price: Number(item.price),
        billingType: item.billingType,
        quantity: Number(item.quantity),
      })),
      monthlyTotal: Number(order.monthlyTotal),
      oneTimeTotal: Number(order.oneTimeTotal),
      bundleDiscount: Number(order.bundleDiscount),
      grandTotalDueToday: Number(order.grandTotalDueToday),
      status: order.status || 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOrderFull(order: OrderRecord): Promise<void> {
  const path = `orders/${order.orderId}`;
  try {
    await updateDoc(doc(db, 'orders', order.orderId), {
      customerName: order.customerName.trim().slice(0, 100) || 'Client',
      email: order.email.trim().slice(0, 140) || 'client@example.com',
      websiteUrl: order.websiteUrl.trim().slice(0, 240),
      company: order.company.trim().slice(0, 120),
      notes: order.notes.trim().slice(0, 1500),
      items: order.items.slice(0, 15).map((item) => ({
        id: item.id,
        title: item.title.trim().slice(0, 80) || 'Package',
        price: Math.max(0, Number(item.price) || 0),
        billingType: item.billingType === 'one-time' ? 'one-time' : 'monthly',
        quantity: Math.max(1, Number(item.quantity) || 1),
      })),
      monthlyTotal: Math.max(0, Number(order.monthlyTotal) || 0),
      oneTimeTotal: Math.max(0, Number(order.oneTimeTotal) || 0),
      bundleDiscount: Math.max(0, Number(order.bundleDiscount) || 0),
      grandTotalDueToday: Math.max(0, Number(order.grandTotalDueToday) || 0),
      status: order.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeAllOrders(
  onData: (orders: OrderRecord[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'orders';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: OrderRecord[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          orderId: String(data.orderId || d.id),
          ownerUid: String(data.ownerUid || ''),
          createdAt: timestampToIso(data.createdAt),
          customerName: String(data.customerName || ''),
          email: String(data.email || ''),
          websiteUrl: String(data.websiteUrl || ''),
          company: String(data.company || ''),
          notes: String(data.notes || ''),
          items: Array.isArray(data.items)
            ? (data.items as OrderRecord['items'])
            : [],
          monthlyTotal: Number(data.monthlyTotal || 0),
          oneTimeTotal: Number(data.oneTimeTotal || 0),
          bundleDiscount: Number(data.bundleDiscount || 0),
          grandTotalDueToday: Number(data.grandTotalDueToday || 0),
          status: (data.status as OrderRecord['status']) || 'new',
        };
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        if (onError) onError(e as Error);
      }
    }
  );
}

export function subscribeMyOrders(
  uid: string,
  onData: (orders: OrderRecord[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'orders';
  const q = query(
    collection(db, path),
    where('ownerUid', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: OrderRecord[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          orderId: String(data.orderId || d.id),
          ownerUid: String(data.ownerUid || ''),
          createdAt: timestampToIso(data.createdAt),
          customerName: String(data.customerName || ''),
          email: String(data.email || ''),
          websiteUrl: String(data.websiteUrl || ''),
          company: String(data.company || ''),
          notes: String(data.notes || ''),
          items: Array.isArray(data.items)
            ? (data.items as OrderRecord['items'])
            : [],
          monthlyTotal: Number(data.monthlyTotal || 0),
          oneTimeTotal: Number(data.oneTimeTotal || 0),
          bundleDiscount: Number(data.bundleDiscount || 0),
          grandTotalDueToday: Number(data.grandTotalDueToday || 0),
          status: (data.status as OrderRecord['status']) || 'new',
        };
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        if (onError) onError(e as Error);
      }
    }
  );
}

export async function deleteOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitConsultationToFirestore(
  req: ConsultationRecord,
  ownerUid: string
): Promise<void> {
  const path = `consultations/${req.requestId}`;
  try {
    await setDoc(doc(db, 'consultations', req.requestId), {
      requestId: req.requestId,
      ownerUid: ownerUid || '',
      name: req.name.trim().slice(0, 100),
      email: req.email.trim().slice(0, 140),
      preferredDay: req.preferredDay.trim().slice(0, 60),
      preferredTime: req.preferredTime.trim().slice(0, 60),
      focusAreas: req.focusAreas.slice(0, 10),
      budgetRange: req.budgetRange.trim().slice(0, 60),
      notes: req.notes.trim().slice(0, 1500),
      status: req.status || 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateConsultationFull(req: ConsultationRecord): Promise<void> {
  const path = `consultations/${req.requestId}`;
  try {
    await updateDoc(doc(db, 'consultations', req.requestId), {
      name: req.name.trim().slice(0, 100) || 'Prospect',
      email: req.email.trim().slice(0, 140) || 'prospect@example.com',
      preferredDay: req.preferredDay.trim().slice(0, 60),
      preferredTime: req.preferredTime.trim().slice(0, 60),
      focusAreas: req.focusAreas.length > 0 ? req.focusAreas.slice(0, 10) : ['Custom Growth'],
      budgetRange: req.budgetRange.trim().slice(0, 60),
      notes: req.notes.trim().slice(0, 1500),
      status: req.status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeAllConsultations(
  onData: (items: ConsultationRecord[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'consultations';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: ConsultationRecord[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          requestId: String(data.requestId || d.id),
          ownerUid: String(data.ownerUid || ''),
          createdAt: timestampToIso(data.createdAt),
          name: String(data.name || ''),
          email: String(data.email || ''),
          preferredDay: String(data.preferredDay || ''),
          preferredTime: String(data.preferredTime || ''),
          focusAreas: Array.isArray(data.focusAreas)
            ? data.focusAreas.map((f) => String(f))
            : [],
          budgetRange: String(data.budgetRange || ''),
          notes: String(data.notes || ''),
          status: (data.status as ConsultationRecord['status']) || 'pending',
        };
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        if (onError) onError(e as Error);
      }
    }
  );
}

export async function deleteConsultation(requestId: string): Promise<void> {
  const path = `consultations/${requestId}`;
  try {
    await deleteDoc(doc(db, 'consultations', requestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.email || !user.emailVerified) return false;
  if (user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const docId = emailToDocId(user.email);
  const path = `admins/${docId}`;
  try {
    const snap = await getDoc(doc(db, 'admins', docId));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeAdmins(
  onData: (admins: AdminMember[]) => void,
  onError?: (err: Error) => void
) {
  const path = 'admins';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: AdminMember[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          email: String(data.email || ''),
          role: 'admin',
          addedByEmail: String(data.addedByEmail || ''),
          createdAt: timestampToIso(data.createdAt),
        };
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        if (onError) onError(e as Error);
      }
    }
  );
}

export async function addAdminMember(email: string, addedByEmail: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const docId = emailToDocId(normalized);
  const path = `admins/${docId}`;
  try {
    await setDoc(doc(db, 'admins', docId), {
      email: normalized,
      role: 'admin',
      addedByEmail: addedByEmail.trim().toLowerCase(),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminMember(adminId: string): Promise<void> {
  const path = `admins/${adminId}`;
  try {
    await deleteDoc(doc(db, 'admins', adminId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

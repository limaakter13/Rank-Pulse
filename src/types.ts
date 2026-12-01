export type TabRoute = 'home' | 'services' | 'checkout' | 'connect' | 'admin';

export type ServiceCategory = string;

export type OrderStatus = 'new' | 'in_progress' | 'delivered' | 'archived';
export type ConsultationStatus = 'pending' | 'scheduled' | 'closed';

export interface DeliverableItem {
  lead: string;
  detail: string;
}

export interface CategoryFilterOption {
  id: string;
  label: string;
}

export interface MetricItem {
  value: string;
  label: string;
  context: string;
}

export interface DeliveryStepItem {
  step: string;
  detail: string;
}

export interface CaseStudyItem {
  client: string;
  packageUsed: string;
  beforeAfter: string;
  outcome: string;
}

export interface ServicePackage {
  id: string;
  slug: string;
  category: string;
  kicker: string;
  kickerVariant: 'warm' | 'neutral' | 'high' | 'subtle';
  cadenceLabel: string;
  cadenceIcon: string;
  cadenceIconTone: 'accent' | 'mint' | 'dark';
  title: string;
  shortTitle: string;
  icon: string;
  price: number;
  priceDisplay: string;
  billingUnit: string;
  billingType: 'monthly' | 'one-time';
  cycleTag: string;
  deliverables: DeliverableItem[];
  keywords: string;
  secondaryAction: {
    type: 'whatsapp' | 'call' | 'none';
    label: string;
    whatsappMessage?: string;
  };
  summary: string;
  slaHighlight: string;
  expectedOutputs: string[];
  active?: boolean;
  sortOrder?: number;
}

export interface StorefrontSettings {
  // Brand & Global Options
  brandName: string;
  brandSub: string;
  accentColor: string;
  currencySymbol: string;
  bundleDiscountPct: number;
  whatsappNumber: string;
  phoneDisplay: string;
  contactEmail: string;
  footerTagline: string;

  // Services Catalog Content & Categories
  catalogTagline: string;
  catalogHeading: string;
  availabilityBadge: string;
  guaranteeText: string;
  searchPlaceholder: string;
  categories: CategoryFilterOption[];
  showAdvisoryCard: boolean;
  advisoryEyebrow: string;
  advisoryHeadline: string;
  advisorySubheadline: string;

  // Home Page Content
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImageUrl: string;
  metrics: MetricItem[];
  popularEyebrow: string;
  popularHeading: string;
  deliveryEyebrow: string;
  deliveryHeading: string;
  deliverySteps: DeliveryStepItem[];
  caseStudies: CaseStudyItem[];

  // Checkout Content
  checkoutEyebrow: string;
  checkoutHeading: string;
  checkoutFormHeading: string;
  checkoutFormSubheading: string;
  checkoutSubmitLabel: string;

  // Connect Content & Options
  connectEyebrow: string;
  connectHeading: string;
  connectDeskLabel: string;
  connectDeskTitle: string;
  connectDeskSubtitle: string;
  connectPerks: string[];
  connectDaySlots: string[];
  connectTimeSlots: string[];
  connectFocusOptions: string[];
  connectBudgetTiers: string[];
}

export interface CartItem {
  packageId: string;
  quantity: number;
}

export interface OrderLineItem {
  id: string;
  title: string;
  price: number;
  billingType: 'monthly' | 'one-time';
  quantity: number;
}

export interface OrderRecord {
  orderId: string;
  ownerUid?: string;
  createdAt: string;
  customerName: string;
  email: string;
  websiteUrl: string;
  company: string;
  notes: string;
  items: OrderLineItem[];
  monthlyTotal: number;
  oneTimeTotal: number;
  bundleDiscount: number;
  grandTotalDueToday: number;
  status: OrderStatus;
}

export interface ConsultationRecord {
  requestId: string;
  ownerUid?: string;
  createdAt: string;
  name: string;
  email: string;
  preferredDay: string;
  preferredTime: string;
  focusAreas: string[];
  budgetRange: string;
  notes: string;
  status: ConsultationStatus;
}

export interface AdminMember {
  id: string;
  email: string;
  role: 'admin';
  addedByEmail: string;
  createdAt: string;
}

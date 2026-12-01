import {
  CaseStudyItem,
  CategoryFilterOption,
  DeliveryStepItem,
  MetricItem,
  ServicePackage,
  StorefrontSettings,
} from '../types';

export const STITCH_ASSETS = {
  logoUrl:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCU07T6LriBo6ieMIljPvdj8N70UitKrx6TLV9GO5ztdsKCjkNF7FUHU8PakyLX40t9udkmpyprLBwgMzCW8YsKf_25lVaTbaqyy0ZhlW7P5v7Qn9OOiD5yGpBKDeir7cBTIQYzsXO9b6C3sti3ycyYMj3tu03lovR2RjubGJdK_XQib-wRTLtM29qfV4R0vpitWMClDbCwR1hPiPejETrkuaaGDay0nWBlgRJuz5co',
  avatarUrl:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBV-2aDX9W7M7I208ecX97E2kHhjigtGovTlVB2FgPvBb_vAaprmFSrAXQ-hu1YpUpp4ejHLEr1mEt33qpJ9diyA7jeUo3JoMftvjLI4MJZwH3kx1Lxd-WHiT36bkU3B_xP2hoj2JsOWDXhnMtUAzExg799ixLuATtndY0_JnjoJT2obFoBsB-5KLgIrajnkQSDbgRPVxaTwuUiU-5HAJ8c2QrjVHFO-x0AE6aEFbM8',
  heroStudioUrl: '/src/assets/images/hero_rankpulse_studio_1796014005551.jpg',
};

export const CATEGORY_FILTERS: CategoryFilterOption[] = [
  { id: 'all', label: 'All Packages' },
  { id: 'seo', label: 'SEO' },
  { id: 'web', label: 'Web Building' },
  { id: 'content', label: 'Content' },
  { id: 'keywords', label: 'Keyword Research' },
  { id: 'smm', label: 'SMM' },
];

export const VERIFIED_METRICS: MetricItem[] = [
  {
    value: '+142%',
    label: 'Organic Qualified Traffic',
    context: 'Median 6-month lift across 38 SaaS & service clients',
  },
  {
    value: '94 / 100',
    label: 'Core Web Vitals Score',
    context: 'Verified mobile PageSpeed benchmark on launched sites',
  },
  {
    value: '3.4x',
    label: 'Inbound Lead Conversion',
    context: 'Post-redesign funnel lift measured over 90 days',
  },
  {
    value: '100%',
    label: 'SLA Delivery On-Time',
    context: 'Guaranteed milestone delivery across Q1–Q3 sprints',
  },
];

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    client: 'Northstar Logistics Group',
    packageUsed: 'Full-Stack Technical SEO + Content',
    beforeAfter: 'Moved from page 4 to top 3 positions on 28 commercial freight terms.',
    outcome: '+186% organic demo inquiries in 5 months',
  },
  {
    client: 'Kestrel Dental Studio',
    packageUsed: 'High-Converting Business Website',
    beforeAfter: 'Replaced legacy 6.2s WordPress site with 96 PageSpeed booking architecture.',
    outcome: '41% reduction in paid acquisition cost in 60 days',
  },
];

export const DELIVERY_STEPS: DeliveryStepItem[] = [
  {
    step: '01. Audit & Scope Alignment',
    detail:
      'Share your domain and goals at checkout. Within 24 hours, your assigned strategist validates technical priorities and sprint milestones.',
  },
  {
    step: '02. Focused Sprint Execution',
    detail:
      'Dedicated engineers, SEO specialists, and human editors execute deliverables in transparent 3-to-14-day production sprints.',
  },
  {
    step: '03. Verified Reporting & ROI',
    detail:
      'Every package closes with documented proof—PageSpeed scores, validated JSON-LD schemas, or live keyword movement logs.',
  },
];

export const DEFAULT_STOREFRONT_SETTINGS: StorefrontSettings = {
  brandName: 'RankPulse',
  brandSub: 'Services',
  accentColor: '#ff5a1f',
  currencySymbol: '$',
  bundleDiscountPct: 10,
  whatsappNumber: '',
  phoneDisplay: '+1 (415) 555-0194',
  contactEmail: 'growth@rankpulse.agency',
  footerTagline: 'Fixed-Scope Digital Growth & SEO Engineering',

  catalogTagline: 'Verified Growth Deliverables',
  catalogHeading: 'Service Catalog',
  availabilityBadge: 'Q4 Slots Open',
  guaranteeText: 'SLA & ROI Guaranteed',
  searchPlaceholder: 'Search SEO, Web dev, Content...',
  categories: CATEGORY_FILTERS.filter((c) => c.id !== 'all'),
  showAdvisoryCard: true,
  advisoryEyebrow: 'Enterprise Inquiries',
  advisoryHeadline: 'Need a tailored custom agency package?',
  advisorySubheadline: 'Chat with our lead growth strategist today.',

  heroEyebrow: 'RankPulse Digital Growth Studio',
  heroHeadline:
    'Fixed-scope SEO, web engineering, and content sprints built for measurable ROI.',
  heroSubheadline:
    'Skip opaque agency retainers. Choose transparent deliverables with clear timelines, human-crafted editorial standards, and documented Core Web Vitals benchmarks.',
  heroPrimaryCta: 'Explore Service Packages',
  heroSecondaryCta: 'Talk to a Strategist',
  heroImageUrl: STITCH_ASSETS.heroStudioUrl,
  metrics: VERIFIED_METRICS,
  popularEyebrow: 'Most Requested Sprints',
  popularHeading: 'Popular Growth Packages',
  deliveryEyebrow: 'Delivery Process',
  deliveryHeading: 'How every RankPulse package ships',
  deliverySteps: DELIVERY_STEPS,
  caseStudies: CASE_STUDIES,

  checkoutEyebrow: 'Package Onboarding & Scope',
  checkoutHeading: 'Checkout & Project Brief',
  checkoutFormHeading: 'Project Kickoff Details',
  checkoutFormSubheading:
    'No card charged right now—submit your scope to lock SLA pricing and start kickoff.',
  checkoutSubmitLabel: 'Confirm Scope & Submit Order',

  connectEyebrow: 'Direct Strategist Desk',
  connectHeading: 'Connect & Custom Scope',
  connectDeskLabel: 'Lead Growth Desk',
  connectDeskTitle: 'Speak directly with a strategist',
  connectDeskSubtitle: 'Average response time under 15 minutes during business hours.',
  connectPerks: [
    'Dedicated Slack or WhatsApp sprint channel',
    'Custom multi-service bundle pricing',
    'Written deliverable SLA before kickoff',
  ],
  connectDaySlots: ['Tomorrow', 'Thu, Dec 3', 'Fri, Dec 4', 'Mon, Dec 7'],
  connectTimeSlots: ['10:00 AM PST', '1:30 PM PST', '4:00 PM PST'],
  connectFocusOptions: [
    'Technical & On-Page SEO',
    'Custom Business Website',
    'SEO Content Sprints',
    'Keyword & Gap Intelligence',
    'Social Media Growth (SMM)',
  ],
  connectBudgetTiers: ['$500 – $1,000 / mo', '$1,000 – $2,500 / mo', '$2,500+ Enterprise'],
};

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    id: 'full-stack-seo',
    slug: 'full-stack-seo',
    category: 'seo',
    kicker: 'High Impact',
    kickerVariant: 'warm',
    cadenceLabel: 'Monthly Retainer',
    cadenceIcon: 'sync',
    cadenceIconTone: 'accent',
    title: 'Full-Stack Technical & On-Page SEO',
    shortTitle: 'Full-Stack SEO',
    icon: 'query_stats',
    price: 349,
    priceDisplay: '$349',
    billingUnit: '/ month',
    billingType: 'monthly',
    cycleTag: '30-Day Cycles',
    deliverables: [
      { lead: '20 Pages', detail: 'comprehensive technical audit' },
      { lead: 'Rich Schema markup', detail: '& JSON-LD validation' },
      { lead: 'Core Web Vitals', detail: 'remediation & speed tuning' },
      { lead: 'Monthly ranking report', detail: '& search trend tracking' },
    ],
    keywords: 'seo technical audit markup schema core web vitals keyword tracking',
    secondaryAction: {
      type: 'whatsapp',
      label: 'WhatsApp Scope',
      whatsappMessage:
        'Hi RankPulse, I would like to review the scope for the Full-Stack Technical SEO ($349/mo) package.',
    },
    summary:
      'End-to-end technical crawl remediation, structured data engineering, and Core Web Vitals tuning built to lift qualified organic rankings within 30-day sprint cycles.',
    slaHighlight:
      'Weekly crawl health checks & 24-hour engineering turnaround on critical indexation issues.',
    expectedOutputs: [
      'Prioritized 20-page technical remediation sheet',
      'Validated Organization, Product & FAQ JSON-LD schemas',
      'LCP / CLS / INP performance pass verification',
      'Looker Studio monthly keyword movement & traffic report',
    ],
    active: true,
    sortOrder: 1,
  },
  {
    id: 'business-website',
    slug: 'business-website',
    category: 'web',
    kicker: 'Turnkey Asset',
    kickerVariant: 'high',
    cadenceLabel: 'One-Time Project',
    cadenceIcon: 'done_all',
    cadenceIconTone: 'mint',
    title: 'High-Converting Business Website',
    shortTitle: 'Business Website',
    icon: 'desktop_mac',
    price: 599,
    priceDisplay: '$599',
    billingUnit: 'flat investment',
    billingType: 'one-time',
    cycleTag: '10-14 Day Delivery',
    deliverables: [
      { lead: '5-page custom', detail: 'responsive architecture' },
      { lead: 'CMS setup', detail: '(WordPress, Webflow, or Shopify)' },
      { lead: 'Lightning 90+ PageSpeed', detail: 'optimization' },
      { lead: 'Integrated lead capture funnel', detail: '& CRM sync' },
    ],
    keywords:
      'web building responsive cms setup speed funnel design wordpress shopify development',
    secondaryAction: {
      type: 'call',
      label: 'Call to Discuss',
    },
    summary:
      'Conversion-engineered 5-page company site built on your preferred CMS with verified 90+ Lighthouse performance and direct CRM lead routing.',
    slaHighlight: 'Two structured design & staging review milestones before production launch.',
    expectedOutputs: [
      'Custom responsive layouts for Home, Services, About, Case Proof & Contact',
      'Configured CMS collections with editorial training walkthrough',
      '90+ Mobile & Desktop PageSpeed score report',
      'Automated lead capture form wired to HubSpot, Pipedrive, or email',
    ],
    active: true,
    sortOrder: 2,
  },
  {
    id: 'seo-content-writing',
    slug: 'seo-content-writing',
    category: 'content',
    kicker: 'Editorial Sprint',
    kickerVariant: 'subtle',
    cadenceLabel: 'Pack of 3',
    cadenceIcon: 'article',
    cadenceIconTone: 'dark',
    title: 'Authoritative SEO Content Writing',
    shortTitle: 'SEO Content Writing',
    icon: 'edit_note',
    price: 129,
    priceDisplay: '$129',
    billingUnit: 'for 3 in-depth pieces',
    billingType: 'one-time',
    cycleTag: '5 Business Days',
    deliverables: [
      { lead: '1,500 words per article', detail: 'long-form format' },
      { lead: '100% human-crafted', detail: '& zero AI penalty guarantee' },
      { lead: 'Primary & LSI keywords', detail: 'seamlessly integrated' },
      { lead: 'Royalty-free featured graphics', detail: '& meta copy' },
    ],
    keywords: 'content writing articles seo copywriting copy graphics editorial',
    secondaryAction: {
      type: 'whatsapp',
      label: 'WhatsApp Scope',
      whatsappMessage:
        "Hi RankPulse, I'd like to share our target topics for the SEO Content Writing pack ($129).",
    },
    summary:
      'Subject-matter researched long-form articles written by human editors, formatted with clean heading hierarchy, semantic LSI terms, and ready-to-publish meta tags.',
    slaHighlight: 'Includes one full editorial revision round per article within 48 hours of feedback.',
    expectedOutputs: [
      '3 x 1,500-word human-written articles in Google Docs & Markdown',
      'Optimized title tags, meta descriptions & internal link suggestions',
      'Custom-sourced royalty-free header graphics with alt text',
    ],
    active: true,
    sortOrder: 3,
  },
  {
    id: 'keyword-gap-research',
    slug: 'keyword-gap-research',
    category: 'keywords',
    kicker: 'Market Intelligence',
    kickerVariant: 'neutral',
    cadenceLabel: 'Actionable Blueprint',
    cadenceIcon: 'analytics',
    cadenceIconTone: 'mint',
    title: 'Competitive Keyword & Gap Research',
    shortTitle: 'Keyword Research',
    icon: 'troubleshoot',
    price: 149,
    priceDisplay: '$149',
    billingUnit: 'one-time audit',
    billingType: 'one-time',
    cycleTag: '3-Day Express',
    deliverables: [
      { lead: '100+ low-difficulty', detail: ', high commercial intent terms' },
      { lead: 'Competitor backlink blueprint', detail: '& authority gaps' },
      { lead: 'Actionable implementation roadmap', detail: 'in Notion/Sheet' },
    ],
    keywords: 'keyword research gap analysis competitors backlinks roadmap intent search terms',
    secondaryAction: {
      type: 'none',
      label: '',
    },
    summary:
      'Deep commercial search intent mapping across your top 5 organic competitors, isolating winnable keywords and referring domain gaps.',
    slaHighlight: 'Delivered within 3 business days in an interactive Notion workspace and spreadsheet.',
    expectedOutputs: [
      '100+ clustered keywords tagged by KD, search volume, and buyer intent',
      'Top 5 competitor content & backlink gap matrix',
      '90-day prioritized publishing & landing page roadmap',
    ],
    active: true,
    sortOrder: 4,
  },
  {
    id: 'smm-growth',
    slug: 'smm-growth',
    category: 'smm',
    kicker: 'Brand Presence',
    kickerVariant: 'warm',
    cadenceLabel: 'Monthly Growth',
    cadenceIcon: 'trending_up',
    cadenceIconTone: 'accent',
    title: 'Social Media Management (SMM) & Growth',
    shortTitle: 'SMM & Growth',
    icon: 'share_reviews',
    price: 299,
    priceDisplay: '$299',
    billingUnit: '/ month',
    billingType: 'monthly',
    cycleTag: 'LinkedIn + IG',
    deliverables: [
      { lead: '16 high-value curated posts', detail: 'with on-brand visuals' },
      { lead: 'Short-form Reels & TikTok scripts', detail: 'with hook blueprints' },
      { lead: 'Data-driven hashtag & sound', detail: 'distribution strategy' },
      { lead: 'Proactive daily engagement', detail: '& audience nurture' },
    ],
    keywords: 'social media smm instagram linkedin reels growth content viral engagement',
    secondaryAction: {
      type: 'none',
      label: '',
    },
    summary:
      'Consistent B2B & consumer social presence across LinkedIn and Instagram with custom-designed carousels, short-form scripts, and daily community management.',
    slaHighlight: 'Full 30-day content calendar delivered 5 days ahead of each monthly cycle for approval.',
    expectedOutputs: [
      '16 designed static, carousel, and brand posts per month',
      '4 short-form video scripts with retention hooks & audio pairings',
      'Monthly reach, saves, and profile conversion report',
    ],
    active: true,
    sortOrder: 5,
  },
];

// Default content = exactly what the original HTML website had.
// Everything here can be changed from the admin dashboard.
const seo = (metaTitle, metaDescription, focusKeyword) => ({
  metaTitle, metaDescription, focusKeyword, canonical: '', ogImage: '', robots: 'index,follow'
});

export const settings = {
  siteName: 'Handover Crew',
  brandA: 'handover',
  brandB: 'crew',
  monogram: 'HC',
  siteUrl: '',
  titleTemplate: '%s | Handover Crew',
  topLeft: 'PREMIUM PROPERTY CARE',
  topRight: 'Residential · Commercial · Hospitality · Developments',
  navCta: 'Get a quote',
  footerText: 'Premium cleaning and property care.',
  copyright: '© 2026 Handover Crew',
  phone: '',
  email: '',
  whatsapp: '',
  address: '',
  facebook: '', instagram: '', linkedin: '', youtube: '',
  heroImage: '/uploads/hero.jpg',
  comparisonImage: '/uploads/comparison.jpg',
  servicesImage: '/uploads/services.jpg',
  defaultOgImage: '/uploads/hero.jpg',
  gaId: '',
  googleVerification: '',
  bingVerification: '',
  robotsExtra: ''
};

export const pages = {
  home: {
    seo: seo('Handover Crew | Spaces. Brought to life.',
      'Pre-handover, post-handover and deep cleaning plus premium property care. Explore services, compare transformations and estimate project costs.',
      'handover cleaning'),
    heroEyebrow: 'From first handover to everyday excellence',
    heroLine1: 'Spaces.', heroLine2: 'Brought', heroHighlight: 'to life.',
    heroText: 'Specialist cleaning and property care for spaces that deserve more. Built for handovers, move-ins, hospitality and everyday operations.',
    heroCta1: 'Calculate your cost', heroCta2: 'See the difference',
    asideTitle: 'Not just a clean. A fresh beginning.',
    asideText: "One partner for every stage of your property's life.",
    asideLink: 'Discover our services',
    ribbon: ['Pre & post-handover', 'Specialist deep cleaning', 'Hospitality housekeeping', 'Tailored project scope'],
    servicesEyebrow: 'Our expertise', servicesTitle: 'Clean at every stage.',
    servicesText: 'Whether you are handing over a new building, moving in, or looking after guests every day, choose the service that matches your needs.',
    compareEyebrow: 'The transformation', compareTitle: 'See the difference. Feel the difference.',
    compareText: 'Compare the condition of a newly finished space before and after a detailed handover clean.',
    calcEyebrow: 'Instant project planning', calcTitle: 'What will it cost?',
    calcText: 'Build an indicative budget based on the size, type and condition of your property. No commitment needed.',
    calcButton: 'Open cost calculator',
    sectorsEyebrow: 'Who we serve', sectorsTitle: 'Property care. At every scale.',
    sectorsText: 'From a single apartment to a sprawling hospitality property, we design the scope around how your space operates.',
    processEyebrow: 'Our approach', processTitle: 'From enquiry to ready.',
    processText: 'A straightforward process, designed to minimise surprises and keep everyone aligned.',
    faqEyebrow: 'Frequently asked questions', faqTitle: 'Everything you need to know.',
    faqText: 'Still have a question? Tell us about your space and what matters most.',
    faqButton: 'Ask us',
    bookingEyebrow: 'Make your space ready', bookingTitle: "Let's get to work.",
    bookingText: 'Share your property details and preferred timeframe so we can understand the exact job before agreeing a final quote.',
    bookingButton: 'Request a site assessment'
  },
  services: {
    seo: seo('Cleaning Services | Pre & Post Handover, Deep Cleaning', 'Pre-handover cleaning, post-handover cleaning, specialist deep cleaning and regular housekeeping for homes, offices, hotels and developments.', 'cleaning services'),
    eyebrow: 'Our expertise', title: 'Clean at every stage.',
    text: 'Whether you are handing over a new building, moving in, or looking after guests every day, choose the service that matches your needs.',
    sectorsEyebrow: 'Who we serve', sectorsTitle: 'Property care. At every scale.',
    sectorsText: 'From a single apartment to a sprawling hospitality property, we design the scope around how your space operates.',
    processEyebrow: 'Our approach', processTitle: 'From enquiry to ready.',
    processText: 'A straightforward process, designed to minimise surprises and keep everyone aligned.'
  },
  transformations: {
    seo: seo('Before & After Cleaning Transformations', 'Drag the slider to compare a newly finished space before and after a detailed handover clean.', 'cleaning transformation'),
    eyebrow: 'The transformation', title: 'See the difference. Feel the difference.',
    text: 'Drag the slider across to compare the condition of a newly finished space before and after a detailed handover clean.',
    note: 'Illustrative AI-generated before/after concept — not a completed client project.',
    copyTitle: 'The last step is just as important as the first.',
    copyText: 'Fine details make the difference between a property that is merely finished and one that is ready to experience.',
    points: ['Remove construction residue and fine dust', 'Detail flooring, windows and fittings', 'Prepare kitchens, bathrooms and living areas', 'Review the agreed finishing checklist'],
    button: 'Plan your transformation'
  },
  calculator: {
    seo: seo('Cleaning Cost Calculator | Instant Estimate', 'Build an indicative cleaning budget based on the size, type and condition of your property. No commitment needed.', 'cleaning cost calculator'),
    eyebrow: 'Instant project planning', title: 'What will it cost?',
    text: 'Build an indicative budget based on the size, type and condition of your property. No commitment needed.',
    footnote: 'Calculator uses sample rates for planning, not verified Handover Crew pricing. A site assessment determines the final quote.',
    resultNote: 'Rates shown are sample assumptions. GST, access equipment, specialist stain treatment, waste disposal and travel (if necessary) may be additional. Final rates depend on site condition and scope.',
    quoteButton: 'Request a tailored quote', downloadButton: 'Download estimate'
  },
  scope: {
    seo: seo("What's Included | Cleaning Scope Comparison", 'Compare typical scope across pre-handover, post-handover, deep cleaning and regular care services.', 'cleaning scope'),
    eyebrow: 'Know exactly what you get', title: 'Clarity before we start.',
    text: 'Compare typical service scope. We can adapt the checklist to your property and specific requirements.',
    sideEyebrow: 'Built around your site', sideTitle: 'Have a special requirement?',
    sideText: 'High-level access, exterior façades, hazardous materials, large-volume debris, marble restoration and specialist stain treatment require separate assessment.',
    sideButton: 'Discuss your requirements'
  },
  faq: {
    seo: seo('FAQs | Handover Cleaning Questions Answered', 'Answers to common questions about pre-handover and post-handover cleaning, pricing, equipment, timelines and scope.', 'cleaning faqs'),
    eyebrow: 'Frequently asked questions', title: 'Everything you need to know.',
    text: 'Still have a question? Tell us about your space and what matters most.', button: 'Ask us'
  },
  contact: {
    seo: seo('Get a Quote | Request a Site Assessment', 'Share your property details and preferred timeframe to request a site assessment and tailored cleaning quote.', 'cleaning quote'),
    eyebrow: 'Make your space ready', title: "Let's get to work.",
    text: 'Share your property details and preferred timeframe so we can understand the exact job before agreeing a final quote.',
    formTitle: 'Request a site assessment', submitLabel: 'Submit enquiry',
    formNote: 'Your enquiry is sent to the Handover Crew team. We will get back to you shortly.',
    successTitle: 'Enquiry received.', successText: 'Thank you! Our team will contact you shortly.'
  },
  blog: {
    seo: seo('Blog | Cleaning & Property Care Insights', 'Guides, checklists and tips on handover cleaning, deep cleaning and professional property care.', 'cleaning blog'),
    eyebrow: 'Insights', title: 'Property care, explained.',
    text: 'Guides, checklists and practical tips from the Handover Crew team.'
  }
};

const S = '/uploads/services.jpg';
export const services = [
  { id: 's1', slug: 'pre-handover-cleaning', name: 'Pre-handover cleaning', tag: 'Before the keys',
    short: 'Construction dust, paint specks and finishing residue removed for a presentation-ready property.',
    imageAlt: 'Cleaner removing fine construction dust', image: S, imageMode: 'sprite-tl', rate: 6,
    detailTitle: 'A final clean before the keys are handed over.',
    detailText: 'Suitable for builders, developers and contractors preparing a completed or renovated property.',
    scope: ['Fine dust and light construction residue', 'Floor, walls and fittings as agreed', 'Interior glass and tracks', 'Final presentation checklist'],
    body: '', seo: seo('Pre-Handover Cleaning Services', 'Construction dust, paint specks and finishing residue removed for a presentation-ready property.', 'pre-handover cleaning') },
  { id: 's2', slug: 'post-handover-cleaning', name: 'Post-handover cleaning', tag: 'After possession',
    short: 'Detailed move-in cleaning of floors, bathrooms, kitchens, glazing and fixtures.',
    imageAlt: 'Professional cleaning glass', image: S, imageMode: 'sprite-tr', rate: 4.5,
    detailTitle: 'Move into a space that feels fresh.',
    detailText: 'Suitable for property owners, tenants and facility teams after possession.',
    scope: ['Room-by-room dusting and wiping', 'Kitchen and bathroom detailed cleaning', 'Floors and fixtures', 'Interior accessible windows'],
    body: '', seo: seo('Post-Handover Cleaning Services', 'Detailed move-in cleaning of floors, bathrooms, kitchens, glazing and fixtures.', 'post-handover cleaning') },
  { id: 's3', slug: 'specialist-deep-cleaning', name: 'Specialist deep cleaning', tag: 'A complete reset',
    short: 'Restore the surfaces and spaces routine cleaning cannot reach.',
    imageAlt: 'Operator using floor scrubber', image: S, imageMode: 'sprite-bl', rate: 5.5,
    detailTitle: 'Give your space a thorough reset.',
    detailText: 'Suitable for occupied homes, offices, periodic hospitality cleans and high-use areas.',
    scope: ['Surface and floor deep cleaning', 'Washrooms and kitchen degreasing as scoped', 'Hard-to-reach areas', 'Targeted stain treatment subject to assessment'],
    body: '', seo: seo('Specialist Deep Cleaning Services', 'Restore the surfaces and spaces routine cleaning cannot reach with specialist deep cleaning.', 'deep cleaning') },
  { id: 's4', slug: 'regular-housekeeping', name: 'Regular housekeeping', tag: 'Every single day',
    short: 'Flexible recurring cleaning for commercial properties, hotels, resorts and residences.',
    imageAlt: 'Housekeeper preparing a hospitality room', image: S, imageMode: 'sprite-br', rate: 2,
    detailTitle: 'A consistent upkeep routine.',
    detailText: 'Suitable for hotels, resorts, offices and commercial properties that need regular cleaning.',
    scope: ['Agreed daily or periodic checklist', 'Common and guest-facing areas', 'Routine floors and washrooms', 'Frequency tailored to your operations'],
    body: '', seo: seo('Regular Housekeeping Services', 'Flexible recurring cleaning for commercial properties, hotels, resorts and residences.', 'regular housekeeping') }
];

export const faqs = [
  ['What is the difference between pre and post-handover cleaning?', 'Pre-handover cleaning prepares a newly completed or renovated property for possession; post-handover cleaning focuses on the move-in-ready condition after possession. Both can include detailed cleaning, but the scope depends on the condition.'],
  ['How is the price calculated?', 'The calculator estimates a budget using sample per-square-foot rates, property type, condition, optional add-ons and recurring visits. A final quote requires site assessment and may include applicable minimums, equipment or travel.'],
  ['Do you bring cleaning equipment and materials?', 'The equipment and consumables needed are agreed in your final scope. Specialist machinery, difficult access or unusual surfaces may require a separate arrangement.'],
  ['How long does cleaning take?', 'It depends on property size, cleanliness, access, crew size and scope. An estimated completion timeframe should be included in the project quote after assessment.'],
  ['Can you clean hotels, resorts and offices regularly?', 'Yes, recurring property care is part of the proposed service scope. Frequency, areas, staffing needs and guest-facing schedules can be tailored to the property.'],
  ['Are paint, cement and construction debris removed?', 'Fine dust and light residue are typical pre-handover tasks. Heavy paint, hardened cement, large debris or hazardous materials require separate assessment and may be excluded or priced separately.'],
  ['Is high-rise exterior glass cleaning included?', 'No. Exterior façades, height work and difficult-to-access areas need specialist access planning and a separately agreed scope.'],
  ['Can I book only kitchens, bathrooms or floors?', 'You can request a focused scope or specific areas. Minimum charges and specialist surface requirements may apply.'],
  ['How will I know the work is completed?', 'The agreed checklist can be reviewed with you at completion. Any follow-up or exceptions should be recorded and discussed.'],
  ['Is the online estimate a final quote?', 'No. The sample rates are illustrative. The final price, tax, timing and exclusions are confirmed only after a property assessment.']
].map(([q, a], i) => ({ id: 'f' + (i + 1), q, a }));

export const scope = {
  columns: ['Pre-handover', 'Post-handover', 'Deep clean', 'Regular care'],
  rows: [
    ['Floor and surface cleaning', '✓', '✓', '✓', '✓'],
    ['Fine construction dust', '✓', '✓', 'Optional', '—'],
    ['Visible paint / residue removal', '✓', 'Optional', 'Optional', '—'],
    ['Washroom and kitchen sanitation', '✓', '✓', '✓', '✓'],
    ['Interior glass and fittings', '✓', '✓', '✓', 'As agreed'],
    ['Deep corners and hard-to-reach areas', '✓', '✓', '✓', 'As agreed'],
    ['Recurring upkeep schedule', '—', '—', '—', '✓']
  ].map(r => ({ task: r[0], values: r.slice(1) }))
};

export const sectors = [
  { id: 'o1', icon: '▥', title: 'Developers & builders', text: 'New apartments, commercial towers, model units and possession-ready projects.' },
  { id: 'o2', icon: '⌂', title: 'Hotels & resorts', text: 'Guest rooms, common areas, lobbies and planned periodic cleaning.' },
  { id: 'o3', icon: '▤', title: 'Commercial & retail', text: 'Offices, showrooms, outlets and high-footfall properties.' },
  { id: 'o4', icon: '◇', title: 'Residential spaces', text: 'Homes, move-ins, renovations and periodic deep cleaning.' }
];

export const process = [
  { id: 'p1', title: 'Discover', text: 'Understand the property, area, condition, timelines and access.' },
  { id: 'p2', title: 'Scope & quote', text: 'Define activities, frequency, exclusions and a tailored quote.' },
  { id: 'p3', title: 'Clean', text: 'Execute against the agreed checklist with appropriate methods.' },
  { id: 'p4', title: 'Review', text: 'Walk through agreed deliverables and discuss any follow-up.' }
];

export const calculator = {
  minCharge: 1800, lowFactor: 0.9, highFactor: 1.15,
  minArea: 100, maxArea: 1000000, sliderMax: 30000, defaultArea: 1500,
  propertyTypes: [
    { label: 'Home / apartment', factor: 1 }, { label: 'Builder / project', factor: 0.9 },
    { label: 'Office / retail', factor: 1.1 }, { label: 'Hotel / resort', factor: 1.15 }, { label: 'Other', factor: 1.05 }
  ],
  conditions: [
    { label: 'Light cleaning', factor: 0.9 }, { label: 'Standard cleaning', factor: 1 }, { label: 'Heavy dirt / residue', factor: 1.3 }
  ],
  frequencies: [
    { label: 'Weekly (4 visits)', visits: 4 }, { label: 'Twice weekly (8 visits)', visits: 8 },
    { label: 'Three times weekly (12 visits)', visits: 12 }, { label: 'Daily (26 visits)', visits: 26 }
  ],
  addons: [
    { label: 'Extra glass detailing', name: 'Interior glass detailing', price: 1000 },
    { label: 'Machine floor scrubbing', name: 'Machine floor scrubbing', price: 1500 },
    { label: 'Upholstery spot cleaning', name: 'Upholstery spot cleaning', price: 900 },
    { label: 'Kitchen degreasing', name: 'Kitchen degreasing', price: 1200 }
  ]
};

export const posts = [
  {
    id: 'b1', title: 'Pre-Handover Cleaning Checklist for Builders and Developers', slug: 'pre-handover-cleaning-checklist',
    excerpt: 'A practical checklist to get a newly completed property presentation-ready before the keys change hands.',
    content: '<p>A pre-handover clean is the last impression a builder or developer makes on a buyer. This pre-handover cleaning checklist covers the areas that are most often missed.</p><h2>1. Fine dust and construction residue</h2><p>Fine dust settles on every surface after finishing work. Wipe ledges, switches, fittings, door frames and window tracks before the floors are finished.</p><h2>2. Floors, walls and fittings</h2><p>Clean floors using the right method for each surface, remove visible paint specks and detail fittings as agreed in the scope.</p><h2>3. Kitchens and washrooms</h2><p>Sanitise sinks, counters, tiles and fixtures so rooms look ready to use.</p><h2>4. Final walkthrough</h2><p>Review the agreed checklist with the client and record any follow-up. <a href="/contact">Request a site assessment</a> to tailor this checklist to your property.</p>',
    featuredImage: '/uploads/hero.jpg', featuredImageAlt: 'Clean, handover-ready apartment interior',
    category: 'Guides', tags: ['pre-handover', 'checklist'], author: 'Handover Crew', status: 'published',
    publishAt: '2026-01-01T00:00:00.000Z', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    seo: { metaTitle: 'Pre-Handover Cleaning Checklist for Builders', metaDescription: 'Use this pre-handover cleaning checklist to get a newly completed property presentation-ready before the keys change hands.',
      focusKeyword: 'pre-handover cleaning checklist', canonical: '', ogTitle: '', ogDescription: '', ogImage: '', robots: 'index,follow', schemaType: 'BlogPosting' }
  }
];

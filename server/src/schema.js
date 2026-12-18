// Field definitions used by the admin dashboard to build editing forms automatically.
const T = (key, label, extra = {}) => ({ key, label, type: 'text', ...extra });
const A = (key, label, extra = {}) => ({ key, label, type: 'textarea', ...extra });
const IMG = (key, label) => ({ key, label, type: 'image' });
const LIST = (key, label) => ({ key, label, type: 'strings' });

export const seoFields = [
  T('metaTitle', 'Meta title', { hint: 'Ideal: 30-60 characters', max: 70 }),
  A('metaDescription', 'Meta description', { hint: 'Ideal: 70-160 characters', max: 170, rows: 3 }),
  T('focusKeyword', 'Focus keyword'),
  T('canonical', 'Canonical URL (optional)'),
  IMG('ogImage', 'Social share image (OG image)'),
  { key: 'robots', label: 'Robots', type: 'select', options: ['index,follow', 'noindex,follow', 'index,nofollow', 'noindex,nofollow'] }
];

export const schema = {
  settings: {
    title: 'Site settings', kind: 'object',
    groups: [
      { title: 'Brand & header', fields: [T('siteName', 'Site name'), T('brandA', 'Logo text (light part)'), T('brandB', 'Logo text (bold part)'), T('monogram', 'Monogram'), T('topLeft', 'Top bar - left text'), T('topRight', 'Top bar - right text'), T('navCta', 'Header button label')] },
      { title: 'Footer', fields: [T('footerText', 'Footer text'), T('copyright', 'Copyright text')] },
      { title: 'Contact & social', fields: [T('phone', 'Phone'), T('email', 'Email'), T('whatsapp', 'WhatsApp number (with country code)'), T('address', 'Address'), T('facebook', 'Facebook URL'), T('instagram', 'Instagram URL'), T('linkedin', 'LinkedIn URL'), T('youtube', 'YouTube URL')] },
      { title: 'Images', fields: [IMG('heroImage', 'Home hero image'), IMG('comparisonImage', 'Before/after image (left half = before, right half = after)'), IMG('servicesImage', 'Default services image sheet (2x2 grid)'), IMG('defaultOgImage', 'Default social share image')] },
      { title: 'Global SEO', fields: [T('siteUrl', 'Website URL (e.g. https://handovercrew.com)', { hint: 'Used for canonical, sitemap and social tags' }), T('titleTemplate', 'Title template', { hint: 'Use %s for page title' }), T('gaId', 'Google Analytics ID (G-XXXX)'), T('googleVerification', 'Google Search Console verification code'), T('bingVerification', 'Bing verification code'), A('robotsExtra', 'Extra robots.txt lines', { rows: 3 })] }
    ]
  },
  pages: {
    title: 'Pages & SEO', kind: 'pages',
    pages: {
      home: { label: 'Home', path: '/', fields: [
        T('heroEyebrow', 'Hero eyebrow'), T('heroLine1', 'Hero title line 1'), T('heroLine2', 'Hero title line 2'), T('heroHighlight', 'Hero highlighted text'), A('heroText', 'Hero paragraph'), T('heroCta1', 'Hero button 1'), T('heroCta2', 'Hero button 2'),
        T('asideTitle', 'Hero card title'), A('asideText', 'Hero card text'), T('asideLink', 'Hero card link label'), LIST('ribbon', 'Ribbon points'),
        T('servicesEyebrow', 'Services eyebrow'), T('servicesTitle', 'Services title'), A('servicesText', 'Services text'),
        T('compareEyebrow', 'Transformation eyebrow'), T('compareTitle', 'Transformation title'), A('compareText', 'Transformation text'),
        T('calcEyebrow', 'Calculator eyebrow'), T('calcTitle', 'Calculator title'), A('calcText', 'Calculator text'), T('calcButton', 'Calculator button'),
        T('sectorsEyebrow', 'Sectors eyebrow'), T('sectorsTitle', 'Sectors title'), A('sectorsText', 'Sectors text'),
        T('processEyebrow', 'Process eyebrow'), T('processTitle', 'Process title'), A('processText', 'Process text'),
        T('faqEyebrow', 'FAQ eyebrow'), T('faqTitle', 'FAQ title'), A('faqText', 'FAQ text'), T('faqButton', 'FAQ button'),
        T('bookingEyebrow', 'Quote eyebrow'), T('bookingTitle', 'Quote title'), A('bookingText', 'Quote text'), T('bookingButton', 'Quote button')] },
      services: { label: 'Services', path: '/services', fields: [T('eyebrow', 'Eyebrow'), T('title', 'Title'), A('text', 'Text'), T('sectorsEyebrow', 'Sectors eyebrow'), T('sectorsTitle', 'Sectors title'), A('sectorsText', 'Sectors text'), T('processEyebrow', 'Process eyebrow'), T('processTitle', 'Process title'), A('processText', 'Process text')] },
      transformations: { label: 'Transformations', path: '/transformations', fields: [T('eyebrow', 'Eyebrow'), T('title', 'Title'), A('text', 'Text'), A('note', 'Image note'), T('copyTitle', 'Side title'), A('copyText', 'Side text'), LIST('points', 'Points'), T('button', 'Button label')] },
      calculator: { label: 'Cost calculator', path: '/cost-calculator', fields: [T('eyebrow', 'Eyebrow'), T('title', 'Title'), A('text', 'Text'), A('footnote', 'Footnote'), A('resultNote', 'Result note'), T('quoteButton', 'Quote button'), T('downloadButton', 'Download button')] },
      scope: { label: "What's included", path: '/whats-included', fields: [T('eyebrow', 'Eyebrow'), T('title', 'Title'), A('text', 'Text'), T('sideEyebrow', 'Side eyebrow'), T('sideTitle', 'Side title'), A('sideText', 'Side text'), T('sideButton', 'Side button')] },
      faq: { label: 'FAQs', path: '/faqs', fields: [T('eyebrow', 'Eyebrow'), T('title', 'Title'), A('text', 'Text'), T('button', 'Button label')] },
      contact: { label: 'Get a quote', path: '/contact', fields: [T('eyebrow', 'Eyebrow'), T('title', 'Title'), A('text', 'Text'), T('formTitle', 'Form title'), T('submitLabel', 'Submit button'), A('formNote', 'Form note'), T('successTitle', 'Success title'), A('successText', 'Success text')] },
      blog: { label: 'Blog (listing)', path: '/blog', fields: [T('eyebrow', 'Eyebrow'), T('title', 'Title'), A('text', 'Text')] }
    }
  },
  services: {
    title: 'Services', kind: 'list', itemLabel: 'name', defaultItem: { name: 'New service', slug: 'new-service', tag: '', short: '', image: '/uploads/services.jpg', imageMode: 'cover', imageAlt: '', rate: 5, detailTitle: '', detailText: '', scope: [], body: '', seo: { metaTitle: '', metaDescription: '', focusKeyword: '', canonical: '', ogImage: '', robots: 'index,follow' } },
    fields: [T('name', 'Service name'), T('slug', 'URL slug (/services/slug)'), T('tag', 'Small tag'), A('short', 'Short description', { rows: 2 }), IMG('image', 'Image'), { key: 'imageMode', label: 'Image mode', type: 'select', options: ['cover', 'sprite-tl', 'sprite-tr', 'sprite-bl', 'sprite-br'], hint: 'sprite-* = which quarter of the default 2x2 image sheet' }, T('imageAlt', 'Image alt text'), { key: 'rate', label: 'Calculator rate (₹ per sq. ft.)', type: 'number', step: 0.5 }, T('detailTitle', 'Detail heading'), A('detailText', 'Detail text', { rows: 2 }), LIST('scope', 'Typical scope'), { key: 'body', label: 'Extra page content (HTML, optional)', type: 'html' }],
    seo: true
  },
  faqs: { title: 'FAQs', kind: 'list', itemLabel: 'q', defaultItem: { q: 'New question?', a: '' }, fields: [T('q', 'Question'), A('a', 'Answer', { rows: 4 })] },
  scope: { title: "What's included table", kind: 'scope' },
  sectors: { title: 'Who we serve', kind: 'list', itemLabel: 'title', defaultItem: { icon: '◇', title: 'New sector', text: '' }, fields: [T('icon', 'Icon (symbol or emoji)'), T('title', 'Title'), A('text', 'Text', { rows: 2 })] },
  process: { title: 'Process steps', kind: 'list', itemLabel: 'title', defaultItem: { title: 'New step', text: '' }, fields: [T('title', 'Title'), A('text', 'Text', { rows: 2 })] },
  calculator: { title: 'Calculator rates', kind: 'calculator' }
};

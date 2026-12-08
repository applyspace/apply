import type { SiteSettings } from '../types';

export const settings: SiteSettings = {
  siteName: 'Apply',
  tagline: 'Find the right offers, track your applications and prepare your interviews.',
  description:
    'Apply brings your job search together: find the right offers, track your applications and prepare your interviews. Free to start.',
  nav: [
    { label: 'Product', href: '/product' },
    { label: 'Resources', href: '/help-center' },
    { label: 'Pricing', href: '/pricing' },
  ],
  footerNav: [
    { label: 'Product', href: '/product' },
    { label: 'Resources', href: '/help-center' },
    { label: 'Pricing', href: '/pricing' },
  ],
  social: [],
  // Support contact (founder, 8 Dec 2026): footer and Help center.
  contactEmail: 'support@applyspace.app',
};

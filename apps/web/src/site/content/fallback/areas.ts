import type { ProductArea } from '../types';

/**
 * The three product areas, in display order, with the features the founder named for each (14 Oct 2026). Names only:
 * no description is written until he gives the words. `key` is the anchor of a feature on /features and on its area
 * page. The Features menu cards, the area pages and /features all read this list.
 */
export const areas: ProductArea[] = [
  {
    slug: 'search',
    title: 'Search',
    features: [
      { key: 'job-board-connection', title: 'JobBoard Connection' },
      { key: 'job-alerts', title: 'Job Alerts' },
      { key: 'advanced-filters', title: 'Advanced Filters' },
      { key: 'company-insights', title: 'Company Insights' },
      { key: 'network-connections', title: 'Network Connections' },
      { key: 'custom-source', title: 'Custom Source' },
    ],
  },
  {
    slug: 'apply',
    title: 'Apply',
    features: [
      { key: 'job-offer-insights', title: 'Job Offer Insights' },
      { key: 'resume-enhancer', title: 'Resume Enhancer' },
      { key: 'cover-letter-assistant', title: 'Cover Letter Assistant' },
      { key: 'application-autofill', title: 'Application Autofill' },
    ],
  },
  {
    slug: 'process',
    title: 'Process',
    features: [
      { key: 'application-tracking', title: 'Application Tracking' },
      { key: 'reply-tracking', title: 'Reply Tracking' },
      { key: 'interview-preparation', title: 'Interview Preparation' },
      { key: 'calendar-sync', title: 'Calendar Sync' },
    ],
  },
];

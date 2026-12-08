import { notFound } from 'next/navigation';

/** Any unknown website path renders the website's 404 inside the site layout (see lib/site-routing.ts). */
export default function Missing() {
  notFound();
}

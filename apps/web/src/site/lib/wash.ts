import type { MenuArtKey } from '@/site/components/layout/MenuArt';
import type { HomeApp } from '@/site/content/home';
import type { AreaSlug } from '@/site/content/types';

/**
 * The pale wash (`.wash-*` in site.css) behind each illustration (founder, 8 Dec 2026): Find blue to violet, Apply
 * yellow to orange, Track green to blue, Prepare pink to violet; the desktop app violet to blue, the mobile app orange
 * to pink, the Chrome extension blue to green. The older three-area menu (Search, Apply, Process) takes its step's.
 */
export const AREA_WASH: Record<MenuArtKey | AreaSlug, string> = {
  find: 'wash wash-blue',
  search: 'wash wash-blue',
  apply: 'wash wash-yellow',
  track: 'wash wash-green',
  process: 'wash wash-green',
  prepare: 'wash wash-pink',
};

export const APP_WASH: Record<HomeApp['key'], string> = {
  desktop: 'wash wash-violet',
  mobile: 'wash wash-orange',
  extension: 'wash wash-blue wash-side-green',
};

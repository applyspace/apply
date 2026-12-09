'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog } from '@base-ui/react/dialog';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  FileCheckIcon,
  Home01Icon,
  JobSearchIcon,
  MessageMultiple02Icon,
  Search01Icon,
  Settings01Icon,
  UserIcon,
} from '@hugeicons/core-free-icons';
import { useLocale } from '@/components/providers/Providers';
import { useSettingsModal } from '@/components/settings/SettingsModalProvider';
import { entrySlug } from '@/lib/slug';
import { cn } from '@/lib/utils';
import type { ApplicationWithRelations, InterviewWithRelations } from '@apply/core/applications';
import type { SearchWithCount } from '@apply/core/searches';

type Icon = typeof Home01Icon;

interface Entry {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: Icon;
  run: () => void;
}

/** Lowercase without accents, so "developpeur" finds "Développeur". */
const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/**
 * The sidebar's search (Cmd/Ctrl+K): pages, search profiles, applications and interviews, filtered as
 * you type, opened with Enter or a click. Arrow keys move the selection.
 */
export function SearchPalette({
  open,
  onOpenChange,
  searches,
  applications,
  interviews,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  searches: SearchWithCount[];
  applications: ApplicationWithRelations[];
  interviews: InterviewWithRelations[];
}) {
  const { t } = useLocale();
  const copy = t.sidebar.palette;
  const router = useRouter();
  const { openSettings } = useSettingsModal();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const entries = useMemo<Entry[]>(() => {
    const go = (href: string) => () => router.push(href);
    return [
      { id: 'p-home', group: copy.pages, label: t.nav.home, icon: Home01Icon, run: go('/') },
      { id: 'p-offers', group: copy.pages, label: t.nav.offers, icon: JobSearchIcon, run: go('/offers') },
      { id: 'p-apps', group: copy.pages, label: t.nav.applications, icon: FileCheckIcon, run: go('/applications') },
      { id: 'p-interviews', group: copy.pages, label: t.nav.interviews, icon: MessageMultiple02Icon, run: go('/interviews') },
      { id: 'p-profile', group: copy.pages, label: t.sidebar.profile, icon: UserIcon, run: () => openSettings('profile') },
      { id: 'p-settings', group: copy.pages, label: t.nav.settings, icon: Settings01Icon, run: () => openSettings('general') },
      ...searches.map((s) => ({
        id: `s-${s.id}`,
        group: t.sidebar.searchProfiles,
        label: [s.searchTitle, s.location].filter(Boolean).join(', '),
        icon: JobSearchIcon,
        run: go(`/offers/${entrySlug([s.searchTitle, s.location ?? undefined], s.id)}`),
      })),
      ...applications.map((a) => ({
        id: `a-${a.id}`,
        group: t.nav.applications,
        label: a.company.name,
        hint: a.jobTitle,
        icon: FileCheckIcon,
        run: go(`/applications/${entrySlug([a.company.name, a.jobTitle], a.id)}`),
      })),
      ...interviews.map((i) => ({
        id: `i-${i.id}`,
        group: t.nav.interviews,
        label: i.application.company.name,
        hint: i.application.jobTitle,
        icon: MessageMultiple02Icon,
        run: go(`/interviews/${entrySlug([i.application.company.name, i.application.jobTitle], i.id)}`),
      })),
    ];
  }, [router, openSettings, searches, applications, interviews, t, copy.pages]);

  const results = useMemo(() => {
    const q = fold(query.trim());
    // Without a query: the pages and the search profiles, not every application.
    if (!q) return entries.filter((e) => e.id.startsWith('p-') || e.id.startsWith('s-'));
    return entries.filter((e) => fold(`${e.label} ${e.hint ?? ''}`).includes(q)).slice(0, 30);
  }, [entries, query]);

  const close = () => {
    onOpenChange(false);
    setQuery('');
    setActive(0);
  };
  const pick = (e: Entry) => {
    close();
    e.run();
  };

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') setActive((i) => Math.min(i + 1, results.length - 1));
    else if (e.key === 'ArrowUp') setActive((i) => Math.max(i - 1, 0));
    else if (e.key === 'Enter' && results[active]) pick(results[active]);
    else return;
    e.preventDefault();
  }

  let lastGroup = '';

  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-[14vh] left-1/2 z-50 flex max-h-[min(28rem,70vh)] w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 flex-col overflow-hidden rounded-2xl bg-background text-foreground shadow-xl ring-1 ring-border outline-none transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0">
          <Dialog.Title className="sr-only">{copy.title}</Dialog.Title>
          <div className="flex items-center gap-2.5 border-b px-4">
            <HugeiconsIcon icon={Search01Icon} size={17} className="shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder={copy.placeholder}
              role="combobox"
              aria-expanded="true"
              aria-controls="search-palette-results"
              aria-activedescendant={results[active] ? `palette-${results[active].id}` : undefined}
              className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <ul id="search-palette-results" role="listbox" aria-label={copy.title} className="min-h-0 overflow-y-auto p-2">
            {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">{copy.empty}</li>}
            {results.map((e, i) => {
              const header = e.group !== lastGroup;
              lastGroup = e.group;
              return (
                <li key={e.id} role="presentation">
                  {header && <p className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">{e.group}</p>}
                  <div
                    id={`palette-${e.id}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseMove={() => setActive(i)}
                    onClick={() => pick(e)}
                    className={cn(
                      'flex h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm',
                      i === active ? 'bg-muted text-foreground' : 'text-foreground/80',
                    )}
                  >
                    <HugeiconsIcon icon={e.icon} size={16} strokeWidth={1.8} className="shrink-0 text-muted-foreground" />
                    <span className="truncate">{e.label}</span>
                    {e.hint && <span className="truncate text-muted-foreground">{e.hint}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

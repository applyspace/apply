'use client';

import Link from 'next/link';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { useLocale } from '@/components/providers/Providers';
import { buttonVariants } from '@/components/ui/button';
import type { HomeDashboard, ProfileItem } from '@/lib/homeDashboard';

/** Where each missing profile item is filled in. */
const PROFILE_HREF: Record<ProfileItem, string> = {
  name: '/?settings=account',
  jobTitle: '/?settings=profile',
  location: '/?settings=profile',
  search: '/offers',
  salary: '/offers',
  cv: '/?settings=documents',
};

/** Under the day's cards: how to start when nothing is tracked, then what the profile still misses. */
export function HomeNextSteps({ data, canCreate }: { data: HomeDashboard; canCreate: boolean }) {
  const { t: dict } = useLocale();
  const t = dict.home;
  const { percent, missing } = data.profile;

  return (
    <>
      {data.totals.applications === 0 && (
        <Row title={t.empty.title} body={t.empty.body}>
          <Link href="/offers" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            {t.empty.search}
          </Link>
          {canCreate && (
            <Link href="/applications?new=1" className={buttonVariants({ size: 'sm' })}>
              {t.empty.track}
            </Link>
          )}
        </Row>
      )}
      {percent < 100 && (
        <Row title={t.profile.title.replace('{n}', String(percent))} body={t.profile.body}>
          {missing.map((item) => (
            <Link key={item} href={PROFILE_HREF[item]} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              <HugeiconsIcon icon={Add01Icon} size={13} aria-hidden="true" />
              {t.profile.items[item]}
            </Link>
          ))}
        </Row>
      )}
    </>
  );
}

function Row({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return (
    <section
      aria-label={title}
      className="mt-3 flex flex-col gap-3 rounded-xl bg-stone-50 p-4 ring-1 ring-stone-900/[0.04] sm:flex-row sm:items-center sm:justify-between sm:gap-6"
    >
      <div className="min-w-0">
        <h2 className="text-[13px] font-medium text-foreground">{title}</h2>
        <p className="mt-0.5 max-w-[34rem] text-xs text-muted-foreground">{body}</p>
      </div>
      <div className="flex flex-wrap gap-2 sm:shrink-0">{children}</div>
    </section>
  );
}

'use client';

import { useSyncExternalStore } from 'react';
import { TODAY, day, shiftDay, weekday } from './data';

const toDays = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86_400_000;
const noop = () => () => {};

/** Days between the demo's fixed TODAY and the visitor's own today (founder, 8 Dec 2026: dates follow the real day). */
function clientShift() {
  const now = new Date();
  return Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000 - toDays(TODAY));
}

/**
 * The shift is 0 on the server and during hydration, then the visitor's real one (useSyncExternalStore re-renders
 * after hydration, so nothing mismatches). Relative positions (timeline, "3 days ago") never change, only labels.
 */
export function useDemoShift() {
  return useSyncExternalStore(noop, clientShift, () => 0);
}

/** A demo date, moved to the visitor's today: `12 Oct`, or with `time`, `Wed 23 Sep, 10:00`. */
export function DemoDay({ iso, time }: { iso: string; time?: string }) {
  const at = shiftDay(iso, useDemoShift());
  return <>{time ? `${weekday(at)} ${day(at)}, ${time}` : day(at)}</>;
}

'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { getDesktopBridge } from '@/lib/desktop';

/** True inside Apply for Mac (Electron or Tauri shell), where board sessions can live on the device. */
export function isDesktopShell(): boolean {
  return getDesktopBridge() !== null;
}

// Boards connected on this device, as the Mac app reports them. Shared by every component on the page.
const EMPTY: Record<string, boolean> = {};
let deviceStatuses: Record<string, boolean> = EMPTY;
const listeners = new Set<() => void>();

async function refreshDeviceStatuses(): Promise<void> {
  const bridge = getDesktopBridge();
  if (!bridge?.getBoardStatuses) return;
  try {
    deviceStatuses = await bridge.getBoardStatuses();
    listeners.forEach((l) => l());
  } catch {
    // Older shell or bridge error: keep what we had.
  }
}

/**
 * Starts the connection of a job board in the Mac app: it opens the board's sign-in in the user's own session
 * and keeps the cookies on the device (ADR-004/ADR-006). Resolves once the window is closed and the device
 * statuses are refreshed. Returns false when the shell can't do it yet.
 */
export async function connectBoard(boardId: string): Promise<boolean> {
  const bridge = getDesktopBridge();
  if (!bridge?.connectBoard) return false;
  await bridge.connectBoard(boardId);
  await refreshDeviceStatuses();
  return true;
}

/** Boards connected on this device (Mac app only; empty elsewhere). Merge it with the server's statuses. */
export function useDeviceBoardStatuses(): Record<string, boolean> {
  useEffect(() => {
    void refreshDeviceStatuses();
  }, []);
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => deviceStatuses,
    () => EMPTY,
  );
}

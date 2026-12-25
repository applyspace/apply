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
// False until the Mac app has answered once (or there is no Mac app), so a page can wait instead of flashing.
let deviceStatusesRead = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

async function refreshDeviceStatuses(): Promise<void> {
  const bridge = getDesktopBridge();
  if (bridge?.getBoardStatuses) {
    try {
      deviceStatuses = await bridge.getBoardStatuses();
    } catch {
      // Older shell or bridge error: keep what we had.
    }
  }
  if (!deviceStatusesRead || bridge?.getBoardStatuses) {
    deviceStatusesRead = true;
    notify();
  }
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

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

/** True when the Mac app can erase a board's session. */
export function canDisconnectBoards(): boolean {
  return Boolean(getDesktopBridge()?.disconnectBoard);
}

/** Signs the user out of a board on this device. Rejects when the Mac app could not erase the session. */
export async function disconnectBoard(boardId: string): Promise<void> {
  await getDesktopBridge()?.disconnectBoard?.(boardId);
  await refreshDeviceStatuses();
}

/** Boards connected on this device (Mac app only; empty elsewhere). Merge it with the server's statuses. */
export function useDeviceBoardStatuses(): Record<string, boolean> {
  useEffect(() => {
    void refreshDeviceStatuses();
  }, []);
  return useSyncExternalStore(subscribe, () => deviceStatuses, () => EMPTY);
}

/** Whether the device statuses above have been read at least once (true right away outside the Mac app). */
export function useDeviceBoardStatusesRead(): boolean {
  useEffect(() => {
    void refreshDeviceStatuses();
  }, []);
  return useSyncExternalStore(subscribe, () => deviceStatusesRead, () => false);
}

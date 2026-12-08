'use client';

import { getDesktopBridge, type DesktopBridge } from '@/lib/desktop';

/** Bridge method the Mac app will add (Tauri thread, Dec 2026). Optional: older shells don't have it. */
type ConnectBridge = DesktopBridge & { connectBoard?: (boardId: string) => Promise<void> };

/** True inside Apply for Mac (Electron or Tauri shell), where board sessions can live on the device. */
export function isDesktopShell(): boolean {
  return getDesktopBridge() !== null;
}

/**
 * Starts the connection of a job board in the Mac app: it opens the board's sign-in in the user's own session
 * and keeps the cookies on the device (ADR-004/ADR-006). Returns false when the shell can't do it yet.
 */
export async function connectBoard(boardId: string): Promise<boolean> {
  const bridge = getDesktopBridge() as ConnectBridge | null;
  if (!bridge?.connectBoard) return false;
  await bridge.connectBoard(boardId);
  return true;
}

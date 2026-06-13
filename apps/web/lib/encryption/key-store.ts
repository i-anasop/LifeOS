"use client";

/**
 * Holds the user's derived E2EE key for the active session.
 * The raw key is mirrored to sessionStorage so a page refresh doesn't force
 * re-entering the passphrase; it is wiped on tab close and on lock().
 */
import { create } from "zustand";
import { exportRawKeyB64, importRawKey, base64ToBytes } from "./client";

const STORAGE_KEY = "lifeos.e2ee.session-key";

interface KeyStore {
  key: CryptoKey | null;
  status: "locked" | "unlocked" | "restoring";
  setKey: (key: CryptoKey) => Promise<void>;
  restore: () => Promise<void>;
  lock: () => void;
}

export const useKeyStore = create<KeyStore>((set) => ({
  key: null,
  status: "restoring",

  setKey: async (key) => {
    try {
      sessionStorage.setItem(STORAGE_KEY, await exportRawKeyB64(key));
    } catch {
      // sessionStorage unavailable (private mode) — key lives in memory only
    }
    set({ key, status: "unlocked" });
  },

  restore: async () => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const key = await importRawKey(base64ToBytes(stored));
        set({ key, status: "unlocked" });
        return;
      }
    } catch {
      // fall through to locked
    }
    set({ key: null, status: "locked" });
  },

  lock: () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {}
    set({ key: null, status: "locked" });
  },
}));

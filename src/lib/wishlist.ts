"use client";

import { useSyncExternalStore } from "react";

export interface WishlistItem {
  id: string;
  title: string;
  href: string;
  image: string;
  price?: number;
}

const STORAGE_KEY = "minimerch_wishlist_v1";
const CHANGE_EVENT = "minimerch:wishlist-change";
const EMPTY_LIST: WishlistItem[] = [];

let cachedRaw: string | null = null;
let cachedItems: WishlistItem[] = EMPTY_LIST;

function readStorage(): WishlistItem[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_LIST;
      return cachedItems;
    }
    const parsed = JSON.parse(raw);
    cachedItems = Array.isArray(parsed) ? (parsed as WishlistItem[]) : EMPTY_LIST;
    return cachedItems;
  } catch {
    return EMPTY_LIST;
  }
}

function writeStorage(items: WishlistItem[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(items);
    cachedRaw = raw;
    cachedItems = items;
    window.localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener(CHANGE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(CHANGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function toggleWishlistItem(item: WishlistItem): boolean {
  const current = readStorage();
  const exists = current.some((x) => x.id === item.id);
  if (exists) {
    writeStorage(current.filter((x) => x.id !== item.id));
    return false;
  }
  writeStorage([item, ...current]);
  return true;
}

export function removeWishlistItem(id: string) {
  const current = readStorage();
  writeStorage(current.filter((x) => x.id !== id));
}

export function clearWishlist() {
  writeStorage([]);
}

export function useWishlist() {
  const items = useSyncExternalStore(
    subscribe,
    readStorage,
    () => EMPTY_LIST,
  );

  return {
    items,
    count: items.length,
    isSaved: (id: string) => items.some((x) => x.id === id),
    toggle: toggleWishlistItem,
    remove: removeWishlistItem,
    clear: clearWishlist,
  };
}

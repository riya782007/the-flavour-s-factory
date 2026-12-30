"use client";
// Cart kept in localStorage so it survives refreshes and the QR table code sticks.
import { useSyncExternalStore } from "react";
import type { CartLine, OrderMode } from "./types";

export interface CartState {
  lines: CartLine[];
  mode: OrderMode;
  table?: string;
  offerCode?: string;
}

const KEY = "ff_cart_v1";
const EMPTY: CartState = { lines: [], mode: "takeaway" };
let state: CartState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
}

function emit() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export const cart = {
  get: () => (load(), state),
  set(patch: Partial<CartState>) {
    load();
    state = { ...state, ...patch };
    emit();
  },
  add(line: CartLine) {
    load();
    const key = (l: CartLine) => `${l.itemId}|${[...l.choiceIds].sort().join(",")}|${l.meal}|${l.note ?? ""}`;
    const k = key(line);
    const lines = [...state.lines];
    const i = lines.findIndex((l) => key(l) === k);
    if (i >= 0) lines[i] = { ...lines[i], qty: Math.min(lines[i].qty + line.qty, 20) };
    else lines.push(line);
    state = { ...state, lines };
    emit();
  },
  setQty(index: number, qty: number) {
    load();
    const lines = [...state.lines];
    if (qty <= 0) lines.splice(index, 1);
    else lines[index] = { ...lines[index], qty: Math.min(qty, 20) };
    state = { ...state, lines };
    emit();
  },
  clear() {
    load();
    state = { ...state, lines: [], offerCode: undefined };
    emit();
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useCart(): CartState {
  return useSyncExternalStore(cart.subscribe, cart.get, () => EMPTY);
}

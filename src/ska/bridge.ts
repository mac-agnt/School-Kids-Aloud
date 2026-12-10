/* The thin bridge between the SKA modules and Pulse's page router, and the
   one record drawer every screen opens. */
import { useSyncExternalStore } from "react";

type Go = (page: string, extra?: Record<string, unknown>) => void;
let goFn: Go = () => {};
export function registerGo(fn: Go) {
  goFn = fn;
}
/** Go to any Pulse page. extra is merged into the page state (recSection, workSection, aspect...). */
export function go(page: string, extra?: Record<string, unknown>) {
  goFn(page, extra);
}
/** Go to a School Kids Aloud module tab. */
export const goTab = (page: string, tab: string) => goFn(page, { skaTab: tab });
export const goRecords = (tab: string) => goFn("Records", { recSection: tab });
export const goWork = (section: string) => goFn("Work", { workSection: section, opsOpen: null });
export const goDashboard = (id: string) => goFn("Dashboard", { aspect: id });

/* ── the record drawer ─────────────────────────────────────────────────── */
let openId: string | null = null;
let openTab = "";
const ls = new Set<() => void>();
export function openRecord(id: string, tab = "") {
  openId = id;
  openTab = tab;
  ls.forEach((l) => l());
}
export function closeRecord() {
  openId = null;
  ls.forEach((l) => l());
}
export function useOpenRecord(): { id: string | null; tab: string } {
  const id = useSyncExternalStore(
    (l) => {
      ls.add(l);
      return () => ls.delete(l);
    },
    () => openId,
    () => openId,
  );
  return { id, tab: openTab };
}

/* ── full-screen previews: parent portal and staff mobile ──────────────── */
let preview: "portal" | "staff" | null = null;
const ps = new Set<() => void>();
export function openPreview(p: "portal" | "staff" | null) {
  preview = p;
  ps.forEach((l) => l());
}
export function usePreview() {
  return useSyncExternalStore(
    (l) => {
      ps.add(l);
      return () => ps.delete(l);
    },
    () => preview,
    () => preview,
  );
}

/* ── one-off hand-off between pages (e.g. "open Broombridge on the centre tab") ── */
const intents = new Map<string, unknown>();
export function setIntent(key: string, value: unknown) {
  intents.set(key, value);
}
export function takeIntent<T>(key: string): T | undefined {
  const v = intents.get(key) as T | undefined;
  intents.delete(key);
  return v;
}

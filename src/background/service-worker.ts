import { BREAK_PHASES, DEV_BREAK_MS, DEV_FOCUS_MS, LAST_ART_KEY, LOCAL_STATE_KEY, RECENT_ART_KEY, SESSION_ART_KEY, TIMER_ALARM } from "../shared/constants";
import { completeBreak, initialState, pause, reset, resume, startBreak, startFocus } from "../shared/timer-state-machine";
import { fallbackArtwork, fetchArtwork } from "../shared/met-api";
import type { AppState, Artwork, Command, TimerState } from "../shared/types";

declare const __DEV__: boolean;
let queue = Promise.resolve();
const localGet = <T>(key: string) => chrome.storage.local.get(key).then(x => x[key] as T | undefined);
const sessionGet = <T>(key: string) => chrome.storage.session.get(key).then(x => x[key] as T | undefined);
async function getTimer() { return (await localGet<TimerState>(LOCAL_STATE_KEY)) ?? initialState(); }
async function saveTimer(s: TimerState) {
  await chrome.storage.local.set({ [LOCAL_STATE_KEY]: s });
  await chrome.alarms.clear(TIMER_ALARM);
  if (s.phaseEndsAt) await chrome.alarms.create(TIMER_ALARM, { when: s.phaseEndsAt });
}
async function getArtwork(force = false): Promise<Artwork> {
  if (!force) { const current = await sessionGet<Artwork>(SESSION_ART_KEY); if (current) return current; }
  const recent = (await localGet<number[]>(RECENT_ART_KEY)) ?? [];
  const cached = await localGet<Artwork>("cachedArtwork");
  let art: Artwork;
  try { art = await fetchArtwork(recent); } catch { art = cached ?? fallbackArtwork(); }
  if (force && cached && art.objectID === cached.objectID) art.paintSeed = `${art.objectID}-${Date.now()}-${crypto.randomUUID()}`;
  const updated = art.objectID >= 0 ? [art.objectID, ...recent.filter(x => x !== art.objectID)].slice(0, 8) : recent;
  await Promise.all([
    chrome.storage.session.set({ [SESSION_ART_KEY]: art }),
    chrome.storage.local.set({ [LAST_ART_KEY]: art.objectID, [RECENT_ART_KEY]: updated, cachedArtwork: art })
  ]);
  return art;
}
async function appState(): Promise<AppState> { return { ...await getTimer(), artwork: await getArtwork(), now: Date.now() }; }
const isNormal = (url?: string) => Boolean(url?.startsWith("http://") || url?.startsWith("https://"));
async function sendToTab(tabId: number, show: boolean) {
  try { await chrome.tabs.sendMessage(tabId, { type: show ? "SHOW_BREAK_OVERLAY" : "HIDE_BREAK_OVERLAY" }); } catch { /* restricted or gone */ }
}
async function syncOverlays(s: TimerState) {
  const show = BREAK_PHASES.has(s.phase);
  const tabs = await chrome.tabs.query({});
  await Promise.all(tabs.filter(t => t.id).map(t => sendToTab(t.id!, show && Boolean(t.active))));
  if (show) {
    const active = (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0];
    if (!isNormal(active?.url)) {
      const existing = tabs.find(t => t.url?.startsWith(chrome.runtime.getURL("src/fallback/break.html")));
      if (existing?.id) await chrome.tabs.update(existing.id, { active: true });
      else await chrome.tabs.create({ url: chrome.runtime.getURL("src/fallback/break.html") });
    }
  }
}
async function transitionBoundary() {
  const s = await getTimer(), now = Date.now();
  if (!s.phaseEndsAt || s.phaseEndsAt > now + 500) return;
  if (s.phase === "FOCUS_RUNNING") {
    const next = startBreak(s, now, (__DEV__ ? DEV_BREAK_MS : s.settings.breakMinutes * 60_000));
    await saveTimer(next); await syncOverlays(next);
  } else if (BREAK_PHASES.has(s.phase)) {
    const oldCycle = s.artworkCycle;
    const next = completeBreak(s, now, (__DEV__ ? DEV_FOCUS_MS : s.settings.focusMinutes * 60_000));
    await saveTimer(next); await syncOverlays(next);
    if (next.artworkCycle !== oldCycle) await getArtwork(true);
  }
}
async function handle(c: Command): Promise<AppState> {
  let s = await getTimer(); const now = Date.now();
  switch (c.type) {
    case "START_FOCUS": case "START_NEXT_FOCUS": s = startFocus(s, now, __DEV__ ? DEV_FOCUS_MS : s.settings.focusMinutes * 60_000); break;
    case "PAUSE_TIMER": s = pause(s, now); break;
    case "RESUME_TIMER": s = resume(s, now); break;
    case "SKIP_BREAK": s = completeBreak(s, now, __DEV__ ? DEV_FOCUS_MS : s.settings.focusMinutes * 60_000); break;
    case "RESET_TIMER": s = reset(s); break;
    case "UPDATE_SETTINGS": s = { ...s, settings: { focusMinutes: Math.min(180, Math.max(1, c.focusMinutes)), breakMinutes: Math.min(60, Math.max(1, c.breakMinutes)) } }; break;
    case "ADD_TASK": if (c.text.trim()) s = { ...s, tasks: [...s.tasks, { id: crypto.randomUUID(), text: c.text.trim().slice(0, 120), done: false }] }; break;
    case "TOGGLE_TASK": s = { ...s, tasks: s.tasks.map(t => t.id === c.id ? { ...t, done: !t.done } : t) }; break;
    case "DELETE_TASK": s = { ...s, tasks: s.tasks.filter(t => t.id !== c.id) }; break;
    case "DEV_TRIGGER_BREAK": if (__DEV__) s = startBreak(s, now, DEV_BREAK_MS); break;
    case "DEV_ADVANCE_REVEAL": if (__DEV__) s = { ...s, breakIndex: (s.breakIndex + 1) % 10 }; break;
    case "GET_APP_STATE": case "GET_OVERLAY_STATE": return appState();
  }
  await saveTimer(s); await syncOverlays(s);
  return { ...s, artwork: await getArtwork(), now };
}
chrome.runtime.onMessage.addListener((msg: unknown, _sender, respond) => {
  if (!msg || typeof msg !== "object" || !("type" in msg)) return;
  queue = queue.then(() => handle(msg as Command)).then(respond).catch(e => respond({ error: String(e) }));
  return true;
});
chrome.alarms.onAlarm.addListener(a => { if (a.name === TIMER_ALARM) void transitionBoundary(); });
chrome.tabs.onActivated.addListener(async ({ tabId }) => { const s = await getTimer(); if (BREAK_PHASES.has(s.phase)) { const tabs = await chrome.tabs.query({}); await Promise.all(tabs.filter(t => t.id).map(t => sendToTab(t.id!, t.id === tabId))); } });
chrome.runtime.onStartup.addListener(() => { void getArtwork(); });
chrome.runtime.onInstalled.addListener(() => { void getArtwork(); });
void transitionBoundary();

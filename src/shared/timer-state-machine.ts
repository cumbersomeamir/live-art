import { BREAKS_PER_ARTWORK, DEFAULT_SETTINGS } from "./constants";
import type { TimerState } from "./types";

export const initialState = (): TimerState => ({
  phase: "IDLE", phaseEndsAt: null, pausedRemainingMs: null,
  settings: { ...DEFAULT_SETTINGS }, breakIndex: 0, tasks: [], artworkCycle: 0
});
export const remainingMs = (s: TimerState, now = Date.now()) =>
  s.phase === "FOCUS_PAUSED" ? Math.max(0, s.pausedRemainingMs ?? 0) : Math.max(0, (s.phaseEndsAt ?? now) - now);
export const startFocus = (s: TimerState, now: number, durationMs: number): TimerState =>
  ({ ...s, phase: "FOCUS_RUNNING", phaseEndsAt: now + durationMs, pausedRemainingMs: null });
export const startBreak = (s: TimerState, now: number, durationMs: number): TimerState =>
  ({ ...s, phase: "BREAK_REVEALING", phaseEndsAt: now + durationMs, pausedRemainingMs: null });
export const pause = (s: TimerState, now: number): TimerState =>
  s.phase === "FOCUS_RUNNING" ? { ...s, phase: "FOCUS_PAUSED", pausedRemainingMs: remainingMs(s, now), phaseEndsAt: null } : s;
export const resume = (s: TimerState, now: number): TimerState =>
  s.phase === "FOCUS_PAUSED" ? { ...s, phase: "FOCUS_RUNNING", phaseEndsAt: now + (s.pausedRemainingMs ?? 0), pausedRemainingMs: null } : s;
export const completeBreak = (s: TimerState, now: number, focusMs: number): TimerState => {
  const next = s.breakIndex + 1;
  return { ...s, phase: "FOCUS_RUNNING", phaseEndsAt: now + focusMs, pausedRemainingMs: null,
    breakIndex: next >= BREAKS_PER_ARTWORK ? 0 : next,
    artworkCycle: next >= BREAKS_PER_ARTWORK ? s.artworkCycle + 1 : s.artworkCycle };
};
export const reset = (s: TimerState): TimerState => ({ ...initialState(), settings: s.settings, tasks: s.tasks, artworkCycle: s.artworkCycle });
export const revealFraction = (breakIndex: number) => Math.min(1, Math.max(.1, (breakIndex + 1) / BREAKS_PER_ARTWORK));

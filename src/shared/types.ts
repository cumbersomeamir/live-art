export type Phase = "IDLE" | "FOCUS_RUNNING" | "FOCUS_PAUSED" | "BREAK_REVEALING" | "BREAK_RUNNING" | "BREAK_EXITING";
export interface Settings { focusMinutes: number; breakMinutes: number }
export interface Task { id: string; text: string; done: boolean }
export interface Artwork {
  objectID: number; title: string; artist: string; artistNationality: string; date: string;
  medium: string; classification: string; department: string; culture: string; period: string;
  primaryImage: string; primaryImageSmall: string; objectURL: string; isPublicDomain: boolean;
  paintSeed: string; fallback?: boolean;
}
export interface TimerState {
  phase: Phase; phaseEndsAt: number | null; pausedRemainingMs: number | null;
  settings: Settings; breakIndex: number; tasks: Task[]; artworkCycle: number;
}
export interface AppState extends TimerState { artwork: Artwork | null; now: number }
export type Command =
  | { type: "GET_APP_STATE" }
  | { type: "START_FOCUS" | "PAUSE_TIMER" | "RESUME_TIMER" | "SKIP_BREAK" | "RESET_TIMER" | "START_NEXT_FOCUS" | "DEV_TRIGGER_BREAK" | "DEV_ADVANCE_REVEAL" }
  | { type: "UPDATE_SETTINGS"; focusMinutes: number; breakMinutes: number }
  | { type: "ADD_TASK"; text: string }
  | { type: "TOGGLE_TASK" | "DELETE_TASK"; id: string }
  | { type: "GET_OVERLAY_STATE" };
export type ContentMessage = { type: "SHOW_BREAK_OVERLAY" } | { type: "HIDE_BREAK_OVERLAY" };

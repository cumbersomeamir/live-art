import { describe, expect, it } from "vitest";
import { completeBreak, initialState, pause, reset, resume, startBreak, startFocus } from "../shared/timer-state-machine";
describe("timer state machine",()=>{
  it("starts focus and enters break",()=>{const f=startFocus(initialState(),100,1000);expect(f.phase).toBe("FOCUS_RUNNING");expect(startBreak(f,1100,500).phase).toBe("BREAK_REVEALING")});
  it("break completes into focus and increments",()=>{const b=startBreak(initialState(),0,500);const n=completeBreak(b,500,1000);expect(n.phase).toBe("FOCUS_RUNNING");expect(n.breakIndex).toBe(1)});
  it("pause and resume preserve remaining",()=>{const f=startFocus(initialState(),100,1000);const p=pause(f,400);expect(p.pausedRemainingMs).toBe(700);expect(resume(p,800).phaseEndsAt).toBe(1500)});
  it("tenth break resets cycle",()=>{const b={...startBreak(initialState(),0,1),breakIndex:9};const n=completeBreak(b,1,5);expect(n.breakIndex).toBe(0);expect(n.artworkCycle).toBe(1)});
  it("reset is idle",()=>expect(reset(startFocus(initialState(),0,1)).phase).toBe("IDLE"));
});

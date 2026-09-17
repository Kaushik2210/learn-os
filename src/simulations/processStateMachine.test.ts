import { describe, expect, it } from "vitest";
import { transition, validEvents } from "./processStateMachine";

describe("process state machine", () => {
  it("accepts the full valid lifecycle: new -> ready -> running -> waiting -> ready -> running -> terminated", () => {
    expect(transition("new", "admit")).toMatchObject({ success: true, toState: "ready" });
    expect(transition("ready", "dispatch")).toMatchObject({ success: true, toState: "running" });
    expect(transition("running", "ioRequest")).toMatchObject({ success: true, toState: "waiting" });
    expect(transition("waiting", "ioComplete")).toMatchObject({ success: true, toState: "ready" });
    expect(transition("ready", "dispatch")).toMatchObject({ success: true, toState: "running" });
    expect(transition("running", "exit")).toMatchObject({ success: true, toState: "terminated" });
  });

  it("accepts preemption back to ready", () => {
    expect(transition("running", "preempt")).toMatchObject({ success: true, toState: "ready" });
  });

  it("rejects invalid transitions and leaves state unchanged", () => {
    const result = transition("new", "dispatch");
    expect(result.success).toBe(false);
    expect(result.toState).toBe("new");
    expect(result.reason).toMatch(/not a valid transition/);
  });

  it("rejects any transition out of terminated", () => {
    expect(transition("terminated", "admit").success).toBe(false);
    expect(validEvents("terminated")).toEqual([]);
  });

  it("rejects waiting -> running directly (must pass through ready)", () => {
    const result = transition("waiting", "dispatch");
    expect(result.success).toBe(false);
  });

  it("lists valid events per state", () => {
    expect(validEvents("new")).toEqual(["admit"]);
    expect(validEvents("running").sort()).toEqual(["exit", "ioRequest", "preempt"].sort());
  });
});

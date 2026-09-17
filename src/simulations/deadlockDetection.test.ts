import { describe, expect, it } from "vitest";
import { detectDeadlock } from "./deadlockDetection";

describe("detectDeadlock", () => {
  it("detects no deadlock in an acyclic allocation graph", () => {
    // P1 holds R1, requests R2. R2 allocated to P2. P2 requests nothing else.
    const result = detectDeadlock([
      { from: "R1", to: "P1" },
      { from: "P1", to: "R2" },
      { from: "R2", to: "P2" },
    ]);
    expect(result.hasDeadlock).toBe(false);
    expect(result.cycle).toEqual([]);
  });

  it("detects a classic 2-process circular wait deadlock", () => {
    // P1 holds R1, requests R2. P2 holds R2, requests R1. Cycle.
    const result = detectDeadlock([
      { from: "R1", to: "P1" },
      { from: "P1", to: "R2" },
      { from: "R2", to: "P2" },
      { from: "P2", to: "R1" },
    ]);
    expect(result.hasDeadlock).toBe(true);
    expect(result.cycle.length).toBeGreaterThan(0);
    // Cycle must contain all four nodes involved in the circular wait.
    expect(new Set(result.cycle)).toEqual(new Set(["R1", "P1", "R2", "P2"]));
  });

  it("detects a 3-process circular wait deadlock", () => {
    const result = detectDeadlock([
      { from: "R1", to: "P1" },
      { from: "P1", to: "R2" },
      { from: "R2", to: "P2" },
      { from: "P2", to: "R3" },
      { from: "R3", to: "P3" },
      { from: "P3", to: "R1" },
    ]);
    expect(result.hasDeadlock).toBe(true);
  });
});

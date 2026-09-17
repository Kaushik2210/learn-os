import { describe, expect, it } from "vitest";
import { runFCFS, runSJF, runRoundRobin, type ProcessInput } from "./cpuScheduling";

// Textbook example used across all three algorithms:
// P1 arrives at 0, burst 5
// P2 arrives at 1, burst 3
// P3 arrives at 2, burst 8
// P4 arrives at 3, burst 6
const processes: ProcessInput[] = [
  { id: "P1", arrivalTime: 0, burstTime: 5 },
  { id: "P2", arrivalTime: 1, burstTime: 3 },
  { id: "P3", arrivalTime: 2, burstTime: 8 },
  { id: "P4", arrivalTime: 3, burstTime: 6 },
];

describe("runFCFS", () => {
  it("runs processes to completion strictly in arrival order", () => {
    const result = runFCFS(processes);

    expect(result.slices).toEqual([
      { processId: "P1", start: 0, end: 5 },
      { processId: "P2", start: 5, end: 8 },
      { processId: "P3", start: 8, end: 16 },
      { processId: "P4", start: 16, end: 22 },
    ]);

    const byId = Object.fromEntries(result.metrics.map((m) => [m.processId, m]));
    expect(byId.P1.waitingTime).toBe(0);
    expect(byId.P2.waitingTime).toBe(4);
    expect(byId.P3.waitingTime).toBe(6);
    expect(byId.P4.waitingTime).toBe(13);
    expect(byId.P1.turnaroundTime).toBe(5);
    expect(byId.P2.turnaroundTime).toBe(7);
    expect(byId.P3.turnaroundTime).toBe(14);
    expect(byId.P4.turnaroundTime).toBe(19);

    expect(result.averageWaitingTime).toBeCloseTo(5.75);
    expect(result.averageTurnaroundTime).toBeCloseTo(11.25);
  });
});

describe("runSJF (non-preemptive)", () => {
  it("picks the shortest arrived burst at each decision point", () => {
    const result = runSJF(processes);

    // At t=5, P2(3) is shorter than P3(8)/P4(6); at t=8, P4(6) is shorter than P3(8).
    expect(result.slices).toEqual([
      { processId: "P1", start: 0, end: 5 },
      { processId: "P2", start: 5, end: 8 },
      { processId: "P4", start: 8, end: 14 },
      { processId: "P3", start: 14, end: 22 },
    ]);

    const byId = Object.fromEntries(result.metrics.map((m) => [m.processId, m]));
    expect(byId.P1.waitingTime).toBe(0);
    expect(byId.P2.waitingTime).toBe(4);
    expect(byId.P4.waitingTime).toBe(5);
    expect(byId.P3.waitingTime).toBe(12);

    expect(result.averageWaitingTime).toBeCloseTo(5.25);
    expect(result.averageTurnaroundTime).toBeCloseTo(10.75);
  });

  it("lets the CPU idle until the next arrival when nothing has arrived yet", () => {
    const gapped: ProcessInput[] = [
      { id: "A", arrivalTime: 0, burstTime: 2 },
      { id: "B", arrivalTime: 5, burstTime: 1 },
    ];
    const result = runSJF(gapped);
    expect(result.slices).toEqual([
      { processId: "A", start: 0, end: 2 },
      { processId: "B", start: 5, end: 6 },
    ]);
  });
});

describe("runRoundRobin", () => {
  it("matches a hand-traced quantum=4 schedule", () => {
    const result = runRoundRobin(processes, 4);

    expect(result.slices).toEqual([
      { processId: "P1", start: 0, end: 4 },
      { processId: "P2", start: 4, end: 7 },
      { processId: "P3", start: 7, end: 11 },
      { processId: "P4", start: 11, end: 15 },
      { processId: "P1", start: 15, end: 16 },
      { processId: "P3", start: 16, end: 20 },
      { processId: "P4", start: 20, end: 22 },
    ]);

    const byId = Object.fromEntries(result.metrics.map((m) => [m.processId, m]));
    expect(byId.P1.completionTime).toBe(16);
    expect(byId.P2.completionTime).toBe(7);
    expect(byId.P3.completionTime).toBe(20);
    expect(byId.P4.completionTime).toBe(22);

    expect(byId.P1.waitingTime).toBe(11);
    expect(byId.P2.waitingTime).toBe(3);
    expect(byId.P3.waitingTime).toBe(10);
    expect(byId.P4.waitingTime).toBe(13);

    expect(result.averageWaitingTime).toBeCloseTo(9.25);
    expect(result.averageTurnaroundTime).toBeCloseTo(14.75);
  });

  it("throws for a non-positive quantum", () => {
    expect(() => runRoundRobin(processes, 0)).toThrow();
  });
});

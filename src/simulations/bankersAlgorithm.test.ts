import { describe, expect, it } from "vitest";
import { runBankersAlgorithm } from "./bankersAlgorithm";

describe("runBankersAlgorithm", () => {
  it("finds the textbook safe sequence (Silberschatz example)", () => {
    // Classic 5-process, 3-resource example from Silberschatz et al.
    const allocation = [
      [0, 1, 0],
      [2, 0, 0],
      [3, 0, 2],
      [2, 1, 1],
      [0, 0, 2],
    ];
    const maxDemand = [
      [7, 5, 3],
      [3, 2, 2],
      [9, 0, 2],
      [2, 2, 2],
      [4, 3, 3],
    ];
    const available = [3, 3, 2];

    const result = runBankersAlgorithm({ allocation, maxDemand, available });

    expect(result.isSafe).toBe(true);
    // Known valid safe sequences for this classic example: <P1,P3,P4,P0,P2> or <P1,P3,P4,P2,P0>
    const validSequences = [
      [1, 3, 4, 0, 2],
      [1, 3, 4, 2, 0],
    ];
    expect(validSequences).toContainEqual(result.safeSequence);
  });

  it("reports unsafe when no valid completion order exists", () => {
    const allocation = [
      [5, 0],
      [5, 0],
    ];
    const maxDemand = [
      [10, 5],
      [10, 5],
    ];
    const available = [0, 0];

    const result = runBankersAlgorithm({ allocation, maxDemand, available });
    expect(result.isSafe).toBe(false);
  });
});

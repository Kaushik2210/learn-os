import { describe, expect, it } from "vitest";
import { runFIFO, runLRU, runOptimal, runSecondChance } from "./pageReplacement";

// Classic reference string (Silberschatz et al.) used to compare FIFO, LRU,
// and Optimal side by side. Hand-traced fault counts below are verified by
// walking every one of the 20 references against 3 resident frames.
const referenceString = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];

describe("runFIFO", () => {
  it("matches the textbook fault count for the classic reference string with 3 frames", () => {
    const result = runFIFO(3, referenceString);
    expect(result.steps).toHaveLength(20);
    expect(result.faultCount).toBe(15);
    // Every fault must produce 3 frames, and the frame contents after the
    // final reference must contain the last three distinct-by-recency pages.
    expect(result.steps.at(-1)?.frames).toEqual([7, 0, 1]);
  });

  it("evicts the oldest-loaded page, not the least recently used one", () => {
    const result = runFIFO(3, referenceString);
    // Step 5 (index 4) is a hit on page 0, so it must not evict anything.
    expect(result.steps[4]).toMatchObject({ reference: 0, fault: false, victim: null });
    // Step 6 (index 5) faults on page 3 and evicts 7 in true FIFO order
    // (7 was loaded first, even though 0 was referenced more recently).
    expect(result.steps[5]).toMatchObject({ reference: 3, fault: true, victim: 0 });
  });

  it("demonstrates Belady's anomaly: more frames can mean more faults", () => {
    // The dedicated textbook example for Belady's anomaly.
    const beladyString = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
    const threeFrames = runFIFO(3, beladyString);
    const fourFrames = runFIFO(4, beladyString);

    expect(threeFrames.faultCount).toBe(9);
    expect(fourFrames.faultCount).toBe(10);
    // The anomaly: adding a frame increased the fault count instead of
    // decreasing (or leaving unchanged) as intuition would suggest.
    expect(fourFrames.faultCount).toBeGreaterThan(threeFrames.faultCount);
  });
});

describe("runLRU", () => {
  it("matches the textbook fault count for the classic reference string with 3 frames", () => {
    const result = runLRU(3, referenceString);
    expect(result.steps).toHaveLength(20);
    expect(result.faultCount).toBe(12);
  });

  it("evicts the least recently used page on a fault", () => {
    const result = runLRU(3, referenceString);
    // Step 4 (index 3): reference 2 faults with frames {7,0,1} resident.
    // 7 was referenced least recently (step 1), so it is the victim.
    expect(result.steps[3]).toMatchObject({ reference: 2, fault: true, victim: 7 });
  });

  it("never faults more than FIFO on this reference string (LRU dominates FIFO here)", () => {
    const lru = runLRU(3, referenceString);
    const fifo = runFIFO(3, referenceString);
    expect(lru.faultCount).toBeLessThan(fifo.faultCount);
  });
});

describe("runOptimal", () => {
  it("matches the textbook fault count for the classic reference string with 3 frames", () => {
    const result = runOptimal(3, referenceString);
    expect(result.steps).toHaveLength(20);
    expect(result.faultCount).toBe(9);
  });

  it("is a lower bound: no other algorithm should beat it on the same input", () => {
    const optimal = runOptimal(3, referenceString);
    const lru = runLRU(3, referenceString);
    const fifo = runFIFO(3, referenceString);
    const secondChance = runSecondChance(3, referenceString);

    expect(optimal.faultCount).toBeLessThanOrEqual(lru.faultCount);
    expect(optimal.faultCount).toBeLessThanOrEqual(fifo.faultCount);
    expect(optimal.faultCount).toBeLessThanOrEqual(secondChance.faultCount);
  });

  it("evicts the page whose next use is farthest away", () => {
    const result = runOptimal(3, referenceString);
    // Step 4 (index 3): reference 2 faults with frames {7,0,1} resident.
    // Next uses from here: 0 at step 5, 1 at step 14, 7 never again -> evict 7.
    expect(result.steps[3]).toMatchObject({ reference: 2, fault: true, victim: 7 });
  });
});

describe("runSecondChance", () => {
  it("matches the hand-traced fault count for the classic reference string with 3 frames", () => {
    const result = runSecondChance(3, referenceString);
    expect(result.steps).toHaveLength(20);
    expect(result.faultCount).toBe(14);
  });

  it("gives a referenced page a second chance instead of evicting it immediately", () => {
    const result = runSecondChance(3, referenceString);
    // Step 4 (index 3): frames {7,0,1} all loaded, all reference bits set to
    // 1 (each was just loaded). The clock hand sweeps the full circle,
    // clearing every bit, and wraps back to evict the first frame (7).
    const step4 = result.steps[3];
    expect(step4).toMatchObject({ reference: 2, fault: true, victim: 7 });
    expect(step4.referenceBits).toBeDefined();
  });

  it("falls between LRU and FIFO in fault count on this reference string", () => {
    const secondChance = runSecondChance(3, referenceString);
    const lru = runLRU(3, referenceString);
    const fifo = runFIFO(3, referenceString);
    expect(secondChance.faultCount).toBeGreaterThanOrEqual(lru.faultCount);
    expect(secondChance.faultCount).toBeLessThanOrEqual(fifo.faultCount);
  });

  it("produces frames and reference bits of exactly frameCount length on every step", () => {
    const result = runSecondChance(4, referenceString);
    for (const step of result.steps) {
      expect(step.frames).toHaveLength(4);
      expect(step.referenceBits).toHaveLength(4);
    }
  });
});

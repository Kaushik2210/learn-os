/**
 * Page replacement algorithms — FIFO, LRU, Optimal, and Second Chance (Clock).
 *
 * Every run* function walks a reference string one page reference at a time
 * and produces a full step-by-step trace: resulting frame contents, whether
 * that reference was a page fault, which page (if any) was evicted, and
 * — for Second Chance only — each frame's reference bit after the step.
 */

export type PageReplacementAlgorithm = "FIFO" | "LRU" | "Optimal" | "Second Chance";

export interface PageReplacementStep {
  step: number;
  reference: number;
  /** Frame contents after this reference is processed, padded with null for empty slots. */
  frames: (number | null)[];
  fault: boolean;
  /** Page evicted to make room for this reference, or null if none was evicted. */
  victim: number | null;
  /** Second Chance only: reference bit (0/1) per frame slot, after this step. */
  referenceBits?: (0 | 1)[];
}

export interface PageReplacementResult {
  algorithm: PageReplacementAlgorithm;
  frameCount: number;
  referenceString: number[];
  steps: PageReplacementStep[];
  faultCount: number;
}

function padFrames(frames: number[], frameCount: number): (number | null)[] {
  const padded: (number | null)[] = [...frames];
  while (padded.length < frameCount) padded.push(null);
  return padded;
}

/** First-In-First-Out: evict whichever resident page was loaded longest ago. */
export function runFIFO(frameCount: number, referenceString: number[]): PageReplacementResult {
  const queue: number[] = []; // index 0 = oldest resident page
  const steps: PageReplacementStep[] = [];
  let faultCount = 0;

  referenceString.forEach((page, i) => {
    let victim: number | null = null;
    let fault = false;

    if (!queue.includes(page)) {
      fault = true;
      faultCount++;
      if (queue.length >= frameCount) {
        victim = queue.shift()!;
      }
      queue.push(page);
    }

    steps.push({ step: i + 1, reference: page, frames: padFrames(queue, frameCount), fault, victim });
  });

  return { algorithm: "FIFO", frameCount, referenceString, steps, faultCount };
}

/** Least Recently Used: evict whichever resident page was referenced longest ago. */
export function runLRU(frameCount: number, referenceString: number[]): PageReplacementResult {
  const recency: number[] = []; // index 0 = least recently used, last = most recently used
  const steps: PageReplacementStep[] = [];
  let faultCount = 0;

  referenceString.forEach((page, i) => {
    let victim: number | null = null;
    let fault = false;

    const idx = recency.indexOf(page);
    if (idx === -1) {
      fault = true;
      faultCount++;
      if (recency.length >= frameCount) {
        victim = recency.shift()!;
      }
      recency.push(page);
    } else {
      recency.splice(idx, 1);
      recency.push(page);
    }

    steps.push({ step: i + 1, reference: page, frames: padFrames(recency, frameCount), fault, victim });
  });

  return { algorithm: "LRU", frameCount, referenceString, steps, faultCount };
}

/**
 * Optimal (Belady's / MIN): evict whichever resident page's next use is
 * farthest in the future, or is never used again. Requires clairvoyance —
 * only implementable because we already have the full reference string.
 */
export function runOptimal(frameCount: number, referenceString: number[]): PageReplacementResult {
  const frames: number[] = [];
  const steps: PageReplacementStep[] = [];
  let faultCount = 0;

  referenceString.forEach((page, i) => {
    let victim: number | null = null;
    let fault = false;

    if (!frames.includes(page)) {
      fault = true;
      faultCount++;
      if (frames.length >= frameCount) {
        let farthestIdx = 0;
        let farthestDistance = -1;
        for (let f = 0; f < frames.length; f++) {
          const nextUse = referenceString.indexOf(frames[f], i + 1);
          if (nextUse === -1) {
            // Never referenced again — the obvious victim.
            farthestIdx = f;
            farthestDistance = Infinity;
            break;
          }
          if (nextUse > farthestDistance) {
            farthestDistance = nextUse;
            farthestIdx = f;
          }
        }
        victim = frames[farthestIdx];
        frames.splice(farthestIdx, 1, page);
      } else {
        frames.push(page);
      }
    }

    steps.push({ step: i + 1, reference: page, frames: padFrames(frames, frameCount), fault, victim });
  });

  return { algorithm: "Optimal", frameCount, referenceString, steps, faultCount };
}

/**
 * Second Chance (Clock algorithm): FIFO with a reference bit per frame.
 * On a fault with no free slot, the clock hand scans frames; any frame with
 * bit=1 gets a "second chance" (bit cleared, hand advances) instead of being
 * evicted immediately. The first frame found with bit=0 is the victim.
 */
export function runSecondChance(frameCount: number, referenceString: number[]): PageReplacementResult {
  const frames: (number | null)[] = new Array(frameCount).fill(null);
  const refBits: (0 | 1)[] = new Array(frameCount).fill(0);
  let pointer = 0;
  const steps: PageReplacementStep[] = [];
  let faultCount = 0;

  referenceString.forEach((page, i) => {
    let victim: number | null = null;
    let fault = false;

    const existingIdx = frames.indexOf(page);
    if (existingIdx !== -1) {
      refBits[existingIdx] = 1;
    } else {
      fault = true;
      faultCount++;
      const emptyIdx = frames.indexOf(null);
      if (emptyIdx !== -1) {
        frames[emptyIdx] = page;
        refBits[emptyIdx] = 1;
      } else {
        while (refBits[pointer] === 1) {
          refBits[pointer] = 0;
          pointer = (pointer + 1) % frameCount;
        }
        victim = frames[pointer];
        frames[pointer] = page;
        refBits[pointer] = 1;
        pointer = (pointer + 1) % frameCount;
      }
    }

    steps.push({
      step: i + 1,
      reference: page,
      frames: [...frames],
      fault,
      victim,
      referenceBits: [...refBits],
    });
  });

  return { algorithm: "Second Chance", frameCount, referenceString, steps, faultCount };
}

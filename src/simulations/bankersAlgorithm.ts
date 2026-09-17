/**
 * Banker's Algorithm — safety check.
 * allocation[i][j] = units of resource j currently held by process i
 * maxDemand[i][j]  = max units of resource j process i may ever need
 * available[j]     = units of resource j currently available
 */
export interface BankersInput {
  allocation: number[][];
  maxDemand: number[][];
  available: number[];
}

export interface BankersStep {
  processIndex: number;
  work: number[];
}

export interface BankersResult {
  isSafe: boolean;
  safeSequence: number[]; // process indices in the order they can finish
  steps: BankersStep[];
}

export function runBankersAlgorithm({ allocation, maxDemand, available }: BankersInput): BankersResult {
  const numProcesses = allocation.length;

  const need: number[][] = allocation.map((row, i) =>
    row.map((allocated, j) => maxDemand[i][j] - allocated),
  );

  let work = [...available];
  const finished = new Array(numProcesses).fill(false);
  const safeSequence: number[] = [];
  const steps: BankersStep[] = [];

  let progress = true;
  while (progress && safeSequence.length < numProcesses) {
    progress = false;
    for (let i = 0; i < numProcesses; i++) {
      if (finished[i]) continue;
      const canRun = need[i].every((n, j) => n <= work[j]);
      if (canRun) {
        work = work.map((w, j) => w + allocation[i][j]);
        finished[i] = true;
        safeSequence.push(i);
        steps.push({ processIndex: i, work: [...work] });
        progress = true;
      }
    }
  }

  return {
    isSafe: safeSequence.length === numProcesses,
    safeSequence,
    steps,
  };
}

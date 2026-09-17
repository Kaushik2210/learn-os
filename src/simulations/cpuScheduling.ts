/**
 * CPU scheduling algorithms — FCFS, non-preemptive SJF, and Round Robin.
 *
 * Each algorithm consumes the same process list and produces a Gantt-chart-
 * friendly ordered list of execution slices, plus per-process waiting and
 * turnaround times. Round Robin produces multiple slices per process id.
 */
export interface ProcessInput {
  id: string;
  arrivalTime: number;
  burstTime: number;
}

export interface ScheduleSlice {
  processId: string;
  start: number;
  end: number;
}

export interface ProcessMetrics {
  processId: string;
  arrivalTime: number;
  burstTime: number;
  completionTime: number;
  turnaroundTime: number;
  waitingTime: number;
}

export interface ScheduleResult {
  slices: ScheduleSlice[];
  metrics: ProcessMetrics[];
  averageWaitingTime: number;
  averageTurnaroundTime: number;
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function byArrivalThenId(a: ProcessInput, b: ProcessInput): number {
  return a.arrivalTime - b.arrivalTime || a.id.localeCompare(b.id);
}

function buildMetrics(
  processes: ProcessInput[],
  completion: Map<string, number>,
): ProcessMetrics[] {
  return processes.map((p) => {
    const completionTime = completion.get(p.id)!;
    const turnaroundTime = completionTime - p.arrivalTime;
    const waitingTime = turnaroundTime - p.burstTime;
    return {
      processId: p.id,
      arrivalTime: p.arrivalTime,
      burstTime: p.burstTime,
      completionTime,
      turnaroundTime,
      waitingTime,
    };
  });
}

function finalizeResult(processes: ProcessInput[], slices: ScheduleSlice[], completion: Map<string, number>): ScheduleResult {
  const metrics = buildMetrics(processes, completion);
  return {
    slices,
    metrics,
    averageWaitingTime: average(metrics.map((m) => m.waitingTime)),
    averageTurnaroundTime: average(metrics.map((m) => m.turnaroundTime)),
  };
}

/** First-Come, First-Served — run processes to completion in arrival order. */
export function runFCFS(processes: ProcessInput[]): ScheduleResult {
  const ordered = [...processes].sort(byArrivalThenId);
  const slices: ScheduleSlice[] = [];
  const completion = new Map<string, number>();

  let time = 0;
  for (const p of ordered) {
    const start = Math.max(time, p.arrivalTime);
    const end = start + p.burstTime;
    slices.push({ processId: p.id, start, end });
    completion.set(p.id, end);
    time = end;
  }

  return finalizeResult(processes, slices, completion);
}

/** Non-preemptive Shortest Job First — among arrived, unfinished processes, run the shortest burst next. */
export function runSJF(processes: ProcessInput[]): ScheduleResult {
  const ordered = [...processes].sort(byArrivalThenId);
  const remaining = [...ordered];
  const slices: ScheduleSlice[] = [];
  const completion = new Map<string, number>();

  let time = 0;
  while (remaining.length > 0) {
    const arrived = remaining.filter((p) => p.arrivalTime <= time);
    if (arrived.length === 0) {
      // CPU idle until the next process arrives.
      time = Math.min(...remaining.map((p) => p.arrivalTime));
      continue;
    }
    arrived.sort((a, b) => a.burstTime - b.burstTime || byArrivalThenId(a, b));
    const next = arrived[0];
    const start = time;
    const end = start + next.burstTime;
    slices.push({ processId: next.id, start, end });
    completion.set(next.id, end);
    time = end;
    remaining.splice(remaining.indexOf(next), 1);
  }

  return finalizeResult(processes, slices, completion);
}

/** Round Robin with a fixed time quantum. Newly-arrived processes are enqueued before a preempted process rejoins the queue. */
export function runRoundRobin(processes: ProcessInput[], quantum: number): ScheduleResult {
  if (processes.length === 0) {
    return { slices: [], metrics: [], averageWaitingTime: 0, averageTurnaroundTime: 0 };
  }
  if (quantum <= 0) {
    throw new Error("Round Robin quantum must be a positive number.");
  }

  const ordered = [...processes].sort(byArrivalThenId);
  const remainingBurst = new Map(ordered.map((p) => [p.id, p.burstTime]));
  const completion = new Map<string, number>();
  const slices: ScheduleSlice[] = [];

  const queue: string[] = [];
  let arrivalIdx = 0;

  function admitArrivalsUpTo(t: number) {
    while (arrivalIdx < ordered.length && ordered[arrivalIdx].arrivalTime <= t) {
      queue.push(ordered[arrivalIdx].id);
      arrivalIdx++;
    }
  }

  let time = ordered[0].arrivalTime;
  admitArrivalsUpTo(time);

  while (queue.length > 0) {
    const pid = queue.shift()!;
    const rem = remainingBurst.get(pid)!;
    const runTime = Math.min(quantum, rem);
    const start = time;
    const end = start + runTime;
    slices.push({ processId: pid, start, end });
    time = end;
    remainingBurst.set(pid, rem - runTime);

    admitArrivalsUpTo(time);

    if (remainingBurst.get(pid)! > 0) {
      queue.push(pid);
    } else {
      completion.set(pid, time);
    }

    if (queue.length === 0 && arrivalIdx < ordered.length) {
      time = ordered[arrivalIdx].arrivalTime;
      admitArrivalsUpTo(time);
    }
  }

  return finalizeResult(processes, slices, completion);
}

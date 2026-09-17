/**
 * Process state machine — the five-state process model.
 *
 * States: new -> ready -> running -> waiting -> terminated
 *
 * Transition events:
 *  - admit:      new -> ready        (long-term scheduler admits the process)
 *  - dispatch:   ready -> running    (short-term scheduler picks it to run)
 *  - preempt:    running -> ready    (timeout / higher-priority process ready)
 *  - ioRequest:  running -> waiting  (process blocks on I/O or an event)
 *  - ioComplete: waiting -> ready    (I/O or event finishes, process is runnable again)
 *  - exit:       running -> terminated (process finishes or is killed)
 */
export type ProcessState = "new" | "ready" | "running" | "waiting" | "terminated";

export type TransitionEvent = "admit" | "dispatch" | "preempt" | "ioRequest" | "ioComplete" | "exit";

export interface TransitionResult {
  success: boolean;
  fromState: ProcessState;
  event: TransitionEvent;
  toState: ProcessState;
  reason?: string;
}

export const STATES: ProcessState[] = ["new", "ready", "running", "waiting", "terminated"];

export const TRANSITION_TABLE: Record<ProcessState, Partial<Record<TransitionEvent, ProcessState>>> = {
  new: { admit: "ready" },
  ready: { dispatch: "running" },
  running: { preempt: "ready", ioRequest: "waiting", exit: "terminated" },
  waiting: { ioComplete: "ready" },
  terminated: {},
};

/** All events valid from a given state, in table order. */
export function validEvents(state: ProcessState): TransitionEvent[] {
  return Object.keys(TRANSITION_TABLE[state]) as TransitionEvent[];
}

/**
 * Attempt a transition. Returns success:false with the original state and a
 * reason when the event is not legal from the current state — it never
 * throws, so callers (e.g. a UI) can display the rejection.
 */
export function transition(state: ProcessState, event: TransitionEvent): TransitionResult {
  const nextState = TRANSITION_TABLE[state][event];
  if (!nextState) {
    return {
      success: false,
      fromState: state,
      event,
      toState: state,
      reason: `'${event}' is not a valid transition from '${state}'.`,
    };
  }
  return { success: true, fromState: state, event, toState: nextState };
}

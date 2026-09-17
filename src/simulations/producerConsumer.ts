/**
 * Bounded-buffer producer/consumer state machine, driven by two counting
 * semaphores (`empty`, `full`) and a binary mutex — the classic textbook
 * model. Pure state transitions so the UI layer only needs to render.
 */
export interface ProducerConsumerState {
  bufferSize: number;
  buffer: (number | null)[];
  empty: number;
  full: number;
  mutexLocked: boolean;
  nextItemValue: number;
  producedCount: number;
  consumedCount: number;
  log: string[];
}

export function createInitialState(bufferSize = 5): ProducerConsumerState {
  return {
    bufferSize,
    buffer: new Array(bufferSize).fill(null),
    empty: bufferSize,
    full: 0,
    mutexLocked: false,
    nextItemValue: 1,
    producedCount: 0,
    consumedCount: 0,
    log: [],
  };
}

function withLog(state: ProducerConsumerState, message: string): ProducerConsumerState {
  return { ...state, log: [...state.log, message] };
}

export function produce(state: ProducerConsumerState): ProducerConsumerState {
  if (state.empty <= 0) {
    return withLog(state, "Producer blocked: buffer full (empty = 0).");
  }
  const slot = state.buffer.findIndex((v) => v === null);
  const buffer = [...state.buffer];
  buffer[slot] = state.nextItemValue;

  return withLog(
    {
      ...state,
      buffer,
      empty: state.empty - 1,
      full: state.full + 1,
      nextItemValue: state.nextItemValue + 1,
      producedCount: state.producedCount + 1,
    },
    `Producer wrote item ${state.nextItemValue} into slot ${slot}. empty→${state.empty - 1}, full→${state.full + 1}`,
  );
}

export function consume(state: ProducerConsumerState): ProducerConsumerState {
  if (state.full <= 0) {
    return withLog(state, "Consumer blocked: buffer empty (full = 0).");
  }
  const slot = state.buffer.findIndex((v) => v !== null);
  const value = state.buffer[slot];
  const buffer = [...state.buffer];
  buffer[slot] = null;

  return withLog(
    {
      ...state,
      buffer,
      empty: state.empty + 1,
      full: state.full - 1,
      consumedCount: state.consumedCount + 1,
    },
    `Consumer read item ${value} from slot ${slot}. empty→${state.empty + 1}, full→${state.full - 1}`,
  );
}

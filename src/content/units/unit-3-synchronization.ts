import { XP_REWARDS } from "@/lib/gamification/xpEngine";
import type { Unit } from "../schema";

export const unit3Synchronization: Unit = {
  slug: "unit-3-synchronization",
  order: 3,
  title: "Synchronization & Deadlocks",
  shortTitle: "Sync & Deadlocks",
  description:
    "Race conditions, mutual exclusion, semaphores, monitors, and the theory and practice of deadlock detection, avoidance, and prevention.",
  colorAccent: "violet",
  status: "available",
  lessons: [
    {
      slug: "race-conditions",
      title: "Race Conditions & Critical Sections",
      summary: "Watch two threads corrupt a shared counter, then fix it with a mutex.",
      concept: {
        body: "A race condition happens when two or more threads access shared data concurrently, and the final result depends on the unlucky timing of their execution. The fix is to protect the shared data with a critical section — a block of code where only one thread may execute at a time.",
        keyPoints: [
          "A race condition occurs when the outcome depends on thread scheduling order.",
          "A critical section is a code region accessing shared resources that must not be executed by more than one thread at a time.",
          "Mutual exclusion, progress, and bounded waiting are the three requirements a correct solution must satisfy.",
          "Busy waiting (spinlocks) wastes CPU; sleep/wakeup mechanisms avoid it but introduce the lost-wakeup problem if implemented naively.",
        ],
      },
      visualization: { component: "sync/race-condition" },
      quiz: {
        questions: [
          {
            id: "rc-q1",
            question: "What is the root cause of a race condition?",
            options: [
              "Too many CPU cores are being used at once",
              "Two threads read-modify-write shared state without mutual exclusion",
              "The compiler optimized away a variable",
              "The operating system ran out of memory",
            ],
            correctIndex: 1,
            explanation:
              "Race conditions occur specifically when concurrent read-modify-write sequences on shared data interleave unpredictably without protection.",
          },
          {
            id: "rc-q2",
            question: "Which of these is NOT one of the three requirements for a correct critical-section solution?",
            options: ["Mutual exclusion", "Progress", "Bounded waiting", "Maximum throughput"],
            correctIndex: 3,
            explanation:
              "Throughput is a performance goal, not one of the three correctness requirements (mutual exclusion, progress, bounded waiting).",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.quizPass,
      estimatedMinutes: 8,
    },
    {
      slug: "semaphores-producer-consumer",
      title: "Semaphores & Producer-Consumer",
      summary: "Step through the bounded-buffer problem with live empty/full semaphore counts.",
      concept: {
        body: "A semaphore is an integer variable accessed only through two atomic operations, wait() (P) and signal() (V). Counting semaphores track available resources; binary semaphores (mutexes) enforce mutual exclusion. The producer-consumer problem uses two counting semaphores — empty and full — plus a mutex to safely share a bounded buffer between producer and consumer threads.",
        keyPoints: [
          "wait() decrements a semaphore and blocks the calling thread if the result is negative.",
          "signal() increments a semaphore and wakes a blocked thread if one is waiting.",
          "In the bounded-buffer problem, `empty` counts free slots and `full` counts occupied slots.",
          "The mutex around buffer access must be acquired after checking empty/full, and released before the next check, to avoid deadlock.",
        ],
      },
      visualization: { component: "sync/producer-consumer" },
      quiz: {
        questions: [
          {
            id: "pc-q1",
            question: "In the bounded-buffer problem, what does the `full` semaphore represent?",
            options: [
              "The number of threads currently running",
              "The number of occupied buffer slots",
              "The number of free buffer slots",
              "Whether the mutex is locked",
            ],
            correctIndex: 1,
            explanation: "`full` counts how many buffer slots currently hold produced items, available for a consumer to take.",
          },
          {
            id: "pc-q2",
            question: "What happens if a producer calls wait(empty) when empty is already 0?",
            options: [
              "The item is dropped silently",
              "The producer overwrites an existing item",
              "The producer blocks until a consumer frees a slot",
              "The program crashes",
            ],
            correctIndex: 2,
            explanation:
              "wait() on a semaphore at 0 blocks the calling thread until another thread calls signal(), exactly modeling 'buffer full, producer waits'.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.quizPass,
      estimatedMinutes: 10,
    },
    {
      slug: "deadlock-detection",
      title: "Deadlock Detection",
      summary: "Build a resource-allocation graph and watch the algorithm find the cycle.",
      concept: {
        body: "Deadlock requires four conditions to hold simultaneously: mutual exclusion, hold-and-wait, no preemption, and circular wait. A resource-allocation graph models processes and resources as nodes; an edge from resource to process means 'allocated to', and process to resource means 'requesting'. If the graph (with single-instance resources) contains a cycle, the system is deadlocked.",
        keyPoints: [
          "The four necessary conditions for deadlock: mutual exclusion, hold-and-wait, no preemption, circular wait.",
          "A cycle in a single-instance resource-allocation graph is both necessary and sufficient for deadlock.",
          "With multiple instances per resource type, a cycle is necessary but not sufficient — a separate detection algorithm (matrix-based, similar to Banker's) is needed.",
          "Detection algorithms are typically run periodically rather than on every request, trading detection latency for lower overhead.",
        ],
      },
      visualization: { component: "sync/deadlock-detection" },
      quiz: {
        questions: [
          {
            id: "dd-q1",
            question: "For single-instance resources, what graph property indicates deadlock?",
            options: [
              "A disconnected graph",
              "A cycle in the resource-allocation graph",
              "More resources than processes",
              "An empty graph",
            ],
            correctIndex: 1,
            explanation: "With single-instance resources, a cycle is both necessary and sufficient evidence of deadlock.",
          },
          {
            id: "dd-q2",
            question: "Which condition describes a process holding one resource while waiting for another?",
            options: ["Mutual exclusion", "Hold-and-wait", "No preemption", "Circular wait"],
            correctIndex: 1,
            explanation: "Hold-and-wait specifically names the situation where a process retains its current resources while requesting new ones.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.quizPerfect,
      estimatedMinutes: 12,
    },
    {
      slug: "bankers-algorithm",
      title: "Deadlock Avoidance — Banker's Algorithm",
      summary: "Step through the safety algorithm and find a safe execution sequence.",
      concept: {
        body: "The Banker's Algorithm avoids deadlock by only granting a resource request if the resulting state is 'safe' — meaning there exists some order in which all processes can finish, even if they all eventually request their declared maximum. It requires each process to declare its maximum resource demand in advance.",
        keyPoints: [
          "A state is safe if there exists a sequence of all processes such that each process's remaining need can be satisfied using currently available resources plus what's held by already-finished processes.",
          "The algorithm requires processes to declare maximum demand up front — a practical limitation.",
          "Safety checking runs in O(processes × resource types) per iteration, repeated until all processes finish or no progress is possible.",
          "Avoidance is more conservative than detection: it prevents unsafe states from ever occurring, at the cost of sometimes denying requests that wouldn't actually have caused deadlock.",
        ],
      },
      visualization: { component: "sync/bankers-algorithm" },
      quiz: {
        questions: [
          {
            id: "ba-q1",
            question: "What must a process declare before the Banker's Algorithm can manage its requests?",
            options: [
              "Its process ID",
              "Its maximum possible demand for each resource type",
              "Its priority level",
              "Its expected running time",
            ],
            correctIndex: 1,
            explanation:
              "The algorithm's safety check depends on knowing each process's maximum future demand ahead of time.",
          },
          {
            id: "ba-q2",
            question: "If no safe sequence exists for the current allocation, the state is called:",
            options: ["Deadlocked", "Unsafe", "Starved", "Preempted"],
            correctIndex: 1,
            explanation:
              "An 'unsafe' state isn't necessarily deadlocked yet, but it means there's a possible future request pattern that could lead to deadlock — so the avoidance algorithm rejects any request that would create it.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.challengeComplete,
      estimatedMinutes: 14,
    },
  ],
};

import { XP_REWARDS } from "@/lib/gamification/xpEngine";
import type { Unit } from "../schema";

export const unit2ProcessesThreads: Unit = {
  slug: "unit-2-processes-threads",
  order: 2,
  title: "Processes & Threads",
  shortTitle: "Processes & Threads",
  description:
    "The process model and its lifecycle, thread models and implementations, and the CPU-scheduling algorithms that decide who runs next.",
  colorAccent: "emerald",
  status: "available",
  lessons: [
    {
      slug: "process-model-lifecycle",
      title: "The Process Model — Creation, Termination & States",
      summary: "Drive a process through New, Ready, Running, Waiting, and Terminated by hand.",
      concept: {
        body: "A process is a program in execution — more than just code, it bundles an address space, a set of registers, open file handles, and other kernel-tracked state. The OS creates a process via a system call (fork/exec on Unix, CreateProcess on Windows), which allocates a process control block (PCB) and moves the process through a well-defined lifecycle. At any instant a process is in exactly one of five states: New (being created), Ready (waiting for the CPU), Running (executing on a CPU), Waiting/Blocked (waiting on I/O or an event), or Terminated (finished, PCB pending cleanup). Transitions between these states are triggered by specific events — admission, scheduler dispatch, timeout/preemption, an I/O or event request, that request's completion, and process exit — and only certain transitions are legal, which is exactly what a real scheduler's state-transition table enforces.",
        keyPoints: [
          "A process = program code + address space + registers + open resources, tracked via a Process Control Block (PCB).",
          "The five canonical states are New, Ready, Running, Waiting, and Terminated.",
          "Valid transitions: admit (New→Ready), dispatch (Ready→Running), timeout/preempt (Running→Ready), I/O or event request (Running→Waiting), I/O or event completion (Waiting→Ready), and exit (Running→Terminated).",
          "A process can never jump directly from Waiting to Running — it must first return to Ready and be dispatched again.",
          "Termination reclaims the PCB, closes file descriptors, and (on Unix) leaves a zombie entry until the parent calls wait().",
        ],
      },
      visualization: { component: "proc/process-states" },
      quiz: {
        questions: [
          {
            id: "pm-q1",
            question: "Which transition is NOT legal in the five-state process model?",
            options: [
              "Ready → Running (dispatch)",
              "Running → Waiting (I/O request)",
              "Waiting → Running (directly resuming execution)",
              "Running → Ready (timeout)",
            ],
            correctIndex: 2,
            explanation:
              "A waiting process must first transition back to Ready when its I/O or event completes; only the short-term scheduler can dispatch a Ready process into Running.",
          },
          {
            id: "pm-q2",
            question: "What does a Process Control Block (PCB) store?",
            options: [
              "Only the process's source code",
              "Process state, program counter, registers, memory limits, and open file information",
              "A compiled list of all other processes on the system",
              "The contents of the CPU cache",
            ],
            correctIndex: 1,
            explanation:
              "The PCB is the kernel's per-process bookkeeping structure — it must hold enough state to suspend and later perfectly resume the process.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.quizPass,
      estimatedMinutes: 10,
    },
    {
      slug: "threads-and-models",
      title: "Threads — Usage & Implementation Models",
      summary: "Learn why threads exist and how user, kernel, and hybrid models trade off flexibility for speed.",
      concept: {
        body: "A thread is a lightweight unit of execution within a process — it has its own program counter, register set, and stack, but shares the process's address space and open files with its sibling threads. Threads matter because creating and context-switching a thread is far cheaper than doing the same for a whole process, and because many programs are naturally structured as multiple concurrent activities (a web server handling many connections, a UI staying responsive while a background task runs). The classical thread model separates user-level threads, managed entirely by a runtime library with no kernel involvement, from kernel-level threads, scheduled directly by the OS. POSIX threads (pthreads) standardize the kernel-level API most Unix systems use today. Three implementation strategies exist: many-to-one (many user threads mapped to one kernel thread — fast to create, but one blocking system call stalls the whole process), one-to-one (each user thread gets its own kernel thread — true parallelism, but creation is as expensive as a kernel thread), and many-to-many / hybrid (a pool of kernel threads multiplexes many user threads — combines the flexibility of many-to-one with the parallelism of one-to-one, at the cost of scheduler complexity).",
        keyPoints: [
          "A thread shares its process's address space and file descriptors but has its own stack, registers, and program counter.",
          "Threads are cheaper to create and context-switch than processes because the address space doesn't need to be swapped.",
          "User-level threads are managed by a library with no kernel awareness; kernel-level threads are scheduled by the OS directly.",
          "POSIX (pthreads) is the standard kernel-level threading API on Unix-like systems.",
          "Many-to-one, one-to-one, and many-to-many (hybrid) describe how user threads map onto kernel threads, trading off blocking behavior, true parallelism, and implementation complexity.",
        ],
      },
      quiz: {
        questions: [
          {
            id: "th-q1",
            question: "What is the main drawback of the many-to-one threading model?",
            options: [
              "It cannot be implemented on any real OS",
              "A single blocking system call blocks all threads in the process",
              "Each thread requires its own kernel data structure, wasting memory",
              "It offers no performance benefit over processes",
            ],
            correctIndex: 1,
            explanation:
              "Because the kernel only sees one thread of execution, any blocking system call from one user thread stalls the entire process, since the kernel has no visibility into the other user-level threads.",
          },
          {
            id: "th-q2",
            question: "What do sibling threads within the same process share, unlike separate processes?",
            options: [
              "Their own independent address spaces",
              "The same address space and open file descriptors",
              "Nothing — threads are fully isolated like processes",
              "Their own separate program counters only",
            ],
            correctIndex: 1,
            explanation:
              "Sharing the address space is what makes threads lightweight: no page tables need to be duplicated or switched, only the per-thread register set and stack.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.quizPass,
      estimatedMinutes: 9,
    },
    {
      slug: "cpu-scheduling-algorithms",
      title: "CPU Scheduling — FCFS, SJF & Round Robin",
      summary: "Race three scheduling algorithms against the same process mix and watch the Gantt chart diverge.",
      concept: {
        body: "The short-term scheduler decides which Ready process runs next whenever the CPU becomes free. First-Come, First-Served (FCFS) runs processes strictly in arrival order — simple and fair in a naive sense, but a long process at the front causes the convoy effect, making everything behind it wait. Shortest Job First (SJF), in its non-preemptive form, always picks the arrived process with the smallest remaining burst time, which is provably optimal for minimizing average waiting time — but it requires predicting burst length and can starve long processes. Round Robin (RR) gives each process a fixed time quantum before forcibly preempting it back to the end of the ready queue, which bounds response time and suits interactive workloads at the cost of higher average turnaround time when the quantum is poorly chosen. These map onto three different scheduling goals: batch systems favor throughput and turnaround time (FCFS, SJF), interactive systems favor low response time and fairness (Round Robin), and real-time systems favor meeting deadlines above all else, which none of these three general-purpose algorithms guarantee.",
        keyPoints: [
          "FCFS is simple but suffers the convoy effect: one long process delays every process queued behind it.",
          "Non-preemptive SJF minimizes average waiting time among non-preemptive algorithms, but needs burst-time estimates and can starve long jobs.",
          "Round Robin bounds worst-case response time via a fixed time quantum, trading some average turnaround time for fairness.",
          "A very large RR quantum degenerates toward FCFS; a very small quantum wastes time on context-switch overhead.",
          "Batch systems optimize for throughput/turnaround, interactive systems for response time, and real-time systems for deadline guarantees — no single algorithm here satisfies all three.",
        ],
      },
      visualization: { component: "proc/cpu-scheduler" },
      quiz: {
        questions: [
          {
            id: "cs-q1",
            question: "What is the 'convoy effect' associated with FCFS scheduling?",
            options: [
              "Processes are scheduled in random order",
              "A long CPU-bound process makes all shorter processes behind it wait",
              "The CPU idles waiting for I/O to complete",
              "Threads convoy together into a single process",
            ],
            correctIndex: 1,
            explanation:
              "Because FCFS never reorders the ready queue, one long process at the head forces every shorter process behind it to wait far longer than its own burst time would suggest.",
          },
          {
            id: "cs-q2",
            question: "Why is Round Robin generally preferred for interactive systems over non-preemptive SJF?",
            options: [
              "It always produces lower average turnaround time",
              "It guarantees each process a bounded wait before getting CPU time again, keeping response time predictable",
              "It doesn't require a ready queue",
              "It never preempts a running process",
            ],
            correctIndex: 1,
            explanation:
              "RR's fixed quantum caps how long any ready process waits before its next turn, which is what interactive systems need for responsiveness — even though it can increase average turnaround time compared to SJF.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.quizPerfect,
      estimatedMinutes: 15,
    },
    {
      slug: "thread-scheduling-event-driven",
      title: "Thread Scheduling & Event-Driven Servers",
      summary: "Compare thread-per-request servers against a single-threaded event loop under load.",
      concept: {
        body: "Thread scheduling extends process scheduling down a level: with kernel-level threads, the OS scheduler picks a thread (not a whole process) to run, so two threads from the same process can run truly in parallel on separate cores, while user-level threads are scheduled by a library on top of whatever kernel thread(s) they're multiplexed onto. A common server design, thread-per-request, spawns (or pulls from a pool) one thread for every incoming connection — simple to reason about, but each thread carries stack and kernel-object overhead, so thousands of concurrent connections can exhaust memory or thrash the scheduler. The alternative, the event-driven (single-threaded event loop) model, uses non-blocking I/O and a central event loop that dispatches callbacks as I/O operations complete, avoiding per-connection thread overhead entirely — this is the model behind Node.js and nginx's worker processes. Event-driven servers scale to very high connection counts cheaply, but a single long-running CPU-bound callback blocks the entire event loop, so CPU-heavy work must be offloaded to a worker thread or process pool to keep the loop responsive.",
        keyPoints: [
          "Kernel-level thread scheduling lets sibling threads of one process run in true parallel on multiple cores.",
          "Thread-per-request servers are simple but scale poorly past thousands of concurrent connections due to per-thread memory and context-switch overhead.",
          "Event-driven servers use non-blocking I/O and a single event loop, avoiding per-connection thread cost.",
          "A CPU-bound callback in an event loop blocks all other pending work, so heavy computation must be offloaded to a separate thread or process pool.",
          "Hybrid designs (a small worker-thread pool feeding an event loop) combine bounded parallelism with the low overhead of event-driven I/O.",
        ],
      },
      quiz: {
        questions: [
          {
            id: "ts-q1",
            question: "What is the main scalability problem with a thread-per-request server design?",
            options: [
              "It cannot handle more than one request at all",
              "Each thread's stack and kernel scheduling overhead limits how many concurrent connections are practical",
              "It requires an event loop to function",
              "It only works with non-blocking I/O",
            ],
            correctIndex: 1,
            explanation:
              "Every thread reserves stack space and costs the kernel scheduler a context switch on every turn, so memory and scheduling overhead — not CPU work itself — become the bottleneck at high connection counts.",
          },
          {
            id: "ts-q2",
            question: "In an event-driven, single-threaded server, what happens if a callback runs a slow CPU-bound computation?",
            options: [
              "Other pending events are processed on a background thread automatically",
              "The entire event loop is blocked, delaying every other pending connection",
              "The OS automatically splits the work across all cores",
              "Nothing — event loops are immune to blocking",
            ],
            correctIndex: 1,
            explanation:
              "A single-threaded event loop has no built-in preemption: one long-running synchronous callback monopolizes the thread, stalling every other connection's callbacks until it returns.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.quizPass,
      estimatedMinutes: 10,
    },
  ],
};

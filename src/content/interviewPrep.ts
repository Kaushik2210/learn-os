export interface InterviewQuestion {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: "iq-1",
    category: "Processes & Threads",
    question: "What is the difference between a process and a thread?",
    answer:
      "A process is an independent execution unit with its own address space, file descriptors, and OS resources. A thread is a lightweight execution unit within a process — threads of the same process share the same address space and heap, but each has its own stack, registers, and program counter. Creating/switching threads is cheaper than processes because there's no address-space switch.",
  },
  {
    id: "iq-2",
    category: "Processes & Threads",
    question: "What actually happens on a context switch, and why is it expensive?",
    answer:
      "The OS saves the current process/thread's CPU register state (including program counter and stack pointer) into its PCB/TCB, then loads the state of the next scheduled process. For a process switch, the CPU's memory management unit is also reprogrammed (new page tables), which invalidates TLB entries — this TLB flush and subsequent cache misses are the main source of context-switch overhead, not the register save/restore itself.",
  },
  {
    id: "iq-3",
    category: "Processes & Threads",
    question: "How does fork() with copy-on-write actually work?",
    answer:
      "fork() creates a child process with its own address space, but instead of copying all physical pages immediately, both parent and child page tables point to the same physical pages, marked read-only. Only when either process writes to a page does the kernel trap the write, copy that single page, and update the writer's page table — deferring (and often avoiding) the cost of a full memory copy.",
  },
  {
    id: "iq-4",
    category: "Scheduling",
    question: "Explain the difference between preemptive and non-preemptive scheduling.",
    answer:
      "In non-preemptive scheduling, once a process is given the CPU it keeps it until it voluntarily yields (blocks on I/O or terminates). In preemptive scheduling, the OS can forcibly suspend a running process — typically via a timer interrupt — to give the CPU to another process, which is essential for interactive and real-time responsiveness.",
  },
  {
    id: "iq-5",
    category: "Scheduling",
    question: "What is the Linux CFS (Completely Fair Scheduler) and how does it differ from round robin?",
    answer:
      "CFS models an idealized 'perfectly fair' CPU that gives every runnable task an equal share simultaneously, then tracks each task's 'virtual runtime' and always picks the task with the least virtual runtime to run next, using a red-black tree for O(log n) selection. Unlike fixed-quantum round robin, CFS's effective time slice is proportional to a task's weight (niceness) and adapts to the number of running tasks, rather than using a fixed slice for everyone.",
  },
  {
    id: "iq-6",
    category: "Scheduling",
    question: "What is priority inversion, and how is it typically fixed?",
    answer:
      "Priority inversion occurs when a low-priority task holds a lock that a high-priority task needs, while a medium-priority task preempts the low-priority task — indirectly blocking the high-priority task indefinitely. The classic fix is priority inheritance: temporarily boost the lock-holder's priority to match the highest-priority waiter until it releases the lock.",
  },
  {
    id: "iq-7",
    category: "Synchronization",
    question: "What's the difference between a mutex and a semaphore?",
    answer:
      "A mutex is a binary lock with ownership semantics — only the thread that acquired it may release it, and it's meant strictly for mutual exclusion. A semaphore is a counting integer with wait()/signal() operations and no ownership concept — any thread can signal it — making it suitable both for mutual exclusion (binary semaphore) and for signaling/resource-counting between threads (e.g. producer-consumer).",
  },
  {
    id: "iq-8",
    category: "Synchronization",
    question: "What are the four necessary conditions for deadlock?",
    answer:
      "Mutual exclusion (resources aren't shareable), hold-and-wait (a process holds resources while requesting more), no preemption (resources can't be forcibly taken away), and circular wait (a cycle of processes each waiting on the next). All four must hold simultaneously for deadlock to be possible — breaking any one prevents it.",
  },
  {
    id: "iq-9",
    category: "Synchronization",
    question: "What is a race condition, and how would you find one in production code?",
    answer:
      "A race condition is a bug where correctness depends on the relative timing of concurrent operations on shared state. In production, they surface as rare, hard-to-reproduce bugs — approaches include running with thread sanitizers (TSan), stress-testing under high concurrency, and carefully auditing shared mutable state for accesses that aren't protected by a lock or atomic operation.",
  },
  {
    id: "iq-10",
    category: "Memory Management",
    question: "What is a page fault, and are all page faults bad?",
    answer:
      "A page fault is a trap the CPU raises when a program accesses a virtual address that isn't currently mapped to physical memory. Not all are bad: a 'minor' fault (e.g. lazily allocating a new page, or a page already in memory but not yet in this process's page table) is cheap and expected. A 'major' fault, which requires reading from disk/swap, is the expensive kind that actually stalls the process.",
  },
  {
    id: "iq-11",
    category: "Memory Management",
    question: "Why is a TLB (Translation Lookaside Buffer) necessary?",
    answer:
      "Every virtual-to-physical address translation would otherwise require one or more memory accesses to walk the page table, roughly doubling or tripling memory latency per access. The TLB is a small, fast cache of recent virtual-to-physical translations inside the MMU, so most accesses skip the page-table walk entirely.",
  },
  {
    id: "iq-12",
    category: "Memory Management",
    question: "Compare paging and segmentation.",
    answer:
      "Paging divides memory into fixed-size frames, eliminating external fragmentation but allowing internal fragmentation within the last page of an allocation. Segmentation divides memory into variable-sized, logically meaningful units (code, stack, heap), which maps more naturally to a program's structure but reintroduces external fragmentation. Most modern systems (x86-64 in practice) use paging as the primary mechanism, with segmentation mostly vestigial.",
  },
  {
    id: "iq-13",
    category: "Memory Management",
    question: "Walk through LRU vs FIFO vs Optimal page replacement.",
    answer:
      "FIFO evicts the oldest-loaded page regardless of usage, which is simple but can suffer Belady's anomaly (more frames causing more faults). LRU evicts the page unused for the longest time, approximating future behavior via past behavior — it performs well in practice but is expensive to implement exactly (needs hardware or approximation like the clock/second-chance algorithm). Optimal evicts the page that won't be used for the longest time in the future — it's provably the best possible, but requires future knowledge, so it's only usable as a theoretical benchmark.",
  },
  {
    id: "iq-14",
    category: "Memory Management",
    question: "What does mmap() actually do, and why would you use it over read()?",
    answer:
      "mmap() maps a file (or anonymous memory) directly into a process's virtual address space, so file access becomes ordinary memory access — the kernel populates pages on demand via page faults, and dirty pages are written back lazily. It avoids the extra copy from kernel buffer to user buffer that read() requires, and lets multiple processes share the same physical pages when mapping the same file, at the cost of more complex error handling (a bad access becomes a SIGSEGV/SIGBUS rather than a clean error return).",
  },
  {
    id: "iq-15",
    category: "I/O & Files",
    question: "What is DMA and why does it matter for I/O performance?",
    answer:
      "Direct Memory Access lets a device controller transfer data directly to/from main memory without the CPU copying each byte — the CPU just programs the transfer (source, destination, length) and is interrupted only on completion. Without DMA, the CPU would be tied up doing programmed I/O byte-by-byte, which is disastrous for throughput on anything beyond the slowest devices.",
  },
  {
    id: "iq-16",
    category: "I/O & Files",
    question: "What's the difference between a hard link and a symbolic link?",
    answer:
      "A hard link is a second directory entry pointing to the same inode — the underlying file data — so it has no concept of a 'target' and survives the original name being deleted (the inode is only freed once its link count hits zero). A symbolic link is a separate file containing a path string to another file; if the target is deleted or moved, the symlink breaks (dangling reference).",
  },
  {
    id: "iq-17",
    category: "Virtualization",
    question: "What's the difference between a type 1 and type 2 hypervisor?",
    answer:
      "A type 1 (bare-metal) hypervisor runs directly on hardware and hosts guest OSes on top of it (e.g. VMware ESXi, Xen) — used in production/server virtualization for near-native performance. A type 2 (hosted) hypervisor runs as an application on top of a conventional host OS (e.g. VirtualBox, VMware Workstation), which is simpler to set up but adds an extra layer of overhead.",
  },
  {
    id: "iq-18",
    category: "Virtualization",
    question: "How does a container differ from a virtual machine?",
    answer:
      "A VM virtualizes hardware and runs a full separate guest kernel per instance, giving strong isolation at the cost of overhead per VM. A container shares the host kernel and uses OS-level isolation primitives (namespaces for isolated views of process IDs/network/mounts, cgroups for resource limits) — far lighter weight, but with a larger shared attack surface since all containers use one kernel.",
  },
  {
    id: "iq-19",
    category: "Security",
    question: "What is the principle of least privilege, and how does an OS enforce it?",
    answer:
      "It states that any process or user should have only the minimum permissions necessary to perform its function. OSes enforce it via mechanisms like user/group permission bits, access control lists, capability systems, and privilege rings (kernel vs user mode) — so a compromised low-privilege process can't directly access resources or memory belonging to other users or the kernel.",
  },
  {
    id: "iq-20",
    category: "Security",
    question: "What is a buffer overflow, and how do modern OSes mitigate it?",
    answer:
      "A buffer overflow happens when a program writes past the end of an allocated buffer, potentially overwriting adjacent memory such as a return address on the stack — classically used to hijack control flow. Modern mitigations include stack canaries (detect overwritten return addresses before use), ASLR (randomize memory layout so attackers can't predict addresses), and DEP/NX (mark stack/heap memory non-executable so injected code can't run).",
  },
  {
    id: "iq-21",
    category: "Multiprocessing",
    question: "What is false sharing, and why does it hurt performance on multicore systems?",
    answer:
      "False sharing happens when two threads on different cores modify logically independent variables that happen to sit on the same cache line. Because cache coherence protocols invalidate the whole line on a write, the cores end up ping-ponging that cache line back and forth even though they aren't actually sharing data — silently destroying multicore scalability. The fix is padding/aligning hot variables to separate cache lines.",
  },
];

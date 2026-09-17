import { XP_REWARDS } from "@/lib/gamification/xpEngine";
import type { Unit } from "../schema";

export const unit1Introduction: Unit = {
  slug: "unit-1-introduction",
  order: 1,
  title: "Introduction & System Structure",
  shortTitle: "Intro & Structure",
  description:
    "The landscape of operating system types, the kernel architectures that structure them internally, and how user programs cross into the kernel through system calls and the Windows API.",
  colorAccent: "cyan",
  status: "available",
  lessons: [
    {
      slug: "os-types-and-kernel-structures",
      title: "Types of Operating Systems & Kernel Structures",
      summary: "Tour the OS family tree, then explore how monolithic, layered, and microkernel designs route a system call.",
      concept: {
        body: "Operating systems exist along a spectrum shaped by the hardware and workload they serve: mainframe OSes optimize for massive batch and transaction throughput; server OSes serve many networked clients concurrently; personal computer OSes balance usability with support for varied hardware; smartphone OSes optimize for battery life, touch input, and sandboxed apps; embedded and IoT OSes run with tiny memory footprints on dedicated hardware; real-time OSes guarantee bounded response times for time-critical tasks; and smart card OSes run in a few kilobytes of memory with a single dedicated function. Internally, every OS kernel is organized around one of a few structural philosophies. A monolithic kernel places all OS services — scheduling, file systems, device drivers, IPC — in one privileged address space, favoring speed over isolation. A layered OS stacks services in strictly ordered layers, where each layer only calls the layer directly beneath it, trading some performance for verifiability. A microkernel keeps only the bare essentials (IPC, scheduling, minimal memory management) in kernel mode and pushes file systems, drivers, and other services into isolated user-space servers reached via message passing, trading raw speed for fault isolation. An exokernel goes further still, exposing hardware resources nearly directly to applications through a minimal set of low-level primitives, letting library operating systems in user space implement abstractions like files or virtual memory however they choose.",
        keyPoints: [
          "OS categories (mainframe, server, PC, smartphone, embedded/IoT, real-time, smart card) trade off throughput, footprint, latency guarantees, and isolation differently.",
          "A monolithic kernel runs all services in one address space — fast, but a single driver bug can crash the whole system.",
          "A layered kernel restricts each layer to calling only the layer directly below it, improving verifiability at the cost of call overhead.",
          "A microkernel keeps the kernel minimal (IPC, scheduling, basic memory) and runs drivers/file systems as user-space servers reached by message passing.",
          "An exokernel exposes hardware almost directly to applications, letting library OSes in user space define their own abstractions.",
        ],
      },
      visualization: { component: "intro/os-structures" },
      quiz: {
        questions: [
          {
            id: "os1-q1",
            question: "Why is a microkernel generally considered more fault-tolerant than a monolithic kernel?",
            options: [
              "It runs faster than a monolithic kernel",
              "Most services run as isolated user-space processes, so a crash in one doesn't take down the kernel",
              "It has no kernel mode at all",
              "It only supports a single application at a time",
            ],
            correctIndex: 1,
            explanation:
              "Because file systems, drivers, and other services run as separate user-space servers under a microkernel, a crash in one of them doesn't corrupt the kernel's own memory or bring down the whole system.",
          },
          {
            id: "os1-q2",
            question: "In a layered operating system, how may a given layer communicate with other layers?",
            options: [
              "It may call any layer above or below it directly",
              "It may only call the layer immediately below it",
              "It may only call the top-most user-facing layer",
              "Layers communicate only through hardware interrupts",
            ],
            correctIndex: 1,
            explanation:
              "The defining rule of a layered design is that each layer is built only on the services of the layer directly beneath it, which keeps the dependency structure strictly ordered and easier to verify.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.quizPass,
      estimatedMinutes: 10,
    },
    {
      slug: "system-calls",
      title: "System Calls",
      summary: "Trace fork(), read(), and open() from user mode, through the trap, and back.",
      concept: {
        body: "A system call is the programming interface through which a user process requests a service from the kernel — creating a process, reading a file, allocating memory — since user mode code cannot touch hardware or privileged kernel data structures directly. Invoking a syscall generally happens in four stages: the user process calls a small wrapper function (usually in the C standard library); the wrapper places a system call number and arguments into registers and executes a trap instruction (a deliberate software interrupt) that switches the CPU from user mode into kernel mode; the kernel's syscall dispatch table looks up and runs the appropriate handler, validating arguments and performing the privileged work; and finally a return-from-trap instruction restores user mode and hands control back to the calling process with a result or error code. System calls are typically grouped by purpose: process management (fork, exec, exit, wait), file management (open, read, write, close), and directory/file-system management (mkdir, unlink, stat). Because the trap/return sequence has real overhead, well-designed programs batch or minimize syscalls on hot paths.",
        keyPoints: [
          "A system call is the only sanctioned way for a user-mode process to request privileged kernel services.",
          "The general sequence is: user-mode call to a library wrapper, trap instruction switching to kernel mode, kernel handler execution, return-from-trap back to user mode.",
          "The trap instruction is a deliberate, synchronous software interrupt — distinct from an asynchronous hardware interrupt.",
          "Syscalls are commonly grouped into process management (fork, exec, wait), file management (open, read, write, close), and directory/file-system management (mkdir, stat, unlink).",
          "Because each syscall incurs a mode-switch cost, performance-sensitive code minimizes the number of syscalls on its hot path.",
        ],
      },
      visualization: { component: "intro/syscall-trace" },
      quiz: {
        questions: [
          {
            id: "sc-q1",
            question: "What mechanism actually switches the CPU from user mode into kernel mode during a system call?",
            options: [
              "A regular function call",
              "A trap (software interrupt) instruction",
              "A hardware timer interrupt",
              "The process scheduler",
            ],
            correctIndex: 1,
            explanation:
              "The library wrapper executes a trap instruction — a synchronous, deliberately triggered software interrupt — which is what switches the processor into kernel mode to run the syscall handler.",
          },
          {
            id: "sc-q2",
            question: "Which of these is a file-management system call rather than a process-management one?",
            options: ["fork()", "exec()", "read()", "wait()"],
            correctIndex: 2,
            explanation:
              "read() operates on an already-open file descriptor and belongs to the file-management group; fork(), exec(), and wait() all manage process creation, replacement, and lifecycle.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.quizPass,
      estimatedMinutes: 10,
    },
    {
      slug: "windows-api-and-posix",
      title: "The Windows API & POSIX Equivalents",
      summary: "Match Win32 API calls to their POSIX counterparts and see why the mapping isn't always 1:1.",
      concept: {
        body: "Where UNIX-family systems expose kernel services through direct system calls (many of them standardized by POSIX), Windows exposes an application-level interface called the Win32 API (part of the broader Windows API), implemented as a set of DLLs (kernel32.dll, user32.dll, advapi32.dll, and others) that sit atop the actual, undocumented Windows native API and NT kernel. Application code links against the Win32 API rather than calling the kernel directly, which gives Microsoft freedom to change the underlying kernel implementation across releases without breaking applications. Many Win32 calls map reasonably closely to POSIX equivalents — CreateProcess() to fork()+exec(), CreateFile()/ReadFile()/WriteFile() to open()/read()/write(), CreateThread() to pthread_create(), VirtualAlloc() to mmap() — but the mapping is rarely exact: CreateProcess() creates a new process running a specified program directly in one call rather than the fork-then-exec two-step, and Windows handles are unified kernel objects (used for files, processes, threads, mutexes, and more) referenced by opaque HANDLE values, rather than the small-integer file descriptors POSIX uses just for files and sockets. Layers like the Windows Subsystem for Linux (WSL) and libraries such as Cygwin exist specifically to translate POSIX-style calls into their Windows Native API/Win32 equivalents.",
        keyPoints: [
          "Windows applications call the Win32 API (a DLL-based user-mode layer), not the NT kernel's native API, directly.",
          "This indirection lets Microsoft change the underlying kernel across releases without breaking existing applications.",
          "CreateProcess() launches a program in one call, unlike POSIX's two-step fork() (duplicate) then exec() (replace image).",
          "Windows HANDLEs are unified, opaque references to many kernel object types (files, processes, mutexes); POSIX file descriptors are small integers scoped mainly to files and sockets.",
          "Compatibility layers like WSL and Cygwin translate POSIX-style calls into Windows API equivalents so UNIX software can run largely unmodified.",
        ],
      },
      quiz: {
        questions: [
          {
            id: "wa-q1",
            question: "Why do Windows applications call the Win32 API instead of the NT kernel's native API directly?",
            options: [
              "The native API doesn't support system calls",
              "It lets Microsoft change the underlying kernel implementation without breaking applications built against the stable Win32 layer",
              "Win32 calls run faster than native API calls",
              "POSIX requires it",
            ],
            correctIndex: 1,
            explanation:
              "The Win32 API acts as a stable public contract; because it's implemented on top of the native NT API, Microsoft can revise internal kernel behavior across releases as long as the Win32 surface stays consistent.",
          },
          {
            id: "wa-q2",
            question: "What's the key difference between Windows's CreateProcess() and POSIX's fork()+exec() pair?",
            options: [
              "CreateProcess() cannot pass command-line arguments",
              "fork()+exec() only works on multiprocessor systems",
              "CreateProcess() launches a new program directly in one call, while fork() first duplicates the calling process and exec() then replaces its image",
              "There is no functional difference between them",
            ],
            correctIndex: 2,
            explanation:
              "POSIX splits process creation into duplicating the caller (fork()) and then replacing the child's memory image with a new program (exec()), while Windows's CreateProcess() combines both steps into a single call.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.quizPerfect,
      estimatedMinutes: 9,
    },
  ],
};

import { XP_REWARDS } from "@/lib/gamification/xpEngine";
import type { Unit } from "../schema";

export const unit5VirtualizationSecurity: Unit = {
  slug: "unit-5-virtualization-security",
  order: 5,
  title: "Virtualization, Multiprocessing Systems, Security and Case Studies",
  shortTitle: "Virtualization & Security",
  description:
    "Hypervisor architectures and memory virtualization, multiprocessor and multicomputer systems, OS security fundamentals and formal access models, and a case-study comparison of Windows, Linux, and UNIX.",
  colorAccent: "rose",
  status: "available",
  lessons: [
    {
      slug: "virtualization-fundamentals",
      title: "Virtualization Fundamentals",
      summary: "See how a hypervisor slots between hardware and guest OSes — bare-metal or hosted.",
      concept: {
        body: "Virtualization lets a single physical machine run multiple isolated operating system instances by introducing a hypervisor (virtual machine monitor) that multiplexes hardware among guests. For a CPU architecture to be efficiently virtualizable, every instruction that could reveal or change the machine's real configuration ('sensitive' instructions) must trap into the hypervisor when executed in unprivileged mode — Popek and Goldberg's classic virtualization requirements. Hypervisors come in two flavors: Type 1 (bare-metal) runs directly on hardware with guests on top, giving near-native performance and strong isolation, while Type 2 (hosted) runs as an application on a conventional host OS, trading some performance for easy installation. Memory virtualization adds a second layer of address translation — guest virtual to guest physical to host physical — typically using shadow page tables or hardware support like Intel EPT/AMD NPT.",
        keyPoints: [
          "Popek and Goldberg's requirements: sensitive instructions executed by a guest must trap to the hypervisor so it stays in control of real hardware.",
          "Type 1 (bare-metal) hypervisors run directly on hardware (e.g. VMware ESXi, Xen, Hyper-V) — used in data centers for performance and isolation.",
          "Type 2 (hosted) hypervisors run atop a host OS (e.g. VirtualBox, VMware Workstation) — easier to install, but with an extra software layer between guest and hardware.",
          "Memory virtualization needs two-level address translation (guest virtual → guest physical → host physical), accelerated by shadow page tables or hardware extensions like EPT/NPT.",
          "Full virtualization emulates hardware faithfully so unmodified guest OSes run unchanged; paravirtualization modifies the guest to cooperate with the hypervisor for better performance.",
        ],
      },
      visualization: { component: "virt/hypervisor-types" },
      quiz: {
        questions: [
          {
            id: "vf-q1",
            question: "What must happen when a guest OS executes a sensitive instruction under a hypervisor, per Popek and Goldberg's requirements?",
            options: [
              "It must execute silently with no hypervisor involvement",
              "It must trap into the hypervisor so it can maintain control of real hardware",
              "It must be rejected and the guest OS crashes",
              "It must be logged but otherwise ignored",
            ],
            correctIndex: 1,
            explanation:
              "Efficient virtualization requires that every sensitive instruction traps to the hypervisor, letting it intercept and safely emulate the effect instead of letting the guest touch real hardware state directly.",
          },
          {
            id: "vf-q2",
            question: "Which best distinguishes a Type 1 hypervisor from a Type 2 hypervisor?",
            options: [
              "Type 1 supports more guest OSes than Type 2",
              "Type 1 runs directly on hardware; Type 2 runs as an application on top of a host OS",
              "Type 1 is always slower because it lacks a host OS",
              "Type 2 cannot run more than one guest at a time",
            ],
            correctIndex: 1,
            explanation:
              "Type 1 (bare-metal) hypervisors sit directly on hardware, while Type 2 (hosted) hypervisors run as a process managed by a conventional host operating system.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.quizPass,
      estimatedMinutes: 10,
    },
    {
      slug: "multiprocessor-systems",
      title: "Multiprocessor & Multicomputer Systems",
      summary: "Compare master-slave and symmetric multiprocessing, and how multicomputers coordinate over RPC.",
      concept: {
        body: "A multiprocessor system packs two or more CPUs sharing memory and I/O within one machine, giving increased throughput, economy of scale, and fault tolerance through redundancy. The operating system can be organized as master-slave, where one designated CPU runs the OS and controls the others (simple, but the master can bottleneck and is a single point of failure), or as symmetric multiprocessing (SMP), where every CPU runs a full copy of the kernel and shares scheduling and I/O duties, protected by fine-grained locks so multiple CPUs can execute kernel code simultaneously. Synchronization across cores must account for cache coherence and true parallel execution — not just interleaving on one core — so spinlocks (busy-waiting locks cheap to acquire on multiprocessors) are common in SMP kernels. Scheduling across cores adds concerns like processor affinity (keeping a thread on the same CPU to reuse its cache) and load balancing. A multicomputer, by contrast, is a collection of independent machines each with private memory, connected by a network and coordinating via message passing — commonly through Remote Procedure Calls (RPC), which make a network call look syntactically like a local procedure call to the programmer.",
        keyPoints: [
          "Multiprocessors share memory and I/O among multiple CPUs in one system; multicomputers are independent machines with private memory, connected by a network.",
          "Master-slave multiprocessor OS design: one CPU runs the kernel and controls the rest — simple but a bottleneck and single point of failure.",
          "Symmetric multiprocessing (SMP): every CPU runs the kernel and shares scheduling/I/O duties, coordinated with fine-grained kernel locks.",
          "Multiprocessor scheduling adds processor affinity (favor the CPU whose cache already holds a thread's data) and load balancing across cores.",
          "Multicomputers coordinate via message passing; Remote Procedure Call (RPC) hides the network behind a familiar local-call-like interface.",
        ],
      },
      visualization: { component: "virt/hypervisor-types" },
      quiz: {
        questions: [
          {
            id: "mp-q1",
            question: "What is a key drawback of the master-slave multiprocessor OS organization?",
            options: [
              "It cannot support more than two CPUs",
              "The master CPU is a bottleneck and a single point of failure",
              "It requires every CPU to run its own separate kernel",
              "It cannot run any user processes",
            ],
            correctIndex: 1,
            explanation:
              "Because only the master CPU runs the OS and makes all systemwide decisions, it becomes a serialization bottleneck, and if it fails the whole system fails.",
          },
          {
            id: "mp-q2",
            question: "What does Remote Procedure Call (RPC) primarily provide in a multicomputer system?",
            options: [
              "Shared physical memory between machines",
              "A way to make a network call look like an ordinary local procedure call",
              "A hardware cache-coherence protocol",
              "A replacement for process scheduling",
            ],
            correctIndex: 1,
            explanation:
              "RPC's purpose is transparency: it packages a network request/response as a familiar procedure call so distributed programs can be written much like local ones.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.quizPass,
      estimatedMinutes: 11,
    },
    {
      slug: "os-security-fundamentals",
      title: "OS Security Fundamentals",
      summary: "Explore how the access matrix model controls which subjects may touch which resources.",
      concept: {
        body: "Operating system security centers on controlling access to resources: deciding which subjects (users, processes) may perform which operations on which objects (files, devices, memory segments). The access matrix model formalizes this as a matrix with one row per subject and one column per object; each cell holds the set of rights (e.g. read, write, execute, own) that subject has over that object. In practice the matrix is sparse, so systems implement it either by column — an Access Control List (ACL) stored with each object, listing which subjects may do what — or by row — a capability list stored with each subject, listing which objects it may access and how. A formal model of a secure system defines rules for how the access matrix may change over time (e.g. the Harrison-Ruzzo-Ullman model) and proves properties like whether a given right can ever leak to an unauthorized subject. Real systems layer additional mechanisms on top of the raw matrix: authentication to establish subject identity, a reference monitor that checks every access request against the matrix, and audit logging for accountability.",
        keyPoints: [
          "Access control means deciding which subjects may perform which operations on which objects — the core of OS security.",
          "The access matrix model represents this as subjects (rows) × objects (columns), with each cell holding a set of granted rights.",
          "An Access Control List (ACL) stores the matrix by column (per object); a capability list stores it by row (per subject).",
          "Formal models like Harrison-Ruzzo-Ullman study how the matrix may legally change over time and whether rights can leak to unauthorized subjects.",
          "A reference monitor enforces the matrix at runtime, checking every access attempt before granting it, and logging for audit.",
        ],
      },
      visualization: { component: "virt/access-control-matrix" },
      quiz: {
        questions: [
          {
            id: "sec-q1",
            question: "In the access matrix model, what does a cell at row 'Bob' and column 'File B' represent?",
            options: [
              "The amount of disk space File B occupies",
              "The set of rights Bob holds over File B",
              "Whether File B is currently open",
              "The owner of the operating system",
            ],
            correctIndex: 1,
            explanation:
              "Each cell in the access matrix records exactly the rights (such as read, write, execute) that the row's subject has been granted over the column's object.",
          },
          {
            id: "sec-q2",
            question: "What is the key difference between an Access Control List (ACL) and a capability list?",
            options: [
              "An ACL is stored per object (by column); a capability list is stored per subject (by row)",
              "A capability list only works for read access",
              "An ACL requires no authentication",
              "They are two names for exactly the same data structure with no difference",
            ],
            correctIndex: 0,
            explanation:
              "Both are ways of storing the (typically sparse) access matrix efficiently — an ACL keeps each object's column, while a capability list keeps each subject's row.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.quizPerfect,
      estimatedMinutes: 12,
    },
    {
      slug: "case-studies-windows-linux-unix",
      title: "Case Studies: Windows 11, Linux & UNIX",
      summary: "Contrast three real-world kernels on architecture, scheduling, and security model.",
      concept: {
        body: "Windows 11 uses a hybrid kernel: a core NT Executive plus a small microkernel layer, with many drivers and subsystems running in kernel mode for performance while keeping some services isolated. Its scheduler is priority-based and preemptive with 32 priority levels grouped into real-time and variable classes, and dynamic priority boosting to keep the UI responsive. Security relies on Access Control Lists attached to every securable object, mandatory integrity levels, and User Account Control (UAC) to limit standard processes to least privilege. Linux uses a monolithic kernel where core services (scheduler, memory manager, file systems, drivers) run together in kernel space for speed, though loadable kernel modules add flexibility without a reboot. Its Completely Fair Scheduler (CFS) approximates ideal fair sharing of CPU time using a red-black tree keyed by virtual runtime, alongside real-time scheduling classes. Security is layered: traditional user/group/other permission bits, POSIX capabilities that split root's power into fine-grained privileges, and mandatory access control frameworks like SELinux or AppArmor. UNIX (and its direct descendants) pioneered much of this: a monolithic-then-modular kernel design, the hierarchical file system and process model Linux inherited, permission bits (rwx for owner/group/other), and the setuid mechanism — ideas that both Windows and Linux still echo or deliberately depart from today.",
        keyPoints: [
          "Windows 11: hybrid kernel (NT Executive + microkernel-influenced layer), priority-based preemptive scheduler with dynamic boosting, ACL-based security plus UAC and integrity levels.",
          "Linux: monolithic kernel with loadable modules, Completely Fair Scheduler (CFS) using a red-black tree of virtual runtimes, layered security via permission bits, POSIX capabilities, and SELinux/AppArmor.",
          "UNIX established the hierarchical file system, process model, and rwx permission bits that both later systems build on or intentionally diverge from.",
          "All three separate mechanism (how access is enforced) from policy (what is allowed) — but differ sharply in how much runs in kernel space versus user space.",
          "Scheduling philosophy differs: Windows tunes for interactive responsiveness with priority boosts, Linux's CFS optimizes for proportional fairness across all runnable tasks.",
        ],
      },
      quiz: {
        questions: [
          {
            id: "cs-q1",
            question: "Which scheduling approach does Linux's Completely Fair Scheduler (CFS) use?",
            options: [
              "A fixed round-robin queue with no priorities",
              "A red-black tree keyed by each task's virtual runtime, approximating ideal fair CPU sharing",
              "A single FIFO queue processed in arrival order",
              "Strict master-slave scheduling across cores",
            ],
            correctIndex: 1,
            explanation:
              "CFS tracks each runnable task's virtual runtime in a red-black tree and always picks the task with the least virtual runtime next, approximating an idealized fair-share CPU.",
          },
          {
            id: "cs-q2",
            question: "What best describes Windows 11's kernel architecture compared to Linux's?",
            options: [
              "Windows uses a hybrid kernel (NT Executive plus microkernel-influenced components); Linux uses a monolithic kernel with loadable modules",
              "Both use identical microkernel designs",
              "Windows has no kernel mode at all",
              "Linux runs entirely in user space",
            ],
            correctIndex: 0,
            explanation:
              "Windows blends microkernel ideas with a large executive running in kernel mode (a 'hybrid' design), while Linux keeps core subsystems monolithically in the kernel but allows modules to be loaded dynamically.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.quizPass,
      estimatedMinutes: 9,
    },
  ],
};

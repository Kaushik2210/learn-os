import { XP_REWARDS } from "@/lib/gamification/xpEngine";
import type { Unit } from "../schema";

export const unit4MemoryFileIo: Unit = {
  slug: "unit-4-memory-file-io",
  order: 4,
  title: "Memory, File & I/O Management",
  shortTitle: "Memory & I/O",
  description:
    "Virtual memory, paging, page replacement algorithms, file systems, and the hardware principles behind I/O.",
  colorAccent: "amber",
  status: "available",
  lessons: [
    {
      slug: "address-spaces-virtual-memory",
      title: "Address Spaces & Virtual Memory",
      summary: "Why every process gets its own private illusion of memory.",
      concept: {
        body: "The simplest way to run a program is to give it direct, unmediated access to physical memory — 'no abstraction.' That approach is fast but fragile: a bug in one program can overwrite another program's memory or even the OS itself, and running more than one program at a time becomes unsafe. Virtual memory solves this by giving each process its own address space — a private range of addresses from 0 up to some maximum — that the hardware and OS transparently translate to real physical memory locations. A process never sees another process's addresses, and the OS can relocate, swap out, or lazily allocate physical memory behind the scenes without the program ever knowing.",
        keyPoints: [
          "'No abstraction' (direct physical addressing) is simple and fast, but offers no isolation between programs.",
          "Virtual memory gives each process a private, contiguous-looking address space, independent of where its data actually lives in physical RAM.",
          "The CPU's memory management unit (MMU) translates every virtual address to a physical one at run time, transparently to the program.",
          "Isolation via virtual memory is what makes multiprogramming safe — one process cannot read or corrupt another's memory by accident.",
          "Virtual memory also enables using more memory than physically exists, by keeping only actively used pages resident and the rest on disk.",
        ],
      },
      visualization: { component: "mem/address-translation" },
      quiz: {
        questions: [
          {
            id: "avm-q1",
            question: "What is the main problem with giving programs direct, unmediated access to physical memory?",
            options: [
              "It is too slow for modern CPUs",
              "It provides no isolation — one program can corrupt another's memory or the OS",
              "It uses too much disk space",
              "It prevents multiprogramming entirely",
            ],
            correctIndex: 1,
            explanation:
              "Direct physical addressing offers no protection boundary between processes, so any bug or malicious code can overwrite memory belonging to another program.",
          },
          {
            id: "avm-q2",
            question: "What hardware component performs virtual-to-physical address translation on every memory access?",
            options: [
              "The disk controller",
              "The memory management unit (MMU)",
              "The Level 1 cache",
              "The interrupt controller",
            ],
            correctIndex: 1,
            explanation: "The MMU sits between the CPU and physical memory, translating every virtual address transparently.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.quizPass,
      estimatedMinutes: 9,
    },
    {
      slug: "paging-page-tables-tlb",
      title: "Paging, Page Tables & the TLB",
      summary: "Translate a virtual address into a physical one, entry by entry.",
      concept: {
        body: "Paging divides both virtual and physical memory into fixed-size chunks — pages and frames. A virtual address splits into a page number and an offset within that page; the page number indexes into a page table to find which physical frame holds the data, and the offset stays unchanged. Because a full page table for a large address space would itself be huge, real systems use multi-level (hierarchical) page tables, where only the branches actually in use need to be allocated. Walking the page table on every memory access would be far too slow, so the MMU caches recent translations in a Translation Lookaside Buffer (TLB) — a small, fast, fully-associative cache. A TLB hit skips the page-table walk entirely; a TLB miss forces the hardware (or OS, on some architectures) to walk the table and refill the TLB.",
        keyPoints: [
          "A virtual address splits into a page number (looked up) and an offset (passed through unchanged).",
          "A page table entry maps a page number to a physical frame number, and also stores bits like valid, dirty, and protection.",
          "Multi-level page tables avoid allocating page-table space for huge unused regions of the address space.",
          "The TLB caches recent virtual-to-physical translations so most accesses skip the page-table walk entirely.",
          "A TLB miss is much cheaper than a page fault: it still requires walking the page table, but the page itself is already in memory.",
        ],
      },
      visualization: { component: "mem/address-translation" },
      quiz: {
        questions: [
          {
            id: "pg-q1",
            question: "In a paged virtual address, what happens to the offset portion during translation?",
            options: [
              "It is looked up in the page table",
              "It is discarded",
              "It passes through unchanged into the physical address",
              "It is XORed with the frame number",
            ],
            correctIndex: 2,
            explanation: "Only the page number is translated via the page table; the offset within the page is identical in both the virtual and physical address.",
          },
          {
            id: "pg-q2",
            question: "Why does the TLB matter for performance?",
            options: [
              "It stores the entire contents of physical memory",
              "It lets the CPU skip walking the page table for recently translated pages",
              "It replaces the need for page tables entirely",
              "It only speeds up disk I/O",
            ],
            correctIndex: 1,
            explanation: "The TLB is a cache of recent page-number-to-frame-number translations, so a TLB hit avoids the multi-level page-table walk.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.quizPerfect,
      estimatedMinutes: 11,
    },
    {
      slug: "page-replacement-algorithms",
      title: "Page Replacement Algorithms",
      summary: "Step through FIFO, LRU, Optimal, and Second Chance on the same reference string.",
      concept: {
        body: "When physical memory is full and a process references a page that isn't resident, the OS must choose a victim page to evict — this is page replacement. FIFO evicts whichever page was loaded longest ago, regardless of how recently it was used, which can perform surprisingly badly. LRU evicts the page referenced least recently, approximating the intuition that recently used pages are likely to be used again soon; it performs well but is expensive to implement exactly. Optimal (also called MIN or Belady's algorithm) evicts the page whose next use is farthest in the future — it requires knowing the future reference string, so it's used only as a theoretical best-case benchmark. Second Chance (the Clock algorithm) approximates LRU cheaply using a single reference bit per frame: a page with its bit set gets 'one more chance' before eviction, and the bit is cleared as the clock hand passes over it. A famous surprise, Belady's anomaly, is that FIFO can suffer more page faults with more frames allocated to it — a result stack algorithms like LRU and Optimal never exhibit.",
        keyPoints: [
          "FIFO evicts the oldest-loaded page; simple, but can be provably suboptimal — usage patterns don't factor in at all.",
          "LRU evicts the least-recently-referenced page; usually close to Optimal, but exact tracking needs hardware support.",
          "Optimal evicts the page used farthest in the future (or never again); unimplementable in practice, but a useful lower bound for comparison.",
          "Second Chance (Clock) approximates LRU cheaply with one reference bit per frame instead of a full recency ordering.",
          "Belady's anomaly: for FIFO specifically, adding more frames can increase the fault count instead of decreasing it.",
        ],
      },
      visualization: { component: "mem/page-replacement" },
      quiz: {
        questions: [
          {
            id: "pr-q1",
            question: "Which page replacement algorithm requires knowing the future reference string, making it unimplementable in practice?",
            options: ["FIFO", "LRU", "Optimal", "Second Chance"],
            correctIndex: 2,
            explanation: "Optimal (MIN) evicts whichever resident page will be used farthest in the future — impossible to know without seeing the whole reference string in advance.",
          },
          {
            id: "pr-q2",
            question: "Belady's anomaly refers to which surprising behavior?",
            options: [
              "LRU sometimes performing worse than FIFO",
              "FIFO's fault count increasing when more frames are added",
              "The TLB causing extra page faults",
              "Second Chance never evicting any pages",
            ],
            correctIndex: 1,
            explanation: "Belady's anomaly is the counterintuitive case where giving FIFO more physical frames results in more, not fewer, page faults on the same reference string.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.visualizationInteraction + XP_REWARDS.challengeComplete,
      estimatedMinutes: 15,
    },
    {
      slug: "files-directories-io-hardware",
      title: "Files, Directories & I/O Hardware",
      summary: "From file system layout to the device controllers that move bytes on and off disk.",
      concept: {
        body: "A file system organizes persistent storage into files (named byte streams) and directories (which map names to files or subdirectories, forming a hierarchy). Underneath, the file system tracks which disk blocks belong to which file — common schemes include contiguous allocation, linked allocation, and indexed allocation (e.g. inodes), each trading off fragmentation, seek cost, and random-access performance differently. A directory itself is usually just a special kind of file containing (name, metadata-pointer) entries. None of this matters without I/O hardware to move bytes: a device controller is dedicated hardware that manages a specific device (disk, network card, etc.), translating between the device's raw signals and a simple register interface the CPU can read and write. For a slow device, the CPU would waste enormous time babysitting every byte transfer, so Direct Memory Access (DMA) lets a controller move a whole block of data directly to or from main memory, interrupting the CPU only once the transfer completes — freeing the CPU to do other work during the transfer.",
        keyPoints: [
          "A file system maps a hierarchy of human-readable names (directories) onto raw disk blocks.",
          "Allocation strategies (contiguous, linked, indexed/inode-based) trade off fragmentation, seek time, and random access speed.",
          "A device controller exposes a device's raw hardware behavior as a small set of registers the CPU can read/write.",
          "Programmed I/O (CPU copies every byte) wastes CPU cycles; DMA lets the controller transfer whole blocks directly to/from memory.",
          "With DMA, the CPU issues the request, does other work, and is interrupted only once the block transfer completes.",
        ],
      },
      visualization: { component: "mem/address-translation" },
      quiz: {
        questions: [
          {
            id: "fio-q1",
            question: "What does a directory fundamentally contain, in most file systems?",
            options: [
              "A copy of every file's data",
              "Entries mapping names to files or subdirectories",
              "A list of free disk blocks",
              "The device controller's register map",
            ],
            correctIndex: 1,
            explanation: "A directory is essentially a table of (name, pointer/metadata) entries that lets human-readable names resolve to files or nested directories.",
          },
          {
            id: "fio-q2",
            question: "What is the main advantage of DMA over programmed I/O?",
            options: [
              "It eliminates the need for interrupts entirely",
              "It lets the controller transfer a whole block to/from memory without the CPU copying every byte",
              "It makes disks faster at the hardware level",
              "It removes the need for a file system",
            ],
            correctIndex: 1,
            explanation: "DMA offloads bulk data movement to the controller, freeing the CPU to run other work until a single completion interrupt arrives.",
          },
        ],
      },
      xpReward: XP_REWARDS.lessonConcept + XP_REWARDS.quizPass,
      estimatedMinutes: 10,
    },
  ],
};

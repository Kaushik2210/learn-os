import type { Unit } from "../schema";
import { unit3Synchronization } from "./unit-3-synchronization";

const unit1: Unit = {
  slug: "unit-1-introduction",
  order: 1,
  title: "Introduction & System Structure",
  shortTitle: "Intro & Structure",
  description: "OS types, kernel structures, system calls, and the Windows API.",
  colorAccent: "cyan",
  status: "coming-soon",
  lessons: [],
};

const unit2: Unit = {
  slug: "unit-2-processes-threads",
  order: 2,
  title: "Processes & Threads",
  shortTitle: "Processes & Threads",
  description: "Process lifecycle, thread models, and CPU scheduling strategies.",
  colorAccent: "emerald",
  status: "coming-soon",
  lessons: [],
};

const unit4: Unit = {
  slug: "unit-4-memory-file-io",
  order: 4,
  title: "Memory, File & I/O Management",
  shortTitle: "Memory & I/O",
  description: "Virtual memory, paging, page replacement algorithms, file systems, and I/O.",
  colorAccent: "amber",
  status: "coming-soon",
  lessons: [],
};

const unit5: Unit = {
  slug: "unit-5-virtualization-security",
  order: 5,
  title: "Virtualization, Multiprocessing & Security",
  shortTitle: "Virtualization & Security",
  description: "Hypervisors, multiprocessor/multicomputer systems, OS security, and case studies.",
  colorAccent: "rose",
  status: "coming-soon",
  lessons: [],
};

export const UNITS: Unit[] = [unit1, unit2, unit3Synchronization, unit4, unit5].sort(
  (a, b) => a.order - b.order,
);

export function getUnitBySlug(slug: string): Unit | undefined {
  return UNITS.find((unit) => unit.slug === slug);
}

export function getLessonBySlug(unitSlug: string, lessonSlug: string) {
  const unit = getUnitBySlug(unitSlug);
  return unit?.lessons.find((lesson) => lesson.slug === lessonSlug);
}

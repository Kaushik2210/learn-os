import type { Unit } from "../schema";
import { unit1Introduction } from "./unit-1-introduction";
import { unit2ProcessesThreads } from "./unit-2-processes-threads";
import { unit3Synchronization } from "./unit-3-synchronization";
import { unit4MemoryFileIo } from "./unit-4-memory-file-io";
import { unit5VirtualizationSecurity } from "./unit-5-virtualization-security";

export const UNITS: Unit[] = [
  unit1Introduction,
  unit2ProcessesThreads,
  unit3Synchronization,
  unit4MemoryFileIo,
  unit5VirtualizationSecurity,
].sort((a, b) => a.order - b.order);

export function getUnitBySlug(slug: string): Unit | undefined {
  return UNITS.find((unit) => unit.slug === slug);
}

export function getLessonBySlug(unitSlug: string, lessonSlug: string) {
  const unit = getUnitBySlug(unitSlug);
  return unit?.lessons.find((lesson) => lesson.slug === lessonSlug);
}

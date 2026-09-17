import type { ComponentType } from "react";
import { RaceCondition } from "./sync/RaceCondition";
import { ProducerConsumer } from "./sync/ProducerConsumer";
import { DeadlockDetection } from "./sync/DeadlockDetection";
import { BankersAlgorithm } from "./sync/BankersAlgorithm";
import { OsStructures } from "./intro/OsStructures";
import { SyscallTrace } from "./intro/SyscallTrace";
import { ProcessStates } from "./proc/ProcessStates";
import { CpuScheduler } from "./proc/CpuScheduler";
import { HypervisorTypes } from "./virt/HypervisorTypes";
import { AccessControlMatrix } from "./virt/AccessControlMatrix";
import { AddressTranslation } from "./mem/AddressTranslation";
import { PageReplacement } from "./mem/PageReplacement";

/**
 * Maps a Lesson's `visualization.component` string key to its React
 * component. New units register their visualizations here without any
 * other file needing to change.
 */
export const VISUALIZATION_REGISTRY: Record<string, ComponentType> = {
  "sync/race-condition": RaceCondition,
  "sync/producer-consumer": ProducerConsumer,
  "sync/deadlock-detection": DeadlockDetection,
  "sync/bankers-algorithm": BankersAlgorithm,
  "intro/os-structures": OsStructures,
  "intro/syscall-trace": SyscallTrace,
  "proc/process-states": ProcessStates,
  "proc/cpu-scheduler": CpuScheduler,
  "virt/hypervisor-types": HypervisorTypes,
  "virt/access-control-matrix": AccessControlMatrix,
  "mem/address-translation": AddressTranslation,
  "mem/page-replacement": PageReplacement,
};

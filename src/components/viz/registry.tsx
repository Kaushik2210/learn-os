import type { ComponentType } from "react";
import { RaceCondition } from "./sync/RaceCondition";
import { ProducerConsumer } from "./sync/ProducerConsumer";
import { DeadlockDetection } from "./sync/DeadlockDetection";
import { BankersAlgorithm } from "./sync/BankersAlgorithm";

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
};

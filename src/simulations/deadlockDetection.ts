/**
 * Resource-allocation graph cycle detection for single-instance resources.
 * Nodes are "P{n}" (process) or "R{n}" (resource). An edge P -> R means
 * "P is requesting R"; an edge R -> P means "R is allocated to P".
 * A cycle in this directed graph indicates deadlock (single-instance case).
 */
export interface GraphEdge {
  from: string;
  to: string;
}

export interface DeadlockResult {
  hasDeadlock: boolean;
  cycle: string[]; // node sequence forming the cycle, empty if none
}

export function detectDeadlock(edges: GraphEdge[]): DeadlockResult {
  const adjacency = new Map<string, string[]>();
  for (const edge of edges) {
    if (!adjacency.has(edge.from)) adjacency.set(edge.from, []);
    adjacency.get(edge.from)!.push(edge.to);
  }

  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;
  const color = new Map<string, number>();
  const parent = new Map<string, string>();

  const allNodes = new Set<string>();
  for (const e of edges) {
    allNodes.add(e.from);
    allNodes.add(e.to);
  }
  for (const node of allNodes) color.set(node, WHITE);

  let cycleResult: string[] = [];

  function dfs(node: string): boolean {
    color.set(node, GRAY);
    for (const neighbor of adjacency.get(node) ?? []) {
      if (color.get(neighbor) === WHITE) {
        parent.set(neighbor, node);
        if (dfs(neighbor)) return true;
      } else if (color.get(neighbor) === GRAY) {
        // Found a back edge -> reconstruct cycle from `node` back to `neighbor`
        const cycle: string[] = [neighbor];
        let cur = node;
        while (cur !== neighbor) {
          cycle.push(cur);
          cur = parent.get(cur)!;
        }
        cycle.push(neighbor);
        cycleResult = cycle.reverse();
        return true;
      }
    }
    color.set(node, BLACK);
    return false;
  }

  for (const node of allNodes) {
    if (color.get(node) === WHITE) {
      if (dfs(node)) {
        return { hasDeadlock: true, cycle: cycleResult };
      }
    }
  }

  return { hasDeadlock: false, cycle: [] };
}

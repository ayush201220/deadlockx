import type { GraphNode, GraphEdge } from './types'

export function detectDeadlock(nodes: GraphNode[], edges: GraphEdge[]): string[][] {
  // Build adjacency for process→resource (request) and resource→process (allocation)
  // Convert to process-wait-for graph: P1 waits for P2 if P1→R1 (request) and R1→P2 (allocation)
  const processIds = nodes.filter(n => n.type === 'process').map(n => n.id)
  const adj: Record<string, Set<string>> = {}
  processIds.forEach(p => { adj[p] = new Set() })

  edges.forEach(e => {
    if (e.type === 'request') {
      // P→R request: find who holds R (allocation edges R→P)
      const holders = edges
        .filter(a => a.type === 'allocation' && a.from === e.to)
        .map(a => a.to)
      holders.forEach(h => {
        if (h !== e.from && adj[e.from]) adj[e.from].add(h)
      })
    }
  })

  const cycles: string[][] = []
  const visited = new Set<string>()
  const recStack = new Set<string>()
  const path: string[] = []

  function dfs(node: string): boolean {
    visited.add(node)
    recStack.add(node)
    path.push(node)

    for (const neighbor of (adj[node] || [])) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor)) return true
      } else if (recStack.has(neighbor)) {
        // Extract cycle
        const cycleStart = path.indexOf(neighbor)
        const cycle = [...path.slice(cycleStart)]
        // Deduplicate cycles
        const cycleKey = [...cycle].sort().join(',')
        if (!cycles.some(c => [...c].sort().join(',') === cycleKey)) {
          cycles.push(cycle)
        }
        return true
      }
    }

    path.pop()
    recStack.delete(node)
    return false
  }

  for (const p of processIds) {
    if (!visited.has(p)) {
      path.length = 0
      dfs(p)
    }
  }

  return cycles
}

export function getDeadlockedNodes(cycles: string[][]): Set<string> {
  const set = new Set<string>()
  cycles.forEach(c => c.forEach(n => set.add(n)))
  return set
}

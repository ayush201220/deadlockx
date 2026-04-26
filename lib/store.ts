import { create } from 'zustand'
import type { GraphNode, GraphEdge, PreventionConfig } from './types'
import { detectDeadlock } from './deadlock'

interface AppStore {
  nodes: GraphNode[]
  edges: GraphEdge[]
  deadlockCycles: string[][]
  selectedNode: string | null
  connectMode: boolean
  connectFrom: string | null
  activeTab: 'graph' | 'banker' | 'prevention'

  addNode: (type: 'process' | 'resource') => void
  removeNode: (id: string) => void
  moveNode: (id: string, x: number, y: number) => void
  addEdge: (from: string, to: string, type: 'request' | 'allocation') => void
  removeEdge: (id: string) => void
  setSelectedNode: (id: string | null) => void
  setConnectMode: (v: boolean) => void
  setConnectFrom: (id: string | null) => void
  setActiveTab: (tab: 'graph' | 'banker' | 'prevention') => void
  runDetection: () => void
  resetGraph: () => void
  loadExample: () => void

  prevention: PreventionConfig
  togglePrevention: (key: keyof PreventionConfig) => void
}

const initialNodes: GraphNode[] = [
  { id: 'P1', type: 'process', label: 'P1', x: 160, y: 160 },
  { id: 'P2', type: 'process', label: 'P2', x: 160, y: 340 },
  { id: 'R1', type: 'resource', label: 'R1', x: 420, y: 160, instances: 1 },
  { id: 'R2', type: 'resource', label: 'R2', x: 420, y: 340, instances: 1 },
]

const initialEdges: GraphEdge[] = [
  { id: 'e1', from: 'P1', to: 'R1', type: 'request' },
  { id: 'e2', from: 'R2', to: 'P1', type: 'allocation' },
  { id: 'e3', from: 'P2', to: 'R2', type: 'request' },
  { id: 'e4', from: 'R1', to: 'P2', type: 'allocation' },
]

let nodeCounter = 3
let edgeCounter = 5

export const useStore = create<AppStore>((set, get) => ({
  nodes: initialNodes,
  edges: initialEdges,
  deadlockCycles: [],
  selectedNode: null,
  connectMode: false,
  connectFrom: null,
  activeTab: 'graph',
  prevention: {
    mutualExclusion: true,
    holdAndWait: true,
    noPreemption: true,
    circularWait: true,
  },

  addNode: (type) => {
    nodeCounter++
    const id = type === 'process' ? `P${nodeCounter}` : `R${nodeCounter}`
    const node: GraphNode = {
      id,
      label: id,
      type,
      x: 200 + Math.random() * 300,
      y: 100 + Math.random() * 300,
      instances: type === 'resource' ? 1 : undefined,
    }
    set(s => ({ nodes: [...s.nodes, node] }))
  },

  removeNode: (id) => {
    set(s => ({
      nodes: s.nodes.filter(n => n.id !== id),
      edges: s.edges.filter(e => e.from !== id && e.to !== id),
      selectedNode: s.selectedNode === id ? null : s.selectedNode,
    }))
    get().runDetection()
  },

  moveNode: (id, x, y) => {
    set(s => ({ nodes: s.nodes.map(n => n.id === id ? { ...n, x, y } : n) }))
  },

  addEdge: (from, to, type) => {
    edgeCounter++
    const edge: GraphEdge = { id: `e${edgeCounter}`, from, to, type }
    set(s => ({ edges: [...s.edges, edge] }))
    get().runDetection()
  },

  removeEdge: (id) => {
    set(s => ({ edges: s.edges.filter(e => e.id !== id) }))
    get().runDetection()
  },

  setSelectedNode: (id) => set({ selectedNode: id }),
  setConnectMode: (v) => set({ connectMode: v, connectFrom: null }),
  setConnectFrom: (id) => set({ connectFrom: id }),
  setActiveTab: (tab) => set({ activeTab: tab }),

  runDetection: () => {
    const { nodes, edges } = get()
    const cycles = detectDeadlock(nodes, edges)
    set({ deadlockCycles: cycles })
  },

  resetGraph: () => {
    set({ nodes: [], edges: [], deadlockCycles: [], selectedNode: null })
    nodeCounter = 0
    edgeCounter = 0
  },

  loadExample: () => {
    nodeCounter = 2
    edgeCounter = 4
    set({ nodes: initialNodes, edges: initialEdges })
    get().runDetection()
  },

  togglePrevention: (key) => {
    set(s => ({ prevention: { ...s.prevention, [key]: !s.prevention[key] } }))
  },
}))

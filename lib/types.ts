export type NodeType = 'process' | 'resource'

export interface GraphNode {
  id: string
  type: NodeType
  label: string
  x: number
  y: number
  instances?: number // for resources
}

export interface GraphEdge {
  id: string
  from: string
  to: string
  type: 'request' | 'allocation'
}

export interface GraphState {
  nodes: GraphNode[]
  edges: GraphEdge[]
  deadlockCycles: string[][]
}

// Banker's Algorithm types
export interface BankersInput {
  processes: string[]
  resources: string[]
  allocation: number[][]
  max: number[][]
  available: number[]
}

export interface BankersStep {
  step: number
  process: string
  need: number[]
  work: number[]
  canProceed: boolean
  finish: boolean[]
  sequence: string[]
}

export interface BankersResult {
  safe: boolean
  sequence: string[]
  steps: BankersStep[]
}

// Prevention
export interface PreventionConfig {
  mutualExclusion: boolean
  holdAndWait: boolean
  noPreemption: boolean
  circularWait: boolean
}

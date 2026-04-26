import type { BankersInput, BankersResult, BankersStep } from './types'

export function runBankersAlgorithm(input: BankersInput): BankersResult {
  const { processes, allocation, max, available } = input
  const n = processes.length
  const m = available.length

  // Compute need matrix
  const need: number[][] = allocation.map((row, i) =>
    row.map((val, j) => max[i][j] - val)
  )

  const work = [...available]
  const finish = new Array(n).fill(false)
  const sequence: string[] = []
  const steps: BankersStep[] = []

  let changed = true
  let stepNum = 0

  while (changed) {
    changed = false
    for (let i = 0; i < n; i++) {
      if (finish[i]) continue

      const canProceed = need[i].every((v, j) => v <= work[j])
      stepNum++

      steps.push({
        step: stepNum,
        process: processes[i],
        need: [...need[i]],
        work: [...work],
        canProceed,
        finish: [...finish],
        sequence: [...sequence],
      })

      if (canProceed) {
        // Release resources
        work.forEach((_, j) => { work[j] += allocation[i][j] })
        finish[i] = true
        sequence.push(processes[i])
        changed = true
      }
    }
  }

  const safe = finish.every(Boolean)
  return { safe, sequence, steps }
}

export function computeNeed(allocation: number[][], max: number[][]): number[][] {
  return allocation.map((row, i) => row.map((v, j) => max[i][j] - v))
}

export function createDefaultBankersInput(): BankersInput {
  return {
    processes: ['P0', 'P1', 'P2', 'P3', 'P4'],
    resources: ['A', 'B', 'C'],
    allocation: [
      [0, 1, 0],
      [2, 0, 0],
      [3, 0, 2],
      [2, 1, 1],
      [0, 0, 2],
    ],
    max: [
      [7, 5, 3],
      [3, 2, 2],
      [9, 0, 2],
      [2, 2, 2],
      [4, 3, 3],
    ],
    available: [3, 3, 2],
  }
}

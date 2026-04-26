'use client'
import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { runBankersAlgorithm, createDefaultBankersInput } from '@/lib/bankers'
import type { BankersInput, BankersResult } from '@/lib/types'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'

export default function BankersModule() {
  const [input, setInput] = useState<BankersInput>(createDefaultBankersInput())
  const [result, setResult] = useState<BankersResult | null>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [showSteps, setShowSteps] = useState(false)

  const run = useCallback(() => {
    const r = runBankersAlgorithm(input)
    setResult(r)
    setCurrentStep(0)
    setShowSteps(false)
  }, [input])

  const updateMatrix = (matrix: 'allocation' | 'max', i: number, j: number, val: string) => {
    const v = parseInt(val) || 0
    setInput(prev => {
      const next = { ...prev, [matrix]: prev[matrix].map((r, ri) => ri === i ? r.map((c, ci) => ci === j ? v : c) : r) }
      return next
    })
    setResult(null)
  }

  const updateAvailable = (j: number, val: string) => {
    const v = parseInt(val) || 0
    setInput(prev => ({ ...prev, available: prev.available.map((c, ci) => ci === j ? v : c) }))
    setResult(null)
  }

  const addProcess = () => {
    const pid = `P${input.processes.length}`
    setInput(prev => ({
      ...prev,
      processes: [...prev.processes, pid],
      allocation: [...prev.allocation, new Array(prev.resources.length).fill(0)],
      max: [...prev.max, new Array(prev.resources.length).fill(0)],
    }))
  }

  const removeProcess = (i: number) => {
    setInput(prev => ({
      ...prev,
      processes: prev.processes.filter((_, pi) => pi !== i),
      allocation: prev.allocation.filter((_, pi) => pi !== i),
      max: prev.max.filter((_, pi) => pi !== i),
    }))
  }

  return (
    <div className="space-y-4">
      {/* Available */}
      <div>
        <label className="text-xs font-mono text-dim uppercase tracking-wider block mb-2">Available Resources</label>
        <div className="flex gap-2 flex-wrap">
          {input.resources.map((r, j) => (
            <div key={j} className="flex flex-col items-center gap-1">
              <span className="text-xs font-mono text-warn">{r}</span>
              <input
                type="number" min={0}
                value={input.available[j]}
                onChange={e => updateAvailable(j, e.target.value)}
                className="w-12 bg-surface border border-border rounded text-center text-sm font-mono text-text p-1 focus:border-accent outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Matrix editor */}
      <div className="overflow-x-auto">
        <table className="text-xs font-mono w-full">
          <thead>
            <tr>
              <th className="text-left text-dim py-1 pr-2">Process</th>
              {input.resources.map(r => (
                <th key={`a-${r}`} className="text-center text-accent px-2 py-1">Alloc {r}</th>
              ))}
              {input.resources.map(r => (
                <th key={`m-${r}`} className="text-center text-warn px-2 py-1">Max {r}</th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {input.processes.map((p, i) => (
              <tr key={p} className="border-t border-border/30">
                <td className="text-text py-1.5 pr-2 font-bold">{p}</td>
                {input.resources.map((_, j) => (
                  <td key={j} className="px-1 py-1">
                    <input
                      type="number" min={0}
                      value={input.allocation[i][j]}
                      onChange={e => updateMatrix('allocation', i, j, e.target.value)}
                      className="w-12 bg-surface border border-border rounded text-center text-accent p-1 focus:border-accent outline-none"
                    />
                  </td>
                ))}
                {input.resources.map((_, j) => (
                  <td key={j} className="px-1 py-1">
                    <input
                      type="number" min={0}
                      value={input.max[i][j]}
                      onChange={e => updateMatrix('max', i, j, e.target.value)}
                      className="w-12 bg-surface border border-border rounded text-center text-warn p-1 focus:border-warn outline-none"
                    />
                  </td>
                ))}
                <td className="pl-2">
                  <button onClick={() => removeProcess(i)} className="text-muted hover:text-danger text-xs">×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex gap-2">
        <Button size="sm" variant="ghost" onClick={addProcess}>+ Process</Button>
        <Button size="sm" onClick={run} className="flex-1">▶ Run Banker's Algorithm</Button>
      </div>

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`rounded-xl border p-4 ${result.safe ? 'border-success/30 bg-success/5' : 'border-danger/30 bg-danger/5'}`}
          >
            <div className="flex items-center gap-3 mb-3">
              <Badge variant={result.safe ? 'success' : 'danger'} pulse={!result.safe}>
                {result.safe ? '✓ SAFE STATE' : '✗ UNSAFE STATE'}
              </Badge>
              {result.safe && (
                <span className="text-xs font-mono text-dim">
                  Sequence: {result.sequence.join(' → ')}
                </span>
              )}
            </div>

            {result.safe && (
              <div className="flex gap-1 flex-wrap mb-3">
                {result.sequence.map((p, i) => (
                  <motion.div
                    key={p}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-1"
                  >
                    <span className="px-2 py-0.5 bg-success/10 border border-success/30 rounded text-success text-xs font-mono">{p}</span>
                    {i < result.sequence.length - 1 && <span className="text-dim text-xs">→</span>}
                  </motion.div>
                ))}
              </div>
            )}

            <Button size="sm" variant="ghost" onClick={() => setShowSteps(!showSteps)}>
              {showSteps ? '▲' : '▼'} Step-by-step ({result.steps.length} steps)
            </Button>

            <AnimatePresence>
              {showSteps && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 space-y-2 overflow-hidden">
                  <div className="flex gap-2 mb-2">
                    <Button size="sm" variant="ghost" onClick={() => setCurrentStep(s => Math.max(0, s - 1))} disabled={currentStep === 0}>← Prev</Button>
                    <span className="text-xs font-mono text-dim flex-1 text-center self-center">
                      Step {currentStep + 1} / {result.steps.length}
                    </span>
                    <Button size="sm" variant="ghost" onClick={() => setCurrentStep(s => Math.min(result.steps.length - 1, s + 1))} disabled={currentStep === result.steps.length - 1}>Next →</Button>
                  </div>

                  {result.steps[currentStep] && (
                    <motion.div
                      key={currentStep}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="rounded-lg border border-border p-3 bg-surface space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <Badge variant={result.steps[currentStep].canProceed ? 'success' : 'muted'}>
                          {result.steps[currentStep].process}
                        </Badge>
                        <span className="text-xs font-mono text-dim">
                          {result.steps[currentStep].canProceed ? '✓ Can proceed' : '✗ Cannot proceed yet'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                        <div>
                          <span className="text-dim">Need: </span>
                          <span className="text-accent">[{result.steps[currentStep].need.join(', ')}]</span>
                        </div>
                        <div>
                          <span className="text-dim">Work: </span>
                          <span className="text-warn">[{result.steps[currentStep].work.join(', ')}]</span>
                        </div>
                      </div>
                      {result.steps[currentStep].sequence.length > 0 && (
                        <div className="text-xs font-mono text-dim">
                          Sequence so far: <span className="text-success">{result.steps[currentStep].sequence.join(' → ')}</span>
                        </div>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

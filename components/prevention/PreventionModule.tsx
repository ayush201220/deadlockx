'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/lib/store'
import type { PreventionConfig } from '@/lib/types'
import Badge from '@/components/ui/Badge'

const conditions: Array<{
  key: keyof PreventionConfig
  name: string
  desc: string
  prevention: string
  icon: string
}> = [
  {
    key: 'mutualExclusion',
    name: 'Mutual Exclusion',
    desc: 'Resources cannot be shared — only one process can use a resource at a time.',
    prevention: 'Make resources shareable (e.g., read-only files). Not always possible for resources like printers.',
    icon: '🔒',
  },
  {
    key: 'holdAndWait',
    name: 'Hold & Wait',
    desc: 'Processes hold allocated resources while waiting for additional ones.',
    prevention: 'Request all resources at once before execution. Or release all before requesting new ones.',
    icon: '🤝',
  },
  {
    key: 'noPreemption',
    name: 'No Preemption',
    desc: 'Resources cannot be forcibly taken from a process that holds them.',
    prevention: 'Allow OS to preempt resources. If a process cannot get all requested, release what it holds.',
    icon: '⛔',
  },
  {
    key: 'circularWait',
    name: 'Circular Wait',
    desc: 'A circular chain of processes each waiting for a resource held by the next.',
    prevention: 'Assign a total ordering to resources. Processes must request in increasing order only.',
    icon: '🔄',
  },
]

export default function PreventionModule() {
  const { prevention, togglePrevention, deadlockCycles } = useStore()

  const activeCount = Object.values(prevention).filter(Boolean).length
  const deadlockPossible = prevention.mutualExclusion && prevention.holdAndWait && prevention.noPreemption && prevention.circularWait

  return (
    <div className="space-y-4">
      {/* Status bar */}
      <div className="flex items-center gap-3">
        <Badge variant={deadlockPossible ? 'danger' : 'success'} pulse={deadlockPossible}>
          {deadlockPossible ? '⚠ All conditions active — deadlock possible' : `✓ Prevention active (${4 - activeCount} condition${4 - activeCount !== 1 ? 's' : ''} broken)`}
        </Badge>
      </div>

      <p className="text-xs font-mono text-dim">
        Coffman (1971): All 4 conditions must hold simultaneously for deadlock. Break any one to prevent it.
      </p>

      {/* Conditions */}
      <div className="space-y-3">
        {conditions.map(c => {
          const active = prevention[c.key]
          return (
            <motion.div
              key={c.key}
              layout
              className={`rounded-xl border p-4 transition-all duration-300 cursor-pointer
                ${active
                  ? 'border-danger/40 bg-danger/5'
                  : 'border-success/30 bg-success/5'}`}
              onClick={() => togglePrevention(c.key)}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl">{c.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-display text-text">{c.name}</span>
                    <Badge variant={active ? 'danger' : 'success'}>
                      {active ? 'ACTIVE' : 'PREVENTED'}
                    </Badge>
                  </div>
                  <p className="text-xs text-dim mb-2">{c.desc}</p>

                  <AnimatePresence>
                    {!active && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="text-xs font-mono text-success bg-success/10 border border-success/20 rounded-lg p-2">
                          <span className="text-success/60">Prevention: </span>{c.prevention}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Toggle indicator */}
                <div className={`w-10 h-5 rounded-full border transition-all duration-200 flex items-center
                  ${active ? 'bg-danger/20 border-danger/40' : 'bg-success/20 border-success/40'}`}>
                  <motion.div
                    className={`w-3 h-3 rounded-full mx-1 ${active ? 'bg-danger' : 'bg-success'}`}
                    animate={{ x: active ? 0 : 16 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Resource ordering visualization */}
      <div className="rounded-xl border border-border p-4">
        <p className="text-xs font-mono text-dim uppercase tracking-wider mb-3">Resource Ordering (Circular Wait Prevention)</p>
        <div className="flex items-center gap-2 flex-wrap">
          {['R1', 'R2', 'R3', 'R4'].map((r, i) => (
            <div key={r} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg border flex items-center justify-center text-xs font-mono
                ${prevention.circularWait ? 'border-success/40 text-success bg-success/10' : 'border-border text-dim'}`}>
                {r}
              </div>
              {i < 3 && <span className={`text-xs ${prevention.circularWait ? 'text-success' : 'text-dim'}`}>→</span>}
            </div>
          ))}
          {prevention.circularWait && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-success font-mono ml-2">
              ✓ ordered
            </motion.span>
          )}
        </div>
        <p className="text-xs text-dim mt-2">
          {prevention.circularWait
            ? 'Processes must request R1 before R2, R2 before R3, etc. Circular wait impossible.'
            : 'No ordering enforced — processes may request in any order, enabling circular wait.'}
        </p>
      </div>
    </div>
  )
}

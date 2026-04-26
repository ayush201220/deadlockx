'use client'
import { motion, AnimatePresence } from 'framer-motion'

interface EdgeTypeModalProps {
  open: boolean
  fromId: string
  toId: string
  fromType: 'process' | 'resource'
  toType: 'process' | 'resource'
  onSelect: (type: 'request' | 'allocation') => void
  onCancel: () => void
}

export default function EdgeTypeModal({ open, fromId, toId, fromType, toType, onSelect, onCancel }: EdgeTypeModalProps) {
  // Determine valid edge types based on node types
  const canRequest = fromType === 'process' && toType === 'resource'
  const canAllocate = fromType === 'resource' && toType === 'process'
  const invalid = !canRequest && !canAllocate

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center"
          onClick={onCancel}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-bg/80 backdrop-blur-sm" />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 10 }}
            className="relative glass rounded-2xl border border-border p-6 w-80 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="text-xs font-mono text-dim uppercase tracking-widest">Add Edge</span>
            </div>

            <h3 className="font-display text-text font-bold mb-1" style={{ fontFamily: 'Orbitron, monospace' }}>
              {fromId} → {toId}
            </h3>

            {invalid ? (
              <div className="mt-4 p-3 rounded-lg bg-danger/10 border border-danger/30">
                <p className="text-xs font-mono text-danger">
                  Invalid connection: edges must go Process→Resource (request) or Resource→Process (allocation).
                </p>
                <button
                  onClick={onCancel}
                  className="mt-3 w-full py-2 text-xs font-mono border border-border rounded-lg text-dim hover:text-text hover:border-accent/40 transition-all"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs text-dim font-mono mb-4">Choose the edge type:</p>
                <div className="space-y-3">
                  {canRequest && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onSelect('request')}
                      className="w-full p-3 rounded-xl border border-accent/30 bg-accent/10 text-left hover:border-accent hover:bg-accent/20 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <svg width="40" height="14">
                          <line x1="2" y1="7" x2="32" y2="7" stroke="#00d4ff" strokeWidth="1.5" strokeDasharray="5 3" />
                          <path d="M30,4 L38,7 L30,10 z" fill="#00d4ff" />
                        </svg>
                        <div>
                          <div className="text-sm font-mono text-accent font-bold">Request</div>
                          <div className="text-xs text-dim">{fromId} requests {toId}</div>
                        </div>
                      </div>
                    </motion.button>
                  )}
                  {canAllocate && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onSelect('allocation')}
                      className="w-full p-3 rounded-xl border border-warn/30 bg-warn/10 text-left hover:border-warn hover:bg-warn/20 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <svg width="40" height="14">
                          <line x1="2" y1="7" x2="32" y2="7" stroke="#ffaa00" strokeWidth="1.5" />
                          <path d="M30,4 L38,7 L30,10 z" fill="#ffaa00" />
                        </svg>
                        <div>
                          <div className="text-sm font-mono text-warn font-bold">Allocation</div>
                          <div className="text-xs text-dim">{fromId} allocated to {toId}</div>
                        </div>
                      </div>
                    </motion.button>
                  )}
                </div>
                <button
                  onClick={onCancel}
                  className="mt-3 w-full py-2 text-xs font-mono text-dim hover:text-text transition-colors"
                >
                  Cancel
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

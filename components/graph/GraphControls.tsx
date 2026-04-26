'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/lib/store'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'

export default function GraphControls() {
  const {
    nodes, edges, deadlockCycles,
    connectMode, connectFrom, selectedNode,
    setConnectMode, addNode, resetGraph, loadExample, runDetection,
    removeNode,
  } = useStore()

  const hasDeadlock = deadlockCycles.length > 0
  const selectedNodeData = nodes.find(n => n.id === selectedNode)

  return (
    <div className="space-y-4 text-sm">

      {/* ── Status ── */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant={hasDeadlock ? 'danger' : 'success'} pulse={hasDeadlock}>
            {hasDeadlock
              ? `⚠ ${deadlockCycles.length} deadlock cycle${deadlockCycles.length > 1 ? 's' : ''}`
              : '✓ No deadlock'}
          </Badge>
        </div>

        <AnimatePresence>
          {hasDeadlock && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="rounded-lg border border-danger/30 bg-danger/5 p-2.5 space-y-1.5">
                {deadlockCycles.map((cycle, i) => (
                  <div key={i} className="text-[11px] font-mono text-danger leading-relaxed">
                    <span className="text-danger/50">Cycle {i+1}: </span>
                    {cycle.join(' → ')} → {cycle[0]}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="border-t border-border/50" />

      {/* ── Add nodes ── */}
      <div>
        <p className="text-[11px] font-mono text-dim uppercase tracking-wider mb-2">Add Nodes</p>
        <div className="grid grid-cols-2 gap-2">
          <Button size="sm" variant="primary" onClick={() => addNode('process')}>
            ⬡ Process
          </Button>
          <Button size="sm" variant="ghost" onClick={() => addNode('resource')}>
            ⬟ Resource
          </Button>
        </div>
      </div>

      {/* ── Connect edges ── */}
      <div>
        <p className="text-[11px] font-mono text-dim uppercase tracking-wider mb-2">Connect Nodes</p>
        <Button
          size="sm"
          variant={connectMode ? 'success' : 'ghost'}
          onClick={() => setConnectMode(!connectMode)}
          className="w-full"
        >
          {connectMode
            ? connectFrom
              ? `← From: ${connectFrom} · click target`
              : '🔗 Click source node…'
            : '🔗 Enable Connect Mode'}
        </Button>
        {connectMode && (
          <p className="text-[10px] text-dim font-mono mt-1.5 leading-relaxed">
            P→R creates <span className="text-accent">request</span> · R→P creates <span className="text-warn">allocation</span>
          </p>
        )}
      </div>

      {/* ── Selected node ── */}
      <AnimatePresence>
        {selectedNodeData && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="border-t border-border/50 pt-4 space-y-2">
              <p className="text-[11px] font-mono text-dim uppercase tracking-wider">Selected Node</p>
              <div className="rounded-lg border border-border bg-surface/50 p-2.5 space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant={selectedNodeData.type === 'process' ? 'accent' : 'warn'}>
                    {selectedNodeData.id}
                  </Badge>
                  <span className="text-[11px] font-mono text-dim capitalize">{selectedNodeData.type}</span>
                </div>
                {selectedNodeData.type === 'resource' && (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-dim">Instances:</span>
                    <div className="flex gap-1">
                      {[1,2,3,4].map(n => (
                        <button key={n} className={`w-6 h-6 rounded text-[11px] font-mono border transition-all
                          ${(selectedNodeData.instances||1) === n
                            ? 'border-warn text-warn bg-warn/10'
                            : 'border-border text-dim hover:border-warn/40'}`}
                          onClick={() => useStore.setState(s => ({
                            nodes: s.nodes.map(nd => nd.id === selectedNodeData.id ? {...nd, instances: n} : nd)
                          }))}
                        >{n}</button>
                      ))}
                    </div>
                  </div>
                )}
                <Button size="sm" variant="danger" onClick={() => removeNode(selectedNodeData.id)} className="w-full">
                  × Remove {selectedNodeData.id}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Actions ── */}
      <div className="border-t border-border/50 pt-4 space-y-2">
        <p className="text-[11px] font-mono text-dim uppercase tracking-wider mb-2">Actions</p>
        <Button size="sm" variant="primary" onClick={runDetection} className="w-full">
          ⚡ Run Detection
        </Button>
        <Button size="sm" variant="ghost" onClick={loadExample} className="w-full">
          📋 Load Example (deadlock)
        </Button>
        <Button size="sm" variant="danger" onClick={resetGraph} className="w-full">
          ↺ Clear Graph
        </Button>
      </div>

      {/* ── Legend ── */}
      <div className="border-t border-border/50 pt-4">
        <p className="text-[11px] font-mono text-dim uppercase tracking-wider mb-3">Legend</p>
        <div className="space-y-2">
          <LegendRow shape="circle" color="#00d4ff" label="Process node" />
          <LegendRow shape="square" color="#ffaa00" label="Resource node" />
          <LegendRow line="dashed" color="#00d4ff" label="Request (P→R)" />
          <LegendRow line="solid"  color="#ffaa00" label="Allocation (R→P)" />
          <LegendRow line="anim"   color="#ff3366" label="Deadlock cycle" />
        </div>
      </div>
    </div>
  )
}

function LegendRow({ shape, line, color, label }: {
  shape?: 'circle' | 'square'; line?: 'solid' | 'dashed' | 'anim'; color: string; label: string
}) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width={28} height={18} className="shrink-0">
        {shape === 'circle' && <circle cx={9} cy={9} r={7} fill={`${color}22`} stroke={color} strokeWidth={1.5}/>}
        {shape === 'square' && <rect x={2} y={2} width={14} height={14} rx={3} fill={`${color}22`} stroke={color} strokeWidth={1.5}/>}
        {line === 'solid'  && <><line x1={2} y1={9} x2={26} y2={9} stroke={color} strokeWidth={1.5}/><path d="M21,6 L27,9 L21,12 z" fill={color}/></>}
        {line === 'dashed' && <><line x1={2} y1={9} x2={26} y2={9} stroke={color} strokeWidth={1.5} strokeDasharray="4 3"/><path d="M21,6 L27,9 L21,12 z" fill={color}/></>}
        {line === 'anim'   && <><line x1={2} y1={9} x2={26} y2={9} stroke={color} strokeWidth={2} strokeDasharray="5 3"><animate attributeName="stroke-dashoffset" from="0" to="-16" dur="0.5s" repeatCount="indefinite"/></line><path d="M21,6 L27,9 L21,12 z" fill={color}/></>}
      </svg>
      <span className="text-[11px] font-mono text-dim">{label}</span>
    </div>
  )
}

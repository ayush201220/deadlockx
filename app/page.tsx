'use client'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/lib/store'
import ResourceGraph from '@/components/graph/ResourceGraph'
import GraphControls from '@/components/graph/GraphControls'
import BankersModule from '@/components/banker/BankersModule'
import PreventionModule from '@/components/prevention/PreventionModule'
import Panel from '@/components/ui/Panel'
import Badge from '@/components/ui/Badge'
import StoreInitializer from '@/components/ui/StoreInitializer'
import { useState } from 'react'

const Graph3D = dynamic(() => import('@/components/graph/Graph3D'), { ssr: false })

const tabs = [
  { id: 'graph',      label: 'Resource Graph',       icon: '⬡', shortLabel: 'Graph'   },
  { id: 'banker',     label: "Banker's Algorithm",   icon: '◈', shortLabel: "Banker's" },
  { id: 'prevention', label: 'Prevention Simulator', icon: '⬟', shortLabel: 'Prevent' },
] as const

export default function Home() {
  const { activeTab, setActiveTab, deadlockCycles, nodes, edges, selectedNode } = useStore()
  const [show3D, setShow3D] = useState(false)
  const hasDeadlock = deadlockCycles.length > 0

  const selectedNodeData = nodes.find(n => n.id === selectedNode)

  return (
    <div className="min-h-screen bg-bg" style={{
      backgroundImage: 'linear-gradient(rgba(0,212,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.025) 1px,transparent 1px)',
      backgroundSize: '40px 40px',
    }}>
      <StoreInitializer />

      {/* ── Header ── */}
      <header className="border-b border-border glass sticky top-0 z-50">
        <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-accent/15 border border-accent/40 flex items-center justify-center">
                <span className="text-accent font-bold text-base" style={{fontFamily:'Orbitron,monospace'}}>D</span>
              </div>
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-accent border-2 border-bg animate-pulse" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-widest leading-none text-text" style={{fontFamily:'Orbitron,monospace'}}>
                DEADLOCK<span className="text-accent">X</span>
              </h1>
              <p className="text-[10px] text-dim font-mono mt-0.5 tracking-wider">OS DEADLOCK TOOLKIT</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            <AnimatePresence>
              {hasDeadlock && (
                <motion.div initial={{opacity:0,x:10}} animate={{opacity:1,x:0}} exit={{opacity:0,x:10}}>
                  <Badge variant="danger" pulse>
                    ⚠ {deadlockCycles.length} DEADLOCK{deadlockCycles.length>1?'S':''} DETECTED
                  </Badge>
                </motion.div>
              )}
            </AnimatePresence>
            <Badge variant="muted">{nodes.length} nodes</Badge>
            <Badge variant="muted">{edges.length} edges</Badge>
            <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-border">
              <div className="w-1.5 h-1.5 rounded-full bg-success" />
              <span className="text-[10px] font-mono text-dim tracking-wider">CLIENT-ONLY</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-screen-xl mx-auto px-4 py-6">

        {/* ── Tabs ── */}
        <div className="flex border-b border-border mb-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 px-5 py-3 text-sm font-mono transition-colors duration-150
                ${activeTab === tab.id ? 'text-accent' : 'text-dim hover:text-text'}`}
            >
              <span className="text-base">{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
              {activeTab === tab.id && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-t-full"
                />
              )}
            </button>
          ))}
        </div>

        {/* ── Content ── */}
        <AnimatePresence mode="wait">

          {/* Graph Tab */}
          {activeTab === 'graph' && (
            <motion.div
              key="graph"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-[1fr_288px] gap-4"
            >
              {/* Canvas area */}
              <div className="space-y-3">
                {/* 2D / 3D toggle */}
                <div className="flex items-center gap-2">
                  {(['2D Graph', '3D View'] as const).map((label, i) => (
                    <button
                      key={label}
                      onClick={() => setShow3D(i === 1)}
                      className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-all duration-150
                        ${show3D === (i===1) ? 'border-accent/60 text-accent bg-accent/10' : 'border-border text-dim hover:border-accent/30 hover:text-text'}`}
                    >
                      {label}
                    </button>
                  ))}
                  {show3D && <span className="text-[11px] text-dim font-mono">Drag to orbit · Scroll to zoom</span>}
                  {!show3D && <span className="text-[11px] text-dim font-mono">Drag nodes to reposition · Click edge to delete</span>}
                </div>

                {/* Main canvas */}
                <div
                  className={`relative rounded-xl border overflow-hidden transition-all duration-300 ${hasDeadlock ? 'border-danger/40 shadow-[0_0_40px_rgba(255,51,102,0.12)]' : 'border-border'}`}
                  style={{ height: 520, background: 'rgba(13,17,23,0.7)' }}
                >
                  {show3D
                    ? <Graph3D />
                    : <ResourceGraph />
                  }

                  {/* Corner HUD */}
                  <div className="absolute bottom-3 left-3 flex items-center gap-2 pointer-events-none">
                    <div className={`px-2 py-1 rounded text-[10px] font-mono border ${hasDeadlock ? 'border-danger/40 text-danger bg-danger/10' : 'border-success/30 text-success bg-success/10'}`}>
                      {hasDeadlock ? `⚠ ${deadlockCycles.length} CYCLE${deadlockCycles.length>1?'S':''}` : '✓ SAFE'}
                    </div>
                    {show3D && <div className="px-2 py-1 rounded text-[10px] font-mono border border-accent/30 text-accent bg-accent/10">3D MODE</div>}
                  </div>
                </div>

                {/* Selected node info */}
                <AnimatePresence>
                  {selectedNodeData && !show3D && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="glass rounded-xl border border-border p-3 flex items-center gap-4 text-xs font-mono">
                        <Badge variant={selectedNodeData.type === 'process' ? 'accent' : 'warn'}>
                          {selectedNodeData.id}
                        </Badge>
                        <span className="text-dim">Type: <span className="text-text">{selectedNodeData.type}</span></span>
                        <span className="text-dim">Pos: <span className="text-text">{Math.round(selectedNodeData.x)},{Math.round(selectedNodeData.y)}</span></span>
                        {selectedNodeData.type === 'resource' && (
                          <span className="text-dim">Instances: <span className="text-warn">{selectedNodeData.instances||1}</span></span>
                        )}
                        <span className="text-dim ml-auto">Click × on node to delete</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Sidebar */}
              <Panel title="Graph Controls">
                <GraphControls />
              </Panel>
            </motion.div>
          )}

          {/* Banker's Tab */}
          {activeTab === 'banker' && (
            <motion.div
              key="banker"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-4xl"
            >
              <Panel title="Banker's Algorithm — Safe State Detection">
                <div className="mb-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-lg bg-accent/5 border border-accent/20">
                    <div className="text-accent font-bold mb-1">Algorithm</div>
                    <div className="text-dim">Dijkstra (1965) safety check — simulates granting all future requests to find a valid completion sequence.</div>
                  </div>
                  <div className="p-3 rounded-lg bg-success/5 border border-success/20">
                    <div className="text-success font-bold mb-1">Safe State</div>
                    <div className="text-dim">∃ sequence where every process can obtain its max resources, execute, and release.</div>
                  </div>
                  <div className="p-3 rounded-lg bg-danger/5 border border-danger/20">
                    <div className="text-danger font-bold mb-1">Unsafe State</div>
                    <div className="text-dim">No such sequence exists. Deadlock is possible (not guaranteed) if processes keep requesting.</div>
                  </div>
                </div>
                <BankersModule />
              </Panel>
            </motion.div>
          )}

          {/* Prevention Tab */}
          {activeTab === 'prevention' && (
            <motion.div
              key="prevention"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-3xl"
            >
              <Panel title="Deadlock Prevention Simulator">
                <div className="mb-5 p-3 rounded-lg bg-accent/5 border border-accent/20 text-xs font-mono">
                  <span className="text-accent font-bold">Coffman et al. (1971): </span>
                  <span className="text-dim">Deadlock requires all 4 conditions to hold simultaneously. Toggle each to simulate breaking it — preventing deadlock without detection.</span>
                </div>
                <PreventionModule />
              </Panel>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* ── Footer ── */}
      <footer className="border-t border-border mt-12 py-5">
        <div className="max-w-screen-xl mx-auto px-4 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-muted">
          <div className="flex items-center gap-3">
            <span className="text-accent font-bold" style={{fontFamily:'Orbitron,monospace'}}>DEADLOCKX</span>
            <span>OS Concepts Visualization Toolkit</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Next.js 14 · React Three Fiber · Framer Motion · Zustand</span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              Static Export · No Backend
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}

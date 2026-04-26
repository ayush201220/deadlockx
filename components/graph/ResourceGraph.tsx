'use client'
import { useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@/lib/store'
import { getDeadlockedNodes } from '@/lib/deadlock'
import EdgeTypeModal from './EdgeTypeModal'

const NODE_R = 30

export default function ResourceGraph() {
  const {
    nodes, edges, deadlockCycles, selectedNode,
    connectMode, connectFrom,
    setSelectedNode, setConnectFrom,
    addEdge, removeEdge, moveNode, removeNode,
  } = useStore()

  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef<{ id: string; ox: number; oy: number } | null>(null)
  const deadlocked = getDeadlockedNodes(deadlockCycles)
  const [hoveredEdge, setHoveredEdge] = useState<string | null>(null)
  const [modal, setModal] = useState<{ fromId: string; toId: string } | null>(null)

  const getSvgPoint = (e: React.MouseEvent) => {
    const rect = svgRef.current!.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const handleNodeMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (connectMode) {
      if (!connectFrom) {
        setConnectFrom(id)
      } else if (connectFrom !== id) {
        setModal({ fromId: connectFrom, toId: id })
      }
      return
    }
    const pt = getSvgPoint(e)
    const node = nodes.find(n => n.id === id)!
    dragging.current = { id, ox: pt.x - node.x, oy: pt.y - node.y }
    setSelectedNode(id)
  }

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging.current) return
    const pt = getSvgPoint(e)
    moveNode(dragging.current.id, pt.x - dragging.current.ox, pt.y - dragging.current.oy)
  }, [moveNode])

  const handleMouseUp = () => { dragging.current = null }

  const handleModalSelect = (type: 'request' | 'allocation') => {
    if (modal) {
      addEdge(modal.fromId, modal.toId, type)
      setModal(null)
      setConnectFrom(null)
    }
  }

  const fromNode = modal ? nodes.find(n => n.id === modal.fromId) : null
  const toNode  = modal ? nodes.find(n => n.id === modal.toId)   : null

  return (
    <div className="w-full h-full relative select-none">
      {/* Connect mode banner */}
      {connectMode && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none"
        >
          <div className="glass rounded-lg px-3 py-1.5 border border-success/40 text-success text-xs font-mono">
            {connectFrom ? `From: ${connectFrom} — click target node` : 'Click source node…'}
          </div>
        </motion.div>
      )}

      <svg
        ref={svgRef}
        className="w-full h-full"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={() => { if (!connectMode) setSelectedNode(null) }}
      >
        <defs>
          <marker id="arr-req" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#00d4ff" />
          </marker>
          <marker id="arr-alloc" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#ffaa00" />
          </marker>
          <marker id="arr-dead" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#ff3366" />
          </marker>
          <filter id="f-accent" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="f-danger" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="f-warn" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="f-success" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* ── Edges ── */}
        {edges.map(edge => {
          const from = nodes.find(n => n.id === edge.from)
          const to   = nodes.find(n => n.id === edge.to)
          if (!from || !to) return null

          const dx = to.x - from.x, dy = to.y - from.y
          const dist = Math.sqrt(dx*dx + dy*dy)
          if (dist === 0) return null

          const toR  = to.type   === 'resource' ? NODE_R - 4 : NODE_R
          const sx   = from.x + (dx/dist)*(NODE_R + 2)
          const sy   = from.y + (dy/dist)*(NODE_R + 2)
          const ex   = to.x   - (dx/dist)*(toR + 9)
          const ey   = to.y   - (dy/dist)*(toR + 9)

          const isDead  = deadlocked.has(edge.from) && deadlocked.has(edge.to)
          const color   = isDead ? '#ff3366' : edge.type === 'request' ? '#00d4ff' : '#ffaa00'
          const marker  = isDead ? 'url(#arr-dead)' : edge.type === 'request' ? 'url(#arr-req)' : 'url(#arr-alloc)'
          const isHov   = hoveredEdge === edge.id

          return (
            <g
              key={edge.id}
              onMouseEnter={() => setHoveredEdge(edge.id)}
              onMouseLeave={() => setHoveredEdge(null)}
              onClick={e => e.stopPropagation()}
            >
              {/* Wide hit area */}
              <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="transparent" strokeWidth={18} className="cursor-pointer" />
              {/* Visual line */}
              <line
                x1={sx} y1={sy} x2={ex} y2={ey}
                stroke={color}
                strokeWidth={isDead ? 2.5 : isHov ? 2 : 1.5}
                markerEnd={marker}
                strokeDasharray={isDead ? '8 4' : edge.type === 'request' ? '6 3' : undefined}
                filter={isDead ? 'url(#f-danger)' : isHov ? (edge.type === 'request' ? 'url(#f-accent)' : 'url(#f-warn)') : undefined}
                opacity={isHov ? 1 : 0.72}
              >
                {isDead && <animate attributeName="stroke-dashoffset" from="0" to="-24" dur="0.5s" repeatCount="indefinite"/>}
              </line>
              {/* Hover controls */}
              {isHov && (
                <>
                  <text x={(sx+ex)/2} y={(sy+ey)/2-16} textAnchor="middle" fontSize={8} fill={color} fontFamily="JetBrains Mono,monospace" opacity={0.85}>
                    {edge.type.toUpperCase()}
                  </text>
                  <g transform={`translate(${(sx+ex)/2},${(sy+ey)/2})`} className="cursor-pointer"
                    onClick={() => { removeEdge(edge.id); setHoveredEdge(null) }}>
                    <circle r={10} fill="#ff3366" opacity={0.92}/>
                    <text textAnchor="middle" dy={4} fontSize={13} fill="white" fontWeight="bold" style={{pointerEvents:'none'}}>×</text>
                  </g>
                </>
              )}
            </g>
          )
        })}

        {/* ── Nodes ── */}
        {nodes.map(node => {
          const isSelected = selectedNode === node.id
          const isConnFrom = connectFrom === node.id
          const isDead     = deadlocked.has(node.id)

          const strokeColor = isDead ? '#ff3366' : isConnFrom ? '#00ff88' : node.type === 'process' ? '#00d4ff' : '#ffaa00'
          const fillColor   = isDead
            ? 'rgba(255,51,102,0.15)'
            : node.type === 'process' ? 'rgba(0,212,255,0.1)' : 'rgba(255,170,0,0.1)'
          const filter = isDead ? 'url(#f-danger)' : (isSelected || isConnFrom) ? (isConnFrom ? 'url(#f-success)' : 'url(#f-accent)') : undefined

          return (
            <g
              key={node.id}
              transform={`translate(${node.x},${node.y})`}
              className="cursor-pointer"
              onMouseDown={e => handleNodeMouseDown(e, node.id)}
            >
              {/* Spinning ring */}
              {(isSelected || isDead || isConnFrom) && (
                <circle r={NODE_R+11} fill="none" stroke={strokeColor} strokeWidth={1} strokeDasharray="4 5" opacity={0.35}>
                  {(isDead || isConnFrom) && (
                    <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur={isDead ? '3s' : '1.5s'} repeatCount="indefinite"/>
                  )}
                </circle>
              )}

              {/* Shape */}
              {node.type === 'process' ? (
                <circle r={NODE_R} fill={fillColor} stroke={strokeColor} strokeWidth={(isSelected||isConnFrom) ? 2.5 : 1.5} filter={filter}/>
              ) : (
                <rect x={-NODE_R+4} y={-NODE_R+4} width={(NODE_R-4)*2} height={(NODE_R-4)*2} rx={8}
                  fill={fillColor} stroke={strokeColor} strokeWidth={(isSelected||isConnFrom) ? 2.5 : 1.5} filter={filter}/>
              )}

              {/* Resource instance dots */}
              {node.type === 'resource' && (
                Array.from({length: Math.min(node.instances||1,4)}).map((_,i,arr) => (
                  <circle key={i} cx={(i-(arr.length-1)/2)*8} cy={5} r={3} fill={strokeColor} opacity={0.55}/>
                ))
              )}

              {/* Node label */}
              <text textAnchor="middle" dy={node.type==='process' ? -3 : -5} fontSize={12}
                fill={strokeColor} fontWeight="700" fontFamily="Orbitron,monospace" style={{pointerEvents:'none'}}>
                {node.label}
              </text>
              <text textAnchor="middle" dy={node.type==='process' ? 11 : 9} fontSize={7.5}
                fill={strokeColor} opacity={0.5} fontFamily="JetBrains Mono,monospace" style={{pointerEvents:'none'}}>
                {node.type==='process' ? 'PROC' : `RES×${node.instances||1}`}
              </text>

              {/* Deadlock warning */}
              {isDead && (
                <text textAnchor="middle" dy={-NODE_R-7} fontSize={13} style={{pointerEvents:'none'}}>⚠️</text>
              )}

              {/* Delete × */}
              {isSelected && !connectMode && (
                <g transform={`translate(${NODE_R-1},${-NODE_R+1})`}
                  onClick={e => { e.stopPropagation(); removeNode(node.id) }} className="cursor-pointer">
                  <circle r={9} fill="#ff3366"/>
                  <text textAnchor="middle" dy={4} fontSize={12} fill="white" fontWeight="bold" style={{pointerEvents:'none'}}>×</text>
                </g>
              )}
            </g>
          )
        })}
      </svg>

      {/* Edge type picker modal */}
      {modal && fromNode && toNode && (
        <EdgeTypeModal
          open
          fromId={modal.fromId}
          toId={modal.toId}
          fromType={fromNode.type}
          toType={toNode.type}
          onSelect={handleModalSelect}
          onCancel={() => { setModal(null); setConnectFrom(null) }}
        />
      )}
    </div>
  )
}

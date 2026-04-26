'use client'
import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text, Line } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '@/lib/store'
import { getDeadlockedNodes } from '@/lib/deadlock'

function ProcessNode({ position, label, isDead, isSelected }: {
  position: [number, number, number]
  label: string
  isDead: boolean
  isSelected: boolean
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (meshRef.current && isDead) {
      meshRef.current.rotation.y += delta * 2
    }
  })

  const color = isDead ? '#ff3366' : isSelected ? '#00ffaa' : '#00d4ff'
  return (
    <group position={position}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isDead ? 0.8 : 0.3} wireframe={isDead} />
      </mesh>
      <Text fontSize={0.25} color={color} anchorX="center" anchorY="middle" position={[0, 0.6, 0]}
        font="https://fonts.gstatic.com/s/orbitron/v31/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1nysimBoWgz.woff2">
        {label}
      </Text>
      <pointLight color={color} intensity={isDead ? 2 : 0.5} distance={2} />
    </group>
  )
}

function ResourceNode({ position, label, isDead }: {
  position: [number, number, number]
  label: string
  isDead: boolean
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * (isDead ? 1.5 : 0.3)
  })

  const color = isDead ? '#ff3366' : '#ffaa00'
  return (
    <group position={position}>
      <mesh ref={meshRef}>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isDead ? 0.8 : 0.3} />
      </mesh>
      <Text fontSize={0.25} color={color} anchorX="center" anchorY="middle" position={[0, 0.6, 0]}>
        {label}
      </Text>
      <pointLight color={color} intensity={isDead ? 2 : 0.5} distance={2} />
    </group>
  )
}

function AnimatedEdge({ start, end, color, isDead }: {
  start: [number, number, number]
  end: [number, number, number]
  color: string
  isDead: boolean
}) {
  const ref = useRef<THREE.Line>(null)
  useFrame(({ clock }) => {
    if (ref.current && isDead) {
      const mat = ref.current.material as THREE.LineBasicMaterial
      mat.opacity = 0.4 + 0.6 * Math.abs(Math.sin(clock.elapsedTime * 3))
    }
  })

  return (
    <Line
      ref={ref as any}
      points={[start, end]}
      color={color}
      lineWidth={isDead ? 3 : 1.5}
      transparent
      opacity={isDead ? 0.9 : 0.6}
    />
  )
}

function Scene() {
  const { nodes, edges, deadlockCycles, selectedNode } = useStore()
  const deadlocked = getDeadlockedNodes(deadlockCycles)

  // Lay nodes out in 3D
  const positions = useMemo(() => {
    const map: Record<string, [number, number, number]> = {}
    nodes.forEach((n, i) => {
      // Use 2D positions scaled to 3D
      map[n.id] = [
        (n.x - 300) / 100,
        -(n.y - 250) / 100,
        n.type === 'process' ? 0 : 0.5,
      ]
    })
    return map
  }, [nodes])

  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[5, 5, 5]} intensity={0.5} />

      {edges.map(edge => {
        const from = positions[edge.from]
        const to = positions[edge.to]
        if (!from || !to) return null
        const isDead = deadlocked.has(edge.from) && deadlocked.has(edge.to)
        const color = isDead ? '#ff3366' : edge.type === 'request' ? '#00d4ff' : '#ffaa00'
        return <AnimatedEdge key={edge.id} start={from} end={to} color={color} isDead={isDead} />
      })}

      {nodes.map(node => {
        const pos = positions[node.id]
        if (!pos) return null
        const isDead = deadlocked.has(node.id)
        if (node.type === 'process') {
          return <ProcessNode key={node.id} position={pos} label={node.label} isDead={isDead} isSelected={selectedNode === node.id} />
        }
        return <ResourceNode key={node.id} position={pos} label={node.label} isDead={isDead} />
      })}

      <OrbitControls enablePan={false} autoRotate autoRotateSpeed={0.5} />

      {/* Grid floor */}
      <gridHelper args={[10, 20, '#1e2d3d', '#0d1117']} position={[0, -2.5, 0]} />
    </>
  )
}

export default function Graph3D() {
  return (
    <Canvas camera={{ position: [0, 2, 6], fov: 50 }} style={{ background: 'transparent' }}>
      <Scene />
    </Canvas>
  )
}

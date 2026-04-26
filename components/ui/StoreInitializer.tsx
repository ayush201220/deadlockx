'use client'
import { useEffect } from 'react'
import { useStore } from '@/lib/store'

export default function StoreInitializer() {
  const runDetection = useStore(s => s.runDetection)
  useEffect(() => { runDetection() }, [runDetection])
  return null
}

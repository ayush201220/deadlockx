'use client'
import { motion } from 'framer-motion'

interface PanelProps {
  children: React.ReactNode
  title?: string
  className?: string
  glow?: 'accent' | 'danger' | 'success' | 'none'
}

const glowMap = {
  accent: 'shadow-[0_0_30px_rgba(0,212,255,0.15)]',
  danger: 'shadow-[0_0_30px_rgba(255,51,102,0.2)]',
  success: 'shadow-[0_0_30px_rgba(0,255,136,0.15)]',
  none: '',
}

export default function Panel({ children, title, className = '', glow = 'none' }: PanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass rounded-xl overflow-hidden ${glowMap[glow]} ${className}`}
    >
      {title && (
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-xs font-mono text-dim uppercase tracking-widest">{title}</span>
        </div>
      )}
      <div className="p-4">{children}</div>
    </motion.div>
  )
}

'use client'
import { motion } from 'framer-motion'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'accent' | 'danger' | 'warn' | 'success' | 'muted'
  pulse?: boolean
}

const colors = {
  accent: 'bg-accent/10 text-accent border-accent/30',
  danger: 'bg-danger/10 text-danger border-danger/30',
  warn: 'bg-warn/10 text-warn border-warn/30',
  success: 'bg-success/10 text-success border-success/30',
  muted: 'bg-muted/10 text-dim border-muted/20',
}

export default function Badge({ children, variant = 'accent', pulse }: BadgeProps) {
  return (
    <motion.span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-xs font-mono ${colors[variant]}`}
      animate={pulse ? { opacity: [1, 0.5, 1] } : {}}
      transition={{ repeat: Infinity, duration: 1.5 }}
    >
      {pulse && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </motion.span>
  )
}

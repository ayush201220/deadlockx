'use client'
import { motion } from 'framer-motion'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'danger' | 'ghost' | 'success'
  size?: 'sm' | 'md'
}

const variants = {
  primary: 'bg-accent/10 border-accent/40 text-accent hover:bg-accent/20 hover:border-accent',
  danger: 'bg-danger/10 border-danger/40 text-danger hover:bg-danger/20 hover:border-danger',
  ghost: 'bg-transparent border-border text-dim hover:border-accent/40 hover:text-text',
  success: 'bg-success/10 border-success/40 text-success hover:bg-success/20 hover:border-success',
}

const sizes = {
  sm: 'px-2.5 py-1 text-xs',
  md: 'px-4 py-2 text-sm',
}

export default function Button({ variant = 'primary', size = 'md', className = '', children, ...props }: ButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      className={`border rounded-lg font-mono transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      {children}
    </motion.button>
  )
}

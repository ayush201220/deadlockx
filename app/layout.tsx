import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'DeadlockX — OS Deadlock Toolkit',
  description: 'Interactive OS deadlock detection, prevention, and visualization toolkit',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="scanline" />
        {children}
      </body>
    </html>
  )
}

# DeadlockX 🔴

> Interactive OS Deadlock Toolkit — 3D visualization, Banker's Algorithm, Prevention Simulator

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Development server
npm run dev
# → http://localhost:3000

# 3. Static export (for Netlify)
npm run build
# → generates /out folder
```

## Deploy to Netlify

```bash
# Option A: Netlify CLI
npx netlify deploy --dir=out --prod

# Option B: Drag & drop the /out folder at netlify.com
```

## Project Structure

```
deadlockx/
├── app/
│   ├── layout.tsx          # Root layout + Google Fonts
│   ├── page.tsx            # Main app shell + tab routing
│   └── globals.css         # Tailwind + custom CSS + animations
├── components/
│   ├── graph/
│   │   ├── ResourceGraph.tsx   # SVG interactive 2D graph (drag/drop/connect)
│   │   ├── Graph3D.tsx         # React Three Fiber 3D visualization
│   │   └── GraphControls.tsx   # Add nodes, connect mode, deadlock status
│   ├── banker/
│   │   └── BankersModule.tsx   # Banker's algorithm with step-by-step viz
│   ├── prevention/
│   │   └── PreventionModule.tsx # Coffman conditions toggle simulator
│   └── ui/
│       ├── Badge.tsx           # Status badge with pulse animation
│       ├── Button.tsx          # Animated button variants
│       └── Panel.tsx           # Glass card with optional glow
├── lib/
│   ├── types.ts            # All TypeScript interfaces
│   ├── deadlock.ts         # Cycle detection (wait-for graph DFS)
│   ├── bankers.ts          # Banker's safety algorithm
│   └── store.ts            # Zustand global state
├── next.config.js          # output: 'export' for static build
├── tailwind.config.ts      # Custom dark theme + animations
└── tsconfig.json
```

## Features

### Resource Allocation Graph (2D + 3D)
- Drag nodes to reposition
- Click "Connect Nodes" → click source → click target to add edges
- Process→Resource = request edge (dashed cyan)
- Resource→Process = allocation edge (solid amber)
- Deadlock cycles: red animated pulsing nodes + edges
- 3D view: OrbitControls, emissive materials, animated edges

### Deadlock Detection
- Wait-for graph construction from allocation/request edges
- DFS cycle detection (Coffman algorithm)
- Real-time: re-runs after every graph mutation

### Banker's Algorithm
- Edit allocation matrix, max matrix, available resources
- Add/remove processes dynamically
- Shows: safe/unsafe state, execution sequence
- Step-by-step walkthrough with prev/next navigation

### Prevention Simulator
- Toggle all 4 Coffman conditions independently
- Shows prevention strategy for each condition
- Visual resource ordering diagram for circular wait prevention

## Tech Stack

| Library | Purpose |
|---------|---------|
| Next.js 14 (App Router) | Framework + static export |
| React Three Fiber + Drei | 3D visualization |
| Framer Motion | Animations |
| Zustand | State management |
| Tailwind CSS | Styling |
| TypeScript | Type safety |

## Architecture Notes

- **No SSR**: All components use `'use client'`
- **3D lazy-loaded**: `dynamic(() => import(...), { ssr: false })`  
- **No API routes**: Pure static export compatible
- **Algorithm separation**: `/lib` contains pure TS functions, no React deps

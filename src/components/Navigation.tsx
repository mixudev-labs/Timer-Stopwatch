import React from 'react'
import { motion } from 'framer-motion'
import {
  AlarmClock,
  BellRing,
  Brain,
  Globe,
  Maximize2,
  Palette,
  Repeat,
  Timer,
  Watch,
} from 'lucide-react'
import { hexToContrastText } from '../lib/time'
import type { ToolMode } from '../types'

interface NavigationProps {
  mode: ToolMode
  onSelect: (mode: ToolMode) => void
  onOpenCustomize: () => void
  onEnterFullscreen: () => void
  activeModes: Partial<Record<ToolMode, boolean>>
  isLight: boolean
  accentColor: string
}

const NAV_ITEMS: { id: ToolMode; label: string; short: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'countdown', label: 'Timer', short: 'Timer', icon: Timer },
  { id: 'stopwatch', label: 'Stopwatch', short: 'Stop', icon: Watch },
  { id: 'pomodoro', label: 'Pomodoro', short: 'Fokus', icon: Brain },
  { id: 'interval', label: 'Interval', short: 'HIIT', icon: Repeat },
  { id: 'alarm', label: 'Alarm', short: 'Alarm', icon: AlarmClock },
  { id: 'reminder', label: 'Pengingat', short: 'Ingat', icon: BellRing },
  { id: 'clock', label: 'Jam', short: 'Jam', icon: Globe },
]

export const Navigation: React.FC<NavigationProps> = ({
  mode,
  onSelect,
  onOpenCustomize,
  onEnterFullscreen,
  activeModes,
  isLight,
  accentColor,
}) => {
  const accentText = hexToContrastText(accentColor)

  return (
    <>
      {/* Desktop & Tablet Top Bar */}
      <header className="hidden md:flex items-center justify-between px-5 lg:px-8 pt-4 pb-2 z-20 relative">
        <div className="flex items-center gap-2.5 select-none">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shadow-sm"
            style={{ background: accentColor, color: accentText }}
          >
            <Timer className="w-4 h-4 stroke-[2.5]" />
          </div>
          <span className="font-semibold tracking-tight text-sm opacity-95">Kronos</span>
        </div>

        <nav className="glass-panel rounded-full p-1 flex items-center gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = mode === item.id
            const isRunningBg = Boolean(activeModes[item.id])
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className="relative flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-opacity cursor-pointer"
                style={{
                  color: active ? accentText : undefined,
                  opacity: active ? 1 : 0.72,
                }}
              >
                {active && (
                  <motion.span
                    layoutId="desktop-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full shadow-sm"
                    style={{ background: accentColor }}
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{item.label}</span>
                {isRunningBg && !active && (
                  <span
                    className="relative z-10 w-1.5 h-1.5 rounded-full animate-pulse"
                    style={{ background: accentColor, boxShadow: `0 0 8px ${accentColor}` }}
                  />
                )}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenCustomize}
            className="glass-panel h-10 px-4 rounded-full flex items-center gap-2 text-xs font-medium hover:scale-[1.03] active:scale-[0.97] transition cursor-pointer"
            title="Studio Tampilan"
          >
            <Palette className="w-4 h-4" />
            <span className="hidden lg:inline">Tema</span>
          </button>
          <button
            onClick={onEnterFullscreen}
            className="glass-panel w-10 h-10 rounded-full flex items-center justify-center hover:scale-[1.05] active:scale-[0.95] transition cursor-pointer"
            title="Fullscreen (F)"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Top Action Strip */}
      <header className="flex md:hidden items-center justify-between px-4 safe-pt pb-1 z-20 relative">
        <div className="flex items-center gap-2 select-none">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: accentColor, color: accentText }}
          >
            <Timer className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>
          <span className="font-semibold tracking-tight text-sm opacity-95">
            {NAV_ITEMS.find((n) => n.id === mode)?.label}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenCustomize}
            className="glass-panel w-10 h-10 rounded-full flex items-center justify-center active:scale-95 transition cursor-pointer"
            aria-label="Tema & Gaya"
          >
            <Palette className="w-4 h-4" />
          </button>
          <button
            onClick={onEnterFullscreen}
            className="glass-panel w-10 h-10 rounded-full flex items-center justify-center active:scale-95 transition cursor-pointer"
            aria-label="Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Thumb-Friendly Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 safe-pb px-2 pt-1.5">
        <div
          className="glass-panel rounded-2xl px-1 py-1 flex items-center justify-around overflow-x-auto no-scrollbar"
          style={{
            background: isLight ? 'rgba(255,255,255,0.88)' : 'rgba(14,14,18,0.86)',
          }}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = mode === item.id
            const isRunningBg = Boolean(activeModes[item.id])
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className="relative flex flex-col items-center justify-center min-w-[46px] min-h-[48px] px-1.5 py-1 rounded-xl transition cursor-pointer"
                style={{
                  color: active ? accentColor : undefined,
                  opacity: active ? 1 : 0.65,
                }}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl"
                    style={{ background: `${accentColor}22` }}
                  />
                )}
                <Icon className="w-[18px] h-[18px] relative z-10" />
                <span className="text-[10px] font-medium mt-0.5 leading-none relative z-10">
                  {item.short}
                </span>
                {isRunningBg && !active && (
                  <span
                    className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full animate-pulse"
                    style={{ background: accentColor, boxShadow: `0 0 8px ${accentColor}` }}
                  />
                )}
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}

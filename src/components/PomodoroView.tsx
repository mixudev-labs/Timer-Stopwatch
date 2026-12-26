import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, Check, Minus, Pause, Play, Plus, RotateCcw, Settings2, SkipForward } from 'lucide-react'
import { ClockDisplay } from './ClockDisplay'
import { Modal } from './Modal'
import { hexToContrastText, pad2, splitMs } from '../lib/time'
import {
  getPomoPhaseMs,
  getPomodoroRemaining,
  type PomoPhase,
  type PomodoroState,
} from '../hooks/useTimersEngine'
import type { AppearanceSettings, PomodoroSettings } from '../types'

const PHASE_META: Record<PomoPhase, { label: string; color: string }> = {
  focus: { label: 'Fokus', color: '' },
  short: { label: 'Istirahat', color: '#10b981' },
  long: { label: 'Istirahat Panjang', color: '#38bdf8' },
}

interface PomodoroViewProps {
  settings: AppearanceSettings
  pomo: PomodoroSettings
  state: PomodoroState
  onChangePomo: (p: PomodoroSettings) => void
  onToggle: () => void
  onReset: () => void
  onSelectPhase: (p: PomoPhase) => void
  onAdvance: (notify: boolean) => void
  stageMode: boolean
  stageHud?: boolean
  onProgressChange: (p: number | null) => void
  onAccentOverride: (color: string | null) => void
  onRegisterShortcut: (handler: (key: string) => void) => void
}

export const PomodoroView: React.FC<PomodoroViewProps> = ({
  settings,
  pomo,
  state,
  onChangePomo,
  onToggle,
  onReset,
  onSelectPhase,
  onAdvance,
  stageMode,
  stageHud = false,
  onProgressChange,
  onAccentOverride,
  onRegisterShortcut,
}) => {
  const [, setTick] = useState(0)
  const [showConfig, setShowConfig] = useState(false)

  // Tick only while running — paused state is always read synchronously so
  // switching Fokus / Istirahat / Istirahat Panjang NEVER flashes stale frames!
  useEffect(() => {
    if (!state.running) return
    const id = window.setInterval(() => setTick((t) => (t + 1) % 100000), 120)
    return () => window.clearInterval(id)
  }, [state.running])

  const remainingMs = getPomodoroRemaining(state)
  const phaseColor = PHASE_META[state.phase].color || settings.accentColor
  const totalMs = getPomoPhaseMs(state.phase, pomo)
  const hasProgress = state.running || remainingMs < totalMs
  const progress = totalMs > 0 ? remainingMs / totalMs : 0

  // Update accent WITHOUT cleaning up to null on every phase change (eliminates blink!)
  useEffect(() => {
    onAccentOverride(state.phase === 'focus' ? null : phaseColor)
  }, [state.phase, phaseColor, onAccentOverride])

  useEffect(() => {
    onProgressChange(hasProgress ? progress : null)
  }, [hasProgress, progress, onProgressChange])

  // Clear accent & progress ONLY when actually unmounting PomodoroView
  useEffect(() => {
    return () => {
      onAccentOverride(null)
      onProgressChange(null)
    }
  }, [onAccentOverride, onProgressChange])

  useEffect(() => {
    onRegisterShortcut((key) => {
      if (key === ' ') onToggle()
      if (key === 'r') onReset()
    })
  })

  const { hours, minutes, seconds } = splitMs(remainingMs)
  const segments =
    hours > 0
      ? [{ value: pad2(hours) }, { value: pad2(minutes) }, { value: pad2(seconds) }]
      : [{ value: pad2(minutes) }, { value: pad2(seconds) }]
  const accentText = hexToContrastText(phaseColor)
  const chipBg = settings.isLight ? 'rgba(15,23,42,0.055)' : 'rgba(255,255,255,0.07)'

  return (
    <div className="flex flex-col items-center justify-center w-full h-full px-4 gap-5 sm:gap-7">
      {!stageMode && (
        <div className="glass-panel rounded-full p-1 flex items-center gap-1">
          {(['focus', 'short', 'long'] as PomoPhase[]).map((p) => {
            const active = state.phase === p
            const c = PHASE_META[p].color || settings.accentColor
            return (
              <button
                key={p}
                onClick={() => onSelectPhase(p)}
                className="relative px-4 py-2 rounded-full text-xs font-medium transition-opacity cursor-pointer"
                style={{
                  color: active ? hexToContrastText(c) : undefined,
                  opacity: active ? 1 : 0.72,
                }}
              >
                {active && (
                  <motion.span
                    layoutId="pomo-phase-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full"
                    style={{ background: c }}
                  />
                )}
                <span className="relative z-10">{PHASE_META[p].label}</span>
              </button>
            )
          })}
        </div>
      )}

      <ClockDisplay
        segments={segments}
        label={stageMode ? settings.stageTitle || PHASE_META[state.phase].label : PHASE_META[state.phase].label}
        settings={settings}
        stageMode={stageMode}
        progress={hasProgress ? progress : null}
        accentOverride={phaseColor}
      />

      {!stageMode && (
        <>
          <div className="flex items-center gap-2">
            {Array.from({ length: pomo.cyclesBeforeLong }).map((_, idx) => {
              const filled =
                idx < state.completedFocus % pomo.cyclesBeforeLong ||
                (state.completedFocus > 0 && state.completedFocus % pomo.cyclesBeforeLong === 0 && state.phase === 'long')
              return (
                <span
                  key={idx}
                  className="w-2.5 h-2.5 rounded-full transition-colors duration-200"
                  style={{
                    background: filled ? phaseColor : settings.isLight ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.16)',
                  }}
                />
              )
            })}
            <span className="text-xs tabular-nums opacity-55 ml-1">#{state.completedFocus + 1}</span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={onReset}
              className="glass-panel w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition hover:scale-105 cursor-pointer"
              aria-label="Reset"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              onClick={onToggle}
              className="h-14 sm:h-16 px-9 sm:px-12 rounded-full flex items-center justify-center gap-2.5 font-semibold text-base shadow-lg transition hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
              style={{
                background: phaseColor,
                color: accentText,
                boxShadow: `0 12px 32px ${phaseColor}44`,
              }}
            >
              {state.running ? (
                <>
                  <Pause className="w-5 h-5 fill-current" />
                  <span>Jeda</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  <span>{remainingMs < totalMs && remainingMs > 0 ? 'Lanjut' : 'Mulai'}</span>
                </>
              )}
            </button>
            <button
              onClick={() => onAdvance(false)}
              className="glass-panel w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition hover:scale-105 cursor-pointer"
              aria-label="Lewati"
            >
              <SkipForward className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowConfig(true)}
              className="glass-panel w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition hover:scale-105 cursor-pointer"
              aria-label="Pengaturan"
            >
              <Settings2 className="w-5 h-5" />
            </button>
          </div>
        </>
      )}

      {stageMode && settings.showStageControls && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-3 py-2 rounded-full glass-strong z-30 transition-all duration-300 ${
            stageHud ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
          }`}
        >
          <button onClick={onReset} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition cursor-pointer">
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onToggle}
            className="w-11 h-11 rounded-full flex items-center justify-center transition cursor-pointer"
            style={{ background: phaseColor, color: accentText }}
          >
            {state.running ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          </button>
          <button onClick={() => onAdvance(false)} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition cursor-pointer">
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      )}

      <Modal
        open={showConfig && !stageMode}
        onClose={() => setShowConfig(false)}
        title="Pengaturan Pomodoro"
        subtitle="Sesuaikan ritme fokus dan waktu istirahat"
        icon={<Brain className="w-5 h-5" />}
        isLight={settings.isLight}
        accentColor={phaseColor}
        textColor={settings.textColor}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Fokus', unit: 'mnt', key: 'focusMinutes' as const, min: 1, max: 120 },
              { label: 'Istirahat', unit: 'mnt', key: 'shortMinutes' as const, min: 1, max: 60 },
              { label: 'Istirahat Panjang', unit: 'mnt', key: 'longMinutes' as const, min: 1, max: 90 },
              { label: 'Siklus / Set', unit: '×', key: 'cyclesBeforeLong' as const, min: 2, max: 8 },
            ].map((row) => (
              <div
                key={row.key}
                className="rounded-2xl p-3.5 flex flex-col justify-between gap-2.5"
                style={{ background: chipBg }}
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider opacity-60">
                  {row.label}
                </span>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onChangePomo({ ...pomo, [row.key]: Math.max(row.min, pomo[row.key] - 1) })}
                    className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="text-center tabular-nums">
                    <span className="text-2xl font-semibold">{pomo[row.key]}</span>
                    <span className="text-[11px] opacity-55 ml-0.5">{row.unit}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onChangePomo({ ...pomo, [row.key]: Math.min(row.max, pomo[row.key] + 1) })}
                    className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl px-4 py-3.5 flex items-center justify-between" style={{ background: chipBg }}>
            <span className="text-sm font-medium">Lanjut sesi otomatis</span>
            <button
              type="button"
              role="switch"
              aria-checked={pomo.autoStart}
              onClick={() => onChangePomo({ ...pomo, autoStart: !pomo.autoStart })}
              className="relative w-12 h-7 rounded-full transition-colors cursor-pointer"
              style={{
                background: pomo.autoStart ? phaseColor : settings.isLight ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.16)',
              }}
            >
              <span
                className="block w-5 h-5 rounded-full bg-white shadow transition-transform"
                style={{ transform: pomo.autoStart ? 'translateX(24px)' : 'translateX(4px)' }}
              />
            </button>
          </div>

          <button
            onClick={() => setShowConfig(false)}
            className="w-full h-13 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition hover:scale-[1.01] cursor-pointer"
            style={{ background: phaseColor, color: accentText }}
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            Simpan
          </button>
        </div>
      </Modal>
    </div>
  )
}

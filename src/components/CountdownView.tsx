import React, { useEffect, useState } from 'react'
import { Check, Minus, Pause, Play, Plus, RotateCcw, SlidersHorizontal, Timer } from 'lucide-react'
import { ClockDisplay } from './ClockDisplay'
import { Modal } from './Modal'
import { COUNTDOWN_PRESETS } from '../lib/presets'
import { hexToContrastText, pad2, splitMs } from '../lib/time'
import { getCountdownRemaining, type CountdownState } from '../hooks/useTimersEngine'
import type { AppearanceSettings } from '../types'

interface CountdownViewProps {
  settings: AppearanceSettings
  state: CountdownState
  onToggle: () => void
  onReset: () => void
  onSetDuration: (ms: number) => void
  onAddTime: (deltaMs: number) => void
  onSetLabel: (label: string) => void
  stageMode: boolean
  stageHud?: boolean
  onProgressChange: (p: number | null) => void
  onRegisterShortcut: (handler: (key: string) => void) => void
}

export const CountdownView: React.FC<CountdownViewProps> = ({
  settings,
  state,
  onToggle,
  onReset,
  onSetDuration,
  onAddTime,
  onSetLabel,
  stageMode,
  stageHud = false,
  onProgressChange,
  onRegisterShortcut,
}) => {
  const [, setTick] = useState(0)
  const [editing, setEditing] = useState(false)
  const [editH, setEditH] = useState(0)
  const [editM, setEditM] = useState(5)
  const [editS, setEditS] = useState(0)

  // Tick only while running; paused state reads synchronously to prevent any flicker
  useEffect(() => {
    if (!state.running) return
    const id = window.setInterval(
      () => setTick((t) => (t + 1) % 100000),
      settings.showMs ? 35 : 100
    )
    return () => window.clearInterval(id)
  }, [state.running, settings.showMs])

  const remainingMs = getCountdownRemaining(state)
  const hasProgress = state.running || remainingMs < state.durationMs
  const progress = state.durationMs > 0 ? remainingMs / state.durationMs : 0

  useEffect(() => {
    onProgressChange(hasProgress ? progress : null)
  }, [hasProgress, progress, onProgressChange])

  useEffect(() => {
    return () => onProgressChange(null)
  }, [onProgressChange])

  useEffect(() => {
    onRegisterShortcut((key) => {
      if (key === ' ') onToggle()
      if (key === 'r') onReset()
      if (key === '+') onAddTime(60_000)
    })
  })

  const openEditor = () => {
    if (state.running) return
    const { hours, minutes, seconds } = splitMs(remainingMs)
    setEditH(hours)
    setEditM(minutes)
    setEditS(seconds)
    setEditing(true)
  }

  const saveEditor = (e: React.FormEvent) => {
    e.preventDefault()
    const total = (editH * 3600 + editM * 60 + editS) * 1000
    if (total > 0) onSetDuration(total)
    setEditing(false)
  }

  const { hours, minutes, seconds, centiseconds } = splitMs(remainingMs)
  const segments =
    hours > 0
      ? [{ value: pad2(hours) }, { value: pad2(minutes) }, { value: pad2(seconds) }]
      : [{ value: pad2(minutes) }, { value: pad2(seconds) }]

  const isUrgent = state.running && remainingMs > 0 && remainingMs <= 10_000
  const displayLabel = state.label || (stageMode ? settings.stageTitle : '')
  const accentText = hexToContrastText(settings.accentColor)
  const chipBg = settings.isLight ? 'rgba(15,23,42,0.055)' : 'rgba(255,255,255,0.07)'

  return (
    <div className="flex flex-col items-center justify-center w-full h-full px-4 gap-5 sm:gap-7">
      <ClockDisplay
        segments={segments}
        msText={settings.showMs ? pad2(centiseconds) : undefined}
        label={displayLabel || undefined}
        settings={settings}
        stageMode={stageMode}
        progress={state.running || remainingMs < state.durationMs ? progress : null}
        urgent={isUrgent}
        onClick={stageMode ? undefined : openEditor}
      />

      {!stageMode && (
        <>
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={onReset}
              className="glass-panel w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="Reset"
              title="Reset (R)"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={onToggle}
              className="h-14 sm:h-16 px-9 sm:px-12 rounded-full flex items-center justify-center gap-2.5 font-semibold text-base shadow-lg transition hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
              style={{
                background: settings.accentColor,
                color: accentText,
                boxShadow: `0 12px 32px ${settings.accentColor}44`,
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
                  <span>{remainingMs < state.durationMs && remainingMs > 0 ? 'Lanjut' : 'Mulai'}</span>
                </>
              )}
            </button>

            <button
              onClick={state.running ? () => onAddTime(60_000) : openEditor}
              className="glass-panel w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition hover:scale-105 active:scale-95 cursor-pointer"
              aria-label={state.running ? 'Tambah 1 menit' : 'Atur waktu'}
              title={state.running ? '+1 mnt' : 'Atur'}
            >
              {state.running ? <Plus className="w-5 h-5" /> : <SlidersHorizontal className="w-5 h-5" />}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 max-w-xl">
            {COUNTDOWN_PRESETS.map((p) => {
              const active = state.durationMs === p.ms && !state.running && remainingMs === p.ms
              return (
                <button
                  key={p.label}
                  onClick={() => onSetDuration(p.ms)}
                  className="px-3.5 py-2 rounded-full text-xs font-medium tabular-nums transition hover:scale-105 cursor-pointer"
                  style={{
                    background: active ? `${settings.accentColor}26` : chipBg,
                    color: active ? settings.accentColor : undefined,
                    border: `1px solid ${active ? `${settings.accentColor}66` : 'transparent'}`,
                  }}
                >
                  {p.label}
                </button>
              )
            })}
            <button
              onClick={() => onAddTime(60_000)}
              className="px-3 py-2 rounded-full text-xs font-medium glass-panel transition hover:scale-105 cursor-pointer"
            >
              +1m
            </button>
            <button
              onClick={() => onAddTime(5 * 60_000)}
              className="px-3 py-2 rounded-full text-xs font-medium glass-panel transition hover:scale-105 cursor-pointer"
            >
              +5m
            </button>
          </div>

          <input
            type="text"
            value={state.label}
            onChange={(e) => onSetLabel(e.target.value)}
            placeholder="Label acara (opsional)"
            maxLength={40}
            className="bg-transparent border-b text-center text-xs sm:text-sm py-1.5 px-3 w-56 outline-none transition opacity-70 focus:opacity-100"
            style={{ borderColor: 'var(--border-color)', color: settings.textColor }}
          />
        </>
      )}

      {stageMode && settings.showStageControls && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-3 py-2 rounded-full glass-strong z-30 transition-all duration-300 ${
            stageHud ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
          }`}
        >
          <button
            onClick={onReset}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition cursor-pointer"
            aria-label="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onToggle}
            className="w-11 h-11 rounded-full flex items-center justify-center transition cursor-pointer"
            style={{ background: settings.accentColor, color: accentText }}
            aria-label={state.running ? 'Jeda' : 'Mulai'}
          >
            {state.running ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          </button>
          <button
            onClick={() => onAddTime(60_000)}
            className="px-3.5 h-10 rounded-full text-xs font-semibold hover:bg-white/10 transition cursor-pointer"
          >
            +1m
          </button>
        </div>
      )}

      <Modal
        open={editing && !stageMode}
        onClose={() => setEditing(false)}
        title="Atur Durasi Timer"
        subtitle="Pilih cepat atau sesuaikan jam, menit, dan detik"
        icon={<Timer className="w-5 h-5" />}
        isLight={settings.isLight}
        accentColor={settings.accentColor}
        textColor={settings.textColor}
        maxWidth="md"
      >
        <form onSubmit={saveEditor} className="space-y-6">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Jam', val: editH, set: setEditH, max: 99 },
              { label: 'Menit', val: editM, set: setEditM, max: 59 },
              { label: 'Detik', val: editS, set: setEditS, max: 59 },
            ].map((f) => (
              <div
                key={f.label}
                className="rounded-3xl p-3 flex flex-col items-center gap-2"
                style={{ background: chipBg }}
              >
                <button
                  type="button"
                  onClick={() => f.set((v) => (v >= f.max ? 0 : v + 1))}
                  className="w-full h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4 opacity-75" />
                </button>
                <input
                  type="number"
                  min={0}
                  max={f.max}
                  value={pad2(f.val)}
                  onChange={(e) => {
                    const n = parseInt(e.target.value, 10) || 0
                    f.set(Math.max(0, Math.min(f.max, n)))
                  }}
                  className="w-full bg-transparent text-center text-4xl font-semibold tabular-nums outline-none"
                  style={{ color: settings.textColor }}
                />
                <button
                  type="button"
                  onClick={() => f.set((v) => (v <= 0 ? f.max : v - 1))}
                  className="w-full h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition cursor-pointer"
                >
                  <Minus className="w-4 h-4 opacity-75" />
                </button>
                <span className="text-[11px] font-semibold uppercase tracking-wider opacity-55">
                  {f.label}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {COUNTDOWN_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  const s = splitMs(p.ms)
                  setEditH(s.hours)
                  setEditM(s.minutes)
                  setEditS(s.seconds)
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold tabular-nums transition hover:scale-105 cursor-pointer"
                style={{ background: chipBg }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="w-full h-13 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition hover:scale-[1.01] active:scale-[0.98] cursor-pointer shadow-lg"
            style={{
              background: settings.accentColor,
              color: accentText,
              boxShadow: `0 12px 28px ${settings.accentColor}44`,
            }}
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            Terapkan Durasi
          </button>
        </form>
      </Modal>
    </div>
  )
}

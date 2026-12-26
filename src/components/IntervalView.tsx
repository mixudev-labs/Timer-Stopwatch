import React, { useEffect, useState } from 'react'
import { Check, Minus, Pause, Play, Plus, Repeat, RotateCcw, Settings2 } from 'lucide-react'
import { ClockDisplay } from './ClockDisplay'
import { Modal } from './Modal'
import { INTERVAL_PRESETS } from '../lib/presets'
import { hexToContrastText, pad2, splitMs } from '../lib/time'
import {
  getIntervalPhaseMs,
  getIntervalRemaining,
  type IntervalState,
} from '../hooks/useTimersEngine'
import type { AppearanceSettings, IntervalSettings } from '../types'

interface IntervalViewProps {
  settings: AppearanceSettings
  intervalCfg: IntervalSettings
  state: IntervalState
  onChangeInterval: (cfg: IntervalSettings) => void
  onToggle: () => void
  onReset: (cfgOverride?: IntervalSettings) => void
  stageMode: boolean
  stageHud?: boolean
  onProgressChange: (p: number | null) => void
  onAccentOverride: (color: string | null) => void
  onRegisterShortcut: (handler: (key: string) => void) => void
}

export const IntervalView: React.FC<IntervalViewProps> = ({
  settings,
  intervalCfg,
  state,
  onChangeInterval,
  onToggle,
  onReset,
  stageMode,
  stageHud = false,
  onProgressChange,
  onAccentOverride,
  onRegisterShortcut,
}) => {
  const [, setTick] = useState(0)
  const [showConfig, setShowConfig] = useState(false)

  useEffect(() => {
    if (!state.running) return
    const id = window.setInterval(() => setTick((t) => (t + 1) % 100000), 90)
    return () => window.clearInterval(id)
  }, [state.running])

  const remainingMs = getIntervalRemaining(state)
  const phaseColor =
    state.phase === 'prep' ? '#eab308' : state.phase === 'work' ? settings.accentColor : '#10b981'
  const phaseLabel =
    state.phase === 'prep'
      ? `SIAP · ${state.round}/${intervalCfg.rounds}`
      : state.phase === 'work'
      ? `${intervalCfg.workLabel} · ${state.round}/${intervalCfg.rounds}`
      : `${intervalCfg.restLabel} · ${state.round}/${intervalCfg.rounds}`

  const totalPhaseMs = Math.max(1000, getIntervalPhaseMs(state.phase, intervalCfg))
  const hasProgress = state.running || remainingMs < totalPhaseMs
  const progress = remainingMs / totalPhaseMs

  useEffect(() => {
    onAccentOverride(state.phase === 'work' ? null : phaseColor)
  }, [state.phase, phaseColor, onAccentOverride])

  useEffect(() => {
    onProgressChange(hasProgress ? progress : null)
  }, [hasProgress, progress, onProgressChange])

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
      <ClockDisplay
        segments={segments}
        label={phaseLabel}
        settings={settings}
        stageMode={stageMode}
        progress={state.running || remainingMs < totalPhaseMs ? progress : null}
        accentOverride={phaseColor}
      />

      {!stageMode && (
        <>
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => onReset()}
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
                  <span>{remainingMs < totalPhaseMs && remainingMs > 0 ? 'Lanjut' : 'Mulai'}</span>
                </>
              )}
            </button>
            <button
              onClick={() => setShowConfig(true)}
              className="glass-panel w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition hover:scale-105 cursor-pointer"
              aria-label="Pengaturan"
            >
              <Settings2 className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {INTERVAL_PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => {
                  onChangeInterval(p.settings)
                  onReset(p.settings)
                }}
                className="px-3.5 py-2 rounded-full text-xs font-medium glass-panel hover:scale-105 transition cursor-pointer"
              >
                {p.label}
              </button>
            ))}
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
          <button onClick={() => onReset()} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition cursor-pointer">
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onToggle}
            className="w-11 h-11 rounded-full flex items-center justify-center transition cursor-pointer"
            style={{ background: phaseColor, color: accentText }}
          >
            {state.running ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          </button>
        </div>
      )}

      <Modal
        open={showConfig && !stageMode}
        onClose={() => setShowConfig(false)}
        title="Pengaturan Interval"
        subtitle="Atur durasi persiapan, kerja, istirahat, dan putaran"
        icon={<Repeat className="w-5 h-5" />}
        isLight={settings.isLight}
        accentColor={phaseColor}
        textColor={settings.textColor}
        maxWidth="md"
      >
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {INTERVAL_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  onChangeInterval(p.settings)
                  onReset(p.settings)
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold transition hover:scale-105 cursor-pointer"
                style={{ background: chipBg }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Persiapan', unit: 'dtk', key: 'prepSeconds' as const, min: 0, max: 60, step: 1 },
              { label: 'Kerja', unit: 'dtk', key: 'workSeconds' as const, min: 5, max: 3600, step: 5 },
              { label: 'Istirahat', unit: 'dtk', key: 'restSeconds' as const, min: 0, max: 1800, step: 5 },
              { label: 'Putaran', unit: '×', key: 'rounds' as const, min: 1, max: 99, step: 1 },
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
                    onClick={() => {
                      const next = { ...intervalCfg, [row.key]: Math.max(row.min, intervalCfg[row.key] - row.step) }
                      onChangeInterval(next)
                      onReset(next)
                    }}
                    className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="text-center tabular-nums">
                    <span className="text-2xl font-semibold">{intervalCfg[row.key]}</span>
                    <span className="text-[11px] opacity-55 ml-0.5">{row.unit}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...intervalCfg, [row.key]: Math.min(row.max, intervalCfg[row.key] + row.step) }
                      onChangeInterval(next)
                      onReset(next)
                    }}
                    className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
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

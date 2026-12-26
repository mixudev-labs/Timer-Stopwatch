import React, { useEffect, useMemo, useState } from 'react'
import { Check, Copy, Flag, Pause, Play, RotateCcw } from 'lucide-react'
import { ClockDisplay } from './ClockDisplay'
import { formatDurationCompact, hexToContrastText, pad2, splitMs } from '../lib/time'
import { getStopwatchElapsed, type StopwatchState } from '../hooks/useTimersEngine'
import type { AppearanceSettings } from '../types'

interface StopwatchViewProps {
  settings: AppearanceSettings
  state: StopwatchState
  onToggle: () => void
  onReset: () => void
  onLap: () => void
  stageMode: boolean
  stageHud?: boolean
  onRegisterShortcut: (handler: (key: string) => void) => void
}

export const StopwatchView: React.FC<StopwatchViewProps> = ({
  settings,
  state,
  onToggle,
  onReset,
  onLap,
  stageMode,
  stageHud = false,
  onRegisterShortcut,
}) => {
  const [elapsedMs, setElapsedMs] = useState(() => getStopwatchElapsed(state))
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setElapsedMs(getStopwatchElapsed(state))
    if (!state.running) return
    let raf = 0
    const loop = () => {
      setElapsedMs(getStopwatchElapsed(state))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [state])

  useEffect(() => {
    onRegisterShortcut((key) => {
      if (key === ' ') onToggle()
      if (key === 'r') onReset()
      if (key === 'l') onLap()
    })
  })

  const copyLaps = () => {
    if (!state.laps.length) return
    const text = [...state.laps]
      .reverse()
      .map((l) => `#${l.index}\t+${formatDurationCompact(l.splitMs, true)}\t${formatDurationCompact(l.totalMs, true)}`)
      .join('\n')
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    })
  }

  const { fastestId, slowestId } = useMemo(() => {
    if (state.laps.length < 2) return { fastestId: null, slowestId: null }
    let min = Infinity
    let max = -Infinity
    let minId: number | null = null
    let maxId: number | null = null
    for (const l of state.laps) {
      if (l.splitMs < min) {
        min = l.splitMs
        minId = l.id
      }
      if (l.splitMs > max) {
        max = l.splitMs
        maxId = l.id
      }
    }
    return { fastestId: minId, slowestId: maxId }
  }, [state.laps])

  const { hours, minutes, seconds, centiseconds } = splitMs(elapsedMs)
  const segments =
    hours > 0
      ? [{ value: pad2(hours) }, { value: pad2(minutes) }, { value: pad2(seconds) }]
      : [{ value: pad2(minutes) }, { value: pad2(seconds) }]
  const accentText = hexToContrastText(settings.accentColor)

  return (
    <div className="flex flex-col items-center justify-center w-full h-full px-4 gap-6">
      <ClockDisplay
        segments={segments}
        msText={pad2(centiseconds)}
        label={stageMode ? settings.stageTitle || undefined : undefined}
        settings={settings}
        stageMode={stageMode}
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
                  <span>{elapsedMs > 0 ? 'Lanjut' : 'Mulai'}</span>
                </>
              )}
            </button>

            <button
              onClick={onLap}
              disabled={elapsedMs <= 0}
              className="glass-panel w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition hover:scale-105 active:scale-95 disabled:opacity-35 cursor-pointer"
              aria-label="Lap"
              title="Lap (L)"
            >
              <Flag className="w-5 h-5" />
            </button>
          </div>

          {state.laps.length > 0 && (
            <div className="w-full max-w-md glass-panel rounded-3xl overflow-hidden">
              <div
                className="flex items-center justify-between px-4 py-2.5 border-b text-[11px] font-medium uppercase tracking-wider opacity-65"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <span>Lap ({state.laps.length})</span>
                <button
                  onClick={copyLaps}
                  className="flex items-center gap-1 hover:opacity-100 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Disalin' : 'Salin'}
                </button>
              </div>
              <div className="max-h-48 overflow-y-auto divide-y" style={{ borderColor: 'var(--border-color)' }}>
                {state.laps.map((lap) => {
                  const isFast = lap.id === fastestId
                  const isSlow = lap.id === slowestId
                  return (
                    <div
                      key={lap.id}
                      className="grid grid-cols-3 items-center px-4 py-2.5 text-sm tabular-nums"
                      style={{
                        borderColor: 'var(--border-color)',
                        color: isFast ? '#10b981' : isSlow ? '#f43f5e' : undefined,
                      }}
                    >
                      <span className="opacity-70 text-xs font-medium">#{lap.index}</span>
                      <span className="text-center font-medium">
                        +{formatDurationCompact(lap.splitMs, true)}
                      </span>
                      <span className="text-right opacity-85">
                        {formatDurationCompact(lap.totalMs, true)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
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
            onClick={onLap}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition cursor-pointer"
            aria-label="Lap"
          >
            <Flag className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}

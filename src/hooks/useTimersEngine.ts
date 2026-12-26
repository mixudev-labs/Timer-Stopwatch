import { useCallback, useEffect, useRef, useState } from 'react'
import { playCountdownTick, unlockAudio } from '../lib/audio'
import { loadStorage, saveStorage } from '../lib/storage'
import type {
  ActiveAlert,
  AppearanceSettings,
  IntervalSettings,
  PomodoroSettings,
  StopwatchLap,
} from '../types'

export type PomoPhase = 'focus' | 'short' | 'long'
export type IntervalPhase = 'prep' | 'work' | 'rest'

export interface CountdownState {
  durationMs: number
  remainingMs: number // valid when paused
  endAt: number // valid when running (epoch ms)
  running: boolean
  label: string
  fired: boolean
}

export interface StopwatchState {
  carriedMs: number // accumulated before current run
  startedAt: number // Date.now() when started (valid when running)
  running: boolean
  laps: StopwatchLap[]
}

export interface PomodoroState {
  phase: PomoPhase
  completedFocus: number
  remainingMs: number // valid when paused
  endAt: number // valid when running
  running: boolean
  fired: boolean
}

export interface IntervalState {
  phase: IntervalPhase
  round: number
  remainingMs: number // valid when paused
  endAt: number // valid when running
  running: boolean
}

const KEYS = {
  countdown: 'kronos_state_countdown_v1',
  stopwatch: 'kronos_state_stopwatch_v1',
  pomodoro: 'kronos_state_pomodoro_v1',
  interval: 'kronos_state_interval_v1',
}

export function getCountdownRemaining(s: CountdownState, now = Date.now()): number {
  return s.running ? Math.max(0, s.endAt - now) : s.remainingMs
}

export function getStopwatchElapsed(s: StopwatchState, now = Date.now()): number {
  return s.running ? s.carriedMs + Math.max(0, now - s.startedAt) : s.carriedMs
}

export function getPomodoroRemaining(s: PomodoroState, now = Date.now()): number {
  return s.running ? Math.max(0, s.endAt - now) : s.remainingMs
}

export function getIntervalRemaining(s: IntervalState, now = Date.now()): number {
  return s.running ? Math.max(0, s.endAt - now) : s.remainingMs
}

export function getPomoPhaseMs(p: PomoPhase, cfg: PomodoroSettings): number {
  return (p === 'focus' ? cfg.focusMinutes : p === 'short' ? cfg.shortMinutes : cfg.longMinutes) * 60_000
}

export function getIntervalPhaseMs(p: IntervalPhase, cfg: IntervalSettings): number {
  return (p === 'prep' ? cfg.prepSeconds : p === 'work' ? cfg.workSeconds : cfg.restSeconds) * 1000
}

export function useTimersEngine(
  settings: AppearanceSettings,
  pomoCfg: PomodoroSettings,
  intervalCfg: IntervalSettings,
  onTriggerAlert: (alert: ActiveAlert) => void
) {
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    loadStorage<CountdownState>(KEYS.countdown, {
      durationMs: 5 * 60_000,
      remainingMs: 5 * 60_000,
      endAt: 0,
      running: false,
      label: '',
      fired: false,
    })
  )

  const [stopwatch, setStopwatch] = useState<StopwatchState>(() =>
    loadStorage<StopwatchState>(KEYS.stopwatch, {
      carriedMs: 0,
      startedAt: 0,
      running: false,
      laps: [],
    })
  )

  const [pomodoro, setPomodoro] = useState<PomodoroState>(() =>
    loadStorage<PomodoroState>(KEYS.pomodoro, {
      phase: 'focus',
      completedFocus: 0,
      remainingMs: pomoCfg.focusMinutes * 60_000,
      endAt: 0,
      running: false,
      fired: false,
    })
  )

  const [intervalState, setIntervalState] = useState<IntervalState>(() =>
    loadStorage<IntervalState>(KEYS.interval, {
      phase: intervalCfg.prepSeconds > 0 ? 'prep' : 'work',
      round: 1,
      remainingMs: (intervalCfg.prepSeconds > 0 ? intervalCfg.prepSeconds : intervalCfg.workSeconds) * 1000,
      endAt: 0,
      running: false,
    })
  )

  // Keep latest configs & callbacks in refs so background ticker never restarts unnecessarily
  const settingsRef = useRef(settings)
  const pomoCfgRef = useRef(pomoCfg)
  const intervalCfgRef = useRef(intervalCfg)
  const alertRef = useRef(onTriggerAlert)
  settingsRef.current = settings
  pomoCfgRef.current = pomoCfg
  intervalCfgRef.current = intervalCfg
  alertRef.current = onTriggerAlert

  const cdLastBeepRef = useRef(-1)
  const intLastBeepRef = useRef(-1)

  // Persist every state change so page refresh preserves running timers!
  useEffect(() => saveStorage(KEYS.countdown, countdown), [countdown])
  useEffect(() => saveStorage(KEYS.stopwatch, stopwatch), [stopwatch])
  useEffect(() => saveStorage(KEYS.pomodoro, pomodoro), [pomodoro])
  useEffect(() => saveStorage(KEYS.interval, intervalState), [intervalState])

  // ===== COUNTDOWN ACTIONS =====
  const countdownToggle = useCallback(() => {
    unlockAudio()
    setCountdown((prev) => {
      if (prev.running) {
        return { ...prev, running: false, remainingMs: Math.max(0, prev.endAt - Date.now()) }
      }
      const target = prev.remainingMs <= 0 ? prev.durationMs : prev.remainingMs
      if (target <= 0) return prev
      cdLastBeepRef.current = -1
      return { ...prev, running: true, fired: false, remainingMs: target, endAt: Date.now() + target }
    })
  }, [])

  const countdownReset = useCallback(() => {
    cdLastBeepRef.current = -1
    setCountdown((prev) => ({
      ...prev,
      running: false,
      fired: false,
      remainingMs: prev.durationMs,
      endAt: 0,
    }))
  }, [])

  const countdownSetDuration = useCallback((ms: number) => {
    cdLastBeepRef.current = -1
    setCountdown((prev) => ({
      ...prev,
      durationMs: ms,
      remainingMs: ms,
      running: false,
      fired: false,
      endAt: 0,
    }))
  }, [])

  const countdownAddTime = useCallback((deltaMs: number) => {
    setCountdown((prev) => {
      if (prev.running) {
        const nextEnd = Math.max(Date.now() + 1000, prev.endAt + deltaMs)
        return { ...prev, durationMs: Math.max(1000, prev.durationMs + deltaMs), endAt: nextEnd }
      }
      const next = Math.max(1000, prev.remainingMs + deltaMs)
      return { ...prev, durationMs: next, remainingMs: next }
    })
  }, [])

  const countdownSetLabel = useCallback((label: string) => {
    setCountdown((prev) => ({ ...prev, label }))
  }, [])

  // ===== STOPWATCH ACTIONS =====
  const stopwatchToggle = useCallback(() => {
    setStopwatch((prev) => {
      if (prev.running) {
        return {
          ...prev,
          running: false,
          carriedMs: prev.carriedMs + Math.max(0, Date.now() - prev.startedAt),
          startedAt: 0,
        }
      }
      return { ...prev, running: true, startedAt: Date.now() }
    })
  }, [])

  const stopwatchReset = useCallback(() => {
    setStopwatch({ carriedMs: 0, startedAt: 0, running: false, laps: [] })
  }, [])

  const stopwatchLap = useCallback(() => {
    setStopwatch((prev) => {
      const totalMs = getStopwatchElapsed(prev, Date.now())
      if (totalMs <= 0) return prev
      const lastTotal = prev.laps[0]?.totalMs ?? 0
      const nextLap: StopwatchLap = {
        id: Date.now() + Math.random(),
        index: prev.laps.length + 1,
        totalMs,
        splitMs: totalMs - lastTotal,
      }
      return { ...prev, laps: [nextLap, ...prev.laps] }
    })
  }, [])

  // ===== POMODORO ACTIONS =====
  const pomodoroToggle = useCallback(() => {
    unlockAudio()
    setPomodoro((prev) => {
      const cfg = pomoCfgRef.current
      if (prev.running) {
        return { ...prev, running: false, remainingMs: Math.max(0, prev.endAt - Date.now()) }
      }
      const total = getPomoPhaseMs(prev.phase, cfg)
      const target = prev.remainingMs > 0 ? prev.remainingMs : total
      return { ...prev, running: true, fired: false, remainingMs: target, endAt: Date.now() + target }
    })
  }, [])

  const pomodoroReset = useCallback(() => {
    setPomodoro((prev) => ({
      ...prev,
      running: false,
      fired: false,
      remainingMs: getPomoPhaseMs(prev.phase, pomoCfgRef.current),
      endAt: 0,
    }))
  }, [])

  const pomodoroSelectPhase = useCallback((phase: PomoPhase) => {
    setPomodoro((prev) => ({
      ...prev,
      phase,
      running: false,
      fired: false,
      remainingMs: getPomoPhaseMs(phase, pomoCfgRef.current),
      endAt: 0,
    }))
  }, [])

  const pomodoroAdvance = useCallback((notify: boolean) => {
    const cfg = pomoCfgRef.current
    const s = settingsRef.current
    setPomodoro((prev) => {
      let nextPhase: PomoPhase = 'focus'
      let nextCompleted = prev.completedFocus
      if (prev.phase === 'focus') {
        nextCompleted = prev.completedFocus + 1
        nextPhase = nextCompleted % cfg.cyclesBeforeLong === 0 ? 'long' : 'short'
      }
      const nextMs = getPomoPhaseMs(nextPhase, cfg)

      if (notify) {
        const labelMap: Record<PomoPhase, string> = {
          focus: 'Fokus',
          short: 'Istirahat',
          long: 'Istirahat Panjang',
        }
        alertRef.current({
          id: `pomo-${Date.now()}`,
          source: 'pomodoro',
          title: prev.phase === 'focus' ? 'Waktunya Istirahat' : 'Kembali Fokus',
          timeLabel: labelMap[nextPhase],
          sound: s.sound,
        })
      }

      const autoRun = notify && cfg.autoStart
      return {
        phase: nextPhase,
        completedFocus: nextCompleted,
        remainingMs: nextMs,
        endAt: autoRun ? Date.now() + nextMs : 0,
        running: autoRun,
        fired: false,
      }
    })
  }, [])

  const pomodoroSyncConfig = useCallback((nextCfg: PomodoroSettings) => {
    pomoCfgRef.current = nextCfg
    setPomodoro((prev) =>
      prev.running ? prev : { ...prev, remainingMs: getPomoPhaseMs(prev.phase, nextCfg) }
    )
  }, [])

  // ===== INTERVAL ACTIONS =====
  const intervalReset = useCallback((cfgOverride?: IntervalSettings) => {
    const cfg = cfgOverride ?? intervalCfgRef.current
    const initPhase: IntervalPhase = cfg.prepSeconds > 0 ? 'prep' : 'work'
    intLastBeepRef.current = -1
    setIntervalState({
      phase: initPhase,
      round: 1,
      remainingMs: getIntervalPhaseMs(initPhase, cfg),
      endAt: 0,
      running: false,
    })
  }, [])

  const intervalToggle = useCallback(() => {
    unlockAudio()
    setIntervalState((prev) => {
      const cfg = intervalCfgRef.current
      if (prev.running) {
        return { ...prev, running: false, remainingMs: Math.max(0, prev.endAt - Date.now()) }
      }
      if (prev.remainingMs <= 0) {
        const initPhase: IntervalPhase = cfg.prepSeconds > 0 ? 'prep' : 'work'
        const ms = getIntervalPhaseMs(initPhase, cfg)
        return { phase: initPhase, round: 1, remainingMs: ms, endAt: Date.now() + ms, running: true }
      }
      return { ...prev, running: true, endAt: Date.now() + prev.remainingMs }
    })
  }, [])

  // ===== GLOBAL BACKGROUND CHECKER (fires even when user is on ANOTHER tab!) =====
  useEffect(() => {
    const check = () => {
      const now = Date.now()
      const s = settingsRef.current

      // 1. Countdown completion & final-5s beep
      if (countdown.running && !countdown.fired) {
        const left = countdown.endAt - now
        const secLeft = Math.ceil(left / 1000)
        if (s.finalBeep && secLeft <= 5 && secLeft >= 1 && secLeft !== cdLastBeepRef.current) {
          cdLastBeepRef.current = secLeft
          playCountdownTick(false, s.volume)
        }
        if (left <= 0) {
          setCountdown((prev) =>
            prev.running && !prev.fired
              ? { ...prev, running: false, remainingMs: 0, fired: true, endAt: 0 }
              : prev
          )
          alertRef.current({
            id: `cd-${now}`,
            source: 'countdown',
            title: countdown.label || s.stageTitle || 'Waktu Habis',
            timeLabel: '00:00',
            sound: s.sound,
          })
        }
      }

      // 2. Pomodoro completion
      if (pomodoro.running && !pomodoro.fired) {
        const left = pomodoro.endAt - now
        if (left <= 0) {
          pomodoroAdvance(true)
        }
      }

      // 3. Interval phase transitions & final-3s beep
      if (intervalState.running) {
        const left = intervalState.endAt - now
        const secLeft = Math.ceil(left / 1000)
        if (s.finalBeep && secLeft <= 3 && secLeft >= 1 && secLeft !== intLastBeepRef.current) {
          intLastBeepRef.current = secLeft
          playCountdownTick(false, s.volume)
        }
        if (left <= 0) {
          playCountdownTick(true, s.volume)
          intLastBeepRef.current = -1
          const cfg = intervalCfgRef.current
          setIntervalState((prev) => {
            if (!prev.running) return prev
            if (prev.phase === 'prep') {
              const ms = cfg.workSeconds * 1000
              return { ...prev, phase: 'work', remainingMs: ms, endAt: now + ms }
            }
            if (prev.phase === 'work') {
              if (cfg.restSeconds > 0 && prev.round < cfg.rounds) {
                const ms = cfg.restSeconds * 1000
                return { ...prev, phase: 'rest', remainingMs: ms, endAt: now + ms }
              }
              if (prev.round < cfg.rounds) {
                const ms = cfg.workSeconds * 1000
                return { ...prev, round: prev.round + 1, remainingMs: ms, endAt: now + ms }
              }
              alertRef.current({
                id: `int-${now}`,
                source: 'interval',
                title: 'Interval Selesai',
                timeLabel: `${cfg.rounds} Putaran`,
                sound: s.sound,
              })
              return { ...prev, running: false, remainingMs: 0, endAt: 0 }
            }
            const ms = cfg.workSeconds * 1000
            return { ...prev, round: prev.round + 1, phase: 'work', remainingMs: ms, endAt: now + ms }
          })
        }
      }
    }

    const id = window.setInterval(check, 120)
    return () => window.clearInterval(id)
  }, [countdown, pomodoro, intervalState, pomodoroAdvance])

  return {
    countdown,
    countdownToggle,
    countdownReset,
    countdownSetDuration,
    countdownAddTime,
    countdownSetLabel,

    stopwatch,
    stopwatchToggle,
    stopwatchReset,
    stopwatchLap,

    pomodoro,
    pomodoroToggle,
    pomodoroReset,
    pomodoroSelectPhase,
    pomodoroAdvance,
    pomodoroSyncConfig,

    intervalState,
    intervalToggle,
    intervalReset,
  }
}

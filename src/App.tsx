import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minimize2, Palette } from 'lucide-react'
import { BackgroundLayer } from './components/BackgroundLayer'
import { Navigation } from './components/Navigation'
import { CountdownView } from './components/CountdownView'
import { StopwatchView } from './components/StopwatchView'
import { PomodoroView } from './components/PomodoroView'
import { IntervalView } from './components/IntervalView'
import { AlarmView } from './components/AlarmView'
import { ReminderView } from './components/ReminderView'
import { WorldClockView } from './components/WorldClockView'
import { CustomizationDrawer } from './components/CustomizationDrawer'
import { AlertOverlay } from './components/AlertOverlay'
import { useFullscreen } from './hooks/useFullscreen'
import { useWakeLock } from './hooks/useWakeLock'
import {
  getCountdownRemaining,
  getIntervalRemaining,
  getPomodoroRemaining,
  getStopwatchElapsed,
  useTimersEngine,
} from './hooks/useTimersEngine'
import { startSoundLoop, stopSoundLoop } from './lib/audio'
import {
  DEFAULT_APPEARANCE,
  DEFAULT_INTERVAL,
  DEFAULT_POMODORO,
  DEFAULT_REMINDERS,
  DEFAULT_WORLD_CLOCKS,
} from './lib/presets'
import { loadStorage, saveStorage } from './lib/storage'
import {
  formatDurationCompact,
  getNextScheduledTimestamp,
  hexToContrastText,
  pad2,
  sendBrowserNotification,
} from './lib/time'
import type {
  ActiveAlert,
  AlarmItem,
  AppearanceSettings,
  IntervalSettings,
  PomodoroSettings,
  ReminderItem,
  ToolMode,
  WorldClockZone,
} from './types'

const STORAGE_KEYS = {
  appearance: 'kronos_appearance_v1',
  alarms: 'kronos_alarms_v1',
  reminders: 'kronos_reminders_v1',
  pomo: 'kronos_pomo_v1',
  interval: 'kronos_interval_v1',
  zones: 'kronos_zones_v1',
  mode: 'kronos_mode_v1',
}

export default function App() {
  const [mode, setMode] = useState<ToolMode>(() =>
    loadStorage<ToolMode>(STORAGE_KEYS.mode, 'countdown')
  )
  const [settings, setSettings] = useState<AppearanceSettings>(() =>
    loadStorage<AppearanceSettings>(STORAGE_KEYS.appearance, DEFAULT_APPEARANCE)
  )
  const [alarms, setAlarms] = useState<AlarmItem[]>(() =>
    loadStorage<AlarmItem[]>(STORAGE_KEYS.alarms, [])
  )
  const [reminders, setReminders] = useState<ReminderItem[]>(() =>
    loadStorage<ReminderItem[]>(STORAGE_KEYS.reminders, DEFAULT_REMINDERS)
  )
  const [pomo, setPomo] = useState<PomodoroSettings>(() =>
    loadStorage<PomodoroSettings>(STORAGE_KEYS.pomo, DEFAULT_POMODORO)
  )
  const [intervalCfg, setIntervalCfg] = useState<IntervalSettings>(() =>
    loadStorage<IntervalSettings>(STORAGE_KEYS.interval, DEFAULT_INTERVAL)
  )
  const [zones, setZones] = useState<WorldClockZone[]>(() =>
    loadStorage<WorldClockZone[]>(STORAGE_KEYS.zones, DEFAULT_WORLD_CLOCKS)
  )

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [stageHud, setStageHud] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [accentOverride, setAccentOverride] = useState<string | null>(null)
  // Queue-based alerts so simultaneous alarms/timers NEVER overwrite or clash
  const [alertQueue, setAlertQueue] = useState<ActiveAlert[]>([])
  const [nowMs, setNowMs] = useState(() => Date.now())

  const activeAlert = alertQueue[0] ?? null

  const { stageMode, enterStage, exitStage, toggleStage } = useFullscreen()
  const shortcutRef = useRef<(key: string) => void>(() => {})
  const hudTimerRef = useRef<number | null>(null)

  const revealStageHud = useCallback(() => {
    setStageHud(true)
    if (hudTimerRef.current !== null) window.clearTimeout(hudTimerRef.current)
    hudTimerRef.current = window.setTimeout(() => setStageHud(false), 3000)
  }, [])

  useEffect(() => {
    if (!stageMode) {
      setStageHud(false)
      if (hudTimerRef.current !== null) window.clearTimeout(hudTimerRef.current)
    }
  }, [stageMode])

  useWakeLock(settings.wakeLock)

  // Cleanly stop any looping audio on unmount
  useEffect(() => {
    return () => stopSoundLoop()
  }, [])

  // Single authoritative audio loop driven by head of alertQueue (zero overlapping audio!)
  useEffect(() => {
    if (!activeAlert) {
      stopSoundLoop()
      return
    }
    startSoundLoop(activeAlert.sound, settings.volume)
    return () => stopSoundLoop()
  }, [activeAlert?.id, activeAlert?.sound, settings.volume])

  const triggerAlert = useCallback((alert: ActiveAlert) => {
    setAlertQueue((prev) => {
      const isDuplicate = prev.some(
        (item) =>
          item.id === alert.id ||
          (alert.alarmId && item.alarmId === alert.alarmId && item.timeLabel === alert.timeLabel) ||
          (alert.reminderId && item.reminderId === alert.reminderId && item.timeLabel === alert.timeLabel)
      )
      if (isDuplicate) return prev
      return [...prev, alert]
    })
    sendBrowserNotification(alert.title, alert.timeLabel)
  }, [])

  // Persistent Global Timer Engine (keeps running across tab switches & reloads!)
  const engine = useTimersEngine(settings, pomo, intervalCfg, triggerAlert)

  // Persist configs
  useEffect(() => saveStorage(STORAGE_KEYS.mode, mode), [mode])
  useEffect(() => saveStorage(STORAGE_KEYS.appearance, settings), [settings])
  useEffect(() => saveStorage(STORAGE_KEYS.alarms, alarms), [alarms])
  useEffect(() => saveStorage(STORAGE_KEYS.reminders, reminders), [reminders])
  useEffect(() => saveStorage(STORAGE_KEYS.pomo, pomo), [pomo])
  useEffect(() => saveStorage(STORAGE_KEYS.interval, intervalCfg), [intervalCfg])
  useEffect(() => saveStorage(STORAGE_KEYS.zones, zones), [zones])

  // Dynamic CSS theme variables
  useEffect(() => {
    const root = document.documentElement
    const accent = accentOverride ?? settings.accentColor
    root.style.setProperty('--bg-color', settings.bgColor)
    root.style.setProperty('--text-color', settings.textColor)
    root.style.setProperty('--accent-color', accent)
    root.style.setProperty('--accent-text', hexToContrastText(accent))
    root.style.setProperty(
      '--surface-color',
      settings.isLight ? 'rgba(15,23,42,0.045)' : 'rgba(255,255,255,0.06)'
    )
    root.style.setProperty(
      '--surface-strong',
      settings.isLight ? 'rgba(15,23,42,0.09)' : 'rgba(255,255,255,0.12)'
    )
    root.style.setProperty(
      '--border-color',
      settings.isLight ? 'rgba(15,23,42,0.1)' : 'rgba(255,255,255,0.11)'
    )
    root.style.setProperty(
      '--muted-color',
      settings.isLight ? 'rgba(15,23,42,0.56)' : 'rgba(244,244,245,0.56)'
    )

    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) metaTheme.setAttribute('content', settings.bgColor)
  }, [settings, accentOverride])

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [])

  // Live Browser Tab Title showing active running timer even when user works in another tab
  useEffect(() => {
    let title = 'Kronos — Timer & Stopwatch'
    if (activeAlert) {
      title = `🔔 ${activeAlert.title} — Kronos`
    } else if (mode === 'countdown' && engine.countdown.running) {
      title = `${formatDurationCompact(getCountdownRemaining(engine.countdown, nowMs))} — Timer`
    } else if (mode === 'stopwatch' && engine.stopwatch.running) {
      title = `${formatDurationCompact(getStopwatchElapsed(engine.stopwatch, nowMs))} — Stopwatch`
    } else if (mode === 'pomodoro' && engine.pomodoro.running) {
      title = `${formatDurationCompact(getPomodoroRemaining(engine.pomodoro, nowMs))} — Pomodoro`
    } else if (mode === 'interval' && engine.intervalState.running) {
      title = `${formatDurationCompact(getIntervalRemaining(engine.intervalState, nowMs))} — Interval`
    } else if (engine.countdown.running) {
      title = `${formatDurationCompact(getCountdownRemaining(engine.countdown, nowMs))} — Timer`
    } else if (engine.pomodoro.running) {
      title = `${formatDurationCompact(getPomodoroRemaining(engine.pomodoro, nowMs))} — Pomodoro`
    } else if (engine.intervalState.running) {
      title = `${formatDurationCompact(getIntervalRemaining(engine.intervalState, nowMs))} — Interval`
    } else if (engine.stopwatch.running) {
      title = `${formatDurationCompact(getStopwatchElapsed(engine.stopwatch, nowMs))} — Stopwatch`
    }
    if (document.title !== title) document.title = title
  }, [mode, nowMs, activeAlert, engine.countdown, engine.stopwatch, engine.pomodoro, engine.intervalState])

  const dismissAlert = useCallback(() => {
    stopSoundLoop()
    setAlertQueue((prev) => prev.slice(1))
  }, [])

  const snoozeAlert = useCallback(() => {
    if (!activeAlert) return
    stopSoundLoop()
    const snoozeAt = Date.now() + 5 * 60_000
    if (activeAlert.source === 'alarm') {
      const target = new Date(snoozeAt)
      const snoozeAlarm: AlarmItem = {
        id: `snooze-${Date.now()}`,
        hour: target.getHours(),
        minute: target.getMinutes(),
        label: activeAlert.title,
        days: [],
        enabled: true,
        sound: activeAlert.sound,
      }
      setAlarms((prev) => [snoozeAlarm, ...prev])
    } else if (activeAlert.source === 'reminder' && activeAlert.reminderId) {
      setReminders((prev) =>
        prev.map((r) =>
          r.id === activeAlert.reminderId ? { ...r, nextTriggerAt: snoozeAt } : r
        )
      )
    }
    setAlertQueue((prev) => prev.slice(1))
  }, [activeAlert])

  // Global Alarm Checker (handles MULTIPLE alarms due at the exact same minute cleanly)
  useEffect(() => {
    const d = new Date(nowMs)
    const day = d.getDay()
    const h = d.getHours()
    const m = d.getMinutes()
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${h}-${m}`

    const dueAlarms = alarms.filter(
      (a) =>
        a.enabled &&
        a.hour === h &&
        a.minute === m &&
        a.lastTriggeredKey !== key &&
        (a.days.length === 0 || a.days.includes(day))
    )

    if (dueAlarms.length > 0) {
      const dueIds = new Set(dueAlarms.map((a) => a.id))
      setAlarms((prev) =>
        prev.map((a) =>
          dueIds.has(a.id)
            ? {
                ...a,
                lastTriggeredKey: key,
                enabled: a.days.length === 0 ? false : a.enabled,
              }
            : a
        )
      )
      dueAlarms.forEach((target) => {
        triggerAlert({
          id: `al-fire-${target.id}-${key}`,
          source: 'alarm',
          title: target.label || 'Alarm',
          timeLabel: `${pad2(target.hour)}:${pad2(target.minute)}`,
          sound: target.sound,
          canSnooze: true,
          alarmId: target.id,
        })
      })
    }
  }, [nowMs, alarms, triggerAlert])

  // Global Reminder Checker (handles MULTIPLE reminders due at the same moment cleanly)
  useEffect(() => {
    const dueReminders = reminders.filter((r) => r.enabled && nowMs >= r.nextTriggerAt)

    if (dueReminders.length > 0) {
      const dueMap = new Map<string, number>()
      dueReminders.forEach((target) => {
        const nextAt =
          target.type === 'interval'
            ? nowMs + target.intervalMinutes * 60_000
            : getNextScheduledTimestamp(target.scheduledTime, nowMs + 60_000)
        dueMap.set(target.id, nextAt)
      })

      setReminders((prev) =>
        prev.map((r) => (dueMap.has(r.id) ? { ...r, nextTriggerAt: dueMap.get(r.id)! } : r))
      )

      const d = new Date(nowMs)
      const timeLabel = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
      dueReminders.forEach((target) => {
        triggerAlert({
          id: `rem-fire-${target.id}-${Math.floor(nowMs / 1000)}`,
          source: 'reminder',
          title: target.title,
          timeLabel,
          sound: settings.sound,
          canSnooze: true,
          reminderId: target.id,
        })
      })
    }
  }, [nowMs, reminders, settings.sound, triggerAlert])

  // Global keyboard shortcuts with full overlay/modal conflict protection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      const key = e.key.toLowerCase()

      // Alert dialog always takes highest priority
      if (activeAlert) {
        if (key === 'escape' || key === 'enter' || key === ' ') {
          e.preventDefault()
          dismissAlert()
        }
        return
      }

      // If studio drawer or any modal dialog is open, don't trigger background timers
      if (drawerOpen) {
        if (key === 'escape') setDrawerOpen(false)
        return
      }
      if (document.querySelector('[role="dialog"]')) {
        return
      }

      if (key === 'f') {
        e.preventDefault()
        toggleStage()
        return
      }
      if (key === 'escape') {
        if (stageMode) exitStage()
        return
      }
      if (key === ' ') {
        e.preventDefault()
        shortcutRef.current(' ')
        return
      }
      if (key === 'r' || key === 'l' || key === '+') {
        shortcutRef.current(key)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeAlert, dismissAlert, toggleStage, drawerOpen, stageMode, exitStage])

  const registerShortcut = useCallback((handler: (key: string) => void) => {
    shortcutRef.current = handler
  }, [])

  const handleEnterStage = () => {
    if (mode === 'alarm' || mode === 'reminder') {
      setMode('clock')
    }
    enterStage()
  }

  const now = new Date(nowMs)
  const activeModes: Partial<Record<ToolMode, boolean>> = {
    countdown: engine.countdown.running,
    stopwatch: engine.stopwatch.running,
    pomodoro: engine.pomodoro.running,
    interval: engine.intervalState.running,
    alarm: alarms.some((a) => a.enabled),
    reminder: reminders.some((r) => r.enabled),
  }

  return (
    <div
      className="relative w-full h-full min-h-[100dvh] flex flex-col overflow-hidden"
      style={{ color: settings.textColor }}
    >
      <BackgroundLayer
        settings={settings}
        progress={progress}
        accentOverride={accentOverride ?? undefined}
      />

      {!stageMode && (
        <Navigation
          mode={mode}
          onSelect={(m) => {
            setProgress(null)
            setAccentOverride(null)
            setMode(m)
          }}
          onOpenCustomize={() => setDrawerOpen(true)}
          onEnterFullscreen={handleEnterStage}
          activeModes={activeModes}
          isLight={settings.isLight}
          accentColor={accentOverride ?? settings.accentColor}
        />
      )}

      <main
        onClick={stageMode ? revealStageHud : undefined}
        onMouseMove={stageMode ? revealStageHud : undefined}
        className={`flex-1 flex items-center justify-center w-full overflow-hidden ${
          stageMode ? 'h-[100dvh]' : 'pb-20 md:pb-6'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full h-full flex items-center justify-center"
          >
            {mode === 'countdown' && (
              <CountdownView
                settings={settings}
                state={engine.countdown}
                onToggle={engine.countdownToggle}
                onReset={engine.countdownReset}
                onSetDuration={engine.countdownSetDuration}
                onAddTime={engine.countdownAddTime}
                onSetLabel={engine.countdownSetLabel}
                stageMode={stageMode}
                stageHud={stageHud}
                onProgressChange={setProgress}
                onRegisterShortcut={registerShortcut}
              />
            )}
            {mode === 'stopwatch' && (
              <StopwatchView
                settings={settings}
                state={engine.stopwatch}
                onToggle={engine.stopwatchToggle}
                onReset={engine.stopwatchReset}
                onLap={engine.stopwatchLap}
                stageMode={stageMode}
                stageHud={stageHud}
                onRegisterShortcut={registerShortcut}
              />
            )}
            {mode === 'pomodoro' && (
              <PomodoroView
                settings={settings}
                pomo={pomo}
                state={engine.pomodoro}
                onChangePomo={(next) => {
                  setPomo(next)
                  engine.pomodoroSyncConfig(next)
                }}
                onToggle={engine.pomodoroToggle}
                onReset={engine.pomodoroReset}
                onSelectPhase={engine.pomodoroSelectPhase}
                onAdvance={engine.pomodoroAdvance}
                stageMode={stageMode}
                stageHud={stageHud}
                onProgressChange={setProgress}
                onAccentOverride={setAccentOverride}
                onRegisterShortcut={registerShortcut}
              />
            )}
            {mode === 'interval' && (
              <IntervalView
                settings={settings}
                intervalCfg={intervalCfg}
                state={engine.intervalState}
                onChangeInterval={setIntervalCfg}
                onToggle={engine.intervalToggle}
                onReset={engine.intervalReset}
                stageMode={stageMode}
                stageHud={stageHud}
                onProgressChange={setProgress}
                onAccentOverride={setAccentOverride}
                onRegisterShortcut={registerShortcut}
              />
            )}
            {mode === 'alarm' && (
              <AlarmView
                alarms={alarms}
                onChangeAlarms={setAlarms}
                settings={settings}
                now={now}
              />
            )}
            {mode === 'reminder' && (
              <ReminderView
                reminders={reminders}
                onChangeReminders={setReminders}
                settings={settings}
                nowMs={nowMs}
              />
            )}
            {mode === 'clock' && (
              <WorldClockView
                zones={zones}
                onChangeZones={setZones}
                settings={settings}
                stageMode={stageMode}
                now={now}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {stageMode && (
        <div
          className={`fixed top-4 right-4 z-40 flex items-center gap-2 transition-all duration-300 ${
            stageHud ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
          }`}
        >
          <button
            onClick={(e) => {
              e.stopPropagation()
              setDrawerOpen(true)
            }}
            className="glass-strong w-10 h-10 rounded-full flex items-center justify-center cursor-pointer hover:scale-105 transition"
            title="Studio Tampilan"
          >
            <Palette className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              exitStage()
            }}
            className="glass-strong w-10 h-10 rounded-full flex items-center justify-center cursor-pointer hover:scale-105 transition"
            title="Keluar Fullscreen (Esc)"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
        </div>
      )}

      <CustomizationDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        settings={settings}
        onChange={setSettings}
      />

      <AlertOverlay
        alert={activeAlert}
        queueCount={alertQueue.length}
        onDismiss={dismissAlert}
        onSnooze={activeAlert?.canSnooze ? snoozeAlert : undefined}
        accentColor={accentOverride ?? settings.accentColor}
      />
    </div>
  )
}

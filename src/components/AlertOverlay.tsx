import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlarmClock,
  BellRing,
  Check,
  Clock,
  Coffee,
  Timer,
  Trophy,
} from 'lucide-react'
import type { ActiveAlert } from '../types'
import { hexToContrastText } from '../lib/time'

interface AlertOverlayProps {
  alert: ActiveAlert | null
  queueCount?: number
  onDismiss: () => void
  onSnooze?: () => void
  accentColor: string
}

interface AlertTheme {
  badge: string
  color: string
  secondary: string
  cardBg: string
  border: string
  dismissLabel: string
  snoozeLabel: string
  iconAnim: 'ring' | 'float' | 'pop' | 'breathe'
  sonar: boolean
}

function getAlertTheme(alert: ActiveAlert, fallbackAccent: string): AlertTheme {
  switch (alert.source) {
    case 'alarm':
      return {
        badge: 'ALARM BERBUNYI',
        color: '#fb7185',
        secondary: '#f59e0b',
        cardBg: 'linear-gradient(165deg, rgba(44,12,18,0.96) 0%, rgba(16,10,14,0.98) 100%)',
        border: 'rgba(251,113,133,0.42)',
        dismissLabel: 'Matikan Alarm',
        snoozeLabel: 'Tunda 5 mnt',
        iconAnim: 'ring',
        sonar: true,
      }
    case 'reminder':
      return {
        badge: 'PENGINGAT AKTIVITAS',
        color: '#2dd4bf',
        secondary: '#38bdf8',
        cardBg: 'linear-gradient(165deg, rgba(10,30,36,0.95) 0%, rgba(11,16,22,0.97) 100%)',
        border: 'rgba(45,212,191,0.34)',
        dismissLabel: 'Sudah',
        snoozeLabel: '5 mnt lagi',
        iconAnim: 'float',
        sonar: false,
      }
    case 'pomodoro': {
      const isBreak = alert.title.toLowerCase().includes('istirahat')
      return {
        badge: isBreak ? 'WAKTUNYA REHAT' : 'SESI FOKUS BARU',
        color: isBreak ? '#34d399' : '#38bdf8',
        secondary: isBreak ? '#0ea5e9' : '#818cf8',
        cardBg: isBreak
          ? 'linear-gradient(165deg, rgba(8,36,28,0.96) 0%, rgba(10,18,16,0.98) 100%)'
          : 'linear-gradient(165deg, rgba(10,24,44,0.96) 0%, rgba(11,14,22,0.98) 100%)',
        border: isBreak ? 'rgba(52,211,153,0.38)' : 'rgba(56,189,248,0.38)',
        dismissLabel: 'Mengerti',
        snoozeLabel: 'Tunda 5 mnt',
        iconAnim: 'breathe',
        sonar: false,
      }
    }
    case 'interval':
      return {
        badge: 'LATIHAN SELESAI',
        color: '#a3e635',
        secondary: '#10b981',
        cardBg: 'linear-gradient(165deg, rgba(22,36,10,0.96) 0%, rgba(12,16,12,0.98) 100%)',
        border: 'rgba(163,230,53,0.42)',
        dismissLabel: 'Selesai',
        snoozeLabel: 'Tunda 5 mnt',
        iconAnim: 'pop',
        sonar: false,
      }
    case 'countdown':
    default:
      return {
        badge: 'WAKTU HABIS',
        color: fallbackAccent,
        secondary: '#f97316',
        cardBg: 'linear-gradient(165deg, rgba(28,24,20,0.96) 0%, rgba(13,13,17,0.98) 100%)',
        border: `${fallbackAccent}55`,
        dismissLabel: 'Selesai',
        snoozeLabel: 'Tunda 5 mnt',
        iconAnim: 'pop',
        sonar: true,
      }
  }
}

export const AlertOverlay: React.FC<AlertOverlayProps> = ({
  alert,
  queueCount = 0,
  onDismiss,
  onSnooze,
  accentColor,
}) => {
  const theme = alert ? getAlertTheme(alert, accentColor) : null

  const Icon =
    alert?.source === 'alarm'
      ? AlarmClock
      : alert?.source === 'reminder'
      ? BellRing
      : alert?.source === 'pomodoro'
      ? Coffee
      : alert?.source === 'interval'
      ? Trophy
      : Timer

  const iconMotion =
    theme?.iconAnim === 'ring'
      ? { rotate: [0, -14, 14, -10, 10, 0] }
      : theme?.iconAnim === 'float'
      ? { y: [0, -5, 0] }
      : theme?.iconAnim === 'breathe'
      ? { scale: [1, 1.08, 1] }
      : { scale: [1, 1.12, 1] }

  const iconTransition =
    theme?.iconAnim === 'ring'
      ? { duration: 0.65, repeat: Infinity, repeatDelay: 0.65 }
      : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' as const }

  const isReminder = alert?.source === 'reminder'

  return (
    <AnimatePresence>
      {alert && theme && (
        <motion.div
          key="alert-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={`fixed inset-0 z-[60] flex justify-center p-5 backdrop-blur-xl ${
            isReminder ? 'items-start pt-14 sm:pt-20' : 'items-center'
          }`}
          style={{
            background: isReminder ? 'rgba(5,8,12,0.42)' : 'rgba(5,5,9,0.74)',
          }}
          role="alertdialog"
          aria-live="assertive"
        >
          {/* Ambient radial glow matching alert category */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: isReminder
                ? `radial-gradient(50% 35% at 50% 15%, ${theme.color}24 0%, transparent 70%)`
                : `radial-gradient(circle at 50% 50%, ${theme.color}28 0%, transparent 58%)`,
            }}
          />

          <motion.div
            key={alert.id}
            initial={
              isReminder
                ? { opacity: 0, y: -36, scale: 0.96 }
                : { opacity: 0, scale: 0.88, y: 24 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: isReminder ? -20 : 14 }}
            transition={{ type: 'spring', stiffness: 340, damping: 26 }}
            className={`relative w-full overflow-hidden shadow-2xl border ${
              isReminder
                ? 'max-w-md rounded-[28px] p-6 sm:p-7'
                : 'max-w-md rounded-[32px] p-8 sm:p-10 flex flex-col items-center text-center'
            }`}
            style={{
              background: theme.cardBg,
              borderColor: theme.border,
              color: '#f4f4f5',
              boxShadow: `0 32px 110px rgba(0,0,0,0.72), 0 0 70px -18px ${theme.color}55`,
            }}
          >
            {/* Top accent hairline gradient */}
            <div
              className="absolute top-0 left-0 right-0 h-[3px]"
              style={{
                background: `linear-gradient(90deg, transparent 0%, ${theme.color} 35%, ${theme.secondary} 65%, transparent 100%)`,
              }}
            />

            {isReminder ? (
              /* === REMINDER: Sleek Modern Notification Card Layout === */
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <motion.div
                    animate={iconMotion}
                    transition={iconTransition}
                    className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                    style={{
                      background: `${theme.color}22`,
                      color: theme.color,
                      boxShadow: `inset 0 0 0 1px ${theme.color}44`,
                    }}
                  >
                    <Icon className="w-7 h-7" />
                  </motion.div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className="text-[10px] font-bold uppercase tracking-[0.2em]"
                        style={{ color: theme.color }}
                      >
                        {theme.badge}
                      </span>
                      <span className="text-xs font-semibold tabular-nums opacity-65">
                        {alert.timeLabel}
                      </span>
                    </div>
                    <h3 className="text-2xl font-semibold tracking-tight truncate">
                      {alert.title}
                    </h3>
                    {queueCount > 1 && (
                      <p className="text-[11px] opacity-55 mt-1 tabular-nums">
                        +{queueCount - 1} pengingat berikutnya
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {alert.canSnooze && onSnooze && (
                    <button
                      onClick={onSnooze}
                      className="flex-1 h-12 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                      style={{
                        background: 'rgba(255,255,255,0.08)',
                        color: '#f4f4f5',
                        border: '1px solid rgba(255,255,255,0.1)',
                      }}
                    >
                      <Clock className="w-4 h-4" />
                      {theme.snoozeLabel}
                    </button>
                  )}
                  <button
                    onClick={onDismiss}
                    className="flex-1 h-12 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                    style={{
                      background: theme.color,
                      color: hexToContrastText(theme.color),
                    }}
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    {theme.dismissLabel}
                  </button>
                </div>
              </div>
            ) : (
              /* === ALARM / TIMER / POMODORO / INTERVAL: Distinct Hero Alert === */
              <>
                <div
                  className="text-[10px] font-bold uppercase tracking-[0.26em] px-3.5 py-1 rounded-full mb-7"
                  style={{
                    background: `${theme.color}1e`,
                    color: theme.color,
                    border: `1px solid ${theme.color}38`,
                  }}
                >
                  {theme.badge}
                </div>

                {/* Icon badge */}
                <div className="relative flex items-center justify-center mb-6">
                  {theme.sonar && (
                    <>
                      <span
                        className="absolute w-24 h-24 rounded-full animate-alert-ring"
                        style={{ border: `2px solid ${theme.color}` }}
                      />
                      <span
                        className="absolute w-24 h-24 rounded-full animate-alert-ring"
                        style={{ border: `2px solid ${theme.color}`, animationDelay: '0.65s' }}
                      />
                    </>
                  )}
                  <motion.div
                    animate={iconMotion}
                    transition={iconTransition}
                    className={`relative w-20 h-20 flex items-center justify-center ${
                      alert.source === 'interval' ? 'rounded-3xl' : 'rounded-full'
                    }`}
                    style={{
                      background: `${theme.color}26`,
                      color: theme.color,
                      boxShadow: `inset 0 0 0 1px ${theme.color}55, 0 0 38px ${theme.color}40`,
                    }}
                  >
                    <Icon className="w-9 h-9" />
                  </motion.div>
                </div>

                {alert.source === 'countdown' ? (
                  <div className="text-3xl sm:text-4xl font-semibold tracking-tight mb-2">
                    {alert.title}
                  </div>
                ) : (
                  <>
                    <div className="text-5xl sm:text-6xl font-semibold tabular-nums tracking-tight mb-2">
                      {alert.timeLabel}
                    </div>
                    <div className="text-base font-medium opacity-80 mb-1">
                      {alert.title}
                    </div>
                  </>
                )}
                {queueCount > 1 ? (
                  <span className="text-[11px] font-medium opacity-55 tabular-nums mb-8">
                    +{queueCount - 1} alert berikutnya dalam antrean
                  </span>
                ) : (
                  <div className="mb-8" />
                )}

                <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                  {alert.canSnooze && onSnooze && (
                    <button
                      onClick={onSnooze}
                      className="w-full sm:flex-1 h-14 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                      style={{
                        background: 'rgba(255,255,255,0.09)',
                        color: '#f4f4f5',
                        border: '1px solid rgba(255,255,255,0.12)',
                      }}
                    >
                      <Clock className="w-4 h-4" />
                      {theme.snoozeLabel}
                    </button>
                  )}
                  <button
                    onClick={onDismiss}
                    className="w-full sm:flex-1 h-14 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-lg"
                    style={{
                      background: theme.color,
                      color: hexToContrastText(theme.color),
                      boxShadow: `0 12px 32px ${theme.color}48`,
                    }}
                  >
                    <Check className="w-5 h-5 stroke-[2.5]" />
                    {theme.dismissLabel}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

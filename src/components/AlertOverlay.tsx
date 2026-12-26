import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlarmClock, BellRing, Check, Clock, Timer } from 'lucide-react'
import type { ActiveAlert } from '../types'
import { hexToContrastText } from '../lib/time'

interface AlertOverlayProps {
  alert: ActiveAlert | null
  queueCount?: number
  onDismiss: () => void
  onSnooze?: () => void
  accentColor: string
}

export const AlertOverlay: React.FC<AlertOverlayProps> = ({
  alert,
  queueCount = 0,
  onDismiss,
  onSnooze,
  accentColor,
}) => {
  const Icon =
    alert?.source === 'alarm'
      ? AlarmClock
      : alert?.source === 'reminder'
      ? BellRing
      : Timer

  return (
    <AnimatePresence>
      {alert && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-5 backdrop-blur-2xl"
          style={{ background: 'rgba(5,5,9,0.78)' }}
          role="alertdialog"
          aria-live="assertive"
        >
          {/* Ambient radial glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${accentColor}2e 0%, transparent 58%)`,
            }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="relative w-full max-w-md rounded-[32px] p-8 sm:p-10 flex flex-col items-center text-center shadow-2xl border overflow-hidden"
            style={{
              background: 'linear-gradient(180deg, rgba(24,24,32,0.96) 0%, rgba(12,12,16,0.98) 100%)',
              borderColor: `${accentColor}55`,
              color: '#f4f4f5',
              boxShadow: `0 32px 120px rgba(0,0,0,0.8), 0 0 80px -16px ${accentColor}55`,
            }}
          >
            {/* Pulsing sonar icon badge */}
            <div className="relative flex items-center justify-center mb-7">
              <span
                className="absolute w-24 h-24 rounded-full animate-alert-ring"
                style={{ border: `2px solid ${accentColor}` }}
              />
              <span
                className="absolute w-24 h-24 rounded-full animate-alert-ring"
                style={{ border: `2px solid ${accentColor}`, animationDelay: '0.6s' }}
              />
              <motion.div
                animate={{ rotate: [0, -10, 10, -8, 8, 0] }}
                transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 0.7 }}
                className="relative w-20 h-20 rounded-full flex items-center justify-center"
                style={{
                  background: `${accentColor}28`,
                  color: accentColor,
                  boxShadow: `inset 0 0 0 1px ${accentColor}55, 0 0 36px ${accentColor}44`,
                }}
              >
                <Icon className="w-9 h-9" />
              </motion.div>
            </div>

            <div className="text-5xl sm:text-6xl font-semibold tabular-nums tracking-tight mb-2">
              {alert.timeLabel}
            </div>
            <div className="flex flex-col items-center gap-2 mb-9">
              <div
                className="text-xs sm:text-sm font-semibold uppercase tracking-[0.24em] px-4 py-1.5 rounded-full"
                style={{
                  background: `${accentColor}1c`,
                  color: accentColor,
                }}
              >
                {alert.title}
              </div>
              {queueCount > 1 && (
                <span className="text-[11px] font-medium opacity-55 tabular-nums">
                  +{queueCount - 1} pengingat berikutnya dalam antrean
                </span>
              )}
            </div>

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
                  Tunda 5 mnt
                </button>
              )}
              <button
                onClick={onDismiss}
                className="w-full sm:flex-1 h-14 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-lg"
                style={{
                  background: accentColor,
                  color: hexToContrastText(accentColor),
                  boxShadow: `0 12px 32px ${accentColor}55`,
                }}
              >
                <Check className="w-5 h-5 stroke-[2.5]" />
                Selesai
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

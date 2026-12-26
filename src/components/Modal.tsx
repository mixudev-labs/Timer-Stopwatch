import React, { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  icon?: React.ReactNode
  isLight: boolean
  accentColor: string
  textColor: string
  maxWidth?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
}

const MAX_W_CLASS = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-lg',
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  icon,
  isLight,
  accentColor,
  textColor,
  maxWidth = 'md',
  children,
}) => {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 backdrop-blur-md"
            style={{ background: isLight ? 'rgba(15,23,42,0.32)' : 'rgba(0,0,0,0.62)' }}
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32, mass: 0.9 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full ${MAX_W_CLASS[maxWidth]} max-h-[88vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] overflow-hidden shadow-2xl border`}
            style={{
              background: isLight
                ? 'linear-gradient(180deg, rgba(255,255,255,0.97) 0%, rgba(248,250,252,0.97) 100%)'
                : 'linear-gradient(180deg, rgba(24,24,30,0.96) 0%, rgba(14,14,18,0.98) 100%)',
              borderColor: isLight ? 'rgba(15,23,42,0.1)' : 'rgba(255,255,255,0.12)',
              color: textColor,
              boxShadow: isLight
                ? '0 30px 90px rgba(15,23,42,0.18), 0 0 0 1px rgba(255,255,255,0.6) inset'
                : `0 32px 100px rgba(0,0,0,0.7), 0 0 80px -24px ${accentColor}38`,
            }}
          >
            {/* Subtle top accent glow bar */}
            <div
              className="absolute top-0 left-0 right-0 h-[120px] pointer-events-none"
              style={{
                background: `radial-gradient(60% 100% at 50% 0%, ${accentColor}22 0%, transparent 100%)`,
              }}
            />

            {/* Mobile grab handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 relative z-10">
              <div
                className="w-10 h-1 rounded-full"
                style={{ background: isLight ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.2)' }}
              />
            </div>

            {/* Header */}
            <div
              className="relative z-10 flex items-center justify-between gap-3 px-6 py-4 sm:py-5 border-b shrink-0"
              style={{ borderColor: isLight ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.08)' }}
            >
              <div className="flex items-center gap-3 min-w-0">
                {icon && (
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                    style={{
                      background: `${accentColor}22`,
                      color: accentColor,
                      boxShadow: `inset 0 0 0 1px ${accentColor}38`,
                    }}
                  >
                    {icon}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="text-base font-semibold tracking-tight truncate">{title}</h2>
                  {subtitle && (
                    <p className="text-xs opacity-55 truncate mt-0.5">{subtitle}</p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full flex items-center justify-center transition hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                style={{
                  background: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.08)',
                }}
                aria-label="Tutup"
              >
                <X className="w-4 h-4 opacity-75" />
              </button>
            </div>

            {/* Body */}
            <div className="relative z-10 flex-1 overflow-y-auto px-6 py-5 safe-pb">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

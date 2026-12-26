import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { getFontOption } from '../lib/presets'
import type { AppearanceSettings, DigitAnimation } from '../types'

interface ClockSegment {
  value: string
  unit?: string
}

interface ClockDisplayProps {
  segments: ClockSegment[]
  msText?: string
  period?: string
  label?: string
  settings: AppearanceSettings
  stageMode?: boolean
  progress?: number | null // 0 to 1
  accentOverride?: string
  urgent?: boolean
  onClick?: () => void
}

function getDigitVariants(anim: DigitAnimation) {
  switch (anim) {
    case 'fade':
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.22, ease: 'easeOut' as const },
      }
    case 'slide':
      return {
        initial: { opacity: 0, y: '-0.48em' },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: '0.48em' },
        transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
      }
    case 'flip3d':
      return {
        initial: { opacity: 0, rotateX: -78, y: '-0.12em' },
        animate: { opacity: 1, rotateX: 0, y: 0 },
        exit: { opacity: 0, rotateX: 78, y: '0.12em' },
        transition: { duration: 0.3, ease: [0.2, 0.9, 0.3, 1] as [number, number, number, number] },
      }
    case 'spring':
      return {
        initial: { opacity: 0, scale: 0.65, y: '0.15em' },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.78, y: '-0.1em' },
        transition: { type: 'spring' as const, stiffness: 520, damping: 24 },
      }
    case 'blur':
      return {
        initial: { opacity: 0, filter: 'blur(8px)', scale: 1.08 },
        animate: { opacity: 1, filter: 'blur(0px)', scale: 1 },
        exit: { opacity: 0, filter: 'blur(6px)', scale: 0.94 },
        transition: { duration: 0.28, ease: 'easeOut' as const },
      }
    case 'zoom':
      return {
        initial: { opacity: 0, scale: 1.32 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.72 },
        transition: { duration: 0.22, ease: 'easeOut' as const },
      }
    default:
      return null
  }
}

/**
 * Fixed-width single character slot so proportional fonts (Inter, Bebas Neue,
 * Orbitron, Instrument Serif, etc.) NEVER jitter or shift horizontally.
 */
const FixedChar: React.FC<{
  char: string
  widthEm: number
  marginLeftEm?: number
  animation: DigitAnimation
}> = ({ char, widthEm, marginLeftEm = 0, animation }) => {
  const variants = getDigitVariants(animation)
  const slotStyle: React.CSSProperties = {
    width: `${widthEm}em`,
    height: '1.14em',
    marginLeft: marginLeftEm !== 0 ? `${marginLeftEm}em` : undefined,
    perspective: animation === 'flip3d' ? '420px' : undefined,
  }

  if (!variants) {
    return (
      <span
        className="inline-flex items-center justify-center shrink-0"
        style={slotStyle}
      >
        {char}
      </span>
    )
  }

  const clipClass = animation === 'slide' ? 'overflow-hidden' : 'overflow-visible'

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${clipClass}`}
      style={slotStyle}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={char}
          initial={variants.initial}
          animate={variants.animate}
          exit={variants.exit}
          transition={variants.transition}
          className="absolute inset-0 inline-flex items-center justify-center will-change-transform"
          style={{ backfaceVisibility: 'hidden' }}
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function useViewport() {
  const [vp, setVp] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }))
  useEffect(() => {
    const onResize = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return vp
}

export const ClockDisplay: React.FC<ClockDisplayProps> = ({
  segments,
  msText,
  period,
  label,
  settings,
  stageMode = false,
  progress = null,
  accentOverride,
  urgent = false,
  onClick,
}) => {
  const vp = useViewport()
  const accent = urgent ? '#ef4444' : accentOverride ?? settings.accentColor
  const fontOpt = getFontOption(settings.font)
  const sepChar = settings.separator === ' ' ? '\u00A0' : settings.separator
  const showRing = progress !== null && settings.progressStyle === 'ring'

  const isCard = settings.digitStyle === 'card'
  const isFlip = settings.digitStyle === 'flip'
  const isGlass = settings.digitStyle === 'glass'
  const isPill = settings.digitStyle === 'pill'
  const isOutline = settings.digitStyle === 'outline'
  const isGlow = settings.digitStyle === 'glow'
  const hasBox = isCard || isFlip || isGlass

  // Estimate exact total horizontal width in "em" so digits ALWAYS fit cleanly
  // inside both the viewport and the SVG ring (no overflow in fullscreen!).
  const spacingEm = settings.letterSpacing
  const totalDigitChars = segments.reduce((acc, s) => acc + s.value.length, 0)
  const intraDigitGaps = segments.reduce((acc, s) => acc + Math.max(0, s.value.length - 1), 0)
  const sepCount = Math.max(0, segments.length - 1)
  const boxPaddingEm = hasBox ? segments.length * 0.48 : isPill ? 0.9 : 0
  const sepMarginEm = (hasBox ? 0.09 : 0.02) + spacingEm * 0.55
  const spacingExtraEm =
    Math.max(0, spacingEm) * intraDigitGaps +
    Math.max(0, sepMarginEm) * sepCount * 2
  const msWidthEm =
    msText !== undefined
      ? (fontOpt.digitWidthEm * 2 + 0.28 + Math.max(0, spacingEm * 0.6)) * 0.44 + 0.14
      : 0
  const periodWidthEm = period ? 0.55 : 0
  const estimatedWidthEm =
    totalDigitChars * fontOpt.digitWidthEm +
    sepCount * fontOpt.sepWidthEm +
    boxPaddingEm +
    spacingExtraEm +
    msWidthEm +
    periodWidthEm

  // Compute exact pixel ring diameter when ring is active
  const ringPx = stageMode
    ? Math.min(vp.w * 0.88, vp.h * 0.84, 780)
    : Math.min(vp.w * 0.82, vp.h * 0.5, 420)

  // Compute pixel font size so the full clock text fits mathematically inside
  // either the inner ring circle OR the screen width.
  const availableWidthPx = showRing
    ? ringPx * 0.72 // safely inside the circular border minus stroke & padding
    : Math.min(vp.w * (stageMode ? 0.92 : 0.9), stageMode ? 1500 : 1080)

  const maxFontHeightPx = showRing
    ? ringPx * 0.42
    : stageMode
    ? vp.h * 0.46
    : Math.min(vp.h * 0.26, 200)

  const fitFontSizePx = Math.min(availableWidthPx / Math.max(2, estimatedWidthEm), maxFontHeightPx)
  const finalFontSizePx = Math.max(24, fitFontSizePx * settings.scale)
  // Hard clamp inside ring so scaling > 1 never breaks the circle
  const clampedFontSizePx = showRing
    ? Math.min(finalFontSizePx, (ringPx * 0.8) / Math.max(2, estimatedWidthEm))
    : finalFontSizePx

  const msFontSizePx = Math.max(13, clampedFontSizePx * 0.42)

  const cardBg = settings.isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.075)'
  const cardBorder = settings.isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.14)'

  const containerStyle: React.CSSProperties = {
    fontFamily: fontOpt.family,
    fontWeight:
      settings.font === 'display'
        ? Math.max(400, settings.fontWeight)
        : settings.fontWeight,
    letterSpacing: '0em',
    color: isOutline ? 'transparent' : urgent ? '#ef4444' : settings.textColor,
    WebkitTextStroke: isOutline
      ? `${clampedFontSizePx > 90 ? 3 : 2}px ${urgent ? '#ef4444' : settings.textColor}`
      : undefined,
    textShadow: isGlow
      ? `0 0 20px ${accent}99, 0 0 46px ${accent}55`
      : undefined,
    fontSize: `${clampedFontSizePx.toFixed(1)}px`,
    lineHeight: 1,
  }

  const labelSizePx = showRing
    ? Math.max(10, Math.min(13, ringPx * 0.026))
    : Math.max(10, Math.min(14, clampedFontSizePx * 0.14))

  const renderDigits = () => (
    <div
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center select-none ${
        onClick ? 'cursor-pointer' : ''
      } ${settings.digitAnimation === 'glow-pulse' && !urgent ? 'animate-digit-glow-pulse' : ''}`}
    >
      {/* Optional minimalist label */}
      {label && (!stageMode || settings.showStageTitle) && (
        <div
          className="rounded-full font-semibold uppercase tracking-[0.22em] transition-colors text-center"
          style={{
            fontSize: `${labelSizePx}px`,
            marginBottom: `${Math.max(10, clampedFontSizePx * 0.16)}px`,
            padding: `${Math.max(4, labelSizePx * 0.45)}px ${Math.max(12, labelSizePx * 1.1)}px`,
            color: urgent ? '#ef4444' : accent,
            background: settings.isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.07)',
          }}
        >
          {label}
        </div>
      )}

      {/* Digits Row */}
      <div
        className={`flex items-center justify-center tabular-nums transition-all duration-200 ${
          isPill ? 'rounded-full backdrop-blur-xl' : ''
        } ${urgent ? 'animate-alert-pulse' : ''}`}
        style={{
          ...containerStyle,
          ...(isPill
            ? {
                padding: '0.2em 0.42em',
                background: cardBg,
                border: `1px solid ${cardBorder}`,
                boxShadow: `0 18px 60px ${
                  settings.isLight ? 'rgba(0,0,0,0.08)' : 'rgba(0,0,0,0.45)'
                }`,
              }
            : {}),
        }}
      >
        {segments.map((seg, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && (
              <span
                className={`inline-flex items-center justify-center shrink-0 transition-opacity ${
                  settings.blinkSeparator ? 'animate-sep-blink' : ''
                }`}
                style={{
                  width: `${fontOpt.sepWidthEm}em`,
                  marginLeft: `${Math.max(-0.06, sepMarginEm)}em`,
                  marginRight: `${Math.max(-0.06, sepMarginEm)}em`,
                  opacity: isOutline ? 0.9 : 0.48,
                  transform: 'translateY(-0.06em)',
                }}
              >
                {sepChar}
              </span>
            )}

            {hasBox ? (
              <span
                className="relative inline-flex items-center justify-center overflow-hidden backdrop-blur-md shrink-0"
                style={{
                  borderRadius: '0.18em',
                  padding: '0.12em 0.16em',
                  background: isFlip
                    ? settings.isLight
                      ? 'linear-gradient(180deg, #ffffff 0%, #e5e7eb 100%)'
                      : 'linear-gradient(180deg, rgba(40,40,46,0.96) 0%, rgba(16,16,20,0.96) 100%)'
                    : isGlass
                    ? settings.isLight
                      ? 'linear-gradient(135deg, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0.22) 100%)'
                      : 'linear-gradient(135deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 100%)'
                    : cardBg,
                  border: `1px solid ${isGlass ? `${accent}40` : cardBorder}`,
                  boxShadow: isFlip
                    ? '0 10px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)'
                    : isGlass
                    ? `0 12px 36px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.25)`
                    : '0 8px 24px rgba(0,0,0,0.14)',
                }}
              >
                <span className="relative z-10 inline-flex items-center">
                  {seg.value.split('').map((ch, cIdx) => (
                    <FixedChar
                      key={cIdx}
                      char={ch}
                      widthEm={fontOpt.digitWidthEm}
                      marginLeftEm={cIdx > 0 ? spacingEm : 0}
                      animation={settings.digitAnimation}
                    />
                  ))}
                </span>
                {isFlip && (
                  <span
                    className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 z-20 pointer-events-none"
                    style={{
                      background: settings.isLight
                        ? 'rgba(0,0,0,0.18)'
                        : 'rgba(0,0,0,0.65)',
                    }}
                  />
                )}
              </span>
            ) : (
              <span className="inline-flex items-center shrink-0">
                {seg.value.split('').map((ch, cIdx) => (
                  <FixedChar
                    key={cIdx}
                    char={ch}
                    widthEm={fontOpt.digitWidthEm}
                    marginLeftEm={cIdx > 0 ? spacingEm : 0}
                    animation={settings.digitAnimation}
                  />
                ))}
              </span>
            )}
          </React.Fragment>
        ))}

        {/* Fixed-width Milliseconds — NEVER jitter or trigger spring layout shifts! */}
        {msText !== undefined && (
          <span
            className="inline-flex items-center self-end font-medium tabular-nums shrink-0"
            style={{
              fontSize: `${msFontSizePx.toFixed(1)}px`,
              marginBottom: '0.18em',
              marginLeft: '0.1em',
              color: isOutline ? 'transparent' : accent,
              WebkitTextStroke: isOutline ? `1px ${accent}` : undefined,
              opacity: 0.94,
              letterSpacing: '0em',
              lineHeight: 1,
            }}
          >
            <span className="inline-flex justify-center" style={{ width: '0.28em' }}>
              .
            </span>
            {msText.split('').map((ch, i) => (
              <span
                key={i}
                className="inline-flex justify-center shrink-0"
                style={{
                  width: `${fontOpt.digitWidthEm}em`,
                  marginLeft: i > 0 ? `${spacingEm * 0.6}em` : undefined,
                }}
              >
                {ch}
              </span>
            ))}
          </span>
        )}

        {period && (
          <span
            className="inline-flex items-center justify-center self-end font-semibold tracking-wider uppercase shrink-0"
            style={{
              fontSize: `${Math.max(12, clampedFontSizePx * 0.22)}px`,
              marginBottom: '0.28em',
              marginLeft: '0.22em',
              color: settings.textColor,
              opacity: 0.62,
              fontFamily: 'var(--ui-font)',
              WebkitTextStroke: '0px',
            }}
          >
            {period}
          </span>
        )}
      </div>
    </div>
  )

  if (!showRing) {
    return renderDigits()
  }

  // SVG Ring wrapper with mathematically synchronized dimensions
  const clamped = Math.max(0, Math.min(1, progress ?? 0))
  const stroke = Math.max(2, Math.min(14, settings.ringThickness || 5)) * (stageMode ? 1.25 : 1)
  const radius = (ringPx - stroke * 2) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - clamped)

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: `${ringPx}px`, height: `${ringPx}px` }}
    >
      <svg
        width={ringPx}
        height={ringPx}
        viewBox={`0 0 ${ringPx} ${ringPx}`}
        className="absolute inset-0 -rotate-90 pointer-events-none"
      >
        <circle
          cx={ringPx / 2}
          cy={ringPx / 2}
          r={radius}
          fill="none"
          stroke={settings.isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.09)'}
          strokeWidth={stroke}
        />
        <circle
          cx={ringPx / 2}
          cy={ringPx / 2}
          r={radius}
          fill="none"
          stroke={accent}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 120ms linear, stroke 200ms ease',
            filter: `drop-shadow(0 0 10px ${accent}77)`,
          }}
        />
      </svg>

      <div className="relative z-10 flex items-center justify-center w-full h-full px-4">
        {renderDigits()}
      </div>
    </div>
  )
}

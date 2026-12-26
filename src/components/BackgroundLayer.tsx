import React, { useEffect, useRef } from 'react'
import type { AppearanceSettings } from '../types'

interface BackgroundLayerProps {
  settings: AppearanceSettings
  progress?: number | null
  accentOverride?: string
}

const ParticleCanvas: React.FC<{
  colors: [string, string, string]
  isLight: boolean
  speed: number
}> = ({ colors, isLight, speed }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const count = Math.min(48, Math.max(20, Math.floor((width * height) / 36000)))
    const particles = Array.from({ length: count }).map((_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 2 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -0.15 - Math.random() * 0.35,
      color: colors[i % colors.length],
      alpha: (isLight ? 0.14 : 0.24) + Math.random() * 0.2,
    }))

    let raf = 0
    const onResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize)

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      for (const p of particles) {
        p.x += p.vx * speed
        p.y += p.vy * speed
        if (p.y < -20) {
          p.y = height + 20
          p.x = Math.random() * width
        }
        if (p.x < -20) p.x = width + 20
        if (p.x > width + 20) p.x = -20

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = p.alpha
        ctx.fill()

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2)
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2)
        grad.addColorStop(0, p.color)
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.globalAlpha = p.alpha * 0.4
        ctx.fill()
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [colors, isLight, speed])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
}

export const BackgroundLayer: React.FC<BackgroundLayerProps> = ({
  settings,
  progress = null,
  accentOverride,
}) => {
  const accent = accentOverride ?? settings.accentColor
  const hasProgress = progress !== null && settings.progressStyle === 'bar'
  const clampedProgress = Math.max(0, Math.min(1, progress ?? 0))
  const speed = Math.max(0.4, Math.min(2, settings.bgSpeed || 1))

  const vars = {
    '--bg-dur-1': `${(18 / speed).toFixed(1)}s`,
    '--bg-dur-2': `${(22 / speed).toFixed(1)}s`,
    '--bg-dur-3': `${(26 / speed).toFixed(1)}s`,
    '--bg-dur-grid': `${(4.5 / speed).toFixed(1)}s`,
  } as React.CSSProperties

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none transition-colors duration-500"
      style={{ backgroundColor: settings.bgColor, ...vars }}
      aria-hidden="true"
    >
      {/* Gradient background */}
      {settings.bgType === 'gradient' && (
        <div
          className="absolute inset-0 transition-all duration-500"
          style={{ background: settings.gradient }}
        />
      )}

      {/* Aurora drifting orbs */}
      {settings.bgType === 'aurora' && (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="aurora-blob-1 absolute -top-[20%] -left-[10%] h-[65vmax] w-[65vmax] rounded-full blur-[110px]"
            style={{
              background: settings.auroraColors[0],
              opacity: settings.isLight ? 0.17 : 0.24,
            }}
          />
          <div
            className="aurora-blob-2 absolute -bottom-[25%] -right-[10%] h-[60vmax] w-[60vmax] rounded-full blur-[120px]"
            style={{
              background: settings.auroraColors[1],
              opacity: settings.isLight ? 0.15 : 0.21,
            }}
          />
          <div
            className="aurora-blob-3 absolute top-[20%] left-[25%] h-[50vmax] w-[50vmax] rounded-full blur-[120px]"
            style={{
              background: settings.auroraColors[2],
              opacity: settings.isLight ? 0.13 : 0.17,
            }}
          />
        </div>
      )}

      {/* Dynamic animated mesh */}
      {settings.bgType === 'mesh' && (
        <div
          className="absolute inset-0 bg-mesh-animate"
          style={{
            backgroundImage: `radial-gradient(at 15% 20%, ${settings.auroraColors[0]}55 0px, transparent 55%),
              radial-gradient(at 85% 15%, ${settings.auroraColors[1]}55 0px, transparent 55%),
              radial-gradient(at 70% 85%, ${settings.auroraColors[2]}55 0px, transparent 55%),
              radial-gradient(at 20% 80%, ${accent}44 0px, transparent 55%)`,
            opacity: settings.isLight ? 0.45 : 0.65,
          }}
        />
      )}

      {/* Canvas Floating Particles / Bokeh */}
      {settings.bgType === 'particles' && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${accent}16 0%, transparent 65%)`,
            }}
          />
          <ParticleCanvas
            colors={[accent, settings.auroraColors[1], settings.auroraColors[2]]}
            isLight={settings.isLight}
            speed={speed}
          />
        </>
      )}

      {/* Clean Studio Moving Grid */}
      {settings.bgType === 'grid' && (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="bg-grid-animate absolute -inset-y-12 inset-x-0"
            style={{
              backgroundImage: `linear-gradient(to right, ${
                settings.isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)'
              } 1px, transparent 1px),
              linear-gradient(to bottom, ${
                settings.isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)'
              } 1px, transparent 1px)`,
              backgroundSize: '48px 48px',
              maskImage: 'radial-gradient(ellipse 75% 70% at 50% 50%, black 35%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 75% 70% at 50% 50%, black 35%, transparent 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${accent}18 0%, transparent 55%)`,
            }}
          />
        </div>
      )}

      {/* Luminous Horizon Waves */}
      {settings.bgType === 'waves' && (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="wave-1 absolute -bottom-[38%] -left-[25%] w-[150%] h-[70%] rounded-[50%] blur-[70px]"
            style={{
              background: `linear-gradient(90deg, ${settings.auroraColors[0]}, ${accent})`,
              opacity: settings.isLight ? 0.18 : 0.24,
            }}
          />
          <div
            className="wave-2 absolute -bottom-[44%] -right-[25%] w-[150%] h-[70%] rounded-[50%] blur-[80px]"
            style={{
              background: `linear-gradient(90deg, ${settings.auroraColors[1]}, ${settings.auroraColors[2]})`,
              opacity: settings.isLight ? 0.14 : 0.2,
            }}
          />
        </div>
      )}

      {/* Stage Spotlight Beam */}
      {settings.bgType === 'spotlight' && (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="spotlight-orb absolute top-1/2 left-1/2 w-[72vmax] h-[72vmax] rounded-full blur-[120px]"
            style={{
              background: `radial-gradient(circle, ${accent} 0%, ${settings.auroraColors[1]} 45%, transparent 72%)`,
            }}
          />
        </div>
      )}

      {/* Custom image background */}
      {settings.bgType === 'image' && settings.bgImage && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center scale-105 transition-all duration-300"
            style={{
              backgroundImage: `url("${settings.bgImage}")`,
              filter: `blur(${settings.bgBlur}px)`,
            }}
          />
          <div
            className="absolute inset-0 transition-all duration-300"
            style={{
              backgroundColor: settings.isLight
                ? `rgba(255,255,255,${settings.bgDim / 100})`
                : `rgba(0,0,0,${settings.bgDim / 100})`,
            }}
          />
        </>
      )}

      {/* Subtle top progress bar when active */}
      {hasProgress && (
        <div
          className="fixed top-0 left-0 right-0 h-[3px] z-40"
          style={{ background: 'rgba(128,128,128,0.16)' }}
        >
          <div
            className="h-full transition-[width] duration-150 ease-linear"
            style={{
              width: `${clampedProgress * 100}%`,
              background: accent,
              boxShadow: `0 0 14px ${accent}99`,
            }}
          />
        </div>
      )}
    </div>
  )
}

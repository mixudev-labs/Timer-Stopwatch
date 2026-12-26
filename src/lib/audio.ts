import type { SoundChoice } from '../types'

let audioCtx: AudioContext | null = null
let activeLoopTimer: number | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return null
    audioCtx = new AudioContextClass()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

export function unlockAudio() {
  getCtx()
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  freqEnd?: number
) {
  const now = ctx.currentTime + startOffset
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  if (freqEnd) {
    osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration)
  }

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  osc.stop(now + duration + 0.03)
}

export function playSoundOnce(choice: SoundChoice, volume = 0.7) {
  if (choice === 'none' || volume <= 0) return
  const ctx = getCtx()
  if (!ctx) return
  const v = Math.max(0.05, Math.min(1, volume))

  switch (choice) {
    case 'chime':
      playTone(ctx, 523.25, 0, 0.55, 'sine', v * 0.28)
      playTone(ctx, 659.25, 0.14, 0.6, 'sine', v * 0.25)
      playTone(ctx, 783.99, 0.28, 0.75, 'sine', v * 0.24)
      playTone(ctx, 1046.5, 0.42, 1.0, 'sine', v * 0.18)
      break
    case 'bell':
      playTone(ctx, 880, 0, 1.4, 'sine', v * 0.3)
      playTone(ctx, 1760, 0, 0.9, 'sine', v * 0.12)
      playTone(ctx, 2637, 0, 0.5, 'sine', v * 0.06)
      break
    case 'digital':
      playTone(ctx, 1200, 0, 0.12, 'square', v * 0.12)
      playTone(ctx, 1200, 0.18, 0.12, 'square', v * 0.12)
      playTone(ctx, 1200, 0.36, 0.12, 'square', v * 0.12)
      break
    case 'radar':
      playTone(ctx, 980, 0, 0.16, 'triangle', v * 0.24, 1280)
      playTone(ctx, 980, 0.25, 0.16, 'triangle', v * 0.24, 1280)
      playTone(ctx, 980, 0.5, 0.28, 'triangle', v * 0.26, 1480)
      break
    case 'gong':
      playTone(ctx, 146.83, 0, 2.2, 'sine', v * 0.38, 138)
      playTone(ctx, 220, 0, 1.8, 'sine', v * 0.16)
      playTone(ctx, 293.66, 0, 1.4, 'triangle', v * 0.12)
      playTone(ctx, 440, 0, 1.0, 'sine', v * 0.07)
      break
  }
}

export function playCountdownTick(finalZero: boolean, volume = 0.7) {
  if (volume <= 0) return
  const ctx = getCtx()
  if (!ctx) return
  const v = Math.max(0.05, Math.min(1, volume))
  if (finalZero) {
    playTone(ctx, 1046.5, 0, 0.35, 'triangle', v * 0.28)
  } else {
    playTone(ctx, 740, 0, 0.08, 'sine', v * 0.16)
  }
}

export function startSoundLoop(choice: SoundChoice, volume = 0.7) {
  stopSoundLoop()
  if (choice === 'none') return
  playSoundOnce(choice, volume)
  const intervalMs = choice === 'gong' ? 2800 : choice === 'digital' ? 1100 : 1800
  activeLoopTimer = window.setInterval(() => {
    playSoundOnce(choice, volume)
  }, intervalMs)
}

export function stopSoundLoop() {
  if (activeLoopTimer !== null) {
    window.clearInterval(activeLoopTimer)
    activeLoopTimer = null
  }
}

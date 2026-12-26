export type ToolMode =
  | 'countdown'
  | 'stopwatch'
  | 'pomodoro'
  | 'interval'
  | 'alarm'
  | 'reminder'
  | 'clock'

export type FontChoice =
  | 'mono'
  | 'dmmono'
  | 'sans'
  | 'jakarta'
  | 'grotesk'
  | 'chakra'
  | 'display'
  | 'digital'
  | 'serif'

export type DigitStyle = 'minimal' | 'card' | 'flip' | 'outline' | 'glow' | 'pill' | 'glass'

export type DigitAnimation =
  | 'none'
  | 'fade'
  | 'slide'
  | 'flip3d'
  | 'spring'
  | 'blur'
  | 'zoom'
  | 'glow-pulse'

export type BackgroundType =
  | 'solid'
  | 'gradient'
  | 'aurora'
  | 'mesh'
  | 'particles'
  | 'grid'
  | 'waves'
  | 'spotlight'
  | 'image'

export type ThemeCategory = 'semua' | 'gelap' | 'terang' | 'panggung' | 'estetik'

export type SeparatorStyle = ':' | '.' | ' '

export type SoundChoice = 'chime' | 'bell' | 'digital' | 'radar' | 'gong' | 'none'

export type ProgressStyle = 'none' | 'bar' | 'ring'

export interface ThemePreset {
  id: string
  name: string
  category: Exclude<ThemeCategory, 'semua'>
  isLight: boolean
  bgColor: string
  textColor: string
  accentColor: string
  gradient: string
  auroraColors: [string, string, string]
}

export interface AppearanceSettings {
  themeId: string
  isLight: boolean
  bgColor: string
  textColor: string
  accentColor: string
  bgType: BackgroundType
  bgSpeed: number // 0.4 to 2
  gradient: string
  auroraColors: [string, string, string]
  bgImage: string
  bgBlur: number
  bgDim: number
  font: FontChoice
  fontWeight: number
  letterSpacing: number
  scale: number
  digitStyle: DigitStyle
  digitAnimation: DigitAnimation
  separator: SeparatorStyle
  blinkSeparator: boolean
  showMs: boolean
  showSeconds: boolean
  use24Hour: boolean
  progressStyle: ProgressStyle
  ringThickness: number // 2 to 14
  sound: SoundChoice
  volume: number
  finalBeep: boolean
  wakeLock: boolean
  stageTitle: string
  showStageTitle: boolean
  showStageControls: boolean
}

export interface StopwatchLap {
  id: number
  index: number
  totalMs: number
  splitMs: number
}

export interface AlarmItem {
  id: string
  hour: number
  minute: number
  label: string
  days: number[] // 0=Min, 1=Sen, ..., 6=Sab; empty = sekali
  enabled: boolean
  sound: SoundChoice
  lastTriggeredKey?: string
}

export type ReminderType = 'interval' | 'scheduled'

export type ReminderIcon =
  | 'droplets'
  | 'stretch'
  | 'eye'
  | 'coffee'
  | 'walk'
  | 'bell'
  | 'heart'
  | 'pill'

export interface ReminderItem {
  id: string
  title: string
  icon: ReminderIcon
  type: ReminderType
  intervalMinutes: number
  scheduledTime: string // HH:mm
  enabled: boolean
  nextTriggerAt: number // epoch ms
  lastTriggeredKey?: string
}

export interface ActiveAlert {
  id: string
  source: 'countdown' | 'pomodoro' | 'interval' | 'alarm' | 'reminder'
  title: string
  timeLabel: string
  sound: SoundChoice
  canSnooze?: boolean
  alarmId?: string
  reminderId?: string
}

export interface PomodoroSettings {
  focusMinutes: number
  shortMinutes: number
  longMinutes: number
  cyclesBeforeLong: number
  autoStart: boolean
}

export interface IntervalSettings {
  prepSeconds: number
  workSeconds: number
  restSeconds: number
  rounds: number
  workLabel: string
  restLabel: string
}

export interface WorldClockZone {
  id: string
  city: string
  timezone: string
}

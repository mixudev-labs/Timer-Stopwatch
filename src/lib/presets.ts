import type {
  AppearanceSettings,
  BackgroundType,
  DigitAnimation,
  DigitStyle,
  FontChoice,
  IntervalSettings,
  PomodoroSettings,
  ReminderItem,
  SoundChoice,
  ThemePreset,
  WorldClockZone,
} from '../types'

export const THEME_PRESETS: ThemePreset[] = [
  // GELAP
  {
    id: 'obsidian',
    name: 'Obsidian Amber',
    category: 'gelap',
    isLight: false,
    bgColor: '#09090b',
    textColor: '#f4f4f5',
    accentColor: '#f59e0b',
    gradient: 'linear-gradient(135deg, #09090b 0%, #18181b 55%, #27272a 100%)',
    auroraColors: ['#f59e0b', '#7c3aed', '#0ea5e9'],
  },
  {
    id: 'midnight',
    name: 'Midnight Sky',
    category: 'gelap',
    isLight: false,
    bgColor: '#050e1c',
    textColor: '#e2e8f0',
    accentColor: '#38bdf8',
    gradient: 'linear-gradient(135deg, #030712 0%, #0c1f3d 55%, #172554 100%)',
    auroraColors: ['#0ea5e9', '#6366f1', '#14b8a6'],
  },
  {
    id: 'emerald',
    name: 'Forest Emerald',
    category: 'gelap',
    isLight: false,
    bgColor: '#041410',
    textColor: '#ecfdf5',
    accentColor: '#34d399',
    gradient: 'linear-gradient(135deg, #022c22 0%, #064e3b 55%, #065f46 100%)',
    auroraColors: ['#10b981', '#06b6d4', '#84cc16'],
  },
  {
    id: 'graphite',
    name: 'Graphite Mono',
    category: 'gelap',
    isLight: false,
    bgColor: '#111214',
    textColor: '#f5f5f5',
    accentColor: '#d4d4d8',
    gradient: 'linear-gradient(135deg, #09090b 0%, #1f2023 55%, #32343a 100%)',
    auroraColors: ['#71717a', '#a1a1aa', '#3f3f46'],
  },
  {
    id: 'deep-teal',
    name: 'Deep Teal',
    category: 'gelap',
    isLight: false,
    bgColor: '#041418',
    textColor: '#ecfeff',
    accentColor: '#2dd4bf',
    gradient: 'linear-gradient(135deg, #042f2e 0%, #0f3e48 55%, #155e75 100%)',
    auroraColors: ['#2dd4bf', '#38bdf8', '#0ea5e9'],
  },
  {
    id: 'espresso',
    name: 'Espresso Gold',
    category: 'gelap',
    isLight: false,
    bgColor: '#120d0a',
    textColor: '#faf3e8',
    accentColor: '#eab308',
    gradient: 'linear-gradient(135deg, #120d0a 0%, #271c15 55%, #3f2b1d 100%)',
    auroraColors: ['#d97706', '#ca8a04', '#78350f'],
  },

  // PANGGUNG / EVENT / HIGH CONTRAST
  {
    id: 'crimson',
    name: 'Stage Crimson',
    category: 'panggung',
    isLight: false,
    bgColor: '#110406',
    textColor: '#fff1f2',
    accentColor: '#fb7185',
    gradient: 'linear-gradient(135deg, #0c0305 0%, #2b0a12 55%, #4c0519 100%)',
    auroraColors: ['#f43f5e', '#f97316', '#a855f7'],
  },
  {
    id: 'cyber',
    name: 'Carbon Lime',
    category: 'panggung',
    isLight: false,
    bgColor: '#060806',
    textColor: '#f7fee7',
    accentColor: '#a3e635',
    gradient: 'linear-gradient(135deg, #050505 0%, #111812 55%, #1a2e05 100%)',
    auroraColors: ['#a3e635', '#22d3ee', '#10b981'],
  },
  {
    id: 'broadcast',
    name: 'Broadcast Volt',
    category: 'panggung',
    isLight: false,
    bgColor: '#050505',
    textColor: '#ffffff',
    accentColor: '#facc15',
    gradient: 'linear-gradient(135deg, #000000 0%, #141414 60%, #23200a 100%)',
    auroraColors: ['#facc15', '#f59e0b', '#fb923c'],
  },
  {
    id: 'electric',
    name: 'Electric Cyan',
    category: 'panggung',
    isLight: false,
    bgColor: '#020612',
    textColor: '#f0f9ff',
    accentColor: '#00e5ff',
    gradient: 'linear-gradient(135deg, #020617 0%, #082f49 55%, #0e7490 100%)',
    auroraColors: ['#00e5ff', '#3b82f6', '#8b5cf6'],
  },
  {
    id: 'matrix',
    name: 'Terminal Green',
    category: 'panggung',
    isLight: false,
    bgColor: '#020a05',
    textColor: '#dcfce7',
    accentColor: '#22c55e',
    gradient: 'linear-gradient(135deg, #020a05 0%, #052e16 55%, #14532d 100%)',
    auroraColors: ['#22c55e', '#10b981', '#84cc16'],
  },

  // ESTETIK
  {
    id: 'royal',
    name: 'Royal Violet',
    category: 'estetik',
    isLight: false,
    bgColor: '#0d071c',
    textColor: '#f5f3ff',
    accentColor: '#a78bfa',
    gradient: 'linear-gradient(135deg, #0d071c 0%, #2e1065 55%, #4c1d95 100%)',
    auroraColors: ['#8b5cf6', '#ec4899', '#38bdf8'],
  },
  {
    id: 'synthwave',
    name: 'Synthwave',
    category: 'estetik',
    isLight: false,
    bgColor: '#120721',
    textColor: '#fdf4ff',
    accentColor: '#f472b6',
    gradient: 'linear-gradient(135deg, #170626 0%, #4a044e 50%, #1e1b4b 100%)',
    auroraColors: ['#f472b6', '#8b5cf6', '#22d3ee'],
  },
  {
    id: 'amber',
    name: 'Sunset Ember',
    category: 'estetik',
    isLight: false,
    bgColor: '#140b06',
    textColor: '#fff7ed',
    accentColor: '#fb923c',
    gradient: 'linear-gradient(135deg, #1c1008 0%, #431407 55%, #7c2d12 100%)',
    auroraColors: ['#f97316', '#eab308', '#ec4899'],
  },
  {
    id: 'aurora-nord',
    name: 'Nordic Ice',
    category: 'estetik',
    isLight: false,
    bgColor: '#1b2029',
    textColor: '#eceff4',
    accentColor: '#88c0d0',
    gradient: 'linear-gradient(135deg, #1e232d 0%, #2e3440 55%, #3b4252 100%)',
    auroraColors: ['#88c0d0', '#81a1c1', '#a3be8c'],
  },
  {
    id: 'coral',
    name: 'Coral Night',
    category: 'estetik',
    isLight: false,
    bgColor: '#18090c',
    textColor: '#fff1f2',
    accentColor: '#ff6b6b',
    gradient: 'linear-gradient(135deg, #1a0b0e 0%, #4c1d24 55%, #7f1d1d 100%)',
    auroraColors: ['#ff6b6b', '#f59e0b', '#ec4899'],
  },

  // TERANG
  {
    id: 'pure-light',
    name: 'Pure Snow',
    category: 'terang',
    isLight: true,
    bgColor: '#f8fafc',
    textColor: '#0f172a',
    accentColor: '#2563eb',
    gradient: 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 55%, #e2e8f0 100%)',
    auroraColors: ['#3b82f6', '#8b5cf6', '#06b6d4'],
  },
  {
    id: 'paper',
    name: 'Warm Paper',
    category: 'terang',
    isLight: true,
    bgColor: '#f4efe6',
    textColor: '#292524',
    accentColor: '#b45309',
    gradient: 'linear-gradient(135deg, #faf7f2 0%, #efe7d8 55%, #e7dcc8 100%)',
    auroraColors: ['#d97706', '#e11d48', '#0d9488'],
  },
  {
    id: 'sage',
    name: 'Sage Mist',
    category: 'terang',
    isLight: true,
    bgColor: '#eef3ee',
    textColor: '#1a2e22',
    accentColor: '#15803d',
    gradient: 'linear-gradient(135deg, #f4f8f4 0%, #e1ebe2 55%, #d1e2d3 100%)',
    auroraColors: ['#10b981', '#84cc16', '#06b6d4'],
  },
  {
    id: 'lavender',
    name: 'Lavender Haze',
    category: 'terang',
    isLight: true,
    bgColor: '#f4f1fb',
    textColor: '#2e1065',
    accentColor: '#7c3aed',
    gradient: 'linear-gradient(135deg, #faf8ff 0%, #ede9fe 55%, #ddd6fe 100%)',
    auroraColors: ['#8b5cf6', '#ec4899', '#38bdf8'],
  },
  {
    id: 'sky',
    name: 'Sky Breeze',
    category: 'terang',
    isLight: true,
    bgColor: '#eef6fc',
    textColor: '#0c2d48',
    accentColor: '#0284c7',
    gradient: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 55%, #bae6fd 100%)',
    auroraColors: ['#0ea5e9', '#6366f1', '#2dd4bf'],
  },
  {
    id: 'peach',
    name: 'Peach Cream',
    category: 'terang',
    isLight: true,
    bgColor: '#fdf3ec',
    textColor: '#431407',
    accentColor: '#ea580c',
    gradient: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 55%, #fed7aa 100%)',
    auroraColors: ['#fb923c', '#f43f5e', '#facc15'],
  },
]

export const GRADIENT_PRESETS: { id: string; name: string; value: string; isLight?: boolean }[] = [
  { id: 'noir', name: 'Noir', value: 'linear-gradient(135deg, #09090b 0%, #18181b 55%, #27272a 100%)' },
  { id: 'ocean', name: 'Ocean', value: 'linear-gradient(135deg, #030712 0%, #0c4a6e 60%, #155e75 100%)' },
  { id: 'dusk', name: 'Dusk', value: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 45%, #831843 100%)' },
  { id: 'ember', name: 'Ember', value: 'linear-gradient(135deg, #1c0f0a 0%, #7c2d12 55%, #b45309 100%)' },
  { id: 'pine', name: 'Pine', value: 'linear-gradient(135deg, #022c22 0%, #064e3b 50%, #115e59 100%)' },
  { id: 'plum', name: 'Plum', value: 'linear-gradient(135deg, #0f0720 0%, #4c1d95 55%, #701a75 100%)' },
  { id: 'velvet', name: 'Velvet', value: 'linear-gradient(135deg, #09090b 0%, #4c0519 55%, #881337 100%)' },
  { id: 'cosmos', name: 'Cosmos', value: 'linear-gradient(135deg, #020617 0%, #1e1b4b 50%, #0e7490 100%)' },
  { id: 'cloud', name: 'Cloud', value: 'linear-gradient(135deg, #ffffff 0%, #e2e8f0 55%, #cbd5e1 100%)', isLight: true },
  { id: 'sand', name: 'Sand', value: 'linear-gradient(135deg, #fffbeb 0%, #fde68a 50%, #fed7aa 100%)', isLight: true },
  { id: 'mist', name: 'Mist', value: 'linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 55%, #fae8ff 100%)', isLight: true },
  { id: 'mint', name: 'Mint', value: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 55%, #ccfbf1 100%)', isLight: true },
]

export interface FontOption {
  id: FontChoice
  label: string
  family: string
  preview: string
  digitWidthEm: number // Calibrated fixed width per digit char so ms NEVER jitter!
  sepWidthEm: number
  isCondensed?: boolean
}

export const FONT_OPTIONS: FontOption[] = [
  { id: 'mono', label: 'JetBrains', family: "'JetBrains Mono', ui-monospace, monospace", preview: '08:42', digitWidthEm: 0.62, sepWidthEm: 0.42 },
  { id: 'dmmono', label: 'DM Mono', family: "'DM Mono', ui-monospace, monospace", preview: '08:42', digitWidthEm: 0.62, sepWidthEm: 0.42 },
  { id: 'sans', label: 'Inter', family: "'Inter', system-ui, sans-serif", preview: '08:42', digitWidthEm: 0.62, sepWidthEm: 0.3 },
  { id: 'jakarta', label: 'Jakarta', family: "'Plus Jakarta Sans', system-ui, sans-serif", preview: '08:42', digitWidthEm: 0.64, sepWidthEm: 0.3 },
  { id: 'grotesk', label: 'Grotesk', family: "'Space Grotesk', system-ui, sans-serif", preview: '08:42', digitWidthEm: 0.61, sepWidthEm: 0.28 },
  { id: 'chakra', label: 'Sport', family: "'Chakra Petch', sans-serif", preview: '08:42', digitWidthEm: 0.61, sepWidthEm: 0.26 },
  { id: 'display', label: 'Event', family: "'Bebas Neue', Impact, sans-serif", preview: '08:42', digitWidthEm: 0.42, sepWidthEm: 0.22, isCondensed: true },
  { id: 'digital', label: 'LED', family: "'Orbitron', monospace", preview: '08:42', digitWidthEm: 0.78, sepWidthEm: 0.34 },
  { id: 'serif', label: 'Serif', family: "'Instrument Serif', Georgia, serif", preview: '08:42', digitWidthEm: 0.48, sepWidthEm: 0.24, isCondensed: true },
]

export const DIGIT_STYLE_OPTIONS: { id: DigitStyle; label: string }[] = [
  { id: 'minimal', label: 'Minimal' },
  { id: 'card', label: 'Kartu' },
  { id: 'flip', label: 'Flip' },
  { id: 'glass', label: 'Kaca' },
  { id: 'pill', label: 'Pill' },
  { id: 'glow', label: 'Glow' },
  { id: 'outline', label: 'Outline' },
]

export const DIGIT_ANIMATION_OPTIONS: { id: DigitAnimation; label: string; desc: string }[] = [
  { id: 'none', label: 'Statis', desc: 'Tajam' },
  { id: 'slide', label: 'Slide', desc: 'Geser' },
  { id: 'fade', label: 'Fade', desc: 'Halus' },
  { id: 'flip3d', label: 'Flip 3D', desc: 'Kartu' },
  { id: 'spring', label: 'Pop', desc: 'Elastis' },
  { id: 'blur', label: 'Blur', desc: 'Sinema' },
  { id: 'zoom', label: 'Zoom', desc: 'Denyut' },
  { id: 'glow-pulse', label: 'Pulse', desc: 'Cahaya' },
]

export const BACKGROUND_OPTIONS: { id: BackgroundType; label: string }[] = [
  { id: 'solid', label: 'Solid' },
  { id: 'gradient', label: 'Gradien' },
  { id: 'aurora', label: 'Aurora' },
  { id: 'mesh', label: 'Mesh' },
  { id: 'particles', label: 'Partikel' },
  { id: 'grid', label: 'Grid' },
  { id: 'waves', label: 'Ombak' },
  { id: 'spotlight', label: 'Sorot' },
  { id: 'image', label: 'Foto' },
]

export const SOUND_OPTIONS: { id: SoundChoice; label: string }[] = [
  { id: 'chime', label: 'Chime' },
  { id: 'bell', label: 'Bell' },
  { id: 'digital', label: 'Digital' },
  { id: 'radar', label: 'Radar' },
  { id: 'gong', label: 'Gong' },
  { id: 'none', label: 'Senyap' },
]

export const ACCENT_SWATCHES = [
  '#f59e0b',
  '#38bdf8',
  '#34d399',
  '#fb7185',
  '#a78bfa',
  '#fb923c',
  '#a3e635',
  '#2563eb',
  '#ec4899',
  '#2dd4bf',
  '#facc15',
  '#f4f4f5',
]

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  themeId: 'obsidian',
  isLight: false,
  bgColor: '#09090b',
  textColor: '#f4f4f5',
  accentColor: '#f59e0b',
  bgType: 'aurora',
  bgSpeed: 1,
  gradient: THEME_PRESETS[0].gradient,
  auroraColors: THEME_PRESETS[0].auroraColors,
  bgImage: '',
  bgBlur: 8,
  bgDim: 45,
  font: 'mono',
  fontWeight: 600,
  letterSpacing: 0,
  scale: 1,
  digitStyle: 'minimal',
  digitAnimation: 'slide',
  separator: ':',
  blinkSeparator: false,
  showMs: false,
  showSeconds: true,
  use24Hour: true,
  progressStyle: 'ring',
  ringThickness: 5,
  sound: 'chime',
  volume: 0.75,
  finalBeep: true,
  wakeLock: true,
  stageTitle: '',
  showStageTitle: true,
  showStageControls: true,
}

export const COUNTDOWN_PRESETS = [
  { label: '1 mnt', ms: 60_000 },
  { label: '3 mnt', ms: 180_000 },
  { label: '5 mnt', ms: 300_000 },
  { label: '10 mnt', ms: 600_000 },
  { label: '15 mnt', ms: 900_000 },
  { label: '30 mnt', ms: 1_800_000 },
  { label: '45 mnt', ms: 2_700_000 },
  { label: '1 jam', ms: 3_600_000 },
]

export const DEFAULT_POMODORO: PomodoroSettings = {
  focusMinutes: 25,
  shortMinutes: 5,
  longMinutes: 15,
  cyclesBeforeLong: 4,
  autoStart: false,
}

export const DEFAULT_INTERVAL: IntervalSettings = {
  prepSeconds: 5,
  workSeconds: 40,
  restSeconds: 20,
  rounds: 6,
  workLabel: 'KERJA',
  restLabel: 'ISTIRAHAT',
}

export const INTERVAL_PRESETS: { label: string; settings: IntervalSettings }[] = [
  {
    label: 'Tabata',
    settings: { prepSeconds: 5, workSeconds: 20, restSeconds: 10, rounds: 8, workLabel: 'KERJA', restLabel: 'ISTIRAHAT' },
  },
  {
    label: 'HIIT',
    settings: { prepSeconds: 5, workSeconds: 40, restSeconds: 20, rounds: 6, workLabel: 'KERJA', restLabel: 'ISTIRAHAT' },
  },
  {
    label: 'Debat 3/1',
    settings: { prepSeconds: 3, workSeconds: 180, restSeconds: 60, rounds: 4, workLabel: 'BICARA', restLabel: 'JEDA' },
  },
  {
    label: 'EMOM',
    settings: { prepSeconds: 5, workSeconds: 60, restSeconds: 0, rounds: 10, workLabel: 'SESI', restLabel: 'JEDA' },
  },
]

export const DEFAULT_REMINDERS: ReminderItem[] = [
  {
    id: 'water',
    title: 'Minum Air',
    icon: 'droplets',
    type: 'interval',
    intervalMinutes: 45,
    scheduledTime: '09:00',
    enabled: false,
    nextTriggerAt: Date.now() + 45 * 60_000,
  },
  {
    id: 'stretch',
    title: 'Peregangan',
    icon: 'stretch',
    type: 'interval',
    intervalMinutes: 60,
    scheduledTime: '10:00',
    enabled: false,
    nextTriggerAt: Date.now() + 60 * 60_000,
  },
  {
    id: 'eye',
    title: 'Istirahat Mata',
    icon: 'eye',
    type: 'interval',
    intervalMinutes: 20,
    scheduledTime: '11:00',
    enabled: false,
    nextTriggerAt: Date.now() + 20 * 60_000,
  },
]

export const DEFAULT_WORLD_CLOCKS: WorldClockZone[] = [
  { id: 'jakarta', city: 'Jakarta', timezone: 'Asia/Jakarta' },
  { id: 'makassar', city: 'Makassar', timezone: 'Asia/Makassar' },
  { id: 'jayapura', city: 'Jayapura', timezone: 'Asia/Jayapura' },
  { id: 'tokyo', city: 'Tokyo', timezone: 'Asia/Tokyo' },
]

export const WORLD_CLOCK_CATALOG: WorldClockZone[] = [
  { id: 'jakarta', city: 'Jakarta (WIB)', timezone: 'Asia/Jakarta' },
  { id: 'makassar', city: 'Makassar (WITA)', timezone: 'Asia/Makassar' },
  { id: 'jayapura', city: 'Jayapura (WIT)', timezone: 'Asia/Jayapura' },
  { id: 'singapore', city: 'Singapura', timezone: 'Asia/Singapore' },
  { id: 'tokyo', city: 'Tokyo', timezone: 'Asia/Tokyo' },
  { id: 'seoul', city: 'Seoul', timezone: 'Asia/Seoul' },
  { id: 'makkah', city: 'Makkah', timezone: 'Asia/Riyadh' },
  { id: 'dubai', city: 'Dubai', timezone: 'Asia/Dubai' },
  { id: 'london', city: 'London', timezone: 'Europe/London' },
  { id: 'paris', city: 'Paris', timezone: 'Europe/Paris' },
  { id: 'newyork', city: 'New York', timezone: 'America/New_York' },
  { id: 'la', city: 'Los Angeles', timezone: 'America/Los_Angeles' },
  { id: 'sydney', city: 'Sydney', timezone: 'Australia/Sydney' },
]

export function getFontOption(font: FontChoice): FontOption {
  return FONT_OPTIONS.find((f) => f.id === font) ?? FONT_OPTIONS[0]
}

export function getFontFamily(font: FontChoice): string {
  return getFontOption(font).family
}

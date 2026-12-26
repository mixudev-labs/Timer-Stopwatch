import React, { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Image as ImageIcon,
  Palette,
  RotateCcw,
  Shuffle,
  Sliders,
  Sparkles,
  Type,
  Upload,
  Volume2,
  X,
} from 'lucide-react'
import {
  ACCENT_SWATCHES,
  BACKGROUND_OPTIONS,
  DEFAULT_APPEARANCE,
  DIGIT_ANIMATION_OPTIONS,
  DIGIT_STYLE_OPTIONS,
  FONT_OPTIONS,
  GRADIENT_PRESETS,
  SOUND_OPTIONS,
  THEME_PRESETS,
} from '../lib/presets'
import { playSoundOnce, unlockAudio } from '../lib/audio'
import { hexToContrastText } from '../lib/time'
import type {
  AppearanceSettings,
  ProgressStyle,
  SeparatorStyle,
  SoundChoice,
  ThemeCategory,
} from '../types'

interface CustomizationDrawerProps {
  open: boolean
  onClose: () => void
  settings: AppearanceSettings
  onChange: (next: AppearanceSettings) => void
}

type DrawerTab = 'tema' | 'waktu' | 'latar' | 'layar'

const CATEGORY_TABS: { id: ThemeCategory; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'gelap', label: 'Gelap' },
  { id: 'panggung', label: 'Event' },
  { id: 'estetik', label: 'Estetik' },
  { id: 'terang', label: 'Terang' },
]

export const CustomizationDrawer: React.FC<CustomizationDrawerProps> = ({
  open,
  onClose,
  settings,
  onChange,
}) => {
  const [tab, setTab] = useState<DrawerTab>('tema')
  const [themeCat, setThemeCat] = useState<ThemeCategory>('semua')
  const fileRef = useRef<HTMLInputElement | null>(null)

  const update = <K extends keyof AppearanceSettings>(key: K, value: AppearanceSettings[K]) => {
    onChange({ ...settings, [key]: value })
  }

  const applyThemePreset = (id: string) => {
    const preset = THEME_PRESETS.find((t) => t.id === id)
    if (!preset) return
    onChange({
      ...settings,
      themeId: preset.id,
      isLight: preset.isLight,
      bgColor: preset.bgColor,
      textColor: preset.textColor,
      accentColor: preset.accentColor,
      gradient: preset.gradient,
      auroraColors: preset.auroraColors,
      bgType: settings.bgType === 'image' ? 'aurora' : settings.bgType,
    })
  }

  const randomizeStyle = () => {
    const theme = THEME_PRESETS[Math.floor(Math.random() * THEME_PRESETS.length)]
    const bgPool = ['aurora', 'mesh', 'particles', 'waves', 'spotlight', 'gradient'] as const
    const animPool = ['slide', 'fade', 'flip3d', 'spring', 'blur', 'zoom'] as const
    const fontPool = FONT_OPTIONS[Math.floor(Math.random() * FONT_OPTIONS.length)]
    const stylePool = DIGIT_STYLE_OPTIONS[Math.floor(Math.random() * DIGIT_STYLE_OPTIONS.length)]
    onChange({
      ...settings,
      themeId: theme.id,
      isLight: theme.isLight,
      bgColor: theme.bgColor,
      textColor: theme.textColor,
      accentColor: theme.accentColor,
      gradient: theme.gradient,
      auroraColors: theme.auroraColors,
      bgType: bgPool[Math.floor(Math.random() * bgPool.length)],
      digitAnimation: animPool[Math.floor(Math.random() * animPool.length)],
      font: fontPool.id,
      digitStyle: stylePool.id,
    })
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ ...settings, bgImage: reader.result, bgType: 'image' })
      }
    }
    reader.readAsDataURL(file)
  }

  const panelBg = settings.isLight
    ? 'linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(246,248,251,0.96) 100%)'
    : 'linear-gradient(180deg, rgba(20,20,26,0.94) 0%, rgba(11,11,15,0.96) 100%)'
  const chipBg = settings.isLight ? 'rgba(15,23,42,0.055)' : 'rgba(255,255,255,0.065)'
  const borderCol = settings.isLight ? 'rgba(15,23,42,0.09)' : 'rgba(255,255,255,0.1)'
  const accentText = hexToContrastText(settings.accentColor)

  const filteredThemes =
    themeCat === 'semua'
      ? THEME_PRESETS
      : THEME_PRESETS.filter((t) => t.category === themeCat)

  const TABS: { id: DrawerTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'tema', label: 'Tema', icon: Palette },
    { id: 'waktu', label: 'Waktu', icon: Type },
    { id: 'latar', label: 'Latar', icon: ImageIcon },
    { id: 'layar', label: 'Suara', icon: Sliders },
  ]

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end items-end md:items-stretch">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/25 backdrop-blur-[3px]"
            onClick={onClose}
          />

          <motion.aside
            initial={{ opacity: 0, x: 48, y: 24 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 40, y: 20 }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
            className="relative w-full md:w-[420px] max-h-[85vh] md:max-h-full rounded-t-[28px] md:rounded-none md:rounded-l-[28px] flex flex-col shadow-2xl border-t md:border-t-0 md:border-l backdrop-blur-2xl overflow-hidden"
            style={{
              background: panelBg,
              borderColor: borderCol,
              color: settings.textColor,
              boxShadow: settings.isLight
                ? '-20px 0 80px rgba(15,23,42,0.12)'
                : `-24px 0 90px rgba(0,0,0,0.65), inset 1px 0 0 rgba(255,255,255,0.06)`,
            }}
          >
            {/* Ambient header glow */}
            <div
              className="absolute top-0 left-0 right-0 h-28 pointer-events-none"
              style={{
                background: `radial-gradient(65% 100% at 50% 0%, ${settings.accentColor}20 0%, transparent 100%)`,
              }}
            />

            {/* Mobile handle */}
            <div className="md:hidden flex justify-center pt-2.5 pb-0.5 relative z-10">
              <div
                className="w-10 h-1 rounded-full"
                style={{ background: settings.isLight ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.2)' }}
              />
            </div>

            {/* Header */}
            <div
              className="relative z-10 flex items-center justify-between px-5 py-4 border-b shrink-0"
              style={{ borderColor: borderCol }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-2xl flex items-center justify-center"
                  style={{
                    background: `${settings.accentColor}22`,
                    color: settings.accentColor,
                  }}
                >
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold tracking-tight leading-none">Studio Tampilan</h2>
                  <p className="text-[11px] opacity-55 mt-1 leading-none">
                    {THEME_PRESETS.length} tema • {DIGIT_ANIMATION_OPTIONS.length} animasi
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={randomizeStyle}
                  className="h-8 px-2.5 rounded-full flex items-center gap-1 text-[11px] font-medium transition hover:scale-105 cursor-pointer"
                  style={{ background: chipBg }}
                  title="Acak gaya"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Acak</span>
                </button>
                <button
                  onClick={() => onChange(DEFAULT_APPEARANCE)}
                  className="w-8 h-8 rounded-full flex items-center justify-center opacity-70 hover:opacity-100 transition cursor-pointer"
                  style={{ background: chipBg }}
                  title="Reset default"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full flex items-center justify-center opacity-75 hover:opacity-100 transition cursor-pointer"
                  style={{ background: chipBg }}
                  aria-label="Tutup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Animated Pill Tabs */}
            <div className="relative z-10 px-5 pt-3.5 shrink-0">
              <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl" style={{ background: chipBg }}>
                {TABS.map((t) => {
                  const Icon = t.icon
                  const active = tab === t.id
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id)}
                      className="relative flex items-center justify-center gap-1.5 h-9 rounded-xl text-xs font-medium transition cursor-pointer"
                      style={{ color: active ? accentText : undefined, opacity: active ? 1 : 0.72 }}
                    >
                      {active && (
                        <motion.span
                          layoutId="studio-tab-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl shadow-sm"
                          style={{ background: settings.accentColor }}
                        />
                      )}
                      <Icon className="w-3.5 h-3.5 relative z-10" />
                      <span className="relative z-10">{t.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Tab Content */}
            <div className="relative z-10 flex-1 overflow-y-auto px-5 py-4 space-y-5 safe-pb">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-5"
                >
                  {tab === 'tema' && (
                    <>
                      {/* Category filter chips */}
                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                        {CATEGORY_TABS.map((c) => {
                          const active = themeCat === c.id
                          return (
                            <button
                              key={c.id}
                              onClick={() => setThemeCat(c.id)}
                              className="px-3 py-1.5 rounded-full text-[11px] font-semibold shrink-0 transition cursor-pointer"
                              style={{
                                background: active ? `${settings.accentColor}26` : chipBg,
                                color: active ? settings.accentColor : undefined,
                                border: `1px solid ${active ? `${settings.accentColor}55` : 'transparent'}`,
                              }}
                            >
                              {c.label}
                            </button>
                          )
                        })}
                      </div>

                      {/* Mini Preview Theme Cards */}
                      <div className="grid grid-cols-2 gap-2.5">
                        {filteredThemes.map((preset) => {
                          const active = settings.themeId === preset.id
                          return (
                            <button
                              key={preset.id}
                              onClick={() => applyThemePreset(preset.id)}
                              className="group relative rounded-2xl p-3 flex flex-col justify-between h-20 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer text-left overflow-hidden"
                              style={{
                                background: preset.gradient,
                                color: preset.textColor,
                                border: `2px solid ${active ? preset.accentColor : 'transparent'}`,
                                boxShadow: active
                                  ? `0 8px 24px -8px ${preset.accentColor}66`
                                  : 'inset 0 0 0 1px rgba(128,128,128,0.18)',
                              }}
                            >
                              <div
                                className="absolute -right-4 -top-4 w-16 h-16 rounded-full blur-xl opacity-45"
                                style={{ background: preset.accentColor }}
                              />
                              <div className="relative z-10 flex items-center justify-between">
                                <span
                                  className="w-3 h-3 rounded-full"
                                  style={{
                                    background: preset.accentColor,
                                    boxShadow: `0 0 8px ${preset.accentColor}`,
                                  }}
                                />
                                <span className="text-sm font-semibold tabular-nums opacity-90 tracking-tight">
                                  08:42
                                </span>
                              </div>
                              <span className="relative z-10 text-[11px] font-semibold truncate opacity-90">
                                {preset.name}
                              </span>
                            </button>
                          )
                        })}
                      </div>

                      {/* Accent swatches */}
                      <div className="space-y-2.5 pt-1">
                        <SectionTitle label="Warna Aksen" />
                        <div className="flex flex-wrap items-center gap-2">
                          {ACCENT_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              onClick={() => update('accentColor', hex)}
                              className="w-7 h-7 rounded-full transition hover:scale-110 cursor-pointer"
                              style={{
                                background: hex,
                                boxShadow:
                                  settings.accentColor.toLowerCase() === hex.toLowerCase()
                                    ? `0 0 0 2px ${settings.bgColor}, 0 0 0 4px ${hex}`
                                    : 'inset 0 0 0 1px rgba(128,128,128,0.32)',
                              }}
                            />
                          ))}
                          <label
                            className="w-7 h-7 rounded-full overflow-hidden cursor-pointer border"
                            style={{ borderColor: borderCol }}
                            title="Warna custom"
                          >
                            <input
                              type="color"
                              value={settings.accentColor}
                              onChange={(e) => update('accentColor', e.target.value)}
                              className="w-10 h-10 -m-1.5 cursor-pointer"
                            />
                          </label>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <ColorCard
                          label="Warna Teks"
                          value={settings.textColor}
                          bg={chipBg}
                          onChange={(v) => update('textColor', v)}
                        />
                        <ColorCard
                          label="Warna Dasar"
                          value={settings.bgColor}
                          bg={chipBg}
                          onChange={(v) => update('bgColor', v)}
                        />
                      </div>
                    </>
                  )}

                  {tab === 'waktu' && (
                    <>
                      {/* Digit Animations */}
                      <div className="space-y-2.5">
                        <SectionTitle label="Animasi Digit" />
                        <div className="grid grid-cols-4 gap-1.5">
                          {DIGIT_ANIMATION_OPTIONS.map((a) => {
                            const active = settings.digitAnimation === a.id
                            return (
                              <button
                                key={a.id}
                                onClick={() => update('digitAnimation', a.id)}
                                className="py-2 px-1 rounded-xl flex flex-col items-center justify-center transition hover:scale-[1.03] cursor-pointer"
                                style={{
                                  background: active ? settings.accentColor : chipBg,
                                  color: active ? accentText : undefined,
                                }}
                              >
                                <span className="text-[11px] font-semibold leading-tight">{a.label}</span>
                                <span className="text-[9px] opacity-65 mt-0.5 leading-none">{a.desc}</span>
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      {/* Fonts */}
                      <div className="space-y-2.5">
                        <SectionTitle label="Font Waktu" />
                        <div className="grid grid-cols-3 gap-2">
                          {FONT_OPTIONS.map((f) => {
                            const active = settings.font === f.id
                            return (
                              <button
                                key={f.id}
                                onClick={() => update('font', f.id)}
                                className="px-2 py-2.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition hover:scale-[1.02] cursor-pointer"
                                style={{
                                  background: active ? `${settings.accentColor}22` : chipBg,
                                  border: `1.5px solid ${active ? settings.accentColor : 'transparent'}`,
                                }}
                              >
                                <span
                                  className="text-lg tabular-nums leading-none"
                                  style={{ fontFamily: f.family }}
                                >
                                  {f.preview}
                                </span>
                                <span className="text-[10px] font-medium opacity-65 mt-1">{f.label}</span>
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      {/* Digit Styles */}
                      <div className="space-y-2.5">
                        <SectionTitle label="Gaya Digit" />
                        <div className="grid grid-cols-4 gap-1.5">
                          {DIGIT_STYLE_OPTIONS.map((d) => {
                            const active = settings.digitStyle === d.id
                            return (
                              <button
                                key={d.id}
                                onClick={() => update('digitStyle', d.id)}
                                className="h-9 rounded-xl text-[11px] font-semibold transition cursor-pointer"
                                style={{
                                  background: active ? settings.accentColor : chipBg,
                                  color: active ? accentText : undefined,
                                }}
                              >
                                {d.label}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      {/* Fine sliders */}
                      <div className="space-y-3 p-3.5 rounded-2xl" style={{ background: chipBg }}>
                        <SliderRow
                          label="Ukuran"
                          valueLabel={`${Math.round(settings.scale * 100)}%`}
                          min={0.65}
                          max={1.35}
                          step={0.05}
                          value={settings.scale}
                          onChange={(v) => update('scale', v)}
                        />
                        <SliderRow
                          label="Ketebalan"
                          valueLabel={String(settings.fontWeight)}
                          min={300}
                          max={700}
                          step={100}
                          value={settings.fontWeight}
                          onChange={(v) => update('fontWeight', v)}
                        />
                        <SliderRow
                          label="Jarak Huruf"
                          valueLabel={settings.letterSpacing.toFixed(2)}
                          min={-0.04}
                          max={0.14}
                          step={0.01}
                          value={settings.letterSpacing}
                          onChange={(v) => update('letterSpacing', v)}
                        />
                        {settings.progressStyle === 'ring' && (
                          <SliderRow
                            label="Tebal Ring"
                            valueLabel={`${settings.ringThickness}px`}
                            min={2}
                            max={14}
                            step={1}
                            value={settings.ringThickness}
                            onChange={(v) => update('ringThickness', v)}
                          />
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <SectionTitle label="Pemisah" />
                          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl" style={{ background: chipBg }}>
                            {([
                              { id: ':' as SeparatorStyle, label: ':' },
                              { id: '.' as SeparatorStyle, label: '.' },
                              { id: ' ' as SeparatorStyle, label: '␣' },
                            ]).map((sep) => (
                              <button
                                key={sep.id}
                                onClick={() => update('separator', sep.id)}
                                className="h-8 rounded-lg text-sm font-bold cursor-pointer"
                                style={{
                                  background: settings.separator === sep.id ? settings.accentColor : 'transparent',
                                  color: settings.separator === sep.id ? accentText : undefined,
                                }}
                              >
                                {sep.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <SectionTitle label="Progres" />
                          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl" style={{ background: chipBg }}>
                            {([
                              { id: 'none' as ProgressStyle, label: 'Off' },
                              { id: 'bar' as ProgressStyle, label: 'Garis' },
                              { id: 'ring' as ProgressStyle, label: 'Ring' },
                            ]).map((pr) => (
                              <button
                                key={pr.id}
                                onClick={() => update('progressStyle', pr.id)}
                                className="h-8 rounded-lg text-[11px] font-semibold cursor-pointer"
                                style={{
                                  background: settings.progressStyle === pr.id ? settings.accentColor : 'transparent',
                                  color: settings.progressStyle === pr.id ? accentText : undefined,
                                }}
                              >
                                {pr.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <ToggleRow label="Kedip pemisah" checked={settings.blinkSeparator} accent={settings.accentColor} isLight={settings.isLight} onChange={(v) => update('blinkSeparator', v)} />
                        <ToggleRow label="Milidetik (Timer)" checked={settings.showMs} accent={settings.accentColor} isLight={settings.isLight} onChange={(v) => update('showMs', v)} />
                        <ToggleRow label="Detik (Jam)" checked={settings.showSeconds} accent={settings.accentColor} isLight={settings.isLight} onChange={(v) => update('showSeconds', v)} />
                        <ToggleRow label="Format 24 jam" checked={settings.use24Hour} accent={settings.accentColor} isLight={settings.isLight} onChange={(v) => update('use24Hour', v)} />
                      </div>
                    </>
                  )}

                  {tab === 'latar' && (
                    <>
                      <div className="space-y-2.5">
                        <SectionTitle label="Jenis & Animasi Latar" />
                        <div className="grid grid-cols-3 gap-1.5">
                          {BACKGROUND_OPTIONS.map((b) => {
                            const active = settings.bgType === b.id
                            return (
                              <button
                                key={b.id}
                                onClick={() => update('bgType', b.id)}
                                className="h-10 rounded-xl text-xs font-semibold transition hover:scale-[1.02] cursor-pointer"
                                style={{
                                  background: active ? settings.accentColor : chipBg,
                                  color: active ? accentText : undefined,
                                }}
                              >
                                {b.label}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      {['aurora', 'mesh', 'particles', 'grid', 'waves', 'spotlight'].includes(settings.bgType) && (
                        <div className="p-3.5 rounded-2xl space-y-3" style={{ background: chipBg }}>
                          <SliderRow
                            label="Kecepatan Animasi"
                            valueLabel={`${settings.bgSpeed.toFixed(1)}×`}
                            min={0.4}
                            max={2}
                            step={0.1}
                            value={settings.bgSpeed}
                            onChange={(v) => update('bgSpeed', v)}
                          />
                          {['aurora', 'mesh', 'particles', 'waves', 'spotlight'].includes(settings.bgType) && (
                            <div className="grid grid-cols-3 gap-2 pt-1">
                              {settings.auroraColors.map((col, idx) => (
                                <label
                                  key={idx}
                                  className="h-10 rounded-xl flex items-center justify-center cursor-pointer border"
                                  style={{ background: col, borderColor: 'rgba(255,255,255,0.2)' }}
                                >
                                  <input
                                    type="color"
                                    value={col}
                                    onChange={(e) => {
                                      const next = [...settings.auroraColors] as [string, string, string]
                                      next[idx] = e.target.value
                                      update('auroraColors', next)
                                    }}
                                    className="sr-only"
                                  />
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {settings.bgType === 'gradient' && (
                        <div className="grid grid-cols-3 gap-2">
                          {GRADIENT_PRESETS.map((g) => {
                            const active = settings.gradient === g.value
                            return (
                              <button
                                key={g.id}
                                onClick={() =>
                                  onChange({
                                    ...settings,
                                    gradient: g.value,
                                    isLight: Boolean(g.isLight),
                                    textColor: g.isLight ? '#0f172a' : '#f4f4f5',
                                  })
                                }
                                className="h-14 rounded-2xl px-2.5 flex items-end pb-1.5 text-[11px] font-semibold cursor-pointer"
                                style={{
                                  background: g.value,
                                  color: g.isLight ? '#0f172a' : '#f8fafc',
                                  border: `2px solid ${active ? settings.accentColor : 'transparent'}`,
                                }}
                              >
                                {g.name}
                              </button>
                            )
                          })}
                        </div>
                      )}

                      {settings.bgType === 'image' && (
                        <div className="space-y-3">
                          <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                          <button
                            onClick={() => fileRef.current?.click()}
                            className="w-full h-12 rounded-2xl flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer transition hover:opacity-90"
                            style={{ background: chipBg }}
                          >
                            <Upload className="w-4 h-4" />
                            Upload Foto dari Perangkat
                          </button>
                          <input
                            type="url"
                            value={settings.bgImage.startsWith('data:') ? '' : settings.bgImage}
                            onChange={(e) => update('bgImage', e.target.value)}
                            placeholder="Atau tempel URL gambar..."
                            className="w-full h-10 rounded-xl px-3 text-xs outline-none"
                            style={{ background: chipBg, color: settings.textColor }}
                          />
                          <div className="p-3.5 rounded-2xl space-y-3" style={{ background: chipBg }}>
                            <SliderRow
                              label="Blur"
                              valueLabel={`${settings.bgBlur}px`}
                              min={0}
                              max={30}
                              step={1}
                              value={settings.bgBlur}
                              onChange={(v) => update('bgBlur', v)}
                            />
                            <SliderRow
                              label="Redup"
                              valueLabel={`${settings.bgDim}%`}
                              min={0}
                              max={85}
                              step={1}
                              value={settings.bgDim}
                              onChange={(v) => update('bgDim', v)}
                            />
                          </div>
                        </div>
                      )}

                      {settings.bgType === 'solid' && (
                        <ColorCard
                          label="Warna Latar"
                          value={settings.bgColor}
                          bg={chipBg}
                          onChange={(v) => update('bgColor', v)}
                        />
                      )}
                    </>
                  )}

                  {tab === 'layar' && (
                    <>
                      <div className="space-y-2.5">
                        <SectionTitle label="Nada Dering" />
                        <div className="flex items-center gap-2">
                          <select
                            value={settings.sound}
                            onChange={(e) => update('sound', e.target.value as SoundChoice)}
                            className="flex-1 h-11 rounded-2xl px-3.5 text-xs font-medium outline-none cursor-pointer"
                            style={{ background: chipBg, color: settings.textColor }}
                          >
                            {SOUND_OPTIONS.map((s) => (
                              <option
                                key={s.id}
                                value={s.id}
                                style={{ background: settings.isLight ? '#fff' : '#18181b' }}
                              >
                                {s.label}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => {
                              unlockAudio()
                              playSoundOnce(settings.sound, settings.volume)
                            }}
                            className="w-11 h-11 rounded-2xl flex items-center justify-center cursor-pointer transition hover:scale-105"
                            style={{ background: settings.accentColor, color: accentText }}
                            aria-label="Tes suara"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="p-3.5 rounded-2xl" style={{ background: chipBg }}>
                          <SliderRow
                            label="Volume"
                            valueLabel={`${Math.round(settings.volume * 100)}%`}
                            min={0}
                            max={1}
                            step={0.05}
                            value={settings.volume}
                            onChange={(v) => update('volume', v)}
                          />
                        </div>
                      </div>

                      <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: borderCol }}>
                        <SectionTitle label="Mode Fullscreen / Event" />
                        <input
                          type="text"
                          value={settings.stageTitle}
                          onChange={(e) => update('stageTitle', e.target.value)}
                          placeholder="Judul acara / lomba (opsional)"
                          maxLength={40}
                          className="w-full h-11 rounded-2xl px-4 text-xs outline-none"
                          style={{ background: chipBg, color: settings.textColor }}
                        />
                        <div className="space-y-1">
                          <ToggleRow label="Tampil judul di fullscreen" checked={settings.showStageTitle} accent={settings.accentColor} isLight={settings.isLight} onChange={(v) => update('showStageTitle', v)} />
                          <ToggleRow label="Kontrol saat ketuk/hover" checked={settings.showStageControls} accent={settings.accentColor} isLight={settings.isLight} onChange={(v) => update('showStageControls', v)} />
                          <ToggleRow label="Beep 5 detik terakhir" checked={settings.finalBeep} accent={settings.accentColor} isLight={settings.isLight} onChange={(v) => update('finalBeep', v)} />
                          <ToggleRow label="Cegah layar tidur" checked={settings.wakeLock} accent={settings.accentColor} isLight={settings.isLight} onChange={(v) => update('wakeLock', v)} />
                        </div>
                      </div>

                      <div className="pt-2 border-t flex flex-wrap gap-1.5 text-[11px] opacity-65" style={{ borderColor: borderCol }}>
                        {['Space · Mulai', 'R · Reset', 'F · Fullscreen', 'L · Lap', 'Esc · Keluar'].map((k) => (
                          <span key={k} className="px-2.5 py-1 rounded-lg font-medium" style={{ background: chipBg }}>
                            {k}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}

const SectionTitle: React.FC<{ label: string }> = ({ label }) => (
  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-55">
    {label}
  </div>
)

const SliderRow: React.FC<{
  label: string
  valueLabel: string
  min: number
  max: number
  step: number
  value: number
  onChange: (v: number) => void
}> = ({ label, valueLabel, min, max, step, value, onChange }) => (
  <div>
    <div className="flex justify-between text-xs mb-1.5">
      <span className="opacity-70 font-medium">{label}</span>
      <span className="tabular-nums font-semibold opacity-90">{valueLabel}</span>
    </div>
    <input
      type="range"
      className="ergo-range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
    />
  </div>
)

const ColorCard: React.FC<{
  label: string
  value: string
  bg: string
  onChange: (v: string) => void
}> = ({ label, value, bg, onChange }) => (
  <label
    className="p-3 rounded-2xl flex items-center justify-between cursor-pointer"
    style={{ background: bg }}
  >
    <span className="text-xs font-medium opacity-85">{label}</span>
    <span
      className="w-7 h-7 rounded-lg overflow-hidden border border-white/20 shrink-0"
      style={{ background: value }}
    >
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-10 h-10 -m-1.5 opacity-0 cursor-pointer"
      />
    </span>
  </label>
)

const ToggleRow: React.FC<{
  label: string
  checked: boolean
  accent: string
  isLight: boolean
  onChange: (val: boolean) => void
}> = ({ label, checked, accent, isLight, onChange }) => (
  <div className="flex items-center justify-between py-1.5">
    <span className="text-xs font-medium opacity-82">{label}</span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0"
      style={{
        background: checked ? accent : isLight ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.16)',
      }}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className="block w-4 h-4 rounded-full bg-white shadow"
        style={{ marginLeft: checked ? '24px' : '4px' }}
      />
    </button>
  </div>
)

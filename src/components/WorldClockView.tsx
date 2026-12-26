import React, { useState } from 'react'
import { Globe, Plus, X } from 'lucide-react'
import { ClockDisplay } from './ClockDisplay'
import { Modal } from './Modal'
import { WORLD_CLOCK_CATALOG } from '../lib/presets'
import {
  formatClockParts,
  formatDateLong,
  getTimezoneOffsetLabel,
  hexToContrastText,
} from '../lib/time'
import type { AppearanceSettings, WorldClockZone } from '../types'

interface WorldClockViewProps {
  zones: WorldClockZone[]
  onChangeZones: (z: WorldClockZone[]) => void
  settings: AppearanceSettings
  stageMode: boolean
  now: Date
}

export const WorldClockView: React.FC<WorldClockViewProps> = ({
  zones,
  onChangeZones,
  settings,
  stageMode,
  now,
}) => {
  const [pickerOpen, setPickerOpen] = useState(false)

  const localParts = formatClockParts(now, undefined, settings.use24Hour)
  const segments = settings.showSeconds
    ? [{ value: localParts.hour }, { value: localParts.minute }, { value: localParts.second }]
    : [{ value: localParts.hour }, { value: localParts.minute }]

  const available = WORLD_CLOCK_CATALOG.filter((z) => !zones.some((x) => x.id === z.id))
  const accentText = hexToContrastText(settings.accentColor)
  const chipBg = settings.isLight ? 'rgba(15,23,42,0.055)' : 'rgba(255,255,255,0.07)'

  return (
    <div className="flex flex-col items-center justify-center w-full h-full px-4 gap-6 sm:gap-8 overflow-y-auto pb-28 md:pb-8">
      <div className="flex flex-col items-center gap-3">
        <ClockDisplay
          segments={segments}
          period={localParts.period}
          label={stageMode ? settings.stageTitle || undefined : undefined}
          settings={settings}
          stageMode={stageMode}
        />
        {!stageMode && (
          <div className="text-xs sm:text-sm tracking-wide opacity-65">
            {formatDateLong(now)}
          </div>
        )}
      </div>

      {!stageMode && (
        <div className="w-full max-w-2xl">
          <div className="flex items-center justify-between px-1 mb-2.5">
            <span className="text-xs font-medium uppercase tracking-[0.18em] opacity-60">
              Zona Waktu
            </span>
            {available.length > 0 && (
              <button
                onClick={() => setPickerOpen(true)}
                className="h-8 px-3 rounded-full text-xs font-semibold flex items-center gap-1 transition hover:scale-105 cursor-pointer"
                style={{ background: settings.accentColor, color: accentText }}
              >
                <Plus className="w-3.5 h-3.5" />
                Kota
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {zones.map((zone) => {
              const p = formatClockParts(now, zone.timezone, settings.use24Hour)
              return (
                <div
                  key={zone.id}
                  className="group glass-panel rounded-2xl p-3.5 relative flex flex-col justify-between gap-1.5"
                >
                  <button
                    onClick={() => onChangeZones(zones.filter((z) => z.id !== zone.id))}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-70 hover:opacity-100 transition cursor-pointer"
                    aria-label="Hapus"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <div className="text-xs font-medium opacity-75 truncate pr-4">{zone.city}</div>
                  <div className="text-2xl font-semibold tabular-nums tracking-tight">
                    {p.hour}:{p.minute}
                    {p.period && <span className="text-[10px] ml-1 opacity-55">{p.period}</span>}
                  </div>
                  <div className="text-[10px] opacity-50 tabular-nums">
                    {getTimezoneOffsetLabel(zone.timezone)}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <Modal
        open={pickerOpen && !stageMode}
        onClose={() => setPickerOpen(false)}
        title="Tambah Zona Waktu"
        subtitle="Pilih kota untuk ditampilkan di daftar jam dunia"
        icon={<Globe className="w-5 h-5" />}
        isLight={settings.isLight}
        accentColor={settings.accentColor}
        textColor={settings.textColor}
        maxWidth="md"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {available.map((z) => {
            const p = formatClockParts(now, z.timezone, settings.use24Hour)
            return (
              <button
                key={z.id}
                onClick={() => {
                  onChangeZones([...zones, z])
                  setPickerOpen(false)
                }}
                className="px-4 py-3.5 rounded-2xl flex items-center justify-between transition hover:scale-[1.02] cursor-pointer"
                style={{ background: chipBg }}
              >
                <div className="text-left min-w-0">
                  <div className="text-xs font-semibold truncate">{z.city}</div>
                  <div className="text-[10px] opacity-55 tabular-nums">
                    {getTimezoneOffsetLabel(z.timezone)}
                  </div>
                </div>
                <span className="text-base font-semibold tabular-nums ml-2">
                  {p.hour}:{p.minute}
                </span>
              </button>
            )
          })}
        </div>
      </Modal>
    </div>
  )
}

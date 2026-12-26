import React, { useState } from 'react'
import { AlarmClock, Check, Plus, Trash2, Volume2 } from 'lucide-react'
import { Modal } from './Modal'
import { SOUND_OPTIONS } from '../lib/presets'
import { playSoundOnce, unlockAudio } from '../lib/audio'
import { DAY_SHORT, formatAlarmTime, formatDaysSummary, hexToContrastText, pad2 } from '../lib/time'
import type { AlarmItem, AppearanceSettings, SoundChoice } from '../types'

interface AlarmViewProps {
  alarms: AlarmItem[]
  onChangeAlarms: (next: AlarmItem[]) => void
  settings: AppearanceSettings
  now: Date
}

export const AlarmView: React.FC<AlarmViewProps> = ({
  alarms,
  onChangeAlarms,
  settings,
  now,
}) => {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [timeVal, setTimeVal] = useState('07:00')
  const [label, setLabel] = useState('')
  const [days, setDays] = useState<number[]>([])
  const [sound, setSound] = useState<SoundChoice>(settings.sound)

  const openCreate = () => {
    setEditingId(null)
    const d = new Date(now.getTime() + 5 * 60_000)
    setTimeVal(`${pad2(d.getHours())}:${pad2(d.getMinutes())}`)
    setLabel('')
    setDays([])
    setSound(settings.sound)
    setModalOpen(true)
  }

  const openEdit = (a: AlarmItem) => {
    setEditingId(a.id)
    setTimeVal(`${pad2(a.hour)}:${pad2(a.minute)}`)
    setLabel(a.label)
    setDays(a.days)
    setSound(a.sound)
    setModalOpen(true)
  }

  const saveAlarm = (e: React.FormEvent) => {
    e.preventDefault()
    unlockAudio()
    const [hStr, mStr] = timeVal.split(':')
    const hour = Math.max(0, Math.min(23, parseInt(hStr, 10) || 0))
    const minute = Math.max(0, Math.min(59, parseInt(mStr, 10) || 0))
    if (editingId) {
      onChangeAlarms(
        alarms.map((a) =>
          a.id === editingId
            ? { ...a, hour, minute, label: label.trim(), days, sound, enabled: true, lastTriggeredKey: undefined }
            : a
        )
      )
    } else {
      const next: AlarmItem = {
        id: `al-${Date.now()}`,
        hour,
        minute,
        label: label.trim(),
        days,
        sound,
        enabled: true,
      }
      onChangeAlarms([next, ...alarms].sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute)))
    }
    setModalOpen(false)
  }

  const toggleAlarm = (id: string) => {
    unlockAudio()
    onChangeAlarms(
      alarms.map((a) => (a.id === id ? { ...a, enabled: !a.enabled, lastTriggeredKey: undefined } : a))
    )
  }

  const deleteAlarm = (id: string) => {
    onChangeAlarms(alarms.filter((a) => a.id !== id))
  }

  const toggleDay = (day: number) => {
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]))
  }

  const nowStr = formatAlarmTime(now.getHours(), now.getMinutes(), settings.use24Hour)
  const accentText = hexToContrastText(settings.accentColor)
  const chipBg = settings.isLight ? 'rgba(15,23,42,0.055)' : 'rgba(255,255,255,0.07)'

  return (
    <div className="flex flex-col items-center w-full h-full px-4 py-4 sm:py-8 overflow-y-auto pb-28 md:pb-10">
      <div className="text-center mb-6 sm:mb-8">
        <div className="text-5xl sm:text-6xl font-semibold tabular-nums tracking-tight">
          {nowStr.text}
          {nowStr.period && <span className="text-lg ml-1.5 opacity-60">{nowStr.period}</span>}
        </div>
      </div>

      <div className="w-full max-w-lg space-y-3">
        <div className="flex items-center justify-between px-1 mb-2">
          <span className="text-xs font-medium uppercase tracking-[0.18em] opacity-60">
            Alarm ({alarms.length})
          </span>
          <button
            onClick={openCreate}
            className="h-9 px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 transition hover:scale-[1.03] cursor-pointer"
            style={{ background: settings.accentColor, color: accentText }}
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            Tambah
          </button>
        </div>

        {alarms.length === 0 && (
          <button
            onClick={openCreate}
            className="w-full glass-panel rounded-3xl py-12 flex flex-col items-center justify-center gap-2 opacity-65 hover:opacity-95 transition cursor-pointer"
          >
            <Plus className="w-6 h-6" />
            <span className="text-xs font-medium">Tambah Alarm</span>
          </button>
        )}

        {alarms.map((alarm) => {
          const t = formatAlarmTime(alarm.hour, alarm.minute, settings.use24Hour)
          return (
            <div
              key={alarm.id}
              className="glass-panel rounded-3xl px-5 py-4 flex items-center justify-between gap-4 transition-opacity"
              style={{ opacity: alarm.enabled ? 1 : 0.55 }}
            >
              <button onClick={() => openEdit(alarm)} className="flex-1 text-left cursor-pointer">
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-3xl font-semibold tracking-tight">{t.text}</span>
                  {t.period && <span className="text-xs font-semibold opacity-60">{t.period}</span>}
                </div>
                <div className="flex items-center gap-2 text-xs opacity-65 mt-0.5">
                  {alarm.label && <span className="font-medium opacity-90">{alarm.label}</span>}
                  <span>{formatDaysSummary(alarm.days)}</span>
                </div>
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => deleteAlarm(alarm.id)}
                  className="w-8 h-8 rounded-full flex items-center justify-center opacity-45 hover:opacity-100 hover:text-rose-400 transition cursor-pointer"
                  aria-label="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => toggleAlarm(alarm.id)}
                  role="switch"
                  aria-checked={alarm.enabled}
                  className="relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0"
                  style={{
                    background: alarm.enabled
                      ? settings.accentColor
                      : settings.isLight
                      ? 'rgba(0,0,0,0.14)'
                      : 'rgba(255,255,255,0.16)',
                  }}
                >
                  <span
                    className="block w-5 h-5 rounded-full bg-white shadow transition-transform"
                    style={{ transform: alarm.enabled ? 'translateX(24px)' : 'translateX(4px)' }}
                  />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Ubah Alarm' : 'Alarm Baru'}
        subtitle="Atur waktu, hari pengulangan, dan nada dering"
        icon={<AlarmClock className="w-5 h-5" />}
        isLight={settings.isLight}
        accentColor={settings.accentColor}
        textColor={settings.textColor}
        maxWidth="md"
      >
        <form onSubmit={saveAlarm} className="space-y-5">
          <div className="rounded-3xl p-4" style={{ background: chipBg }}>
            <input
              type="time"
              value={timeVal}
              onChange={(e) => setTimeVal(e.target.value)}
              required
              className="w-full h-16 bg-transparent text-center text-5xl font-semibold tabular-nums outline-none"
              style={{ color: settings.textColor }}
            />
          </div>

          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label alarm (mis. Bangun, Rapat)"
            maxLength={32}
            className="w-full h-12 rounded-2xl px-4 text-sm outline-none"
            style={{ background: chipBg, color: settings.textColor }}
          />

          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider opacity-55">
              Ulangi Hari
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {DAY_SHORT.map((letter, idx) => {
                const active = days.includes(idx)
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className="h-11 rounded-2xl text-xs font-semibold transition hover:scale-105 cursor-pointer"
                    style={{
                      background: active ? settings.accentColor : chipBg,
                      color: active ? accentText : undefined,
                    }}
                  >
                    {letter}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sound}
              onChange={(e) => setSound(e.target.value as SoundChoice)}
              className="flex-1 h-12 rounded-2xl px-4 text-xs font-medium outline-none cursor-pointer"
              style={{ background: chipBg, color: settings.textColor }}
            >
              {SOUND_OPTIONS.map((s) => (
                <option key={s.id} value={s.id} style={{ background: settings.isLight ? '#fff' : '#18181b' }}>
                  {s.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => playSoundOnce(sound, settings.volume)}
              className="w-12 h-12 rounded-2xl flex items-center justify-center transition hover:scale-105 cursor-pointer"
              style={{ background: chipBg }}
              aria-label="Tes suara"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          <button
            type="submit"
            className="w-full h-13 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition hover:scale-[1.01] cursor-pointer shadow-lg"
            style={{
              background: settings.accentColor,
              color: accentText,
              boxShadow: `0 12px 28px ${settings.accentColor}44`,
            }}
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            Simpan Alarm
          </button>
        </form>
      </Modal>
    </div>
  )
}

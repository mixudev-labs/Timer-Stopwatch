import React, { useState } from 'react'
import {
  Activity,
  Bell,
  BellRing,
  Check,
  Coffee,
  Droplets,
  Eye,
  Footprints,
  Heart,
  Pill,
  Plus,
  Trash2,
} from 'lucide-react'
import { Modal } from './Modal'
import {
  formatDurationCompact,
  getNextScheduledTimestamp,
  hexToContrastText,
  requestBrowserNotificationPermission,
} from '../lib/time'
import { unlockAudio } from '../lib/audio'
import type { AppearanceSettings, ReminderIcon, ReminderItem, ReminderType } from '../types'

const ICON_MAP: Record<ReminderIcon, React.FC<{ className?: string }>> = {
  droplets: Droplets,
  stretch: Activity,
  eye: Eye,
  coffee: Coffee,
  walk: Footprints,
  bell: Bell,
  heart: Heart,
  pill: Pill,
}

const ICON_KEYS = Object.keys(ICON_MAP) as ReminderIcon[]

interface ReminderViewProps {
  reminders: ReminderItem[]
  onChangeReminders: (next: ReminderItem[]) => void
  settings: AppearanceSettings
  nowMs: number
}

export const ReminderView: React.FC<ReminderViewProps> = ({
  reminders,
  onChangeReminders,
  settings,
  nowMs,
}) => {
  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [icon, setIcon] = useState<ReminderIcon>('droplets')
  const [type, setType] = useState<ReminderType>('interval')
  const [intervalMin, setIntervalMin] = useState(30)
  const [scheduledTime, setScheduledTime] = useState('09:00')
  const [notifPerm, setNotifPerm] = useState<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'denied'
  )

  const handleEnableNotif = async () => {
    const res = await requestBrowserNotificationPermission()
    setNotifPerm(res)
  }

  const toggleReminder = (id: string) => {
    unlockAudio()
    onChangeReminders(
      reminders.map((r) => {
        if (r.id !== id) return r
        const nextEnabled = !r.enabled
        const nextTriggerAt =
          r.type === 'interval'
            ? Date.now() + r.intervalMinutes * 60_000
            : getNextScheduledTimestamp(r.scheduledTime)
        return { ...r, enabled: nextEnabled, nextTriggerAt, lastTriggeredKey: undefined }
      })
    )
  }

  const deleteReminder = (id: string) => {
    onChangeReminders(reminders.filter((r) => r.id !== id))
  }

  const saveReminder = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    unlockAudio()
    const mins = Math.max(1, Math.min(720, intervalMin || 30))
    const next: ReminderItem = {
      id: `rem-${Date.now()}`,
      title: title.trim(),
      icon,
      type,
      intervalMinutes: mins,
      scheduledTime,
      enabled: true,
      nextTriggerAt:
        type === 'interval'
          ? Date.now() + mins * 60_000
          : getNextScheduledTimestamp(scheduledTime),
    }
    onChangeReminders([next, ...reminders])
    setTitle('')
    setModalOpen(false)
  }

  const accentText = hexToContrastText(settings.accentColor)
  const chipBg = settings.isLight ? 'rgba(15,23,42,0.055)' : 'rgba(255,255,255,0.07)'

  return (
    <div className="flex flex-col items-center w-full h-full px-4 py-4 sm:py-8 overflow-y-auto pb-28 md:pb-10">
      <div className="w-full max-w-lg space-y-3">
        <div className="flex items-center justify-between px-1 mb-2">
          <span className="text-xs font-medium uppercase tracking-[0.18em] opacity-60">
            Pengingat ({reminders.filter((r) => r.enabled).length}/{reminders.length})
          </span>

          <div className="flex items-center gap-2">
            {typeof window !== 'undefined' && 'Notification' in window && notifPerm !== 'granted' && (
              <button
                onClick={handleEnableNotif}
                className="h-9 px-3 rounded-full glass-panel text-xs font-medium flex items-center gap-1.5 opacity-80 hover:opacity-100 cursor-pointer"
                title="Aktifkan notifikasi browser"
              >
                <BellRing className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Notif</span>
              </button>
            )}
            <button
              onClick={() => setModalOpen(true)}
              className="h-9 px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 transition hover:scale-[1.03] cursor-pointer"
              style={{ background: settings.accentColor, color: accentText }}
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              Tambah
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {reminders.map((r) => {
            const Icon = ICON_MAP[r.icon] ?? Bell
            const diffMs = Math.max(0, r.nextTriggerAt - nowMs)
            return (
              <div
                key={r.id}
                className="glass-panel rounded-3xl px-4 sm:px-5 py-4 flex items-center gap-3.5 transition-opacity"
                style={{ opacity: r.enabled ? 1 : 0.58 }}
              >
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    background: r.enabled ? `${settings.accentColor}24` : chipBg,
                    color: r.enabled ? settings.accentColor : undefined,
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{r.title}</div>
                  <div className="flex items-center gap-2 text-xs opacity-65 tabular-nums mt-0.5">
                    <span>
                      {r.type === 'interval' ? `Setiap ${r.intervalMinutes} mnt` : r.scheduledTime}
                    </span>
                    {r.enabled && (
                      <span className="font-medium" style={{ color: settings.accentColor }}>
                        • {formatDurationCompact(diffMs, false)}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => deleteReminder(r.id)}
                  className="w-8 h-8 rounded-full flex items-center justify-center opacity-40 hover:opacity-100 hover:text-rose-400 transition cursor-pointer"
                  aria-label="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => toggleReminder(r.id)}
                  role="switch"
                  aria-checked={r.enabled}
                  className="relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0"
                  style={{
                    background: r.enabled
                      ? settings.accentColor
                      : settings.isLight
                      ? 'rgba(0,0,0,0.14)'
                      : 'rgba(255,255,255,0.16)',
                  }}
                >
                  <span
                    className="block w-5 h-5 rounded-full bg-white shadow transition-transform"
                    style={{ transform: r.enabled ? 'translateX(24px)' : 'translateX(4px)' }}
                  />
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Pengingat Aktivitas"
        subtitle="Buat pengingat rutin atau berdasarkan jam tetap"
        icon={<BellRing className="w-5 h-5" />}
        isLight={settings.isLight}
        accentColor={settings.accentColor}
        textColor={settings.textColor}
        maxWidth="md"
      >
        <form onSubmit={saveReminder} className="space-y-5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nama aktivitas (mis. Minum Air, Olahraga)"
            maxLength={32}
            required
            autoFocus
            className="w-full h-12 rounded-2xl px-4 text-sm outline-none"
            style={{ background: chipBg, color: settings.textColor }}
          />

          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider opacity-55">
              Ikon
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {ICON_KEYS.map((k) => {
                const Ic = ICON_MAP[k]
                const active = icon === k
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setIcon(k)}
                    className="h-10 rounded-xl flex items-center justify-center transition hover:scale-105 cursor-pointer"
                    style={{
                      background: active ? settings.accentColor : chipBg,
                      color: active ? accentText : undefined,
                    }}
                  >
                    <Ic className="w-4 h-4" />
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl" style={{ background: chipBg }}>
            {([
              { id: 'interval' as const, label: 'Berulang' },
              { id: 'scheduled' as const, label: 'Jam Tetap' },
            ]).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id)}
                className="h-10 rounded-xl text-xs font-semibold transition cursor-pointer"
                style={{
                  background: type === t.id ? settings.accentColor : 'transparent',
                  color: type === t.id ? accentText : undefined,
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {type === 'interval' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-4 py-3 rounded-2xl" style={{ background: chipBg }}>
                <span className="text-sm font-medium opacity-80">Setiap (menit)</span>
                <input
                  type="number"
                  min={1}
                  max={720}
                  value={intervalMin}
                  onChange={(e) => setIntervalMin(parseInt(e.target.value, 10) || 1)}
                  className="w-20 h-9 rounded-xl text-center text-base font-semibold tabular-nums outline-none"
                  style={{
                    background: settings.isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)',
                    color: settings.textColor,
                  }}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {[15, 20, 30, 45, 60, 120].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setIntervalMin(m)}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold tabular-nums transition cursor-pointer"
                    style={{
                      background: intervalMin === m ? `${settings.accentColor}26` : chipBg,
                      color: intervalMin === m ? settings.accentColor : undefined,
                    }}
                  >
                    {m >= 60 ? `${m / 60} jam` : `${m} mnt`}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-3xl p-4" style={{ background: chipBg }}>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full h-14 bg-transparent text-center text-4xl font-semibold tabular-nums outline-none"
                style={{ color: settings.textColor }}
              />
            </div>
          )}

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
            Simpan Pengingat
          </button>
        </form>
      </Modal>
    </div>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  CalendarCheck,
  Clock,
  Info,
  Lock,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Store,
  Timer,
  UserCheck,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { DashboardLayout } from '@/components/layout/Sidebar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuthUser } from '@/hooks/useAuth'
import { getWIBDateParts, getWIBLiveClockString } from '@/lib/dateUtils'
import { posBookingService } from '@/services/posBookingService'
import {
  therapistFlowService,
  type TherapistFlowBooking,
  type TherapistFlowGuest,
  type TherapistFlowMaster,
  type TherapistFlowRow,
} from '@/services/therapistFlowService'
import type { MasterOutlet } from '@/types/database'
import { HourlyFlowTimeline } from './HourlyFlowTimeline'
import { TherapistFastSearch } from './TherapistFastSearch'

type FlowTabValue = 'today_guest' | 'today_hour' | 'yesterday_flow'
type DeptSubTabValue = 'BM' | 'RF'

const MULTI_OUTLET_ROLES = [5, 8, 13, 16, 20]
const LOCKED_OUTLET_ROLES = [6, 11, 14, 15, 19]
const SETTINGS_MANAGE_ROLES = [5, 8, 14, 20]
const SETTINGS_GLOBAL_ROLES = [5, 8, 20]
const AUTO_REFRESH_INTERVAL_SEC = 60
const GUEST_COLUMNS = [0, 1, 2, 3, 4] as const

interface GroupPaletteStyle {
  rowClass: string
  stickyCellClass: string
  badgeClass: string
}

const GROUP_PASTEL_PALETTE: GroupPaletteStyle[] = [
  // Group 1 (Sage / Emerald Pastel)
  {
    rowClass:
      'bg-emerald-50/75 hover:bg-emerald-100/60 dark:bg-emerald-950/35 dark:hover:bg-emerald-950/55',
    stickyCellClass:
      'bg-[#effaf3] dark:bg-[#192822] border-l-4 border-l-emerald-400 dark:border-l-emerald-500/80',
    badgeClass:
      'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/65 dark:text-emerald-100 dark:border-emerald-700',
  },
  // Group 2 (Sky / Blue Pastel)
  {
    rowClass:
      'bg-sky-50/75 hover:bg-sky-100/60 dark:bg-sky-950/35 dark:hover:bg-sky-950/55',
    stickyCellClass:
      'bg-[#eff8ff] dark:bg-[#182530] border-l-4 border-l-sky-400 dark:border-l-sky-500/80',
    badgeClass:
      'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-900/65 dark:text-sky-100 dark:border-sky-700',
  },
  // Group 3 (Amber / Warm Sand Pastel)
  {
    rowClass:
      'bg-amber-50/75 hover:bg-amber-100/60 dark:bg-amber-950/30 dark:hover:bg-amber-950/50',
    stickyCellClass:
      'bg-[#fef9ec] dark:bg-[#2a2316] border-l-4 border-l-amber-400 dark:border-l-amber-500/80',
    badgeClass:
      'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/65 dark:text-amber-100 dark:border-amber-700',
  },
  // Group 4 (Violet / Lavender Pastel)
  {
    rowClass:
      'bg-violet-50/75 hover:bg-violet-100/60 dark:bg-violet-950/35 dark:hover:bg-violet-950/55',
    stickyCellClass:
      'bg-[#f5f2ff] dark:bg-[#231d30] border-l-4 border-l-violet-400 dark:border-l-violet-500/80',
    badgeClass:
      'bg-violet-100 text-violet-900 border-violet-300 dark:bg-violet-900/65 dark:text-violet-100 dark:border-violet-700',
  },
  // Group 5 (Rose / Peach Pastel)
  {
    rowClass:
      'bg-rose-50/75 hover:bg-rose-100/60 dark:bg-rose-950/30 dark:hover:bg-rose-950/50',
    stickyCellClass:
      'bg-[#fff1f4] dark:bg-[#2c1a20] border-l-4 border-l-rose-400 dark:border-l-rose-500/80',
    badgeClass:
      'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-900/65 dark:text-rose-100 dark:border-rose-700',
  },
  // Group 6 (Teal / Mint Pastel)
  {
    rowClass:
      'bg-teal-50/75 hover:bg-teal-100/60 dark:bg-teal-950/35 dark:hover:bg-teal-950/55',
    stickyCellClass:
      'bg-[#eefbfa] dark:bg-[#162928] border-l-4 border-l-teal-400 dark:border-l-teal-500/80',
    badgeClass:
      'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-900/65 dark:text-teal-100 dark:border-teal-700',
  },
]

const NEUTRAL_GROUP_STYLE: GroupPaletteStyle = {
  rowClass: 'bg-zen-paper hover:bg-zen-linen/50 dark:hover:bg-white/5',
  stickyCellClass: 'bg-zen-paper border-l-4 border-l-zen-border',
  badgeClass:
    'bg-zen-linen text-zen-charcoal border-zen-border dark:bg-zen-stone dark:text-zen-charcoal',
}

function buildShiftPaletteMap(rows: TherapistFlowRow[]): Map<string, GroupPaletteStyle> {
  const paletteMap = new Map<string, GroupPaletteStyle>()
  let paletteIndex = 0
  for (const row of rows) {
    const key = (row.shift_group_key || '').trim()
    if (!key || key === 'INACTIVE' || paletteMap.has(key)) continue
    paletteMap.set(key, GROUP_PASTEL_PALETTE[paletteIndex % GROUP_PASTEL_PALETTE.length])
    paletteIndex += 1
  }
  return paletteMap
}

function getRowShiftPaletteStyle(
  row: TherapistFlowRow,
  paletteMap: Map<string, GroupPaletteStyle>
): GroupPaletteStyle {
  const key = (row.shift_group_key || '').trim()
  if (!key || key === 'INACTIVE') return NEUTRAL_GROUP_STYLE
  return paletteMap.get(key) ?? NEUTRAL_GROUP_STYLE
}

function getLeaveShortLabel(row: TherapistFlowRow): string {
  if (row.leave_type === 'CUTI') return 'Cuti'
  const tag = (row.leave_tag || '').toUpperCase().trim()
  switch (tag) {
    case 'S':
      return 'Sakit'
    case 'IT':
      return 'Ijin Tdk Masuk'
    case 'IP':
      return 'Ijin Pulang'
    case 'IM':
      return 'Ijin Masuk'
    case 'IK':
      return 'Ijin Keluar'
    case 'IB':
      return 'Ijin Tdk Absen'
    default:
      return row.leave_label || 'Ijin'
  }
}

function getLeaveBadgeClass(row: TherapistFlowRow): string {
  if (row.leave_type === 'CUTI') {
    return 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/70 dark:text-purple-200 dark:border-purple-700'
  }
  const tag = (row.leave_tag || '').toUpperCase().trim()
  if (tag === 'IP' || tag === 'IM' || tag === 'IK') {
    return 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700'
  }
  return 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-700'
}

function buildScheduleTooltip(row: TherapistFlowRow): string {
  const parts: string[] = []
  if (row.jadwal_status === 'SCHEDULED') {
    parts.push(
      `Jadwal: ${row.jadwal_shift_name || '-'} (${row.jadwal_jmasuk_wib || '-'}–${row.jadwal_jkeluar_wib || '-'})`
    )
  } else if (row.jadwal_status === 'OFF') {
    parts.push(
      row.is_nearest_jmasuk && row.effective_jmasuk_wib
        ? `Jadwal: OFF (masuk/absen, dikelompokkan ke shift ≈ ${row.effective_jmasuk_wib})`
        : 'Jadwal: OFF / Libur'
    )
  } else {
    parts.push(
      row.is_nearest_jmasuk && row.effective_jmasuk_wib
        ? `No Jadwal (dikelompokkan ke shift terdekat ≈ ${row.effective_jmasuk_wib} dari absen ${row.fp_in_wib || '-'})`
        : 'Belum ada jadwal harian'
    )
  }
  if (row.leave_type) {
    const leaveDesc = row.leave_label || row.leave_type
    parts.push(row.leave_note ? `${leaveDesc}: ${row.leave_note}` : leaveDesc)
  }
  return parts.join(' • ')
}

function ScheduleCell({
  row,
  groupStyle,
  compact = true,
}: {
  row: TherapistFlowRow
  groupStyle: GroupPaletteStyle
  compact?: boolean
}) {
  const status = row.jadwal_status || 'NO_JADWAL'
  const tooltip = buildScheduleTooltip(row)
  const isActiveBucket = (row.sort_bucket ?? 0) === 0
  const shiftBadgeClass = isActiveBucket ? groupStyle.badgeClass : NEUTRAL_GROUP_STYLE.badgeClass

  return (
    <div
      className={`flex flex-col ${compact ? 'items-center text-center' : 'items-start text-left'} gap-0.5`}
      title={tooltip}
    >
      {status === 'SCHEDULED' ? (
        <>
          <span
            className={`inline-flex items-center justify-center rounded-md border px-1.5 py-0.5 text-[10px] font-bold leading-tight max-w-[112px] truncate ${shiftBadgeClass}`}
          >
            {row.jadwal_shift_name || '-'}
          </span>
          <span className="font-mono text-xs font-extrabold leading-none text-zen-charcoal">
            {row.jadwal_jmasuk_wib || '-'}
          </span>
        </>
      ) : status === 'OFF' ? (
        <>
          <span className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-slate-100/90 px-2 py-0.5 text-[10px] font-bold leading-tight text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 whitespace-nowrap">
            OFF
          </span>
          {row.is_nearest_jmasuk && row.effective_jmasuk_wib && (
            <span className="font-mono text-[10px] font-semibold leading-none text-zen-moss dark:text-zen-matcha">
              ≈ {row.effective_jmasuk_wib}
            </span>
          )}
        </>
      ) : (
        <>
          <span className="inline-flex items-center justify-center rounded-md border border-dashed border-zen-border bg-white/80 dark:bg-zen-stone/70 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-zen-charcoal/70 whitespace-nowrap">
            No Jadwal
          </span>
          {row.is_nearest_jmasuk && row.effective_jmasuk_wib && (
            <span className="font-mono text-[10px] font-semibold leading-none text-zen-moss dark:text-zen-matcha">
              ≈ {row.effective_jmasuk_wib}
            </span>
          )}
        </>
      )}

      {row.leave_type && (
        <span
          className={`inline-flex items-center justify-center rounded-full border px-1.5 py-0 text-[9px] font-bold leading-tight whitespace-nowrap ${getLeaveBadgeClass(
            row
          )}`}
          title={`${row.leave_label || row.leave_type}${row.leave_note ? `: ${row.leave_note}` : ''}`}
        >
          {getLeaveShortLabel(row)}
        </span>
      )}
    </div>
  )
}

function getYesterdayWibDate(todayWib: string): string {
  const [y, m, d] = todayWib.split('-').map(Number)
  const prev = new Date(Date.UTC(y, m - 1, d - 1))
  const py = prev.getUTCFullYear()
  const pm = String(prev.getUTCMonth() + 1).padStart(2, '0')
  const pd = String(prev.getUTCDate()).padStart(2, '0')
  return `${py}-${pm}-${pd}`
}

function formatDateIndonesian(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'EEE, dd MMM yyyy', { locale: idLocale })
  } catch {
    return dateStr
  }
}

function GuestTimeRangeLabel({
  guest,
  endTimeClass,
  large = false,
}: {
  guest: TherapistFlowGuest
  endTimeClass: string
  large?: boolean
}) {
  const start = guest.start_time ? guest.start_time.slice(0, 5) : ''
  const displayEnd = (guest.adjusted_end_time || guest.end_time || '').slice(0, 5)

  if (!start && !displayEnd) {
    return <span className="font-mono text-[10px] text-zen-charcoal/60">-</span>
  }

  if (!displayEnd || displayEnd === start) {
    return (
      <span
        className={`inline-flex items-baseline shrink-0 whitespace-nowrap font-mono ${
          large ? 'text-xs font-semibold' : 'text-[10.5px] font-semibold'
        } text-zen-charcoal`}
      >
        {start || displayEnd}
      </span>
    )
  }

  return (
    <span className="inline-flex items-baseline gap-0.5 shrink-0 whitespace-nowrap font-mono">
      <span
        className={
          large
            ? 'text-xs font-medium text-zen-charcoal/70'
            : 'text-[10px] font-medium text-zen-charcoal/70'
        }
      >
        {start ? `${start}–` : ''}
      </span>
      <span
        className={`${
          large ? 'text-sm font-extrabold' : 'text-xs font-extrabold'
        } tracking-tight leading-none ${endTimeClass}`}
      >
        {displayEnd}
      </span>
    </span>
  )
}

function buildGuestCardTooltip(guest: TherapistFlowGuest): string {
  const parts: string[] = []
  const origStart = guest.start_time ? guest.start_time.slice(0, 5) : ''
  const origEnd = guest.end_time ? guest.end_time.slice(0, 5) : ''
  const adjEnd = (guest.adjusted_end_time || guest.end_time || '').slice(0, 5)
  const extraMin = guest.extra_minutes ?? 0

  if (origStart && origEnd) {
    if (extraMin > 0 && adjEnd) {
      parts.push(
        `Treatment: ${origStart}–${origEnd} • Estimasi siap (+${extraMin} mnt ${guest.typejasa || ''}): ${adjEnd}`
      )
    } else {
      parts.push(`Treatment: ${origStart}–${origEnd}`)
    }
  }

  if (guest.is_cross_dept && guest.guest_service_label) {
    parts.push(
      `Dual Kompetensi • Tamu ${guest.guest_service_label} (${guest.guest_kodekaryawan || '-'})`
    )
  }

  return parts.join(' • ')
}

function formatRoomLabel(roomId: string | null | undefined, kodeOutlet: string): string {
  const raw = (roomId || '').trim()
  if (!raw) return '-'
  const prefix = `${kodeOutlet}.`
  const cleaned = raw.startsWith(prefix) ? raw.slice(prefix.length).trim() : raw
  return cleaned || '-'
}

function getSourceShortLabel(master: TherapistFlowMaster): string {
  switch (master.source) {
    case 'DESKTOP':
      return master.updated_by ? `Desktop (${master.updated_by})` : 'Desktop'
    case 'AUTO_CRON':
      return 'Rollover 00:05 WIB'
    case 'ESTIMATED_FLIP':
      return 'Estimasi Kemarin'
    default:
      return 'Default ATAS'
  }
}

function getGuestStatusMeta(
  statusTrans?: string | null,
  isCrossDept = false
): {
  label: string
  badgeClass: string
  cardClass: string
  endTimeClass: string
} {
  const upper = (statusTrans || '').toUpperCase().trim()
  if (upper === 'STARTED') {
    return isCrossDept
      ? {
          label: 'Berlangsung',
          badgeClass:
            'bg-indigo-200/90 text-indigo-950 border-indigo-400 dark:bg-indigo-900 dark:text-indigo-100 dark:border-indigo-600',
          cardClass:
            'border-indigo-400 border-dashed bg-indigo-100/90 hover:bg-indigo-100 dark:border-indigo-500 dark:bg-indigo-950/75 dark:hover:bg-indigo-950/90',
          endTimeClass: 'text-indigo-950 dark:text-indigo-100',
        }
      : {
          label: 'Berlangsung',
          badgeClass:
            'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700',
          cardClass:
            'border-amber-300 bg-amber-50/95 hover:bg-amber-100 dark:border-amber-700/90 dark:bg-amber-950/60 dark:hover:bg-amber-950/80',
          endTimeClass: 'text-amber-950 dark:text-amber-100',
        }
  }
  if (upper === 'PAID') {
    return isCrossDept
      ? {
          label: 'Selesai',
          badgeClass:
            'bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-950/80 dark:text-indigo-200 dark:border-indigo-700',
          cardClass:
            'border-indigo-300 border-dashed bg-indigo-50/90 hover:bg-indigo-100/75 dark:border-indigo-700/90 dark:bg-indigo-950/45 dark:hover:bg-indigo-950/65',
          endTimeClass: 'text-indigo-900 dark:text-indigo-200',
        }
      : {
          label: 'Selesai',
          badgeClass:
            'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700',
          cardClass:
            'border-zen-border bg-white/90 hover:bg-white dark:border-zen-border dark:bg-zen-paper/90 dark:hover:bg-zen-paper',
          endTimeClass: 'text-zen-moss dark:text-zen-matcha',
        }
  }
  return isCrossDept
    ? {
        label: upper || 'Lainnya',
        badgeClass:
          'bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-950/80 dark:text-indigo-200 dark:border-indigo-700',
        cardClass:
          'border-indigo-300 border-dashed bg-indigo-50/90 hover:bg-indigo-100/75 dark:border-indigo-700/90 dark:bg-indigo-950/45 dark:hover:bg-indigo-950/65',
        endTimeClass: 'text-indigo-900 dark:text-indigo-200',
      }
    : {
        label: upper || 'Lainnya',
        badgeClass:
          'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
        cardClass:
          'border-zen-border bg-white/90 hover:bg-white dark:border-zen-border dark:bg-zen-paper/90 dark:hover:bg-zen-paper',
        endTimeClass: 'text-zen-moss dark:text-zen-matcha',
      }
}

function AttendanceBadge({ row, compact = false }: { row: TherapistFlowRow; compact?: boolean }) {
  if (row.attendance_status === 'PRESENT') {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100/90 px-2 py-0.5 text-[10px] font-semibold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/75 dark:text-emerald-200 whitespace-nowrap"
        title={`Absen Masuk: ${row.fp_in_wib || '-'} WIB`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
        {compact ? `Hadir ${row.fp_in_wib || ''}` : `Hadir ${row.fp_in_wib || ''}`}
      </span>
    )
  }

  if (row.attendance_status === 'CLOCKED_OUT') {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full border border-sky-300 bg-sky-100/90 px-2 py-0.5 text-[10px] font-semibold text-sky-900 dark:border-sky-700 dark:bg-sky-950/75 dark:text-sky-200 whitespace-nowrap"
        title={`Masuk: ${row.fp_in_wib || '-'} WIB • Pulang: ${row.fp_out_wib || '-'} WIB`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-sky-600 dark:bg-sky-400 shrink-0" />
        Plg {row.fp_out_wib || ''}
      </span>
    )
  }

  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-zen-border bg-white/75 dark:bg-zen-stone/80 px-2 py-0.5 text-[10px] font-medium text-zen-charcoal/60 whitespace-nowrap"
      title="Belum ada catatan absensi hari ini"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-zen-charcoal/35 shrink-0" />
      OFF
    </span>
  )
}

type FlowSlotItem =
  | { kind: 'POS'; sortKey: string; guest: TherapistFlowGuest }
  | { kind: 'BOOKING'; sortKey: string; booking: TherapistFlowBooking }

function buildBookingCardTooltip(booking: TherapistFlowBooking): string {
  const parts: string[] = [
    `BOOKING ${booking.booking_number}`,
    `Jam: ${booking.booking_time}–${booking.estimated_end_time} (Est. 60 mnt)`,
    `Tamu: ${booking.guest_name}${booking.guest_gender ? ` (${booking.guest_gender})` : ''}`,
    `Layanan: ${booking.service_type}`,
  ]
  if (booking.is_cross_dept) {
    parts.push(`Lintas Dept (${booking.service_type})`)
  }
  if (booking.guest_notes) {
    parts.push(`Catatan Tamu: ${booking.guest_notes}`)
  } else if (booking.booking_notes) {
    parts.push(`Catatan: ${booking.booking_notes}`)
  }
  return parts.join(' • ')
}

function mergeRowSlotItems(
  row: TherapistFlowRow,
  includeBookings: boolean
): FlowSlotItem[] {
  const items: FlowSlotItem[] = (row.guests || []).map((guest) => ({
    kind: 'POS' as const,
    sortKey: (guest.start_time || '99:99:99').slice(0, 8),
    guest,
  }))

  if (includeBookings && row.bookings && row.bookings.length > 0) {
    for (const booking of row.bookings) {
      items.push({
        kind: 'BOOKING',
        sortKey: `${(booking.booking_time || '99:99').slice(0, 5)}:00`,
        booking,
      })
    }
  }

  items.sort((a, b) => a.sortKey.localeCompare(b.sortKey))
  return items
}

interface FlowTableProps {
  title: string
  subtitle: string
  rows: TherapistFlowRow[]
  kodeOutlet: string
  isLoading: boolean
  includeBookings: boolean
  onSelectTherapist: (row: TherapistFlowRow, sectionLabel: string) => void
  onSelectBooking: (booking: TherapistFlowBooking) => void
}

function FlowTable({
  title,
  subtitle,
  rows,
  kodeOutlet,
  isLoading,
  includeBookings,
  onSelectTherapist,
  onSelectBooking,
}: FlowTableProps) {
  const shiftPaletteMap = useMemo(() => buildShiftPaletteMap(rows), [rows])

  return (
    <div className="relative w-full max-h-[calc(100dvh-250px)] min-h-[320px] overflow-auto overscroll-contain">
      <table className="w-full caption-bottom text-sm border-separate border-spacing-0">
        <TableHeader className="sticky top-0 z-20 bg-zen-linen dark:bg-zen-stone">
          <TableRow className="hover:bg-transparent">
            <TableHead className="sticky top-0 left-0 z-30 h-9 bg-zen-linen dark:bg-zen-stone py-1.5 font-bold text-xs text-zen-charcoal min-w-[190px] shadow-[1px_0_0_0_var(--color-zen-border),inset_0_-1px_0_0_var(--color-zen-border)]">
              Terapis
            </TableHead>
            <TableHead className="sticky top-0 z-20 h-9 bg-zen-linen dark:bg-zen-stone shadow-[inset_0_-1px_0_0_var(--color-zen-border)] py-1.5 font-bold text-xs text-zen-charcoal text-center min-w-[112px] w-[124px]">
              Jadwal
            </TableHead>
            <TableHead className="sticky top-0 z-20 h-9 bg-zen-linen dark:bg-zen-stone shadow-[inset_0_-1px_0_0_var(--color-zen-border)] py-1.5 font-bold text-xs text-zen-charcoal text-center w-[96px]">
              Absen
            </TableHead>
            <TableHead className="sticky top-0 z-20 h-9 bg-zen-linen dark:bg-zen-stone shadow-[inset_0_-1px_0_0_var(--color-zen-border)] py-1.5 font-bold text-xs text-zen-charcoal text-center w-[76px]">
              No. Urut
            </TableHead>
            <TableHead className="sticky top-0 z-20 h-9 bg-zen-linen dark:bg-zen-stone shadow-[inset_0_-1px_0_0_var(--color-zen-border)] py-1.5 font-bold text-xs text-zen-charcoal min-w-[180px]">
              Guest 1
            </TableHead>
            <TableHead className="sticky top-0 z-20 h-9 bg-zen-linen dark:bg-zen-stone shadow-[inset_0_-1px_0_0_var(--color-zen-border)] py-1.5 font-bold text-xs text-zen-charcoal min-w-[180px]">
              Guest 2
            </TableHead>
            <TableHead className="sticky top-0 z-20 h-9 bg-zen-linen dark:bg-zen-stone shadow-[inset_0_-1px_0_0_var(--color-zen-border)] py-1.5 font-bold text-xs text-zen-charcoal min-w-[180px]">
              Guest 3
            </TableHead>
            <TableHead className="sticky top-0 z-20 h-9 bg-zen-linen dark:bg-zen-stone shadow-[inset_0_-1px_0_0_var(--color-zen-border)] py-1.5 font-bold text-xs text-zen-charcoal min-w-[180px]">
              Guest 4
            </TableHead>
            <TableHead className="sticky top-0 z-20 h-9 bg-zen-linen dark:bg-zen-stone shadow-[inset_0_-1px_0_0_var(--color-zen-border)] py-1.5 font-bold text-xs text-zen-charcoal min-w-[180px]">
              Guest 5
            </TableHead>
            <TableHead className="sticky top-0 z-20 h-9 bg-zen-linen dark:bg-zen-stone shadow-[inset_0_-1px_0_0_var(--color-zen-border)] py-1.5 font-bold text-xs text-zen-charcoal text-center w-[76px]">
              Total
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody className="[&_td]:border-b [&_td]:border-zen-border/60 [&_tr:last-child_td]:border-b-0">
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={10} className="h-24 text-center text-sm text-zen-charcoal/70">
                Memuat daftar {title}...
              </TableCell>
            </TableRow>
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} className="h-24 text-center text-sm text-zen-charcoal/65">
                Belum ada data {title} pada outlet ini di `ot_pos_tr_flow_detail`.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row, idx) => {
              const prevRow = idx > 0 ? rows[idx - 1] : null
              const prevGroupKey = prevRow ? (prevRow.shift_group_key || 'INACTIVE') : ''
              const currGroupKey = row.shift_group_key || 'INACTIVE'
              const isGroupBoundary = Boolean(
                prevRow &&
                  (prevGroupKey !== currGroupKey ||
                    (prevRow.sort_bucket ?? 0) !== (row.sort_bucket ?? 0))
              )
              const slotItems = mergeRowSlotItems(row, includeBookings)
              const rowBookingCount = includeBookings ? row.total_bookings ?? row.bookings?.length ?? 0 : 0
              const extraGuests = Math.max(0, slotItems.length - 5)
              const groupStyle = getRowShiftPaletteStyle(row, shiftPaletteMap)

              return (
                <TableRow
                  key={row.kodekaryawan}
                  className={`${groupStyle.rowClass} ${
                    isGroupBoundary ? 'border-t-2 border-zen-sand dark:border-zen-sand/40' : ''
                  }`}
                >
                  {/* 1. Terapis (2 baris padat) */}
                  <TableCell
                    className={`sticky left-0 z-10 py-1.5 px-2.5 shadow-[1px_0_0_0_var(--color-zen-border)] align-middle ${groupStyle.stickyCellClass}`}
                  >
                    <div className="font-semibold text-xs text-zen-charcoal leading-tight truncate max-w-[205px]" title={row.namakaryawan}>
                      {row.namakaryawan}
                    </div>
                    <div className="font-mono text-[10.5px] text-zen-charcoal/65 leading-tight mt-0.5 flex items-center gap-1 flex-wrap">
                      <span>ID: {row.idkaryawan || '-'} • {row.kodekaryawan}</span>
                      {row.is_dual_competency && (
                        <span
                          className="inline-flex items-center rounded bg-indigo-100 px-1 py-0 text-[9px] font-bold text-indigo-800 border border-indigo-200 dark:bg-indigo-950 dark:text-indigo-200 dark:border-indigo-800"
                          title={
                            row.primary_kodekaryawan
                              ? `Alias dari ID Utama ${row.primary_kodekaryawan}`
                              : `ID Utama • Terhubung dengan ${row.linked_kodekaryawan || '-'} (${row.linked_departemen || '-'})`
                          }
                        >
                          BM+RF
                        </span>
                      )}
                    </div>
                  </TableCell>

                  {/* 2. Jadwal (sebelum Absen) */}
                  <TableCell className="py-1.5 px-1.5 text-center align-middle">
                    <ScheduleCell row={row} groupStyle={groupStyle} />
                  </TableCell>

                  {/* 3. Absen */}
                  <TableCell className="py-1.5 px-1.5 text-center align-middle">
                    <AttendanceBadge row={row} compact />
                  </TableCell>

                  {/* 4. No. Urut (font lebih besar) */}
                  <TableCell className="py-1.5 px-1.5 text-center align-middle">
                    <span className="inline-flex min-w-[36px] items-center justify-center rounded-lg border border-zen-matcha/45 bg-white/85 dark:bg-zen-paper/85 px-2 py-0.5 font-mono text-base sm:text-lg font-extrabold leading-none text-zen-moss dark:text-zen-matcha">
                      {row.noslot || '-'}
                    </span>
                  </TableCell>

                  {/* 5..9. Guest 1 .. Guest 5 (Opsi 1A: POS + BOOKING kronologis) */}
                  {GUEST_COLUMNS.map((guestIdx) => {
                    const slotItem = slotItems[guestIdx]
                    if (!slotItem) {
                      return (
                        <TableCell
                          key={`${row.kodekaryawan}-g-${guestIdx}`}
                          className="py-1 px-1.5 text-center align-middle text-xs text-zen-charcoal/30"
                        >
                          —
                        </TableCell>
                      )
                    }

                    if (slotItem.kind === 'BOOKING') {
                      const bk = slotItem.booking
                      const isCrossDept = Boolean(bk.is_cross_dept)
                      return (
                        <TableCell
                          key={`${row.kodekaryawan}-bk-${bk.guest_id}`}
                          className="align-middle p-1"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectBooking(bk)}
                            title={buildBookingCardTooltip(bk)}
                            className="w-full text-left rounded-md border border-dashed border-violet-400 bg-violet-50/90 hover:bg-violet-100/80 dark:border-violet-600 dark:bg-violet-950/45 dark:hover:bg-violet-950/70 px-2 py-1 transition-colors cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-1 leading-tight">
                              <span className="flex items-center gap-0.5 shrink-0 font-mono">
                                <CalendarCheck className="h-2.5 w-2.5 shrink-0 text-violet-700 dark:text-violet-300" />
                                <span className="text-xs font-extrabold text-violet-900 dark:text-violet-200">
                                  {bk.booking_time}
                                </span>
                                <span className="text-[9.5px] font-medium text-violet-700/80 dark:text-violet-300/80">
                                  (~60m)
                                </span>
                              </span>

                              <span className="flex items-center gap-1 shrink-0">
                                {isCrossDept && (
                                  <span className="rounded border border-indigo-300 bg-indigo-100 px-1 text-[9px] font-bold text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-200">
                                    {bk.service_type}
                                  </span>
                                )}
                                <span className="rounded border border-violet-300 bg-violet-100 px-1 text-[9px] font-bold text-violet-900 dark:border-violet-700 dark:bg-violet-900/70 dark:text-violet-100">
                                  BOOKING
                                </span>
                              </span>
                            </div>

                            <div className="mt-0.5 flex items-center justify-between gap-1.5 leading-tight">
                              <span
                                className="truncate text-[11.5px] font-semibold text-zen-charcoal"
                                title={bk.guest_name}
                              >
                                {bk.guest_name}
                                {bk.guest_gender ? ` (${bk.guest_gender})` : ''}
                              </span>
                              <span className="shrink-0 font-mono text-[9.5px] text-violet-800/80 dark:text-violet-300/80">
                                {(bk.booking_number || '').split('.').slice(-1)[0]}
                              </span>
                            </div>
                          </button>
                        </TableCell>
                      )
                    }

                    const guest = slotItem.guest
                    const isRequest = (guest.byrequest || '').toUpperCase().trim() === 'Y'
                    const isCrossDept = Boolean(guest.is_cross_dept)
                    const statusMeta = getGuestStatusMeta(guest.status_trans, isCrossDept)
                    const roomDisplay = formatRoomLabel(guest.room_id, kodeOutlet)
                    const serviceLabel = guest.guest_service_label

                    return (
                      <TableCell
                        key={`${row.kodekaryawan}-g-${guestIdx}`}
                        className="align-middle p-1"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectTherapist(row, `${title} (${subtitle})`)}
                          title={buildGuestCardTooltip(guest)}
                          className={`w-full text-left rounded-md border px-2 py-1 transition-colors cursor-pointer ${statusMeta.cardClass}`}
                        >
                          <div className="flex items-center justify-between gap-1 leading-tight">
                            <span className="flex items-center gap-0.5 shrink-0">
                              <Clock className="h-2.5 w-2.5 shrink-0 text-zen-moss" />
                              <GuestTimeRangeLabel
                                guest={guest}
                                endTimeClass={statusMeta.endTimeClass}
                              />
                            </span>
                            <span className="flex items-center gap-1 shrink-0">
                              {isCrossDept && serviceLabel && (
                                <span
                                  className={`rounded border px-1 text-[9px] font-bold ${
                                    serviceLabel === 'BM'
                                      ? 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-700'
                                      : 'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-950 dark:text-teal-200 dark:border-teal-700'
                                  }`}
                                  title={`Tamu layanan ${serviceLabel} (${guest.guest_kodekaryawan || '-'})`}
                                >
                                  {serviceLabel}
                                </span>
                              )}
                              {isRequest && (
                                <span className="rounded bg-indigo-100 px-1 text-[9px] font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                                  REQ
                                </span>
                              )}
                              <span
                                className={`rounded border px-1 text-[9px] font-semibold ${statusMeta.badgeClass}`}
                              >
                                {statusMeta.label}
                              </span>
                            </span>
                          </div>

                          <div className="mt-0.5 flex items-center justify-between gap-1.5 leading-tight">
                            <span
                              className="truncate text-[11.5px] font-semibold text-zen-charcoal"
                              title={guest.nama_customer || '-'}
                            >
                              {guest.nama_customer || '-'}
                            </span>
                            <span className="shrink-0 font-mono text-[10px] text-zen-charcoal/65">
                              Rm {roomDisplay}
                            </span>
                          </div>
                        </button>
                      </TableCell>
                    )
                  })}

                  {/* 10. Total POS + Sub-badge Booking + +N lagi */}
                  <TableCell className="py-1.5 px-1.5 text-center align-middle">
                    <div className="flex flex-col items-center gap-0.5">
                      <span
                        className={`font-mono text-sm font-extrabold leading-none ${
                          row.total_guests > 0
                            ? 'text-zen-moss dark:text-zen-matcha'
                            : 'text-zen-charcoal/40'
                        }`}
                      >
                        {row.total_guests}
                      </span>
                      {rowBookingCount > 0 && (
                        <span
                          className="rounded border border-violet-300 bg-violet-100/90 px-1 py-0 text-[9px] font-bold text-violet-900 dark:border-violet-700 dark:bg-violet-950/70 dark:text-violet-200 whitespace-nowrap"
                          title="Jumlah booking aktif ter-assign pada terapis ini"
                        >
                          +{rowBookingCount} book
                        </span>
                      )}
                      {(row.cross_dept_guests ?? 0) > 0 && (
                        <span
                          className="text-[9px] font-mono text-zen-charcoal/65 whitespace-nowrap"
                          title="Rincian beban tamu fisik gabungan BM dan RF"
                        >
                          {row.own_dept_guests ?? 0} {row.departemen === 'TB' ? 'BM' : 'RF'} +{' '}
                          {row.cross_dept_guests} {row.departemen === 'TB' ? 'RF' : 'BM'}
                        </span>
                      )}
                      {extraGuests > 0 && (
                        <button
                          type="button"
                          onClick={() => onSelectTherapist(row, `${title} (${subtitle})`)}
                          className="rounded-full border border-zen-matcha/50 bg-zen-matcha/15 px-1.5 py-0.2 text-[9.5px] font-bold text-zen-moss hover:bg-zen-matcha/25 dark:text-zen-matcha cursor-pointer whitespace-nowrap"
                        >
                          +{extraGuests} lagi
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </table>
    </div>
  )
}

export function TherapistFlowPage() {
  const { user } = useAuthUser()
  const queryClient = useQueryClient()
  const roleId = Number(user?.user_role || 0)
  const isMultiOutlet = MULTI_OUTLET_ROLES.includes(roleId)
  const isLockedOutlet = LOCKED_OUTLET_ROLES.includes(roleId)
  const canManageSettings = SETTINGS_MANAGE_ROLES.includes(roleId)
  const canManageGlobal = SETTINGS_GLOBAL_ROLES.includes(roleId)

  const [activeTab, setActiveTab] = useState<FlowTabValue>('today_guest')
  const [activeDeptTab, setActiveDeptTab] = useState<DeptSubTabValue>('BM')
  const [selectedOutlet, setSelectedOutlet] = useState<string>('101')
  const [todayWib, setTodayWib] = useState<string>(() => getWIBDateParts().dateStr)
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState<boolean>(true)
  const [showBookings, setShowBookings] = useState<boolean>(true)
  const [countdown, setCountdown] = useState<number>(AUTO_REFRESH_INTERVAL_SEC)
  const [lastUpdatedWib, setLastUpdatedWib] = useState<string>(() => getWIBLiveClockString())

  const [modalState, setModalState] = useState<{
    row: TherapistFlowRow
    sectionLabel: string
  } | null>(null)

  const [selectedBooking, setSelectedBooking] = useState<TherapistFlowBooking | null>(null)
  const [assignDraft, setAssignDraft] = useState<{
    kodekaryawan: string | null
    idkaryawan: string | null
    namakaryawan: string | null
  }>({ kodekaryawan: null, idkaryawan: null, namakaryawan: null })

  const [settingsOpen, setSettingsOpen] = useState<boolean>(false)
  const [settingsScope, setSettingsScope] = useState<string>('101')
  const [rfMinutesInput, setRfMinutesInput] = useState<string>('30')
  const [bmMinutesInput, setBmMinutesInput] = useState<string>('60')
  const [notesInput, setNotesInput] = useState<string>('')

  const yesterdayWib = useMemo(() => getYesterdayWibDate(todayWib), [todayWib])

  // Load active outlets only (master_outlet.active = true)
  const { data: activeOutlets = [], isLoading: isOutletsLoading } = useQuery<MasterOutlet[]>({
    queryKey: ['pos-therapist-flow-active-outlets'],
    queryFn: () => therapistFlowService.getActiveOutlets(),
    staleTime: 1000 * 60 * 10,
  })

  // Ensure default '101' or fallback to first active outlet if '101' is unavailable
  useEffect(() => {
    if (!isMultiOutlet || activeOutlets.length === 0) return
    const exists = activeOutlets.some((o) => o.kode_outlet === selectedOutlet)
    if (!exists) {
      const has101 = activeOutlets.some((o) => o.kode_outlet === '101')
      setSelectedOutlet(has101 ? '101' : activeOutlets[0].kode_outlet)
    }
  }, [activeOutlets, isMultiOutlet, selectedOutlet])

  const effectiveOutlet = isLockedOutlet ? user?.kode_outlet || null : selectedOutlet

  const userOutletLabel = useMemo(() => {
    const code = user?.kode_outlet || ''
    const found = activeOutlets.find((o) => o.kode_outlet === code)
    const name = found?.name_outlet || user?.outlet?.name_outlet || ''
    return code ? (name ? `[${code}] ${name}` : `[${code}]`) : 'Outlet belum terdaftar'
  }, [activeOutlets, user?.kode_outlet, user?.outlet?.name_outlet])

  const targetDate = activeTab === 'yesterday_flow' ? yesterdayWib : todayWib
  const isTodayTab = activeTab === 'today_guest' || activeTab === 'today_hour'
  const isQueryTab = isTodayTab || activeTab === 'yesterday_flow'

  const {
    data: flowData,
    isLoading: isFlowLoading,
    isFetching: isFlowFetching,
    error: flowError,
    dataUpdatedAt,
    refetch,
  } = useQuery({
    queryKey: ['pos-therapist-flow', roleId, effectiveOutlet, targetDate],
    queryFn: () => therapistFlowService.getTherapistFlow(effectiveOutlet, targetDate),
    enabled: Boolean(user && effectiveOutlet && isQueryTab),
    placeholderData: (prev) => prev,
  })

  const refetchRef = useRef(refetch)
  useEffect(() => {
    refetchRef.current = refetch
  }, [refetch])

  useEffect(() => {
    if (dataUpdatedAt > 0) {
      setLastUpdatedWib(getWIBLiveClockString(new Date(dataUpdatedAt)))
    }
  }, [dataUpdatedAt])

  const triggerManualRefresh = () => {
    const currentWibDate = getWIBDateParts().dateStr
    if (currentWibDate !== todayWib) {
      setTodayWib(currentWibDate)
    }
    setCountdown(AUTO_REFRESH_INTERVAL_SEC)
    void refetchRef.current()
  }

  const syncFormForScope = (targetScope: string) => {
    const s = flowData?.settings
    if (targetScope === 'ALL') {
      setRfMinutesInput(String(s?.global_rf_extra_minutes ?? 30))
      setBmMinutesInput(String(s?.global_bm_extra_minutes ?? 60))
      setNotesInput(!s?.is_outlet_override && s?.notes ? s.notes : '')
    } else {
      setRfMinutesInput(String(s?.rf_extra_minutes ?? 30))
      setBmMinutesInput(String(s?.bm_extra_minutes ?? 60))
      setNotesInput(s?.is_outlet_override && s?.notes ? s.notes : '')
    }
  }

  const openSettingsModal = () => {
    const initialScope = !canManageGlobal
      ? effectiveOutlet || user?.kode_outlet || ''
      : effectiveOutlet || 'ALL'
    setSettingsScope(initialScope)
    syncFormForScope(initialScope)
    setSettingsOpen(true)
  }

  const handleSwitchSettingsScope = (nextScope: string) => {
    setSettingsScope(nextScope)
    syncFormForScope(nextScope)
  }

  const upsertSettingsMutation = useMutation({
    mutationFn: therapistFlowService.upsertFlowSettings,
    onSuccess: (res) => {
      if (res.action === 'RESET_TO_GLOBAL') {
        toast.success(
          `Pengaturan outlet ${res.kode_outlet} dikembalikan ke Default Global (RF +${res.rf_extra_minutes}m, BM +${res.bm_extra_minutes}m).`
        )
      } else if (res.kode_outlet === 'ALL') {
        toast.success(
          `Default Global berhasil disimpan (RF +${res.rf_extra_minutes}m, BM +${res.bm_extra_minutes}m).`
        )
      } else {
        toast.success(
          `Pengaturan outlet ${res.kode_outlet} berhasil disimpan (RF +${res.rf_extra_minutes}m, BM +${res.bm_extra_minutes}m).`
        )
      }
      setSettingsOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['pos-therapist-flow'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Gagal menyimpan pengaturan jeda waktu.')
    },
  })

  const canManageBooking = roleId === 19 && Boolean(flowData?.can_manage_booking)

  const handleOpenBookingModal = (booking: TherapistFlowBooking) => {
    setSelectedBooking(booking)
    setAssignDraft({
      kodekaryawan: booking.therapist_kodekaryawan,
      idkaryawan: booking.therapist_idkaryawan,
      namakaryawan: booking.therapist_name,
    })
  }

  const assignBookingMutation = useMutation({
    mutationFn: (args: { guestId: string; therapistKodekaryawan: string | null }) =>
      posBookingService.assignGuestTherapist(args.guestId, args.therapistKodekaryawan),
    onSuccess: () => {
      toast.success('Penugasan terapis booking berhasil diperbarui.')
      setSelectedBooking(null)
      void queryClient.invalidateQueries({ queryKey: ['pos-therapist-flow'] })
      void queryClient.invalidateQueries({ queryKey: ['pos-bookings'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Gagal memperbarui terapis booking.')
    },
  })

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault()
    const targetScope = !canManageGlobal ? effectiveOutlet || '' : settingsScope
    if (!targetScope) {
      toast.error('Kode outlet target tidak tersedia.')
      return
    }
    const rfVal = Number(rfMinutesInput)
    const bmVal = Number(bmMinutesInput)
    if (!Number.isInteger(rfVal) || rfVal < 0 || rfVal > 240) {
      toast.error('Tambahan waktu RF harus berupa bilangan bulat antara 0 hingga 240 menit.')
      return
    }
    if (!Number.isInteger(bmVal) || bmVal < 0 || bmVal > 240) {
      toast.error('Tambahan waktu BM harus berupa bilangan bulat antara 0 hingga 240 menit.')
      return
    }
    upsertSettingsMutation.mutate({
      kodeOutlet: targetScope,
      rfExtraMinutes: rfVal,
      bmExtraMinutes: bmVal,
      notes: notesInput.trim() || null,
      resetToGlobal: false,
    })
  }

  const handleResetToGlobal = () => {
    const targetScope = !canManageGlobal ? effectiveOutlet || '' : settingsScope
    if (!targetScope || targetScope === 'ALL') return
    upsertSettingsMutation.mutate({
      kodeOutlet: targetScope,
      resetToGlobal: true,
    })
  }

  // Auto-refresh 60 detik khusus tab Hari Ini (Per Tamu & Per Jam), jeda saat tab browser disembunyikan
  useEffect(() => {
    if (!isTodayTab || !autoRefreshEnabled || !effectiveOutlet) {
      return
    }

    const intervalId = window.setInterval(() => {
      if (document.hidden) return
      setCountdown((prev) => {
        if (prev <= 1) {
          const currentWibDate = getWIBDateParts().dateStr
          if (currentWibDate !== todayWib) {
            setTodayWib(currentWibDate)
          }
          void refetchRef.current()
          return AUTO_REFRESH_INTERVAL_SEC
        }
        return prev - 1
      })
    }, 1000)

    const handleVisibility = () => {
      if (!document.hidden) {
        const currentWibDate = getWIBDateParts().dateStr
        if (currentWibDate !== todayWib) {
          setTodayWib(currentWibDate)
          setCountdown(AUTO_REFRESH_INTERVAL_SEC)
          void refetchRef.current()
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [isTodayTab, autoRefreshEnabled, effectiveOutlet, todayWib])

  const renderNestedFlowCard = (dateStr: string, isTodayView: boolean) => {
    const master = flowData?.master
    const summary = flowData?.summary
    const bmRows = flowData?.bm_rows || []
    const rfRows = flowData?.rf_rows || []
    const includeBookings = isTodayView && showBookings
    const allUnassigned = includeBookings ? flowData?.unassigned_bookings || [] : []
    const unassignedForDept = allUnassigned.filter((b) => b.service_type === activeDeptTab)
    const bmBookingsCount = includeBookings ? summary?.bm_bookings ?? 0 : 0
    const rfBookingsCount = includeBookings ? summary?.rf_bookings ?? 0 : 0

    return (
      <div className="space-y-2.5">
        {master && !master.master_found && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50/80 px-3 py-1.5 text-[11px] text-amber-900 dark:border-amber-800 dark:bg-amber-950/35 dark:text-amber-200">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>
              Master arah urutan tanggal ini belum tersimpan dari Desktop/Rollover — menampilkan urutan{' '}
              <strong>
                {master.label} ({master.direction})
              </strong>{' '}
              ({getSourceShortLabel(master)}).
            </span>
          </div>
        )}

        {flowError && (
          <Card className="border-red-300 bg-red-50/80 dark:bg-red-950/30">
            <CardContent className="py-3 px-4 flex items-center gap-2.5 text-xs text-red-700 dark:text-red-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                {flowError instanceof Error
                  ? flowError.message
                  : 'Gagal memuat data Therapist Flow.'}
              </span>
            </CardContent>
          </Card>
        )}

        {/* Unified Card dengan Sub-Tab Level 2: Flow BM (TB) & Flow RF (TR) */}
        <Card className="border-zen-border bg-zen-paper shadow-xs overflow-hidden">
          {/* Sub-Tab Header + Info Tanggal & Arah Slot Kompak */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 px-3 pt-2 pb-0 border-b border-zen-border bg-zen-linen/50 dark:bg-zen-stone/50">
            {/* Sub-Tab Level 2 (Underline Style agar kontras dengan Tab Level 1) */}
            <div className="flex items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveDeptTab('BM')}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeDeptTab === 'BM'
                    ? 'border-zen-matcha text-zen-moss dark:text-zen-matcha bg-zen-paper/80 rounded-t-lg'
                    : 'border-transparent text-zen-charcoal/65 hover:text-zen-charcoal hover:bg-zen-paper/40 rounded-t-lg'
                }`}
              >
                <span>Flow BM</span>
                <span className="text-[10px] font-medium text-zen-charcoal/55">(TB)</span>
                <span className="rounded-full border border-zen-border bg-zen-linen dark:bg-zen-stone px-1.5 py-0.2 font-mono text-[10px] font-semibold text-zen-charcoal">
                  {summary?.bm_therapists ?? bmRows.length} TR • {summary?.bm_present ?? 0} Hadir
                </span>
                <span className="rounded-full bg-zen-matcha/15 px-1.5 py-0.2 font-mono text-[10px] font-bold text-zen-moss dark:text-zen-matcha">
                  {summary?.bm_guests ?? 0} Tamu
                </span>
                {bmBookingsCount > 0 && (
                  <span className="rounded-full border border-violet-300 bg-violet-100 px-1.5 py-0.2 font-mono text-[10px] font-bold text-violet-900 dark:border-violet-700 dark:bg-violet-950/70 dark:text-violet-200">
                    +{bmBookingsCount} Book
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveDeptTab('RF')}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeDeptTab === 'RF'
                    ? 'border-zen-matcha text-zen-moss dark:text-zen-matcha bg-zen-paper/80 rounded-t-lg'
                    : 'border-transparent text-zen-charcoal/65 hover:text-zen-charcoal hover:bg-zen-paper/40 rounded-t-lg'
                }`}
              >
                <span>Flow RF</span>
                <span className="text-[10px] font-medium text-zen-charcoal/55">(TR)</span>
                <span className="rounded-full border border-zen-border bg-zen-linen dark:bg-zen-stone px-1.5 py-0.2 font-mono text-[10px] font-semibold text-zen-charcoal">
                  {summary?.rf_therapists ?? rfRows.length} TR • {summary?.rf_present ?? 0} Hadir
                </span>
                <span className="rounded-full bg-zen-matcha/15 px-1.5 py-0.2 font-mono text-[10px] font-bold text-zen-moss dark:text-zen-matcha">
                  {summary?.rf_guests ?? 0} Tamu
                </span>
                {rfBookingsCount > 0 && (
                  <span className="rounded-full border border-violet-300 bg-violet-100 px-1.5 py-0.2 font-mono text-[10px] font-bold text-violet-900 dark:border-violet-700 dark:bg-violet-950/70 dark:text-violet-200">
                    +{rfBookingsCount} Book
                  </span>
                )}
              </button>
            </div>

            {/* Strip Info Tanggal, Arah Slot & Status Berlangsung */}
            <div className="flex flex-wrap items-center gap-2 pb-2 lg:pb-1.5 text-[11px]">
              <span className="inline-flex items-center gap-1 font-semibold text-zen-charcoal">
                <Calendar className="h-3.5 w-3.5 text-zen-moss" />
                {formatDateIndonesian(dateStr)}
              </span>

              {master && (
                <Badge
                  className={`gap-1 py-0.5 px-2 text-[10.5px] font-bold border-transparent ${
                    master.status_slot === 0
                      ? 'bg-zen-matcha hover:bg-zen-moss text-white'
                      : 'bg-amber-600 hover:bg-amber-700 text-white'
                  }`}
                  title={getSourceShortLabel(master)}
                >
                  {master.status_slot === 0 ? (
                    <ArrowUp className="h-3 w-3" />
                  ) : (
                    <ArrowDown className="h-3 w-3" />
                  )}
                  {master.status_slot === 0 ? 'ATAS (1 → N)' : 'BAWAH (N → 1)'}
                </Badge>
              )}

              {(summary?.total_active_started ?? 0) > 0 && (
                <Badge
                  variant="outline"
                  className="py-0.5 px-2 text-[10.5px] border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200 font-semibold"
                >
                  {summary?.total_active_started} Berlangsung
                </Badge>
              )}

              {flowData?.settings && (
                <Badge
                  variant="outline"
                  className="py-0.5 px-2 text-[10.5px] font-mono border-zen-border bg-zen-paper/85 text-zen-charcoal/80"
                  title={
                    flowData.settings.is_outlet_override
                      ? `Pengaturan Khusus Outlet ${flowData.settings.scope} (Default Global: RF +${flowData.settings.global_rf_extra_minutes}m • BM +${flowData.settings.global_bm_extra_minutes}m)${flowData.settings.notes ? ` • ${flowData.settings.notes}` : ''}`
                      : `Pengaturan Default Global (Semua Outlet)${flowData.settings.notes ? ` • ${flowData.settings.notes}` : ''}`
                  }
                >
                  RF +{flowData.settings.rf_extra_minutes}m • BM +{flowData.settings.bm_extra_minutes}m
                </Badge>
              )}
            </div>
          </div>

          {/* Strip Booking Belum Assign Terapis (Khusus Tab Hari Ini) */}
          {includeBookings && unassignedForDept.length > 0 && (
            <div className="border-b border-violet-200 dark:border-violet-800/70 bg-violet-50/70 dark:bg-violet-950/30 px-3 py-2 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-bold text-violet-900 dark:text-violet-200">
                  <CalendarCheck className="h-3.5 w-3.5 shrink-0" />
                  Booking {activeDeptTab} Belum Assign Terapis ({unassignedForDept.length} tamu)
                </span>
                <span className="text-[10.5px] text-violet-800/80 dark:text-violet-300/80">
                  {canManageBooking
                    ? 'Klik tamu untuk menugaskan terapis'
                    : 'Klik tamu untuk melihat rincian (Mode Baca-Saja)'}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {unassignedForDept.map((bk) => (
                  <button
                    key={bk.guest_id}
                    type="button"
                    onClick={() => handleOpenBookingModal(bk)}
                    title={buildBookingCardTooltip(bk)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-violet-400 bg-white/95 hover:bg-violet-100/80 dark:border-violet-600 dark:bg-zen-paper/90 dark:hover:bg-violet-950/60 px-2.5 py-1 text-[11px] transition-colors cursor-pointer"
                  >
                    <span className="font-mono font-extrabold text-violet-900 dark:text-violet-200">
                      {bk.booking_time}
                    </span>
                    <span className="font-semibold text-zen-charcoal">
                      {bk.guest_name}
                      {bk.guest_gender ? ` (${bk.guest_gender})` : ''}
                    </span>
                    <span className="font-mono text-[10px] text-zen-charcoal/60">
                      • {(bk.booking_number || '').split('.').slice(-1)[0]}
                    </span>
                    {bk.is_unlisted_therapist && (
                      <span className="rounded bg-amber-100 px-1 text-[9px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                        Di luar flow
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tabel Aktif Sesuai Sub-Tab */}
          {activeDeptTab === 'BM' ? (
            <FlowTable
              title="Flow BM"
              subtitle="Body Massage • TB"
              rows={bmRows}
              kodeOutlet={flowData?.kode_outlet || effectiveOutlet || ''}
              isLoading={isFlowLoading && !flowData}
              includeBookings={includeBookings}
              onSelectTherapist={(row, sectionLabel) => setModalState({ row, sectionLabel })}
              onSelectBooking={handleOpenBookingModal}
            />
          ) : (
            <FlowTable
              title="Flow RF"
              subtitle="Foot Reflexology • TR"
              rows={rfRows}
              kodeOutlet={flowData?.kode_outlet || effectiveOutlet || ''}
              isLoading={isFlowLoading && !flowData}
              includeBookings={includeBookings}
              onSelectTherapist={(row, sectionLabel) => setModalState({ row, sectionLabel })}
              onSelectBooking={handleOpenBookingModal}
            />
          )}
        </Card>
      </div>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-3 pb-12">
        {/* Toolbar Atas Terpadu & Kompak (Judul + Outlet + Auto-Refresh + Segarkan) */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 rounded-xl border border-zen-border bg-zen-paper px-3.5 py-2.5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 min-w-0">
            <h1 className="text-lg sm:text-xl font-bold font-serif text-zen-charcoal flex items-center gap-2 shrink-0">
              <ArrowUpDown className="h-5 w-5 text-zen-moss" />
              Therapist Flow
            </h1>

            <div className="w-full sm:w-[270px] shrink-0">
              {isMultiOutlet ? (
                <Select
                  value={selectedOutlet}
                  onValueChange={(val) => {
                    setSelectedOutlet(val)
                    setCountdown(AUTO_REFRESH_INTERVAL_SEC)
                  }}
                  disabled={isOutletsLoading || activeOutlets.length === 0}
                >
                  <SelectTrigger className="h-8 text-xs bg-zen-linen/60 dark:bg-zen-stone border-zen-border">
                    <div className="flex items-center gap-1.5 truncate">
                      <Store className="h-3.5 w-3.5 text-zen-moss shrink-0" />
                      <SelectValue placeholder="Pilih 1 outlet aktif..." />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {activeOutlets.map((o) => (
                      <SelectItem key={o.kode_outlet} value={o.kode_outlet} className="text-xs">
                        [{o.kode_outlet}] {o.name_outlet}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="flex h-8 items-center gap-1.5 rounded-md border border-zen-border bg-zen-linen/70 dark:bg-zen-stone px-2.5 text-xs font-semibold text-zen-charcoal">
                  <Lock className="h-3.5 w-3.5 text-zen-moss shrink-0" />
                  <span className="truncate">{userOutletLabel}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isTodayTab && (
              <div
                className="flex items-center gap-2 rounded-lg border border-violet-300/80 dark:border-violet-700/80 bg-violet-50/70 dark:bg-violet-950/35 px-2.5 py-1 text-[11px]"
                title="Tampilkan atau sembunyikan jadwal booking aktif pada Tab Hari Ini"
              >
                <CalendarCheck className="h-3.5 w-3.5 text-violet-700 dark:text-violet-300 shrink-0" />
                <span className="font-medium text-zen-charcoal">Booking</span>
                <Switch
                  checked={showBookings}
                  onCheckedChange={setShowBookings}
                  aria-label="Tampilkan jadwal booking pada Therapist Flow hari ini"
                  className="scale-90"
                />
              </div>
            )}

            {isTodayTab && (
              <div className="flex items-center gap-2 rounded-lg border border-zen-border bg-zen-linen/60 dark:bg-zen-stone/70 px-2.5 py-1 text-[11px]">
                <Timer className="h-3.5 w-3.5 text-zen-moss shrink-0" />
                <span className="font-medium text-zen-charcoal">Auto</span>
                <Switch
                  checked={autoRefreshEnabled}
                  onCheckedChange={(checked) => {
                    setAutoRefreshEnabled(checked)
                    setCountdown(AUTO_REFRESH_INTERVAL_SEC)
                  }}
                  aria-label="Aktifkan refresh otomatis setiap 60 detik"
                  className="scale-90"
                />
                {autoRefreshEnabled && (
                  <span className="font-mono text-[11px] text-zen-moss dark:text-zen-matcha font-bold min-w-[36px] text-right">
                    {countdown}s
                  </span>
                )}
              </div>
            )}

            <span className="text-[11px] text-zen-charcoal/60 font-mono">
              {lastUpdatedWib} WIB
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={triggerManualRefresh}
              disabled={isFlowFetching || !isQueryTab || !effectiveOutlet}
              className="h-8 px-2.5 text-xs gap-1.5 border-zen-border bg-zen-paper hover:bg-zen-cream"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFlowFetching ? 'animate-spin' : ''}`} />
              Segarkan
            </Button>

            {canManageSettings && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openSettingsModal}
                disabled={!canManageGlobal && !effectiveOutlet}
                className="h-8 px-2.5 text-xs gap-1.5 border-zen-border bg-zen-paper hover:bg-zen-cream"
                title="Atur tambahan menit selesai treatment (RF & BM)"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-zen-moss" />
                Pengaturan
              </Button>
            )}
          </div>
        </div>

        {!effectiveOutlet && !isMultiOutlet && (
          <Card className="border-amber-300 bg-amber-50/80 dark:bg-amber-950/30">
            <CardContent className="py-3 px-4 flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                Kode outlet belum terdaftar pada profil akun Anda. Silakan hubungi Administrator untuk menetapkan outlet tugas.
              </span>
            </CardContent>
          </Card>
        )}

        {/* Tab Level 1 (Periode / Mode) */}
        <Tabs
          value={activeTab}
          onValueChange={(val: string) => {
            setActiveTab(val as FlowTabValue)
            if (val === 'today_guest' || val === 'today_hour') {
              setCountdown(AUTO_REFRESH_INTERVAL_SEC)
            }
          }}
        >
          <TabsList className="w-full sm:w-auto flex flex-wrap h-auto gap-1 bg-zen-stone/80 dark:bg-zen-stone p-1 rounded-xl border border-zen-border">
            <TabsTrigger
              value="today_guest"
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'today_guest'
                  ? '!bg-zen-matcha !text-white shadow-xs'
                  : 'text-zen-charcoal/75 hover:text-zen-charcoal'
              }`}
            >
              Hari Ini (Per Tamu)
            </TabsTrigger>
            <TabsTrigger
              value="today_hour"
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'today_hour'
                  ? '!bg-zen-matcha !text-white shadow-xs'
                  : 'text-zen-charcoal/75 hover:text-zen-charcoal'
              }`}
            >
              Hari Ini (Per Jam)
            </TabsTrigger>
            <TabsTrigger
              value="yesterday_flow"
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'yesterday_flow'
                  ? '!bg-zen-matcha !text-white shadow-xs'
                  : 'text-zen-charcoal/75 hover:text-zen-charcoal'
              }`}
            >
              Flow Kemarin
            </TabsTrigger>
          </TabsList>

          <TabsContent value="today_guest" className="mt-2.5">
            {renderNestedFlowCard(todayWib, true)}
          </TabsContent>

          <TabsContent value="today_hour" className="mt-2.5">
            <HourlyFlowTimeline
              bmRows={flowData?.bm_rows || []}
              rfRows={flowData?.rf_rows || []}
              unassignedBookings={flowData?.unassigned_bookings || []}
              showBookings={showBookings}
              master={flowData?.master}
              settings={flowData?.settings}
              kodeOutlet={flowData?.kode_outlet || effectiveOutlet || ''}
              dateStr={todayWib}
              isLoading={isFlowLoading && !flowData}
              onSelectTherapist={(row, sectionLabel) => setModalState({ row, sectionLabel })}
              onSelectBooking={handleOpenBookingModal}
            />
          </TabsContent>

          <TabsContent value="yesterday_flow" className="mt-2.5">
            {renderNestedFlowCard(yesterdayWib, false)}
          </TabsContent>
        </Tabs>
      </div>

      {/* Modal Rincian Semua Tamu Terapis */}
      <Dialog open={Boolean(modalState)} onOpenChange={(open) => !open && setModalState(null)}>
        <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg text-zen-charcoal flex items-center gap-2">
              <Users className="h-5 w-5 text-zen-moss" />
              Daftar Tamu Terapis — {modalState?.row.namakaryawan}
            </DialogTitle>
            <DialogDescription>
              {modalState?.sectionLabel} • {formatDateIndonesian(targetDate)} • Outlet{' '}
              {flowData?.kode_outlet || effectiveOutlet}
            </DialogDescription>
          </DialogHeader>

          {modalState && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-zen-border bg-zen-linen/70 dark:bg-zen-stone p-3">
                <div>
                  <span className="block text-[11px] text-zen-charcoal/60">ID &amp; Kode</span>
                  <span className="font-mono font-semibold text-zen-charcoal">
                    {modalState.row.idkaryawan || '-'} / {modalState.row.kodekaryawan}
                  </span>
                  {modalState.row.is_dual_competency && (
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                      <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800 border border-indigo-200 dark:bg-indigo-950 dark:text-indigo-200 dark:border-indigo-800">
                        BM+RF
                      </span>
                      <span className="text-[10px] font-mono text-zen-charcoal/70">
                        {modalState.row.primary_kodekaryawan
                          ? `Alias → ${modalState.row.primary_kodekaryawan}`
                          : `Utama • ${modalState.row.linked_kodekaryawan || '-'}`}
                      </span>
                    </div>
                  )}
                </div>
                <div>
                  <span className="block text-[11px] text-zen-charcoal/60">Jadwal / No. Urut</span>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <ScheduleCell row={modalState.row} groupStyle={NEUTRAL_GROUP_STYLE} compact={false} />
                    <span className="font-mono font-bold text-zen-moss dark:text-zen-matcha">
                      • No. Urut {modalState.row.noslot || '-'}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="block text-[11px] text-zen-charcoal/60">Kehadiran</span>
                  <div className="mt-0.5">
                    <AttendanceBadge row={modalState.row} />
                  </div>
                </div>
                <div>
                  <span className="block text-[11px] text-zen-charcoal/60">Total Tamu</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-sm font-bold text-zen-charcoal">
                      {modalState.row.total_guests} Tamu
                    </span>
                    {isTodayTab && showBookings && (modalState.row.total_bookings ?? 0) > 0 && (
                      <span className="rounded border border-violet-300 bg-violet-100/90 px-1.5 py-0 text-[10px] font-bold text-violet-900 dark:border-violet-700 dark:bg-violet-950/70 dark:text-violet-200">
                        +{modalState.row.total_bookings} book
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {isTodayTab &&
                showBookings &&
                (modalState.row.bookings?.length ?? 0) > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-900 dark:text-violet-200">
                        <CalendarCheck className="h-4 w-4" />
                        Jadwal Booking Ter-assign ({modalState.row.bookings?.length})
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {(modalState.row.bookings || []).map((bk) => (
                        <div
                          key={bk.guest_id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-dashed border-violet-400 bg-violet-50/75 dark:border-violet-700 dark:bg-violet-950/35 p-3"
                        >
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded border border-violet-300 bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-900 dark:border-violet-700 dark:bg-violet-900/70 dark:text-violet-100">
                                BOOKING • {bk.service_type}
                              </span>
                              <span className="font-mono text-xs font-extrabold text-violet-900 dark:text-violet-200">
                                {bk.booking_time}–{bk.estimated_end_time} (Est. 60m)
                              </span>
                              <span className="font-mono text-[10px] text-zen-charcoal/65">
                                {bk.booking_number}
                              </span>
                            </div>
                            <div className="text-xs font-bold text-zen-charcoal">
                              {bk.guest_name}
                              {bk.guest_gender ? ` (${bk.guest_gender})` : ''}
                            </div>
                            {(bk.guest_notes || bk.booking_notes) && (
                              <div className="text-[11px] text-zen-charcoal/70">
                                Catatan: {bk.guest_notes || bk.booking_notes}
                              </div>
                            )}
                          </div>

                          {canManageBooking && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setModalState(null)
                                handleOpenBookingModal(bk)
                              }}
                              className="h-7 px-2.5 text-[11px] shrink-0"
                            >
                              Ganti / Kosongkan Terapis
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {modalState.row.guests.length === 0 ? (
                <div className="rounded-xl border border-zen-border p-6 text-center text-zen-charcoal/65">
                  Belum ada transaksi tamu untuk terapis ini pada tanggal tersebut.
                </div>
              ) : (
                <div className="space-y-2">
                  {modalState.row.guests.map((guest, idx) => {
                    const isRequest = (guest.byrequest || '').toUpperCase().trim() === 'Y'
                    const isCrossDept = Boolean(guest.is_cross_dept)
                    const statusMeta = getGuestStatusMeta(guest.status_trans, isCrossDept)
                    const roomDisplay = formatRoomLabel(
                      guest.room_id,
                      flowData?.kode_outlet || effectiveOutlet || ''
                    )
                    const serviceLabel = guest.guest_service_label
                    const origEnd = guest.end_time ? guest.end_time.slice(0, 5) : ''
                    const extraMin = guest.extra_minutes ?? 0

                    return (
                      <div
                        key={guest.trans_id || `${idx}`}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border p-3 ${
                          isCrossDept
                            ? 'border-dashed border-indigo-300 bg-indigo-50/70 dark:border-indigo-700 dark:bg-indigo-950/35'
                            : 'border-zen-border bg-zen-paper'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center justify-center rounded-md bg-zen-matcha/15 px-2 py-0.5 font-mono text-[11px] font-bold text-zen-moss dark:text-zen-matcha">
                              Guest {idx + 1}
                            </span>
                            {serviceLabel && (
                              <span
                                className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                                  serviceLabel === 'BM'
                                    ? 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-700'
                                    : 'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-950 dark:text-teal-200 dark:border-teal-700'
                                }`}
                              >
                                {serviceLabel}
                                {isCrossDept ? ' • Lintas Dept' : ''}
                              </span>
                            )}
                            <GuestTimeRangeLabel
                              guest={guest}
                              endTimeClass={statusMeta.endTimeClass}
                              large
                            />
                            {extraMin > 0 && origEnd && (
                              <span className="font-mono text-[10.5px] text-zen-charcoal/65">
                                (Selesai {origEnd} +{extraMin} mnt)
                              </span>
                            )}
                            {isRequest && (
                              <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                                REQUEST
                              </span>
                            )}
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${statusMeta.badgeClass}`}
                            >
                              {statusMeta.label}
                            </span>
                          </div>

                          <div className="text-sm font-bold text-zen-charcoal">
                            {guest.nama_customer || '-'}
                          </div>

                          {(guest.services || []).length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {(guest.services || []).map((svc, sIdx) => (
                                <span
                                  key={`${guest.trans_id}-svc-${sIdx}`}
                                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                                    svc.trans_type_id === 'BA'
                                      ? 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200'
                                      : 'border-zen-border bg-zen-linen/70 text-zen-charcoal dark:bg-zen-stone'
                                  }`}
                                >
                                  <span className="font-mono font-bold text-[9px] opacity-75">
                                    {svc.trans_type_id}
                                  </span>
                                  <span>{svc.produk_jasa_nama}</span>
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-zen-charcoal/70 font-mono">
                            <span>Room: {roomDisplay}</span>
                            {guest.typejasa && <span>Jasa: {guest.typejasa}</span>}
                            {guest.rcpt && <span>Resepsionis: {guest.rcpt}</span>}
                          </div>
                        </div>

                        <div className="text-[11px] font-mono text-zen-charcoal/60 sm:text-right">
                          {guest.trans_id}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Rincian & Assign Cepat Booking (Tulis Eksklusif Role 19) */}
      <Dialog
        open={Boolean(selectedBooking)}
        onOpenChange={(open) => {
          if (!open && !assignBookingMutation.isPending) setSelectedBooking(null)
        }}
      >
        <DialogContent className="max-w-md bg-zen-paper text-zen-charcoal border-zen-border">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-violet-700 dark:text-violet-300" />
              {canManageBooking ? 'Assign Terapis Booking' : 'Rincian Jadwal Booking'}
            </DialogTitle>
            <DialogDescription>
              {selectedBooking
                ? `${selectedBooking.booking_number} • Jam ${selectedBooking.booking_time}–${selectedBooking.estimated_end_time} (Est. 60 mnt)`
                : ''}
            </DialogDescription>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-3 text-xs">
              <div className="rounded-xl border border-zen-border bg-zen-linen/70 dark:bg-zen-stone p-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm text-zen-charcoal">
                    {selectedBooking.guest_name}
                    {selectedBooking.guest_gender ? ` (${selectedBooking.guest_gender})` : ''}
                  </span>
                  <Badge className="bg-violet-100 text-violet-900 border-violet-300 dark:bg-violet-900/60 dark:text-violet-100">
                    {selectedBooking.service_type} (
                    {selectedBooking.service_type === 'RF' ? 'TR' : 'TB'})
                  </Badge>
                </div>
                {selectedBooking.contact_name && (
                  <p className="text-zen-charcoal/75">
                    Pemesan: <strong>{selectedBooking.contact_name}</strong>
                    {selectedBooking.guest_phone_wa ? ` • WA: ${selectedBooking.guest_phone_wa}` : ''}
                  </p>
                )}
                {(selectedBooking.guest_notes || selectedBooking.booking_notes) && (
                  <p className="text-zen-charcoal/75">
                    Catatan: {selectedBooking.guest_notes || selectedBooking.booking_notes}
                  </p>
                )}
                {!canManageBooking && (
                  <p className="pt-1 text-[11px] font-medium text-zen-charcoal/65 flex items-center gap-1">
                    <UserCheck className="h-3.5 w-3.5 shrink-0" />
                    Terapis:{' '}
                    {selectedBooking.therapist_name
                      ? `${selectedBooking.therapist_name} (${selectedBooking.therapist_idkaryawan || '-'})`
                      : 'Belum di-assign (Assign Nanti)'}
                  </p>
                )}
              </div>

              {canManageBooking ? (
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-semibold text-zen-charcoal">
                    Pilih / Ganti Terapis ({selectedBooking.service_type === 'RF' ? 'TR' : 'TB'})
                  </span>
                  <TherapistFastSearch
                    kodeOutlet={flowData?.kode_outlet || effectiveOutlet || ''}
                    serviceType={selectedBooking.service_type}
                    value={assignDraft}
                    onChange={setAssignDraft}
                  />
                </div>
              ) : (
                <p className="text-[11px] text-muted-foreground">
                  Mode Baca-Saja: Hanya Resepsionis Cabang (Role 19) yang dapat mengubah penugasan terapis.
                </p>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelectedBooking(null)}
              disabled={assignBookingMutation.isPending}
            >
              Tutup
            </Button>
            {canManageBooking && selectedBooking && (
              <Button
                type="button"
                disabled={assignBookingMutation.isPending}
                onClick={() =>
                  assignBookingMutation.mutate({
                    guestId: selectedBooking.guest_id,
                    therapistKodekaryawan: assignDraft.kodekaryawan,
                  })
                }
                className="bg-zen-matcha hover:bg-zen-moss text-white"
              >
                {assignBookingMutation.isPending ? 'Menyimpan...' : 'Simpan Penugasan'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Pengaturan Buffer Waktu Selesai Treatment (RF & BM) */}
      {canManageSettings && (
        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif text-lg text-zen-charcoal flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-zen-moss" />
                Pengaturan Jeda Waktu Selesai
              </DialogTitle>
              <DialogDescription>
                Tambahan menit otomatis pada estimasi jam selesai (`end_time`) untuk layanan RF dan
                BM (berlaku untuk transaksi berlangsung maupun selesai).
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
              {canManageGlobal ? (
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-semibold text-zen-charcoal/80">
                    Cakupan Pengaturan
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant={settingsScope !== 'ALL' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleSwitchSettingsScope(effectiveOutlet || '101')}
                      disabled={!effectiveOutlet}
                      className={
                        settingsScope !== 'ALL'
                          ? 'bg-zen-matcha hover:bg-zen-moss text-white text-xs'
                          : 'border-zen-border text-xs'
                      }
                    >
                      Outlet [{effectiveOutlet || '-'}]
                    </Button>
                    <Button
                      type="button"
                      variant={settingsScope === 'ALL' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleSwitchSettingsScope('ALL')}
                      className={
                        settingsScope === 'ALL'
                          ? 'bg-zen-matcha hover:bg-zen-moss text-white text-xs'
                          : 'border-zen-border text-xs'
                      }
                    >
                      Default Global (ALL)
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-zen-border bg-zen-linen/70 dark:bg-zen-stone px-3 py-2">
                  <div className="flex items-center gap-2 font-semibold text-zen-charcoal">
                    <Lock className="h-3.5 w-3.5 text-zen-moss shrink-0" />
                    <span>Outlet Terkunci: {userOutletLabel}</span>
                  </div>
                </div>
              )}

              {flowData?.settings && settingsScope !== 'ALL' && (
                <div className="rounded-lg border border-zen-border/80 bg-zen-linen/45 dark:bg-zen-stone/60 px-3 py-2 text-[11px] text-zen-charcoal/75">
                  <span className="font-semibold text-zen-charcoal">Default Global Saat Ini:</span>{' '}
                  RF +{flowData.settings.global_rf_extra_minutes} menit • BM +
                  {flowData.settings.global_bm_extra_minutes} menit
                  {flowData.settings.is_outlet_override && (
                    <span className="block mt-0.5 text-[10.5px] font-medium text-zen-moss dark:text-zen-matcha">
                      Outlet ini sedang menggunakan pengaturan khusus (override).
                    </span>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="rf-extra-minutes"
                    className="block text-[11px] font-semibold text-zen-charcoal"
                  >
                    Tambahan Waktu RF (menit)
                  </label>
                  <Input
                    id="rf-extra-minutes"
                    type="number"
                    min={0}
                    max={240}
                    step={1}
                    value={rfMinutesInput}
                    onChange={(e) => setRfMinutesInput(e.target.value)}
                    required
                    className="h-9 font-mono text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="bm-extra-minutes"
                    className="block text-[11px] font-semibold text-zen-charcoal"
                  >
                    Tambahan Waktu BM (menit)
                  </label>
                  <Input
                    id="bm-extra-minutes"
                    type="number"
                    min={0}
                    max={240}
                    step={1}
                    value={bmMinutesInput}
                    onChange={(e) => setBmMinutesInput(e.target.value)}
                    required
                    className="h-9 font-mono text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-notes"
                  className="block text-[11px] font-semibold text-zen-charcoal"
                >
                  Catatan (opsional)
                </label>
                <Input
                  id="settings-notes"
                  type="text"
                  maxLength={200}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Contoh: Penyesuaian jam sibuk akhir pekan"
                  className="h-9 text-xs"
                />
              </div>

              <DialogFooter className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 pt-2">
                <div>
                  {settingsScope !== 'ALL' && flowData?.settings?.is_outlet_override && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleResetToGlobal}
                      disabled={upsertSettingsMutation.isPending}
                      className="h-8 text-xs gap-1.5 border-amber-300 text-amber-800 hover:bg-amber-50 dark:border-amber-700 dark:text-amber-200 dark:hover:bg-amber-950/40"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Gunakan Default Global
                    </Button>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSettingsOpen(false)}
                    disabled={upsertSettingsMutation.isPending}
                    className="h-8 text-xs"
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={upsertSettingsMutation.isPending}
                    className="h-8 text-xs bg-zen-matcha hover:bg-zen-moss text-white"
                  >
                    {upsertSettingsMutation.isPending ? 'Menyimpan...' : 'Simpan Pengaturan'}
                  </Button>
                </div>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </DashboardLayout>
  )
}

export default TherapistFlowPage

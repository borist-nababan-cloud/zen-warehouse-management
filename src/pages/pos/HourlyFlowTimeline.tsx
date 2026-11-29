import { useEffect, useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { ArrowDown, ArrowUp, Calendar, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import type {
  TherapistFlowGuest,
  TherapistFlowMaster,
  TherapistFlowRow,
  TherapistFlowSettings,
} from '@/services/therapistFlowService'

type HourlyDeptFilter = 'ALL' | 'BM' | 'RF'

const ALL_OPERATIONAL_HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22] as const
const END_OPERATIONAL_MIN = 23 * 60
const HOUR_COL_MIN_WIDTH_PX = 142
const LANE_HEIGHT_PX = 62
const BAR_HEIGHT_PX = 54

interface ShiftPaletteStyle {
  rowClass: string
  stickyCellClass: string
  badgeClass: string
}

const SHIFT_PASTEL_PALETTE: ShiftPaletteStyle[] = [
  {
    rowClass:
      'bg-emerald-50/70 hover:bg-emerald-100/50 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/45',
    stickyCellClass:
      'bg-[#effaf3] dark:bg-[#192822] border-l-4 border-l-emerald-400 dark:border-l-emerald-500/80',
    badgeClass:
      'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/65 dark:text-emerald-100 dark:border-emerald-700',
  },
  {
    rowClass: 'bg-sky-50/70 hover:bg-sky-100/50 dark:bg-sky-950/30 dark:hover:bg-sky-950/45',
    stickyCellClass:
      'bg-[#eff8ff] dark:bg-[#182530] border-l-4 border-l-sky-400 dark:border-l-sky-500/80',
    badgeClass:
      'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-900/65 dark:text-sky-100 dark:border-sky-700',
  },
  {
    rowClass: 'bg-amber-50/70 hover:bg-amber-100/50 dark:bg-amber-950/25 dark:hover:bg-amber-950/45',
    stickyCellClass:
      'bg-[#fef9ec] dark:bg-[#2a2316] border-l-4 border-l-amber-400 dark:border-l-amber-500/80',
    badgeClass:
      'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/65 dark:text-amber-100 dark:border-amber-700',
  },
  {
    rowClass:
      'bg-violet-50/70 hover:bg-violet-100/50 dark:bg-violet-950/30 dark:hover:bg-violet-950/45',
    stickyCellClass:
      'bg-[#f5f2ff] dark:bg-[#231d30] border-l-4 border-l-violet-400 dark:border-l-violet-500/80',
    badgeClass:
      'bg-violet-100 text-violet-900 border-violet-300 dark:bg-violet-900/65 dark:text-violet-100 dark:border-violet-700',
  },
  {
    rowClass: 'bg-rose-50/70 hover:bg-rose-100/50 dark:bg-rose-950/25 dark:hover:bg-rose-950/45',
    stickyCellClass:
      'bg-[#fff1f4] dark:bg-[#2c1a20] border-l-4 border-l-rose-400 dark:border-l-rose-500/80',
    badgeClass:
      'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-900/65 dark:text-rose-100 dark:border-rose-700',
  },
  {
    rowClass: 'bg-teal-50/70 hover:bg-teal-100/50 dark:bg-teal-950/30 dark:hover:bg-teal-950/45',
    stickyCellClass:
      'bg-[#eefbfa] dark:bg-[#162928] border-l-4 border-l-teal-400 dark:border-l-teal-500/80',
    badgeClass:
      'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-900/65 dark:text-teal-100 dark:border-teal-700',
  },
]

const NEUTRAL_SHIFT_STYLE: ShiftPaletteStyle = {
  rowClass: 'bg-zen-paper hover:bg-zen-linen/45 dark:hover:bg-white/5',
  stickyCellClass: 'bg-zen-paper border-l-4 border-l-zen-border',
  badgeClass:
    'bg-zen-linen text-zen-charcoal border-zen-border dark:bg-zen-stone dark:text-zen-charcoal',
}

interface PositionedGanttBar {
  guest: TherapistFlowGuest
  lane: number
  leftPct: number
  widthPct: number
  treatRatioPct: number
  bufferRatioPct: number
  showBufferLabel: boolean
  origStartStr: string
  origEndStr: string
  adjEndStr: string
  extraMinutes: number
  serviceText: string
  tooltipText: string
}

interface ParsedGuestInterval {
  guest: TherapistFlowGuest
  startMin: number
  origEndMin: number
  visualTreatEndMin: number
  rawAdjEndMin: number
  displayAdjEndMin: number
}

function buildPaletteMap(rows: TherapistFlowRow[]): Map<string, ShiftPaletteStyle> {
  const map = new Map<string, ShiftPaletteStyle>()
  let idx = 0
  for (const row of rows) {
    const key = (row.shift_group_key || '').trim()
    if (!key || key === 'INACTIVE' || map.has(key)) continue
    map.set(key, SHIFT_PASTEL_PALETTE[idx % SHIFT_PASTEL_PALETTE.length])
    idx += 1
  }
  return map
}

function getRowPaletteStyle(
  row: TherapistFlowRow,
  paletteMap: Map<string, ShiftPaletteStyle>
): ShiftPaletteStyle {
  const key = (row.shift_group_key || '').trim()
  if (!key || key === 'INACTIVE') return NEUTRAL_SHIFT_STYLE
  return paletteMap.get(key) ?? NEUTRAL_SHIFT_STYLE
}

function parseTimeToMinutes(timeStr?: string | null): number | null {
  if (!timeStr) return null
  const parts = timeStr.trim().split(':')
  if (parts.length < 2) return null
  const hh = Number.parseInt(parts[0], 10)
  const mm = Number.parseInt(parts[1], 10)
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null
  return hh * 60 + mm
}

function formatHourRangeLabel(hour: number): string {
  const start = `${String(hour).padStart(2, '0')}:00`
  const end = `${String(hour + 1).padStart(2, '0')}:00`
  return `${start}–${end}`
}

function formatDateId(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'EEE, dd MMM yyyy', { locale: idLocale })
  } catch {
    return dateStr
  }
}

function formatRoomShort(roomId: string | null | undefined, kodeOutlet: string): string {
  const raw = (roomId || '').trim()
  if (!raw) return '-'
  const prefix = `${kodeOutlet}.`
  return (raw.startsWith(prefix) ? raw.slice(prefix.length).trim() : raw) || '-'
}

function formatGuestServicesText(guest: TherapistFlowGuest): string {
  const services = (guest.services || []).filter(
    (s) =>
      (s.trans_type_id === 'BJ' || s.trans_type_id === 'BA') &&
      Boolean(s.produk_jasa_nama && s.produk_jasa_nama.trim())
  )
  if (services.length === 0) {
    return guest.typejasa ? `Layanan ${guest.typejasa}` : '-'
  }
  const bjNames = services
    .filter((s) => s.trans_type_id === 'BJ')
    .map((s) => s.produk_jasa_nama.trim())
  const baNames = services
    .filter((s) => s.trans_type_id === 'BA')
    .map((s) => s.produk_jasa_nama.trim())

  if (bjNames.length > 0 && baNames.length > 0) {
    return `${bjNames.join(', ')} + ${baNames.join(', ')}`
  }
  if (bjNames.length > 0) return bjNames.join(', ')
  return baNames.join(', ')
}

function parseSlotSortNum(val?: string | null): number | null {
  const trimmed = (val || '').trim()
  if (!/^[0-9]+$/.test(trimmed)) return null
  return Number.parseInt(trimmed, 10)
}

function compareMergedAllRows(
  a: TherapistFlowRow,
  b: TherapistFlowRow,
  statusSlot: 0 | 1
): number {
  const bucketDiff = (a.sort_bucket ?? 0) - (b.sort_bucket ?? 0)
  if (bucketDiff !== 0) return bucketDiff

  const jmA = a.effective_jmasuk_wib || '99:99'
  const jmB = b.effective_jmasuk_wib || '99:99'
  if (jmA !== jmB) return jmA.localeCompare(jmB)

  const numA = parseSlotSortNum(a.noslot)
  const numB = parseSlotSortNum(b.noslot)
  if (numA !== null || numB !== null) {
    if (numA === null) return 1
    if (numB === null) return -1
    if (numA !== numB) return statusSlot === 1 ? numB - numA : numA - numB
  } else {
    const strA = (a.noslot || '').trim()
    const strB = (b.noslot || '').trim()
    if (strA !== strB) {
      if (!strA) return 1
      if (!strB) return -1
      return statusSlot === 1 ? strB.localeCompare(strA) : strA.localeCompare(strB)
    }
  }

  const fpA = a.fp_in || '9999-12-31T23:59:59Z'
  const fpB = b.fp_in || '9999-12-31T23:59:59Z'
  if (fpA !== fpB) return fpA.localeCompare(fpB)

  const nameCmp = (a.namakaryawan || '').localeCompare(b.namakaryawan || '')
  if (nameCmp !== 0) return nameCmp

  return a.kodekaryawan.localeCompare(b.kodekaryawan)
}

function buildGuestIntervals(guests: TherapistFlowGuest[]): ParsedGuestInterval[] {
  const parsed: ParsedGuestInterval[] = []
  for (const guest of guests) {
    const startMin = parseTimeToMinutes(guest.start_time)
    if (startMin === null) continue
    let origEndMin = parseTimeToMinutes(guest.end_time) ?? startMin
    if (origEndMin < startMin) origEndMin += 1440
    const visualTreatEndMin = origEndMin <= startMin ? startMin + 15 : origEndMin
    const extraMin = Math.max(0, guest.extra_minutes ?? 0)
    const rawAdjEndMin = origEndMin + extraMin
    parsed.push({
      guest,
      startMin,
      origEndMin,
      visualTreatEndMin,
      rawAdjEndMin,
      displayAdjEndMin: rawAdjEndMin,
    })
  }

  parsed.sort((a, b) => a.startMin - b.startMin)

  for (let i = 0; i < parsed.length - 1; i += 1) {
    const curr = parsed[i]
    const next = parsed[i + 1]
    if (next.startMin >= curr.visualTreatEndMin && next.startMin < curr.displayAdjEndMin) {
      curr.displayAdjEndMin = next.startMin
    }
  }

  return parsed
}

function computeGanttBars(
  guests: TherapistFlowGuest[],
  windowStartMin: number,
  windowEndMin: number,
  kodeOutlet: string
): { bars: PositionedGanttBar[]; laneCount: number; intervals: ParsedGuestInterval[] } {
  const intervals = buildGuestIntervals(guests)
  const totalWindowMin = Math.max(60, windowEndMin - windowStartMin)
  const laneEnds: number[] = []
  const bars: PositionedGanttBar[] = []

  for (const item of intervals) {
    if (item.displayAdjEndMin <= windowStartMin || item.startMin >= windowEndMin) continue

    const visStart = Math.max(item.startMin, windowStartMin)
    const visTreatEnd = Math.min(Math.max(item.visualTreatEndMin, visStart), windowEndMin)
    const visAdjEnd = Math.min(Math.max(item.displayAdjEndMin, visTreatEnd), windowEndMin)
    const totalVisSpan = visAdjEnd - visStart
    if (totalVisSpan <= 0) continue

    let assignedLane = laneEnds.findIndex((endMin) => endMin <= visStart)
    if (assignedLane === -1) {
      assignedLane = laneEnds.length
      laneEnds.push(visAdjEnd)
    } else {
      laneEnds[assignedLane] = visAdjEnd
    }

    const leftPct = ((visStart - windowStartMin) / totalWindowMin) * 100
    const widthPct = (totalVisSpan / totalWindowMin) * 100
    const treatSpan = Math.max(0, visTreatEnd - visStart)
    const bufferSpan = Math.max(0, visAdjEnd - visTreatEnd)
    const treatRatioPct = (treatSpan / totalVisSpan) * 100
    const bufferRatioPct = (bufferSpan / totalVisSpan) * 100

    const origStartStr = item.guest.start_time ? item.guest.start_time.slice(0, 5) : '-'
    const origEndStr = item.guest.end_time ? item.guest.end_time.slice(0, 5) : '-'
    const adjEndStr = (item.guest.adjusted_end_time || item.guest.end_time || '').slice(0, 5)
    const extraMinutes = item.guest.extra_minutes ?? 0
    const serviceText = formatGuestServicesText(item.guest)
    const roomStr = formatRoomShort(item.guest.room_id, kodeOutlet)
    const isRequest = (item.guest.byrequest || '').toUpperCase().trim() === 'Y'

    const tooltipLines = [
      `${item.guest.nama_customer || '-'}${isRequest ? ' [REQ]' : ''} • Rm ${roomStr}`,
      `Treatment: ${origStartStr}–${origEndStr} (${item.guest.status_trans === 'STARTED' ? 'Berlangsung' : 'Selesai'})`,
    ]
    if (extraMinutes > 0 && adjEndStr) {
      tooltipLines.push(`Jeda istirahat/persiapan (+${extraMinutes} mnt ${item.guest.typejasa || ''}) → Siap ${adjEndStr}`)
    }
    tooltipLines.push(`Layanan (BJ/BA): ${serviceText}`)
    if (item.guest.is_cross_dept && item.guest.guest_service_label) {
      tooltipLines.push(
        `Dual Kompetensi • Layanan ${item.guest.guest_service_label} (${item.guest.guest_kodekaryawan || '-'})`
      )
    }

    bars.push({
      guest: item.guest,
      lane: assignedLane,
      leftPct,
      widthPct,
      treatRatioPct,
      bufferRatioPct,
      showBufferLabel: bufferSpan >= 20 && extraMinutes > 0,
      origStartStr,
      origEndStr,
      adjEndStr,
      extraMinutes,
      serviceText,
      tooltipText: tooltipLines.join('\n'),
    })
  }

  return { bars, laneCount: Math.max(1, laneEnds.length), intervals }
}

function getSegmentTheme(guest: TherapistFlowGuest, isCrossHighlight: boolean): {
  wrapperBorder: string
  treatBg: string
  bufferBg: string
  bufferBorder: string
  timeText: string
  bufferText: string
} {
  const isStarted = (guest.status_trans || '').toUpperCase().trim() === 'STARTED'

  if (isCrossHighlight) {
    return isStarted
      ? {
          wrapperBorder: 'border-indigo-400 border-dashed dark:border-indigo-500',
          treatBg: 'bg-indigo-100/95 dark:bg-indigo-950/85',
          bufferBg:
            'repeating-linear-gradient(135deg, rgba(99,102,241,0.16) 0px, rgba(99,102,241,0.16) 5px, rgba(99,102,241,0.05) 5px, rgba(99,102,241,0.05) 10px)',
          bufferBorder: 'border-indigo-300 dark:border-indigo-600',
          timeText: 'text-indigo-950 dark:text-indigo-100',
          bufferText: 'text-indigo-800 dark:text-indigo-200',
        }
      : {
          wrapperBorder: 'border-indigo-300 border-dashed dark:border-indigo-700',
          treatBg: 'bg-indigo-50/95 dark:bg-indigo-950/55',
          bufferBg:
            'repeating-linear-gradient(135deg, rgba(99,102,241,0.12) 0px, rgba(99,102,241,0.12) 5px, rgba(99,102,241,0.04) 5px, rgba(99,102,241,0.04) 10px)',
          bufferBorder: 'border-indigo-200 dark:border-indigo-700',
          timeText: 'text-indigo-900 dark:text-indigo-200',
          bufferText: 'text-indigo-700 dark:text-indigo-300',
        }
  }

  if (isStarted) {
    return {
      wrapperBorder: 'border-amber-400 dark:border-amber-600',
      treatBg: 'bg-amber-50/95 dark:bg-amber-950/75',
      bufferBg:
        'repeating-linear-gradient(135deg, rgba(245,158,11,0.18) 0px, rgba(245,158,11,0.18) 5px, rgba(245,158,11,0.05) 5px, rgba(245,158,11,0.05) 10px)',
      bufferBorder: 'border-amber-300 dark:border-amber-700',
      timeText: 'text-amber-950 dark:text-amber-100',
      bufferText: 'text-amber-900 dark:text-amber-200',
    }
  }

  return {
    wrapperBorder: 'border-zen-matcha/55 dark:border-zen-matcha/45',
    treatBg: 'bg-white/95 dark:bg-zen-paper/95',
    bufferBg:
      'repeating-linear-gradient(135deg, rgba(136,157,53,0.14) 0px, rgba(136,157,53,0.14) 5px, rgba(136,157,53,0.04) 5px, rgba(136,157,53,0.04) 10px)',
    bufferBorder: 'border-zen-matcha/40 dark:border-zen-matcha/35',
    timeText: 'text-zen-moss dark:text-zen-matcha',
    bufferText: 'text-zen-moss dark:text-zen-matcha',
  }
}

export interface HourlyFlowTimelineProps {
  bmRows: TherapistFlowRow[]
  rfRows: TherapistFlowRow[]
  master?: TherapistFlowMaster
  settings?: TherapistFlowSettings
  kodeOutlet: string
  dateStr: string
  isLoading: boolean
  onSelectTherapist: (row: TherapistFlowRow, sectionLabel: string) => void
}

export function HourlyFlowTimeline({
  bmRows,
  rfRows,
  master,
  settings,
  kodeOutlet,
  dateStr,
  isLoading,
  onSelectTherapist,
}: HourlyFlowTimelineProps) {
  const [deptFilter, setDeptFilter] = useState<HourlyDeptFilter>('ALL')
  const [showPassedHours, setShowPassedHours] = useState<boolean>(false)
  const [localNow, setLocalNow] = useState<Date>(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLocalNow(new Date())
    }, 30000)
    return () => window.clearInterval(timer)
  }, [])

  const localHour = localNow.getHours()
  const localMinuteOfDay = localHour * 60 + localNow.getMinutes()
  const localTimeStr = `${String(localHour).padStart(2, '0')}:${String(localNow.getMinutes()).padStart(2, '0')}`
  const localTzShort = useMemo(() => {
    try {
      const parts = new Intl.DateTimeFormat('id-ID', { timeZoneName: 'short' }).formatToParts(localNow)
      return parts.find((p) => p.type === 'timeZoneName')?.value || 'Lokal'
    } catch {
      return 'Lokal'
    }
  }, [localNow])

  const visibleStartHour = showPassedHours ? 10 : Math.min(22, Math.max(10, localHour - 1))
  const visibleHours = useMemo(
    () => ALL_OPERATIONAL_HOURS.filter((h) => h >= visibleStartHour),
    [visibleStartHour]
  )
  const hiddenPastCount = ALL_OPERATIONAL_HOURS.length - visibleHours.length
  const windowStartMin = visibleStartHour * 60
  const windowEndMin = END_OPERATIONAL_MIN

  // Deduplikasi Opsi D1 saat filter ALL (mengutamakan baris ID Utama untuk dual kompetensi)
  const allMergedRows = useMemo(() => {
    const byCanon = new Map<string, TherapistFlowRow>()
    for (const row of [...bmRows, ...rfRows]) {
      const canon = (row.canonical_kodekaryawan || row.kodekaryawan || '').trim()
      if (!canon) continue
      const existing = byCanon.get(canon)
      if (!existing) {
        byCanon.set(canon, row)
      } else {
        const existingIsPrimary = !existing.primary_kodekaryawan
        const currentIsPrimary = !row.primary_kodekaryawan
        if (!existingIsPrimary && currentIsPrimary) {
          byCanon.set(canon, row)
        }
      }
    }
    const statusSlot = master?.status_slot ?? 0
    return Array.from(byCanon.values()).sort((a, b) => compareMergedAllRows(a, b, statusSlot))
  }, [bmRows, rfRows, master?.status_slot])

  const activeRows = useMemo(() => {
    if (deptFilter === 'BM') return bmRows
    if (deptFilter === 'RF') return rfRows
    return allMergedRows
  }, [deptFilter, bmRows, rfRows, allMergedRows])

  const shiftPaletteMap = useMemo(() => buildPaletteMap(activeRows), [activeRows])

  const rowLayouts = useMemo(() => {
    return activeRows.map((row) => {
      const { bars, laneCount, intervals } = computeGanttBars(
        row.guests,
        windowStartMin,
        windowEndMin,
        kodeOutlet
      )
      return { row, bars, laneCount, intervals }
    })
  }, [activeRows, windowStartMin, windowEndMin, kodeOutlet])

  const busyCountByHour = useMemo(() => {
    const counts = new Map<number, number>()
    for (const h of visibleHours) {
      const slotStart = h * 60
      const slotEnd = (h + 1) * 60
      let cnt = 0
      for (const layout of rowLayouts) {
        const hasTreatmentInSlot = layout.intervals.some(
          (iv) => iv.startMin < slotEnd && iv.visualTreatEndMin > slotStart
        )
        if (hasTreatmentInSlot) cnt += 1
      }
      counts.set(h, cnt)
    }
    return counts
  }, [visibleHours, rowLayouts])

  const showNowLine = localMinuteOfDay >= windowStartMin && localMinuteOfDay <= windowEndMin
  const nowLineLeftPct =
    ((localMinuteOfDay - windowStartMin) / Math.max(60, windowEndMin - windowStartMin)) * 100
  const trackMinWidthPx = visibleHours.length * HOUR_COL_MIN_WIDTH_PX
  const sectionLabelBase =
    deptFilter === 'ALL'
      ? 'Hari Ini (Per Jam • Semua)'
      : deptFilter === 'BM'
        ? 'Hari Ini (Per Jam • BM)'
        : 'Hari Ini (Per Jam • RF)'

  return (
    <Card className="border-zen-border bg-zen-paper shadow-xs overflow-hidden">
      {/* Bar Kontrol Atas: Filter ALL/BM/RF + Toggle Jam Terlewat + Info Tanggal & Buffer */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 px-3 py-2.5 border-b border-zen-border bg-zen-linen/55 dark:bg-zen-stone/55">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented Filter: ALL | BM | RF */}
          <div className="inline-flex items-center rounded-lg border border-zen-border bg-zen-paper p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setDeptFilter('ALL')}
              className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                deptFilter === 'ALL'
                  ? 'bg-zen-matcha text-white shadow-2xs'
                  : 'text-zen-charcoal/70 hover:text-zen-charcoal'
              }`}
            >
              ALL <span className="font-mono text-[10px] opacity-85">({allMergedRows.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setDeptFilter('BM')}
              className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                deptFilter === 'BM'
                  ? 'bg-zen-matcha text-white shadow-2xs'
                  : 'text-zen-charcoal/70 hover:text-zen-charcoal'
              }`}
            >
              BM <span className="font-mono text-[10px] opacity-85">({bmRows.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setDeptFilter('RF')}
              className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                deptFilter === 'RF'
                  ? 'bg-zen-matcha text-white shadow-2xs'
                  : 'text-zen-charcoal/70 hover:text-zen-charcoal'
              }`}
            >
              RF <span className="font-mono text-[10px] opacity-85">({rfRows.length})</span>
            </button>
          </div>

          {/* Toggle Sembunyikan / Tampilkan Jam Terlewat (-1 jam timezone user) */}
          <div
            className="flex items-center gap-2 rounded-lg border border-zen-border bg-zen-paper px-2.5 py-1 text-[11px]"
            title={`Secara default menyembunyikan jam yang sudah lewat dan menyisakan -1 jam berdasarkan jam perangkat Anda (${localTimeStr} ${localTzShort})`}
          >
            <Clock className="h-3.5 w-3.5 text-zen-moss shrink-0" />
            <span className="font-medium text-zen-charcoal whitespace-nowrap">
              Tampilkan jam terlewat
              {hiddenPastCount > 0 && !showPassedHours && (
                <span className="ml-1 font-mono text-[10px] text-zen-charcoal/60">
                  ({hiddenPastCount} disembunyikan)
                </span>
              )}
            </span>
            <Switch
              checked={showPassedHours}
              onCheckedChange={setShowPassedHours}
              aria-label="Tampilkan jam operasional yang sudah terlewat"
              className="scale-90"
            />
          </div>
        </div>

        {/* Strip Info Tanggal, Arah Urutan, & Pengaturan Buffer */}
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 font-semibold text-zen-charcoal">
            <Calendar className="h-3.5 w-3.5 text-zen-moss" />
            {formatDateId(dateStr)}
          </span>

          {master && (
            <Badge
              className={`gap-1 py-0.5 px-2 text-[10.5px] font-bold border-transparent ${
                master.status_slot === 0
                  ? 'bg-zen-matcha hover:bg-zen-moss text-white'
                  : 'bg-amber-600 hover:bg-amber-700 text-white'
              }`}
            >
              {master.status_slot === 0 ? (
                <ArrowUp className="h-3 w-3" />
              ) : (
                <ArrowDown className="h-3 w-3" />
              )}
              {master.status_slot === 0 ? 'ATAS (1 → N)' : 'BAWAH (N → 1)'}
            </Badge>
          )}

          {settings && (
            <Badge
              variant="outline"
              className="py-0.5 px-2 text-[10.5px] font-mono border-zen-border bg-zen-paper text-zen-charcoal/80"
            >
              RF +{settings.rf_extra_minutes}m • BM +{settings.bm_extra_minutes}m
            </Badge>
          )}
        </div>
      </div>

      {/* Legenda Visual Dual-Segment */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1.5 border-b border-zen-border bg-zen-linen/30 dark:bg-zen-stone/30 text-[10.5px] text-zen-charcoal/80">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-4 rounded-xs border border-amber-400 bg-amber-100 dark:bg-amber-950/80" />
          Berlangsung
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-4 rounded-xs border border-zen-matcha/60 bg-white dark:bg-zen-paper" />
          Selesai
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-4 rounded-xs border border-dashed border-indigo-400 bg-indigo-100 dark:bg-indigo-950/75" />
          Dual Kompetensi (Lintas Dept)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-5 rounded-xs border border-dashed border-zen-matcha/50"
            style={{
              background:
                'repeating-linear-gradient(135deg, rgba(136,157,53,0.22) 0px, rgba(136,157,53,0.22) 3px, rgba(136,157,53,0.06) 3px, rgba(136,157,53,0.06) 6px)',
            }}
          />
          Ekor Jeda Istirahat (+RF/+BM)
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-rose-600 dark:text-rose-400 font-semibold ml-auto">
          <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
          Waktu Lokal: {localTimeStr} {localTzShort}
        </span>
      </div>

      {/* Grid Timeline Gantt */}
      <div className="overflow-x-auto">
        <div className="min-w-fit">
          {/* Header Row */}
          <div className="flex border-b border-zen-border bg-zen-linen/90 dark:bg-zen-stone/90">
            <div className="sticky left-0 z-20 w-[265px] sm:w-[295px] shrink-0 bg-zen-linen dark:bg-zen-stone px-2.5 py-2 shadow-[1px_0_0_0_var(--color-zen-border)] flex items-center justify-between gap-2">
              <span className="font-bold text-xs text-zen-charcoal">
                Terapis ({activeRows.length})
              </span>
              <span className="text-[10px] font-medium text-zen-charcoal/65">
                Jadwal • Absen • Urut
              </span>
            </div>

            <div
              className="relative flex-1 grid"
              style={{
                minWidth: `${trackMinWidthPx}px`,
                gridTemplateColumns: `repeat(${visibleHours.length}, minmax(0, 1fr))`,
              }}
            >
              {visibleHours.map((hour) => {
                const isCurrentSlot = hour === localHour
                const busyCnt = busyCountByHour.get(hour) ?? 0
                return (
                  <div
                    key={hour}
                    className={`border-l border-zen-border/70 px-1.5 py-1.5 text-center transition-colors ${
                      isCurrentSlot ? 'bg-zen-matcha/15 dark:bg-zen-matcha/20' : ''
                    }`}
                  >
                    <div
                      className={`font-mono text-[11px] font-bold leading-tight ${
                        isCurrentSlot
                          ? 'text-zen-moss dark:text-zen-matcha'
                          : 'text-zen-charcoal'
                      }`}
                    >
                      {formatHourRangeLabel(hour)}
                    </div>
                    <div className="mt-0.5 flex items-center justify-center gap-1 text-[9.5px] leading-none">
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono font-semibold ${
                          busyCnt > 0
                            ? 'bg-zen-paper/90 text-zen-charcoal border border-zen-border'
                            : 'text-zen-charcoal/45'
                        }`}
                      >
                        {busyCnt} sibuk
                      </span>
                      {isCurrentSlot && (
                        <span className="rounded bg-rose-500 px-1 py-0.5 text-[8.5px] font-bold text-white">
                          KINI
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}

              {showNowLine && (
                <div
                  className="pointer-events-none absolute top-0 bottom-0 z-10 border-l-2 border-rose-500/85"
                  style={{ left: `${nowLineLeftPct}%` }}
                >
                  <span className="absolute top-0 -translate-x-1/2 rounded-b bg-rose-500 px-1 py-0 font-mono text-[8.5px] font-bold text-white shadow-xs">
                    {localTimeStr}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Body Rows */}
          {isLoading ? (
            <div className="h-28 flex items-center justify-center text-sm text-zen-charcoal/70">
              Memuat linimasa per jam...
            </div>
          ) : rowLayouts.length === 0 ? (
            <div className="h-28 flex items-center justify-center text-sm text-zen-charcoal/65">
              Belum ada data terapis untuk filter {deptFilter}.
            </div>
          ) : (
            <div>
              {rowLayouts.map((layout, idx) => {
                const { row, bars, laneCount } = layout
                const prevRow = idx > 0 ? rowLayouts[idx - 1].row : null
                const prevKey = prevRow ? prevRow.shift_group_key || 'INACTIVE' : ''
                const currKey = row.shift_group_key || 'INACTIVE'
                const isBoundary = Boolean(
                  prevRow &&
                    (prevKey !== currKey ||
                      (prevRow.sort_bucket ?? 0) !== (row.sort_bucket ?? 0))
                )
                const groupStyle = getRowPaletteStyle(row, shiftPaletteMap)
                const rowHeightPx = laneCount * LANE_HEIGHT_PX + 10
                const deptShort = row.departemen === 'TB' ? 'BM' : 'RF'

                const jadwalLabel =
                  row.jadwal_status === 'SCHEDULED'
                    ? `${row.jadwal_shift_name || '-'} ${row.jadwal_jmasuk_wib || ''}`.trim()
                    : row.jadwal_status === 'OFF'
                      ? row.is_nearest_jmasuk && row.effective_jmasuk_wib
                        ? `OFF ≈${row.effective_jmasuk_wib}`
                        : 'OFF'
                      : row.is_nearest_jmasuk && row.effective_jmasuk_wib
                        ? `No Jadwal ≈${row.effective_jmasuk_wib}`
                        : 'No Jadwal'

                const absenShort =
                  row.attendance_status === 'PRESENT'
                    ? `Hadir ${row.fp_in_wib || ''}`
                    : row.attendance_status === 'CLOCKED_OUT'
                      ? `Plg ${row.fp_out_wib || ''}`
                      : 'OFF'

                return (
                  <div
                    key={`${deptFilter}-${row.kodekaryawan}`}
                    className={`flex border-b border-zen-border/60 ${groupStyle.rowClass} ${
                      isBoundary ? 'border-t-2 border-t-zen-sand dark:border-t-zen-sand/40' : ''
                    }`}
                    style={{ minHeight: `${rowHeightPx}px` }}
                  >
                    {/* Sticky Left Cell: Info Terapis + Ringkasan Jadwal / Absen / No. Urut */}
                    <button
                      type="button"
                      onClick={() => onSelectTherapist(row, sectionLabelBase)}
                      className={`sticky left-0 z-10 w-[265px] sm:w-[295px] shrink-0 px-2.5 py-1.5 text-left shadow-[1px_0_0_0_var(--color-zen-border)] flex flex-col justify-center gap-1 cursor-pointer transition-colors ${groupStyle.stickyCellClass}`}
                      title={`Klik untuk melihat daftar tamu lengkap ${row.namakaryawan}`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className="font-semibold text-xs text-zen-charcoal truncate"
                          title={row.namakaryawan}
                        >
                          {row.namakaryawan}
                        </span>
                        <span className="inline-flex min-w-[26px] items-center justify-center rounded border border-zen-matcha/45 bg-white/85 dark:bg-zen-paper/85 px-1.5 py-0.2 font-mono text-xs font-extrabold leading-none text-zen-moss dark:text-zen-matcha shrink-0">
                          {row.noslot || '-'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 flex-wrap font-mono text-[10px] text-zen-charcoal/70 leading-tight">
                        <span>
                          ID:{row.idkaryawan || '-'} • {row.kodekaryawan}
                        </span>
                        {row.is_dual_competency ? (
                          <span className="rounded bg-indigo-100 px-1 py-0 text-[9px] font-bold text-indigo-800 border border-indigo-200 dark:bg-indigo-950 dark:text-indigo-200 dark:border-indigo-800">
                            BM+RF
                          </span>
                        ) : (
                          <span
                            className={`rounded border px-1 py-0 text-[9px] font-bold ${
                              deptShort === 'BM'
                                ? 'bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-800'
                                : 'bg-teal-100 text-teal-900 border-teal-200 dark:bg-teal-950 dark:text-teal-200 dark:border-teal-800'
                            }`}
                          >
                            {deptShort}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 flex-wrap text-[9.5px] leading-tight">
                        <span
                          className={`rounded border px-1.5 py-0 font-medium truncate max-w-[118px] ${
                            (row.sort_bucket ?? 0) === 0
                              ? groupStyle.badgeClass
                              : NEUTRAL_SHIFT_STYLE.badgeClass
                          }`}
                          title={jadwalLabel}
                        >
                          {jadwalLabel}
                        </span>
                        <span
                          className={`rounded-full border px-1.5 py-0 font-semibold whitespace-nowrap ${
                            row.attendance_status === 'PRESENT'
                              ? 'border-emerald-300 bg-emerald-100/85 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/75 dark:text-emerald-200'
                              : row.attendance_status === 'CLOCKED_OUT'
                                ? 'border-sky-300 bg-sky-100/85 text-sky-900 dark:border-sky-700 dark:bg-sky-950/75 dark:text-sky-200'
                                : 'border-zen-border bg-white/70 text-zen-charcoal/60 dark:bg-zen-stone/70'
                          }`}
                        >
                          {absenShort}
                        </span>
                        {row.leave_type && (
                          <span className="rounded-full border border-rose-300 bg-rose-100 px-1.5 py-0 font-bold text-rose-900 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-200">
                            {row.leave_type === 'CUTI' ? 'Cuti' : row.leave_label || 'Ijin'}
                          </span>
                        )}
                      </div>
                    </button>

                    {/* Timeline Gantt Track */}
                    <div
                      className="relative flex-1"
                      style={{ minWidth: `${trackMinWidthPx}px`, height: `${rowHeightPx}px` }}
                    >
                      {/* Kolom Garis Jam Latar */}
                      <div
                        className="absolute inset-0 grid pointer-events-none"
                        style={{
                          gridTemplateColumns: `repeat(${visibleHours.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {visibleHours.map((hour) => (
                          <div
                            key={hour}
                            className={`border-l border-zen-border/60 ${
                              hour === localHour ? 'bg-zen-matcha/5 dark:bg-zen-matcha/10' : ''
                            }`}
                          />
                        ))}
                      </div>

                      {/* Garis Waktu Saat Ini */}
                      {showNowLine && (
                        <div
                          className="pointer-events-none absolute top-0 bottom-0 z-10 border-l-2 border-rose-500/65"
                          style={{ left: `${nowLineLeftPct}%` }}
                        />
                      )}

                      {/* Dual-Segment Transaction Bars */}
                      {bars.map((bar) => {
                        const { guest } = bar
                        const isRequest = (guest.byrequest || '').toUpperCase().trim() === 'Y'
                        const rowDeptShort = row.departemen === 'TB' ? 'BM' : 'RF'
                        const guestSvcLabel = guest.guest_service_label
                        const isCrossRelativeToRow = Boolean(
                          guest.is_cross_dept ||
                            (guestSvcLabel && guestSvcLabel !== rowDeptShort)
                        )
                        const theme = getSegmentTheme(guest, isCrossRelativeToRow)
                        const roomStr = formatRoomShort(guest.room_id, kodeOutlet)
                        const showSvcBadge = Boolean(
                          guestSvcLabel && (deptFilter === 'ALL' || isCrossRelativeToRow)
                        )

                        return (
                          <button
                            key={guest.trans_id}
                            type="button"
                            onClick={() => onSelectTherapist(row, sectionLabelBase)}
                            title={bar.tooltipText}
                            style={{
                              left: `${bar.leftPct}%`,
                              width: `${bar.widthPct}%`,
                              top: `${bar.lane * LANE_HEIGHT_PX + 5}px`,
                              height: `${BAR_HEIGHT_PX}px`,
                            }}
                            className={`absolute z-15 flex overflow-hidden rounded-lg border shadow-2xs transition-transform hover:z-20 hover:brightness-97 cursor-pointer text-left ${theme.wrapperBorder}`}
                          >
                            {/* Segmen 1: Treatment Asli (start_time -> end_time) */}
                            <div
                              style={{ width: `${bar.treatRatioPct}%` }}
                              className={`h-full min-w-0 px-2 py-1 flex flex-col justify-between ${theme.treatBg}`}
                            >
                              <div className="flex items-center justify-between gap-1.5 leading-tight min-w-0">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span
                                    className={`font-mono text-[10px] font-bold shrink-0 ${theme.timeText}`}
                                  >
                                    {bar.origStartStr}–{bar.origEndStr}
                                  </span>
                                  <span className="truncate text-[11.5px] font-bold text-zen-charcoal">
                                    {guest.nama_customer || '-'}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  {showSvcBadge && guestSvcLabel && (
                                    <span
                                      className={`rounded border px-1 text-[8.5px] font-bold ${
                                        guestSvcLabel === 'BM'
                                          ? 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-700'
                                          : 'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-950 dark:text-teal-200 dark:border-teal-700'
                                      }`}
                                    >
                                      {guestSvcLabel}
                                    </span>
                                  )}
                                  {isRequest && (
                                    <span className="rounded bg-indigo-100 px-1 text-[8.5px] font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                                      REQ
                                    </span>
                                  )}
                                  <span className="font-mono text-[9.5px] text-zen-charcoal/70">
                                    Rm {roomStr}
                                  </span>
                                </div>
                              </div>

                              <div
                                className="truncate text-[10px] font-medium text-zen-charcoal/75 leading-tight"
                                title={bar.serviceText}
                              >
                                {bar.serviceText}
                              </div>
                            </div>

                            {/* Segmen 2: Ekor Buffer Istirahat/Persiapan (end_time -> adjusted_end_time) */}
                            {bar.bufferRatioPct > 0 && (
                              <div
                                style={{
                                  width: `${bar.bufferRatioPct}%`,
                                  background: theme.bufferBg,
                                }}
                                className={`h-full min-w-0 border-l border-dashed px-1 flex flex-col items-center justify-center ${theme.bufferBorder}`}
                              >
                                {bar.showBufferLabel && (
                                  <>
                                    <span
                                      className={`font-mono text-[9px] font-bold leading-tight whitespace-nowrap ${theme.bufferText}`}
                                    >
                                      +{bar.extraMinutes}m
                                    </span>
                                    {bar.adjEndStr && (
                                      <span
                                        className={`font-mono text-[9.5px] font-extrabold leading-none whitespace-nowrap ${theme.bufferText}`}
                                      >
                                        →{bar.adjEndStr}
                                      </span>
                                    )}
                                  </>
                                )}
                              </div>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}

export default HourlyFlowTimeline

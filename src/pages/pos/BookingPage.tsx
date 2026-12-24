import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addDays, format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import {
  AlertCircle,
  BellRing,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  Loader2,
  Lock,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Store,
  UserCheck,
  Users,
  WifiOff,
} from 'lucide-react'
import { toast } from 'sonner'
import { DashboardLayout } from '@/components/layout/Sidebar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useAuthUser } from '@/hooks/useAuth'
import { getWIBDateParts } from '@/lib/dateUtils'
import {
  posBookingService,
  type BookingCancellationPreset,
  type PosBookingGuest,
  type PosBookingRecord,
  type PosBookingStatus,
  type SendBookingConfirmationResponse,
} from '@/services/posBookingService'
import type { MasterOutlet } from '@/types/database'
import { BookingFormDialog } from './BookingFormDialog'
import { BookingNotificationStatusBar } from './BookingNotificationStatusBar'
import { BookingPreConfirmPanel } from './BookingPreConfirmPanel'
import { BookingReminderDialog } from './BookingReminderDialog'
import { TherapistFastSearch } from './TherapistFastSearch'

const MULTI_OUTLET_ROLES = [5, 8, 13, 16, 20]
const LOCKED_OUTLET_ROLES = [6, 11, 14, 15, 19]

const STATUS_LABELS: Record<PosBookingStatus, string> = {
  PENDING_APPROVAL: 'Menunggu Persetujuan',
  CONFIRMED: 'Terkonfirmasi',
  CHECKED_IN: 'Sudah Datang',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan',
  NO_SHOW: 'Tidak Hadir',
}

const STATUS_BADGE_CLASSES: Record<PosBookingStatus, string> = {
  PENDING_APPROVAL:
    'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700',
  CONFIRMED:
    'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700',
  CHECKED_IN:
    'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-900/40 dark:text-sky-200 dark:border-sky-700',
  COMPLETED:
    'bg-stone-200 text-stone-800 border-stone-300 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-600',
  CANCELLED:
    'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-700',
  NO_SHOW:
    'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-900/40 dark:text-orange-200 dark:border-orange-700',
}

type BookingStatusTab = 'CONFIRMED' | 'CHECKED_IN' | 'COMPLETED' | 'CANCELLED_NO_SHOW'

const BOOKING_STATUS_TABS: Array<{
  id: BookingStatusTab
  label: string
  statuses: PosBookingStatus[]
  badgeClass: string
}> = [
  {
    id: 'CONFIRMED',
    label: 'Terkonfirmasi',
    statuses: ['CONFIRMED', 'PENDING_APPROVAL'],
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200',
  },
  {
    id: 'CHECKED_IN',
    label: 'Sudah Datang',
    statuses: ['CHECKED_IN'],
    badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200',
  },
  {
    id: 'COMPLETED',
    label: 'Selesai',
    statuses: ['COMPLETED'],
    badgeClass: 'bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200',
  },
  {
    id: 'CANCELLED_NO_SHOW',
    label: 'Batal / Tidak Hadir',
    statuses: ['CANCELLED', 'NO_SHOW'],
    badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200',
  },
]

function formatTanggalIndo(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'EEEE, dd MMM yyyy', { locale: idLocale })
  } catch {
    return dateStr
  }
}

function formatTanggalPanjangIndo(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'EEEE, dd MMMM yyyy', { locale: idLocale })
  } catch {
    return dateStr
  }
}

function sanitizeOutletName(rawName: string, kodeOutlet: string): string {
  let clean = (rawName || '').trim()
  if (!clean) return 'Zen Family Spa & Reflexology'
  if (kodeOutlet) {
    const escaped = kodeOutlet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    clean = clean
      .replace(new RegExp(`^\\[\\s*${escaped}\\s*\\]\\s*[-:.]?\\s*`, 'i'), '')
      .replace(new RegExp(`^${escaped}\\s*[-:.]?\\s*`, 'i'), '')
      .trim()
  }
  return clean || 'Zen Family Spa & Reflexology'
}

function getOutletTzLabel(city?: string | null, province?: string | null): 'WITA' | 'WIB' {
  const combined = `${city || ''} ${province || ''}`.toLowerCase()
  if (
    /bali|denpasar|badung|gianyar|tabanan|buleleng|klungkung|karangasem|bangli|jembrana|makassar|sulawesi|manado|balikpapan|samarinda|kalimantan timur|kalimantan selatan|banjarmasin|lombok|mataram|nusa tenggara|kupang/.test(
      combined
    )
  ) {
    return 'WITA'
  }
  return 'WIB'
}

const CANCEL_PRESET_OPTIONS: Array<{ value: BookingCancellationPreset; label: string }> = [
  { value: 'GENERAL', label: 'Umum' },
  { value: 'NO_CONFIRMATION_LATE', label: 'Terlambat / Tanpa Konfirmasi' },
  { value: 'GUEST_REQUEST', label: 'Permintaan Tamu' },
]

function buildCancellationTemplate(
  preset: BookingCancellationPreset,
  booking: PosBookingRecord,
  outletName: string,
  tzLabel: 'WITA' | 'WIB'
): string {
  const cleanOutlet = sanitizeOutletName(outletName, booking.kode_outlet)
  const guestName = (booking.contact_name || 'Tamu Zen').trim()
  const dateLabel = formatTanggalPanjangIndo(booking.booking_date)
  const timeLabel = (booking.booking_time || '').slice(0, 5)
  const guestCount =
    booking.guests && booking.guests.length > 0 ? booking.guests.length : booking.guest_count || 1

  // Deliberately omit therapist names/codes from guest messages
  if (preset === 'NO_CONFIRMATION_LATE') {
    return [
      '*ZEN FAMILY SPA & REFLEXOLOGY*',
      '*Pemberitahuan Pembatalan Reservasi*',
      '',
      `Halo *${guestName}*,`,
      '',
      `*No. Booking :* ${booking.booking_number}`,
      `*Cabang :* ${cleanOutlet}`,
      `*Jadwal :* ${dateLabel}, pukul ${timeLabel} ${tzLabel}`,
      '',
      'Dikarenakan tidak ada konfirmasi dan sudah melewati batas toleransi keterlambatan, untuk reservasinya kami cancel ya Kak🙏',
      '',
      'Apabila Anda ingin membuat jadwal reservasi baru, silakan balas pesan ini. Terima kasih.',
    ].join('\n')
  }

  if (preset === 'GUEST_REQUEST') {
    return [
      '*ZEN FAMILY SPA & REFLEXOLOGY*',
      '*Konfirmasi Pembatalan Reservasi*',
      '',
      `Halo *${guestName}*, sesuai permintaan Anda, reservasi berikut di *${cleanOutlet}* telah kami batalkan:`,
      '',
      `*No. Booking :* ${booking.booking_number}`,
      `*Jadwal :* ${dateLabel}, pukul ${timeLabel} ${tzLabel}`,
      `*Jumlah Tamu :* ${guestCount} Orang`,
      '',
      'Kami nantikan kunjungan Anda di kesempatan berikutnya. Silakan balas pesan ini kapan saja untuk menjadwalkan ulang. Terima kasih.',
    ].join('\n')
  }

  return [
    '*ZEN FAMILY SPA & REFLEXOLOGY*',
    '*Pemberitahuan Pembatalan Reservasi*',
    '',
    `Halo *${guestName}*, kami menginformasikan bahwa reservasi Anda di *${cleanOutlet}* telah dibatalkan:`,
    '',
    `*No. Booking :* ${booking.booking_number}`,
    `*Jadwal :* ${dateLabel}, pukul ${timeLabel} ${tzLabel}`,
    `*Jumlah Tamu :* ${guestCount} Orang`,
    '',
    'Apabila Anda ingin menjadwalkan ulang reservasi di waktu lain, silakan balas langsung pesan WhatsApp ini. Terima kasih.',
  ].join('\n')
}

export function BookingPage() {
  const { user } = useAuthUser()
  const queryClient = useQueryClient()
  const userRole = Number(user?.user_role || 0)
  const isOutletLocked = LOCKED_OUTLET_ROLES.includes(userRole)
  const isMultiOutletSelector = MULTI_OUTLET_ROLES.includes(userRole)
  const canManageBooking = userRole === 19

  const [todayWib, setTodayWib] = useState<string>(() => getWIBDateParts().dateStr)
  const tomorrowWib = useMemo(() => format(addDays(parseISO(todayWib), 1), 'yyyy-MM-dd'), [todayWib])

  const [selectedOutlet, setSelectedOutlet] = useState<string>(() => {
    if (user?.kode_outlet) return user.kode_outlet
    return '101'
  })
  const [selectedDate, setSelectedDate] = useState<string>(todayWib)
  const [activeStatusTab, setActiveStatusTab] = useState<BookingStatusTab>('CONFIRMED')
  const [searchInput, setSearchInput] = useState<string>('')
  const [debouncedSearch, setDebouncedSearch] = useState<string>('')
  const [activeMainTab, setActiveMainTab] = useState<'official' | 'requests'>('official')

  // Form Tambah / Ubah Booking
  const [formOpen, setFormOpen] = useState(false)
  const [editingBooking, setEditingBooking] = useState<PosBookingRecord | null>(null)
  const [reminderBooking, setReminderBooking] = useState<PosBookingRecord | null>(null)

  // Modal Assign Cepat Terapis
  const [assignGuestTarget, setAssignGuestTarget] = useState<{
    bookingNumber: string
    guest: PosBookingGuest
  } | null>(null)
  const [assignTherapistDraft, setAssignTherapistDraft] = useState<{
    kodekaryawan: string | null
    idkaryawan: string | null
    namakaryawan: string | null
  }>({ kodekaryawan: null, idkaryawan: null, namakaryawan: null })

  // Modal Konfirmasi Pembatalan / Tidak Hadir
  const [confirmAction, setConfirmAction] = useState<{
    booking: PosBookingRecord
    nextStatus: 'CANCELLED' | 'NO_SHOW'
  } | null>(null)
  const [sendCancelWa, setSendCancelWa] = useState(true)
  const [cancelPreset, setCancelPreset] = useState<BookingCancellationPreset>('GENERAL')
  const [cancelWaMessage, setCancelWaMessage] = useState('')

  useEffect(() => {
    if (isOutletLocked && user?.kode_outlet) {
      setSelectedOutlet(user.kode_outlet)
    }
  }, [isOutletLocked, user?.kode_outlet])

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) return
      const currentWibDate = getWIBDateParts().dateStr
      if (currentWibDate !== todayWib) {
        setTodayWib(currentWibDate)
        setSelectedDate((prev) => (prev === todayWib ? currentWibDate : prev))
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [todayWib])

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  const outletsQuery = useQuery<MasterOutlet[]>({
    queryKey: ['pos-booking-active-outlets'],
    queryFn: () => posBookingService.getActiveOutlets(),
    enabled: isMultiOutletSelector,
    staleTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    if (!isMultiOutletSelector || !outletsQuery.data || outletsQuery.data.length === 0) return
    const exists = outletsQuery.data.some((o) => o.kode_outlet === selectedOutlet)
    if (!exists) {
      const def = outletsQuery.data.find((o) => o.kode_outlet === '101') || outletsQuery.data[0]
      setSelectedOutlet(def.kode_outlet)
    }
  }, [isMultiOutletSelector, outletsQuery.data, selectedOutlet])

  const effectiveOutlet: string | null = isOutletLocked ? user?.kode_outlet || null : selectedOutlet

  const bookingsQuery = useQuery({
    queryKey: ['pos-bookings', userRole, effectiveOutlet, selectedDate, debouncedSearch],
    queryFn: () =>
      posBookingService.getBookings({
        kodeOutlet: effectiveOutlet,
        bookingDate: selectedDate,
        status: 'ALL',
        search: debouncedSearch,
      }),
    enabled: Boolean(user && effectiveOutlet && selectedDate),
    refetchInterval: 60000,
    refetchIntervalInBackground: false,
  })

  const preConfirmCountQuery = useQuery({
    queryKey: ['pos-booking-requests', effectiveOutlet, 'ACTIVE', ''],
    queryFn: () =>
      posBookingService.getBookingRequests({
        kodeOutlet: effectiveOutlet,
        status: 'ACTIVE',
        search: null,
      }),
    enabled: Boolean(user && effectiveOutlet),
    refetchInterval: 45000,
    refetchIntervalInBackground: false,
  })
  const activePreConfirmCount = preConfirmCountQuery.data?.summary?.active_count ?? 0

  const assignMutation = useMutation({
    mutationFn: (args: { guestId: string; therapistKodekaryawan: string | null }) =>
      posBookingService.assignGuestTherapist(args.guestId, args.therapistKodekaryawan),
    onSuccess: () => {
      toast.success('Penugasan terapis tamu berhasil diperbarui.')
      setAssignGuestTarget(null)
      void queryClient.invalidateQueries({ queryKey: ['pos-bookings'] })
      void queryClient.invalidateQueries({ queryKey: ['pos-therapist-flow'] })
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui terapis tamu.')
    },
  })

  const statusMutation = useMutation({
    mutationFn: async (args: {
      bookingId: string
      status: PosBookingStatus
      sendWa?: boolean
      cancelPreset?: BookingCancellationPreset
      cancelMessage?: string
    }) => {
      const bookingRes = await posBookingService.updateBookingStatus(args.bookingId, args.status)
      let waResult: SendBookingConfirmationResponse | null = null
      let waError: string | null = null

      if (args.status === 'CANCELLED' && args.sendWa) {
        try {
          waResult = await posBookingService.sendBookingCancellation(args.bookingId, {
            preset: args.cancelPreset,
            customMessage: args.cancelMessage,
          })
        } catch (err) {
          waError = err instanceof Error ? err.message : 'Gagal mengirim WhatsApp pembatalan.'
        }
      }

      return {
        bookingRes,
        attemptedCancelWa: args.status === 'CANCELLED' && Boolean(args.sendWa),
        waResult,
        waError,
      }
    },
    onSuccess: ({ bookingRes, attemptedCancelWa, waResult, waError }) => {
      if (attemptedCancelWa) {
        const waStatus = waResult?.whatsapp?.status
        if (waStatus === 'SENT') {
          toast.success(
            'Booking dibatalkan dan pesan pembatalan WhatsApp berhasil dikirim ke tamu.'
          )
        } else if (waStatus === 'SKIPPED' || waStatus === 'FAILED') {
          toast.warning(
            `Booking berhasil dibatalkan, namun pesan WhatsApp tidak terkirim: ${
              waResult?.whatsapp?.error || 'Terjadi kendala pengiriman.'
            }`
          )
        } else if (waError) {
          toast.warning(
            `Booking berhasil dibatalkan, namun pengiriman WhatsApp gagal: ${waError}`
          )
        } else {
          toast.success('Booking berhasil dibatalkan.')
        }
      } else {
        toast.success(
          `Status booking diperbarui menjadi ${STATUS_LABELS[bookingRes.status] || bookingRes.status}.`
        )
      }
      setConfirmAction(null)
      void queryClient.invalidateQueries({ queryKey: ['pos-bookings'] })
      void queryClient.invalidateQueries({ queryKey: ['pos-therapist-flow'] })
      if (attemptedCancelWa) {
        void queryClient.invalidateQueries({ queryKey: ['crm-wa-chats'] })
        void queryClient.invalidateQueries({ queryKey: ['crm-wa-messages'] })
      }
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui status booking.')
    },
  })

  const data = bookingsQuery.data
  const summary = data?.summary
  const bookings = data?.bookings || []
  const tabCounts = useMemo(() => {
    const counts: Record<BookingStatusTab, number> = {
      CONFIRMED: 0,
      CHECKED_IN: 0,
      COMPLETED: 0,
      CANCELLED_NO_SHOW: 0,
    }
    for (const booking of bookings) {
      const matchedTab = BOOKING_STATUS_TABS.find((tab) => tab.statuses.includes(booking.status))
      if (matchedTab) {
        counts[matchedTab.id] += 1
      }
    }
    return counts
  }, [bookings])
  const activeTabMeta = useMemo(
    () => BOOKING_STATUS_TABS.find((tab) => tab.id === activeStatusTab) || BOOKING_STATUS_TABS[0],
    [activeStatusTab]
  )
  const filteredBookings = useMemo(
    () => bookings.filter((booking) => activeTabMeta.statuses.includes(booking.status)),
    [bookings, activeTabMeta]
  )
  const serverCanManage =
    canManageBooking &&
    Boolean(effectiveOutlet) &&
    (data ? Boolean(data.can_manage_booking) : !bookingsQuery.isError)

  const handleRefresh = () => {
    const currentWibDate = getWIBDateParts().dateStr
    if (currentWibDate !== todayWib) {
      setTodayWib(currentWibDate)
      if (selectedDate === todayWib) {
        setSelectedDate(currentWibDate)
      }
    }
    void bookingsQuery.refetch()
    void queryClient.invalidateQueries({ queryKey: ['pos-booking-requests'] })
  }

  const handleOpenCreate = () => {
    setEditingBooking(null)
    setFormOpen(true)
  }

  const handleOpenEdit = (booking: PosBookingRecord) => {
    setEditingBooking(booking)
    setFormOpen(true)
  }

  const handleOpenAssignTherapist = (booking: PosBookingRecord, guest: PosBookingGuest) => {
    setAssignGuestTarget({ bookingNumber: booking.booking_number, guest })
    setAssignTherapistDraft({
      kodekaryawan: guest.therapist_kodekaryawan,
      idkaryawan: guest.therapist_idkaryawan,
      namakaryawan: guest.therapist_name,
    })
  }

  const handleStatusAction = (booking: PosBookingRecord, nextStatus: PosBookingStatus) => {
    if (nextStatus === 'CANCELLED') {
      const tzLabel = getOutletTzLabel(data?.outlet_city, data?.outlet_province)
      setSendCancelWa(true)
      setCancelPreset('GENERAL')
      setCancelWaMessage(
        buildCancellationTemplate(
          'GENERAL',
          booking,
          data?.name_outlet || effectiveOutlet || '',
          tzLabel
        )
      )
      setConfirmAction({ booking, nextStatus })
      return
    }
    if (nextStatus === 'NO_SHOW') {
      setConfirmAction({ booking, nextStatus })
      return
    }
    statusMutation.mutate({ bookingId: booking.id, status: nextStatus })
  }

  const cancelTzLabel = useMemo(
    () => getOutletTzLabel(data?.outlet_city, data?.outlet_province),
    [data?.outlet_city, data?.outlet_province]
  )
  const canSendCancelWa =
    confirmAction?.nextStatus === 'CANCELLED' &&
    Boolean(data?.outlet_wa_connected) &&
    Boolean(confirmAction.booking.contact_phone_wa?.trim())
  const shouldSendCancelWa = canSendCancelWa && sendCancelWa

  return (
    <DashboardLayout>
      <div className="space-y-3.5">
        {/* Header Halaman */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CalendarCheck className="h-6 w-6 text-zen-moss" />
              <h1 className="text-2xl font-serif font-bold text-zen-charcoal">
                Daftar Booking Tamu
              </h1>
              {!canManageBooking && (
                <Badge className="bg-stone-200 text-stone-800 border-stone-300 dark:bg-stone-800 dark:text-stone-200">
                  <Eye className="h-3 w-3 mr-1" />
                  Mode Baca-Saja
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">
              Manajemen reservasi multi-tamu cabang • {formatTanggalIndo(selectedDate)}
              {data?.name_outlet ? ` • [${data.kode_outlet}] ${data.name_outlet}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={bookingsQuery.isFetching || !effectiveOutlet}
              className="h-9"
            >
              <RefreshCw
                className={`h-4 w-4 mr-1.5 ${bookingsQuery.isFetching ? 'animate-spin' : ''}`}
              />
              Segarkan
            </Button>

            {serverCanManage && (
              <Button
                type="button"
                size="sm"
                onClick={handleOpenCreate}
                className="h-9 bg-zen-matcha hover:bg-zen-moss text-white"
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Tambah Booking
              </Button>
            )}
          </div>
        </div>

        {isOutletLocked && !effectiveOutlet && (
          <Card className="border-amber-300 bg-amber-50/80 dark:bg-amber-950/30">
            <CardContent className="py-3 px-4 flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Kode outlet belum terdaftar pada profil akun Anda. Silakan hubungi Administrator untuk menetapkan outlet tugas.
              </span>
            </CardContent>
          </Card>
        )}

        {/* Tab Utama: Booking Resmi (POS) vs Permintaan Online (Pre-Confirm) */}
        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-zen-border bg-card p-1">
          <button
            type="button"
            onClick={() => setActiveMainTab('official')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              activeMainTab === 'official'
                ? 'bg-zen-matcha text-white shadow-xs'
                : 'text-zen-charcoal/70 hover:text-zen-charcoal'
            }`}
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            <span>Booking Resmi (POS)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('requests')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              activeMainTab === 'requests'
                ? 'bg-zen-matcha text-white shadow-xs'
                : 'text-zen-charcoal/70 hover:text-zen-charcoal'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Permintaan Online (Pre-Confirm)</span>
            {activePreConfirmCount > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                  activeMainTab === 'requests'
                    ? 'bg-white text-zen-moss'
                    : 'bg-amber-500 text-white'
                }`}
              >
                {activePreConfirmCount}
              </span>
            )}
          </button>
        </div>

        {activeMainTab === 'requests' ? (
          <div className="space-y-4">
            {!isOutletLocked && (
              <Card className="border-zen-border bg-card">
                <CardContent className="p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-muted-foreground">
                    Pilih cabang outlet untuk meninjau antrean permintaan booking online dari Members App:
                  </div>
                  <div className="w-full sm:w-72">
                    <Select value={effectiveOutlet || ''} onValueChange={setSelectedOutlet}>
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue placeholder="Pilih outlet..." />
                      </SelectTrigger>
                      <SelectContent>
                        {(outletsQuery.data || []).map((o) => (
                          <SelectItem key={o.kode_outlet} value={o.kode_outlet} className="text-xs">
                            [{o.kode_outlet}] {o.name_outlet}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            )}

            <BookingPreConfirmPanel
              kodeOutlet={effectiveOutlet}
              canManage={canManageBooking}
              onApprovedSuccess={() => {
                void bookingsQuery.refetch()
                void queryClient.invalidateQueries({ queryKey: ['pos-therapist-flow'] })
              }}
            />
          </div>
        ) : (
          <>
        {/* Filter Bar */}
        <Card className="border-zen-border bg-card">
          <CardContent className="p-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              {/* Pemilih Outlet */}
              <div className="md:col-span-3">
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Cabang Outlet
                </label>
                {isOutletLocked ? (
                  <div className="h-9 px-3 rounded-md border border-zen-border bg-muted/50 flex items-center justify-between text-xs font-medium">
                    <span className="truncate flex items-center gap-1.5">
                      <Store className="h-3.5 w-3.5 text-zen-moss shrink-0" />
                      [{effectiveOutlet || '-'}] {data?.name_outlet || 'Cabang Anda'}
                    </span>
                    <Lock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  </div>
                ) : (
                  <Select value={effectiveOutlet || ''} onValueChange={setSelectedOutlet}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="Pilih outlet..." />
                    </SelectTrigger>
                    <SelectContent>
                      {(outletsQuery.data || []).map((o) => (
                        <SelectItem key={o.kode_outlet} value={o.kode_outlet} className="text-xs">
                          [{o.kode_outlet}] {o.name_outlet}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Tanggal Booking + Tombol Cepat */}
              <div className="md:col-span-4">
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Tanggal Booking
                </label>
                <div className="flex items-center gap-1.5">
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value || todayWib)}
                    className="h-9 text-xs"
                  />
                  <Button
                    type="button"
                    variant={selectedDate === todayWib ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedDate(todayWib)}
                    className={`h-9 text-xs shrink-0 ${
                      selectedDate === todayWib ? 'bg-zen-matcha hover:bg-zen-moss text-white' : ''
                    }`}
                  >
                    Hari Ini
                  </Button>
                  <Button
                    type="button"
                    variant={selectedDate === tomorrowWib ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedDate(tomorrowWib)}
                    className={`h-9 text-xs shrink-0 ${
                      selectedDate === tomorrowWib
                        ? 'bg-zen-matcha hover:bg-zen-moss text-white'
                        : ''
                    }`}
                  >
                    Besok
                  </Button>
                </div>
              </div>

              {/* Pencarian */}
              <div className="md:col-span-5">
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Cari Booking / Tamu / WA / Terapis
                </label>
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <Input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="No. booking, nama, WA..."
                    className="h-9 pl-8 text-xs"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Kartu Ringkasan (Total 1 Hari Penuh - Kompak) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <Card className="border-zen-border bg-card">
            <CardContent className="px-3 py-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium text-muted-foreground leading-tight">
                Total Booking
              </p>
              <p className="text-lg font-bold text-zen-charcoal tabular-nums">
                {summary?.total_bookings ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card className="border-zen-border bg-card">
            <CardContent className="px-3 py-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium text-muted-foreground leading-tight">
                Total Tamu
              </p>
              <p className="text-lg font-bold text-zen-moss tabular-nums">
                {summary?.total_guests ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card className="border-zen-border bg-card">
            <CardContent className="px-3 py-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium text-muted-foreground leading-tight">
                Tamu RF (Refleksi)
              </p>
              <p className="text-lg font-bold text-sky-600 dark:text-sky-400 tabular-nums">
                {summary?.rf_guests ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card className="border-zen-border bg-card">
            <CardContent className="px-3 py-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium text-muted-foreground leading-tight">
                Tamu BM (Body)
              </p>
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {summary?.bm_guests ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card className="border-zen-border bg-card col-span-2 sm:col-span-1">
            <CardContent className="px-3 py-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium text-muted-foreground leading-tight">
                Belum Assign Terapis
              </p>
              <p className="text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                {summary?.unassigned_guests ?? 0}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Sub-Tab Status Booking */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-zen-border bg-card p-1">
          {BOOKING_STATUS_TABS.map((tab) => {
            const isActive = activeStatusTab === tab.id
            const count = tabCounts[tab.id]
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveStatusTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  isActive
                    ? 'bg-zen-matcha text-white shadow-xs'
                    : 'text-zen-charcoal/75 hover:text-zen-charcoal hover:bg-muted/60'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none tabular-nums ${
                    isActive ? 'bg-white/20 text-white' : tab.badgeClass
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Daftar Booking */}
        {bookingsQuery.isLoading ? (
          <Card className="border-zen-border">
            <CardContent className="p-10 text-center text-sm text-muted-foreground">
              Memuat daftar booking...
            </CardContent>
          </Card>
        ) : bookingsQuery.isError ? (
          <Card className="border-red-300 bg-red-50/50 dark:bg-red-950/20">
            <CardContent className="p-6 flex items-center gap-3 text-sm text-red-700 dark:text-red-300">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>
                {bookingsQuery.error instanceof Error
                  ? bookingsQuery.error.message
                  : 'Terjadi kesalahan saat memuat booking.'}
              </span>
            </CardContent>
          </Card>
        ) : filteredBookings.length === 0 ? (
          <Card className="border-zen-border">
            <CardContent className="p-8 text-center space-y-2">
              <CalendarCheck className="h-10 w-10 text-muted-foreground/50 mx-auto" />
              {bookings.length === 0 ? (
                <>
                  <p className="text-sm font-medium text-zen-charcoal">
                    Belum ada data booking pada tanggal {formatTanggalIndo(selectedDate)}.
                  </p>
                  {serverCanManage && (
                    <p className="text-xs text-muted-foreground">
                      Klik tombol &quot;Tambah Booking&quot; untuk mencatat reservasi tamu.
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-zen-charcoal">
                    Tidak ada booking pada tab &quot;{activeTabMeta.label}&quot; untuk tanggal{' '}
                    {formatTanggalIndo(selectedDate)}.
                  </p>
                  {debouncedSearch && (
                    <p className="text-xs text-muted-foreground">
                      Cek tab lain yang menampilkan angka badge lebih dari 0 untuk melihat hasil
                      pencarian &quot;{debouncedSearch}&quot;.
                    </p>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const isLockedStatus =
                booking.status === 'COMPLETED' || booking.status === 'CANCELLED'
              return (
                <Card key={booking.id} className="border-zen-border bg-card overflow-hidden">
                  <CardContent className="p-4 space-y-3">
                    {/* Header Baris Booking */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-zen-border/60 pb-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-md bg-zen-charcoal text-zen-paper px-2.5 py-0.5 text-xs font-bold">
                            <Clock className="h-3.5 w-3.5" />
                            {booking.booking_time}
                          </span>
                          <span className="font-mono text-xs font-semibold text-zen-moss">
                            {booking.booking_number}
                          </span>
                          <Badge className={`text-[11px] ${STATUS_BADGE_CLASSES[booking.status]}`}>
                            {STATUS_LABELS[booking.status] || booking.status}
                          </Badge>
                          <Badge variant="outline" className="text-[11px]">
                            <Users className="h-3 w-3 mr-1" />
                            {booking.guests.length} Tamu
                          </Badge>
                          {booking.contact_member_code && (
                            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 text-[11px]">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Member {booking.contact_member_code}
                            </Badge>
                          )}
                          {(booking.notif_reminder_wa_count ?? 0) > 0 && (
                            <Badge
                              variant="outline"
                              title={
                                booking.notif_reminder_wa_last_sent_at
                                  ? `Terakhir dikirim ${format(
                                      new Date(booking.notif_reminder_wa_last_sent_at),
                                      'dd MMM yyyy HH:mm',
                                      { locale: idLocale }
                                    )}`
                                  : 'Pengingat WhatsApp terkirim'
                              }
                              className="bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-900/40 dark:text-sky-200 dark:border-sky-700 text-[11px]"
                            >
                              <BellRing className="h-3 w-3 mr-1" />
                              Reminder WA {booking.notif_reminder_wa_count}x
                              {booking.notif_reminder_wa_last_sent_at
                                ? ` (${format(new Date(booking.notif_reminder_wa_last_sent_at), 'HH:mm')})`
                                : ''}
                            </Badge>
                          )}
                          {booking.status === 'CANCELLED' &&
                            booking.notif_cancel_wa_status === 'SENT' && (
                              <Badge
                                variant="outline"
                                title={
                                  booking.notif_cancel_wa_sent_at
                                    ? `Pesan pembatalan WhatsApp dikirim ${format(
                                        new Date(booking.notif_cancel_wa_sent_at),
                                        'dd MMM yyyy HH:mm',
                                        { locale: idLocale }
                                      )}`
                                    : 'Pesan pembatalan WhatsApp terkirim'
                                }
                                className="bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-700 text-[11px]"
                              >
                                <Send className="h-3 w-3 mr-1" />
                                WA Batal Terkirim
                                {booking.notif_cancel_wa_sent_at
                                  ? ` (${format(new Date(booking.notif_cancel_wa_sent_at), 'HH:mm')})`
                                  : ''}
                              </Badge>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span>
                            Pemesan:{' '}
                            <strong className="text-foreground">{booking.contact_name}</strong>
                          </span>
                          {booking.contact_phone_wa && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {booking.contact_phone_wa}
                            </span>
                          )}
                          {booking.created_by_name && (
                            <span>Dicatat oleh: {booking.created_by_name}</span>
                          )}
                        </div>

                        {booking.notes && (
                          <p className="text-xs text-zen-charcoal/80 bg-muted/50 rounded px-2.5 py-1 inline-block">
                            Catatan: {booking.notes}
                          </p>
                        )}

                        {(booking.source === 'MEMBERS_APP' ||
                          booking.notif_wa_status ||
                          booking.notif_email_status) && (
                          <div className="pt-1">
                            <BookingNotificationStatusBar
                              bookingId={booking.id}
                              waStatus={booking.notif_wa_status ?? null}
                              waError={booking.notif_wa_error ?? null}
                              emailStatus={booking.notif_email_status ?? null}
                              emailError={booking.notif_email_error ?? null}
                              canResend={serverCanManage && !isLockedStatus}
                              compact
                              onResent={() => {
                                void queryClient.invalidateQueries({ queryKey: ['pos-bookings'] })
                                void queryClient.invalidateQueries({
                                  queryKey: ['pos-booking-requests'],
                                })
                              }}
                            />
                          </div>
                        )}
                      </div>

                      {/* Aksi Resepsionis (Role 19 ONLY) */}
                      {serverCanManage && (
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {booking.status === 'CONFIRMED' && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={!booking.contact_phone_wa?.trim()}
                              title={
                                booking.contact_phone_wa?.trim()
                                  ? 'Kirim pengingat WhatsApp ke pemesan utama'
                                  : 'Nomor WhatsApp pemesan kosong'
                              }
                              onClick={() => setReminderBooking(booking)}
                              className="h-8 text-xs text-emerald-700 border-emerald-300 hover:bg-emerald-50 dark:text-emerald-300 dark:border-emerald-700 dark:hover:bg-emerald-950/40"
                            >
                              <BellRing className="h-3.5 w-3.5 mr-1" />
                              Reminder WA
                            </Button>
                          )}
                          {!isLockedStatus && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenEdit(booking)}
                              className="h-8 text-xs"
                            >
                              <Edit3 className="h-3.5 w-3.5 mr-1" />
                              Ubah
                            </Button>
                          )}
                          {booking.status === 'PENDING_APPROVAL' && (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => handleStatusAction(booking, 'CONFIRMED')}
                              disabled={statusMutation.isPending}
                              className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              Konfirmasi
                            </Button>
                          )}
                          {(booking.status === 'PENDING_APPROVAL' ||
                            booking.status === 'CONFIRMED') && (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => handleStatusAction(booking, 'CHECKED_IN')}
                              disabled={statusMutation.isPending}
                              className="h-8 text-xs bg-sky-600 hover:bg-sky-700 text-white"
                            >
                              Tamu Datang
                            </Button>
                          )}
                          {booking.status === 'CHECKED_IN' && (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => handleStatusAction(booking, 'COMPLETED')}
                              disabled={statusMutation.isPending}
                              className="h-8 text-xs bg-zen-matcha hover:bg-zen-moss text-white"
                            >
                              Selesai
                            </Button>
                          )}
                          {booking.status === 'CONFIRMED' && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusAction(booking, 'NO_SHOW')}
                              disabled={statusMutation.isPending}
                              className="h-8 text-xs text-orange-700 border-orange-300"
                            >
                              Tidak Hadir
                            </Button>
                          )}
                          {!isLockedStatus && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusAction(booking, 'CANCELLED')}
                              disabled={statusMutation.isPending}
                              className="h-8 text-xs text-red-600 border-red-300 hover:bg-red-50 dark:hover:bg-red-950/30"
                            >
                              Batalkan
                            </Button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Tabel Daftar Multi-Tamu */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-zen-border/50 text-left text-muted-foreground">
                            <th className="py-1.5 pr-3 font-medium w-8">#</th>
                            <th className="py-1.5 pr-3 font-medium">Nama Tamu</th>
                            <th className="py-1.5 pr-3 font-medium">Gender</th>
                            <th className="py-1.5 pr-3 font-medium">No. WhatsApp</th>
                            <th className="py-1.5 pr-3 font-medium">Layanan</th>
                            <th className="py-1.5 pr-3 font-medium">Terapis</th>
                            <th className="py-1.5 pr-3 font-medium">Catatan</th>
                            {serverCanManage && !isLockedStatus && (
                              <th className="py-1.5 text-right font-medium">Aksi</th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zen-border/40">
                          {booking.guests.map((guest) => (
                            <tr key={guest.id}>
                              <td className="py-2 pr-3 font-semibold text-muted-foreground">
                                {guest.guest_order}
                              </td>
                              <td className="py-2 pr-3 font-medium text-foreground">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span>{guest.guest_name}</span>
                                  {guest.member_code && (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px] border-emerald-400 text-emerald-700 dark:text-emerald-300"
                                    >
                                      {guest.member_code}
                                    </Badge>
                                  )}
                                </div>
                              </td>
                              <td className="py-2 pr-3">
                                {guest.guest_gender === 'L'
                                  ? 'Pria (L)'
                                  : guest.guest_gender === 'P'
                                    ? 'Wanita (P)'
                                    : '-'}
                              </td>
                              <td className="py-2 pr-3 font-mono text-[11px]">
                                {guest.guest_phone_wa || '-'}
                              </td>
                              <td className="py-2 pr-3">
                                <Badge
                                  className={
                                    guest.service_type === 'RF'
                                      ? 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-900/40 dark:text-sky-200'
                                      : 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200'
                                  }
                                >
                                  {guest.service_type} ({guest.service_type === 'RF' ? 'TR' : 'TB'})
                                </Badge>
                              </td>
                              <td className="py-2 pr-3">
                                {guest.therapist_kodekaryawan ? (
                                  <span className="inline-flex items-center gap-1 font-medium text-zen-moss">
                                    <UserCheck className="h-3.5 w-3.5 shrink-0" />
                                    {guest.therapist_name} ({guest.therapist_idkaryawan || '-'})
                                  </span>
                                ) : (
                                  <Badge className="bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 text-[10px]">
                                    Assign Nanti
                                  </Badge>
                                )}
                              </td>
                              <td className="py-2 pr-3 text-muted-foreground">
                                {guest.guest_notes || '-'}
                              </td>
                              {serverCanManage && !isLockedStatus && (
                                <td className="py-2 text-right">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleOpenAssignTherapist(booking, guest)}
                                    className="h-7 px-2 text-[11px]"
                                  >
                                    {guest.therapist_kodekaryawan
                                      ? 'Ganti Terapis'
                                      : 'Assign Terapis'}
                                  </Button>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
          </>
        )}
      </div>

      {/* Modal Tambah / Ubah Booking (khusus Role 19) */}
      {serverCanManage && effectiveOutlet && (
        <BookingFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          kodeOutlet={effectiveOutlet}
          nameOutlet={data?.name_outlet || effectiveOutlet}
          defaultDate={selectedDate}
          editingBooking={editingBooking}
          outletWaConnected={Boolean(data?.outlet_wa_connected)}
          onSaved={() => {
            void queryClient.invalidateQueries({ queryKey: ['pos-bookings'] })
            void queryClient.invalidateQueries({ queryKey: ['pos-therapist-flow'] })
          }}
        />
      )}

      {/* Modal Reminder WhatsApp Outlet (khusus Role 19) */}
      {serverCanManage && (
        <BookingReminderDialog
          open={Boolean(reminderBooking)}
          onOpenChange={(v) => {
            if (!v) setReminderBooking(null)
          }}
          booking={reminderBooking}
          nameOutlet={data?.name_outlet || effectiveOutlet || ''}
          outletAddress={data?.outlet_address}
          outletCity={data?.outlet_city}
          outletProvince={data?.outlet_province}
          outletWaConnected={Boolean(data?.outlet_wa_connected)}
          outletWaPhone={data?.outlet_wa_phone}
          onSent={() => {
            void queryClient.invalidateQueries({ queryKey: ['pos-bookings'] })
            void queryClient.invalidateQueries({ queryKey: ['crm-wa-chats'] })
            void queryClient.invalidateQueries({ queryKey: ['crm-wa-messages'] })
          }}
        />
      )}

      {/* Modal Assign Cepat Terapis (khusus Role 19) */}
      <Dialog
        open={Boolean(assignGuestTarget)}
        onOpenChange={(v) => {
          if (!v && !assignMutation.isPending) setAssignGuestTarget(null)
        }}
      >
        <DialogContent className="max-w-md bg-zen-paper text-zen-charcoal border-zen-border">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">Assign Terapis Tamu</DialogTitle>
            <DialogDescription>
              {assignGuestTarget
                ? `${assignGuestTarget.bookingNumber} • ${assignGuestTarget.guest.guest_name} (${assignGuestTarget.guest.service_type})`
                : ''}
            </DialogDescription>
          </DialogHeader>

          {assignGuestTarget && (
            <div className="space-y-3 py-1">
              <TherapistFastSearch
                kodeOutlet={effectiveOutlet || ''}
                serviceType={assignGuestTarget.guest.service_type}
                value={assignTherapistDraft}
                onChange={setAssignTherapistDraft}
              />
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAssignGuestTarget(null)}
              disabled={assignMutation.isPending}
            >
              Batal
            </Button>
            <Button
              type="button"
              disabled={assignMutation.isPending || !assignGuestTarget}
              onClick={() => {
                if (!assignGuestTarget) return
                assignMutation.mutate({
                  guestId: assignGuestTarget.guest.id,
                  therapistKodekaryawan: assignTherapistDraft.kodekaryawan,
                })
              }}
              className="bg-zen-matcha hover:bg-zen-moss text-white"
            >
              {assignMutation.isPending ? 'Menyimpan...' : 'Simpan Penugasan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Konfirmasi Pembatalan / Tidak Hadir (khusus Role 19) */}
      <Dialog
        open={Boolean(confirmAction)}
        onOpenChange={(v) => {
          if (!v && !statusMutation.isPending) setConfirmAction(null)
        }}
      >
        <DialogContent
          className={`${
            confirmAction?.nextStatus === 'CANCELLED'
              ? 'max-w-lg max-h-[90vh] overflow-y-auto'
              : 'max-w-md'
          } bg-zen-paper text-zen-charcoal border-zen-border`}
        >
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">
              {confirmAction?.nextStatus === 'CANCELLED'
                ? 'Konfirmasi Pembatalan Booking'
                : 'Konfirmasi Tamu Tidak Hadir'}
            </DialogTitle>
            <DialogDescription>
              {confirmAction
                ? confirmAction.nextStatus === 'CANCELLED'
                  ? `Batalkan booking ${confirmAction.booking.booking_number} atas nama ${confirmAction.booking.contact_name}? Tindakan ini tidak dapat dikembalikan.`
                  : `Tandai booking ${confirmAction.booking.booking_number} (${confirmAction.booking.contact_name}) sebagai Tidak Hadir (No Show)?`
                : ''}
            </DialogDescription>
          </DialogHeader>

          {confirmAction?.nextStatus === 'CANCELLED' && (
            <div className="space-y-3 text-xs py-1">
              {/* Status Koneksi WA Outlet & Nomor Penerima */}
              {canSendCancelWa ? (
                <div className="flex items-start gap-2 rounded-lg border border-emerald-300 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-950/30 px-3 py-2 text-emerald-800 dark:text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Siap kirim via <strong>WhatsApp Outlet</strong>
                    {data?.outlet_wa_phone ? ` (${data.outlet_wa_phone})` : ''} ke{' '}
                    <strong>{confirmAction.booking.contact_phone_wa}</strong>.
                  </span>
                </div>
              ) : !confirmAction.booking.contact_phone_wa?.trim() ? (
                <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 px-3 py-2 text-amber-900 dark:text-amber-200">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Nomor WhatsApp pemesan belum diisi. Booking tetap dibatalkan tanpa pesan
                    WhatsApp.
                  </span>
                </div>
              ) : (
                <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 px-3 py-2 text-amber-900 dark:text-amber-200">
                  <WifiOff className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    WhatsApp Outlet belum terhubung. Booking tetap dibatalkan, namun pesan WhatsApp
                    tidak dapat dikirim otomatis.
                  </span>
                </div>
              )}

              {/* Opsi Kirim WhatsApp Pembatalan */}
              <label
                htmlFor="send-cancel-wa-checkbox"
                className={`flex items-center gap-2 rounded-md border border-zen-border/70 bg-muted/30 px-3 py-2 ${
                  canSendCancelWa ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'
                }`}
              >
                <Checkbox
                  id="send-cancel-wa-checkbox"
                  checked={canSendCancelWa && sendCancelWa}
                  disabled={!canSendCancelWa || statusMutation.isPending}
                  onChange={(e) => setSendCancelWa(e.target.checked)}
                />
                <span className="font-medium text-zen-charcoal">
                  Kirim pesan pembatalan ke WhatsApp tamu
                </span>
              </label>

              {shouldSendCancelWa && (
                <div className="space-y-2.5">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Pilih Template Alasan Pembatalan</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {CANCEL_PRESET_OPTIONS.map((opt) => {
                        const active = cancelPreset === opt.value
                        return (
                          <Button
                            key={opt.value}
                            type="button"
                            variant={active ? 'default' : 'outline'}
                            size="sm"
                            disabled={statusMutation.isPending}
                            onClick={() => {
                              setCancelPreset(opt.value)
                              setCancelWaMessage(
                                buildCancellationTemplate(
                                  opt.value,
                                  confirmAction.booking,
                                  data?.name_outlet || effectiveOutlet || '',
                                  cancelTzLabel
                                )
                              )
                            }}
                            className={
                              active
                                ? 'h-7 text-[11px] bg-zen-matcha hover:bg-zen-moss text-white'
                                : 'h-7 text-[11px]'
                            }
                          >
                            {opt.label}
                          </Button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="booking-cancel-wa-text" className="text-xs font-medium">
                        Pratinjau &amp; Edit Pesan WhatsApp
                      </Label>
                      <span className="text-[11px] text-muted-foreground">
                        {cancelWaMessage.length}/2000 karakter
                      </span>
                    </div>
                    <Textarea
                      id="booking-cancel-wa-text"
                      rows={7}
                      maxLength={2000}
                      value={cancelWaMessage}
                      onChange={(e) => setCancelWaMessage(e.target.value)}
                      disabled={statusMutation.isPending}
                      placeholder="Tulis pesan pembatalan reservasi untuk tamu..."
                      className="text-xs leading-relaxed resize-y"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmAction(null)}
              disabled={statusMutation.isPending}
            >
              Kembali
            </Button>
            <Button
              type="button"
              disabled={
                statusMutation.isPending ||
                !confirmAction ||
                (shouldSendCancelWa && cancelWaMessage.trim().length === 0)
              }
              onClick={() => {
                if (!confirmAction) return
                statusMutation.mutate({
                  bookingId: confirmAction.booking.id,
                  status: confirmAction.nextStatus,
                  sendWa: shouldSendCancelWa,
                  cancelPreset,
                  cancelMessage: shouldSendCancelWa ? cancelWaMessage.trim() : undefined,
                })
              }}
              className={
                confirmAction?.nextStatus === 'CANCELLED'
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-orange-600 hover:bg-orange-700 text-white'
              }
            >
              {statusMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  {shouldSendCancelWa ? 'Membatalkan & Mengirim WA...' : 'Memproses...'}
                </>
              ) : confirmAction?.nextStatus === 'CANCELLED' ? (
                'Ya, Batalkan Booking'
              ) : (
                'Ya, Tandai Tidak Hadir'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}

export default BookingPage

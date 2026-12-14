import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Phone,
  Send,
  WifiOff,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  posBookingService,
  type BookingReminderPreset,
  type PosBookingRecord,
  type PosBookingServiceType,
} from '@/services/posBookingService'

interface BookingReminderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  booking: PosBookingRecord | null
  nameOutlet: string
  outletAddress?: string | null
  outletCity?: string | null
  outletProvince?: string | null
  outletWaConnected: boolean
  outletWaPhone?: string | null
  onSent: () => void
}

const COOLDOWN_MINUTES = 15

const PRESET_OPTIONS: Array<{ value: BookingReminderPreset; label: string }> = [
  { value: 'SCHEDULE', label: 'Pengingat Jadwal / H-1' },
  { value: 'ONE_HOUR', label: '1 Jam Lagi' },
  { value: 'LATE', label: 'Follow-up Keterlambatan' },
]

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

function formatServiceLabel(serviceType: PosBookingServiceType | string): string {
  if (serviceType === 'RF') return 'Refleksi (RF)'
  if (serviceType === 'BM') return 'Body Massage (BM)'
  return serviceType || 'Layanan Spa'
}

function formatDateIndo(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'EEEE, dd MMMM yyyy', { locale: idLocale })
  } catch {
    return dateStr
  }
}

function buildReminderTemplate(
  preset: BookingReminderPreset,
  booking: PosBookingRecord,
  outletName: string,
  outletAddress: string | null | undefined,
  tzLabel: 'WITA' | 'WIB'
): string {
  const cleanOutlet = sanitizeOutletName(outletName, booking.kode_outlet)
  const guestName = (booking.contact_name || 'Tamu Zen').trim()
  const dateLabel = formatDateIndo(booking.booking_date)
  const timeLabel = (booking.booking_time || '').slice(0, 5)
  const guestCount =
    booking.guests && booking.guests.length > 0 ? booking.guests.length : booking.guest_count || 1
  const addressTrimmed = (outletAddress || '').trim()

  // Deliberately omit therapist names/codes from guest messages
  const guestLines =
    booking.guests && booking.guests.length > 0
      ? booking.guests
          .map((g, idx) => `${idx + 1}. ${g.guest_name} — ${formatServiceLabel(g.service_type)}`)
          .join('\n')
      : `1. ${guestName} — ${guestCount} Tamu`

  if (preset === 'ONE_HOUR') {
    const lines = [
      '*ZEN FAMILY SPA & REFLEXOLOGY*',
      '*Pengingat Kedatangan (1 Jam Lagi)*',
      '',
      `Halo *${guestName}*, kami mengingatkan bahwa jadwal reservasi Anda di *${cleanOutlet}* akan dimulai sekitar 1 jam lagi:`,
      '',
      `*No. Booking :* ${booking.booking_number}`,
      `*Waktu :* ${dateLabel}, pukul ${timeLabel} ${tzLabel}`,
      `*Jumlah Tamu :* ${guestCount} Orang`,
      guestLines,
    ]
    if (addressTrimmed) lines.push(`*Alamat :* ${addressTrimmed}`)
    lines.push(
      '',
      'Mohon hadir 10–15 menit sebelum jadwal agar persiapan sesi Anda berjalan nyaman. Balas pesan ini jika ada kendala perjalanan.'
    )
    return lines.join('\n')
  }

  if (preset === 'LATE') {
    return [
      '*ZEN FAMILY SPA & REFLEXOLOGY*',
      '*Konfirmasi Kehadiran Tamu*',
      '',
      `Halo *${guestName}*, resepsionis kami di *${cleanOutlet}* ingin mengonfirmasi kehadiran untuk reservasi Anda:`,
      '',
      `*No. Booking :* ${booking.booking_number}`,
      `*Jadwal :* ${dateLabel}, pukul ${timeLabel} ${tzLabel}`,
      `*Jumlah Tamu :* ${guestCount} Orang`,
      '',
      'Apakah Anda sudah dalam perjalanan menuju cabang kami? Silakan balas pesan ini apabila membutuhkan penyesuaian waktu agar kami dapat menyiapkan ruang dan terapis dengan baik.',
    ].join('\n')
  }

  const lines = [
    '*ZEN FAMILY SPA & REFLEXOLOGY*',
    '*Pengingat Jadwal Reservasi*',
    '',
    `Halo *${guestName}*, kami mengingatkan kembali jadwal reservasi Anda di *${cleanOutlet}*:`,
    '',
    `*No. Booking :* ${booking.booking_number}`,
    `*Tanggal :* ${dateLabel}`,
    `*Jam Kedatangan :* ${timeLabel} ${tzLabel}`,
    `*Jumlah Tamu :* ${guestCount} Orang`,
    guestLines,
  ]
  if (addressTrimmed) lines.push(`*Alamat :* ${addressTrimmed}`)
  lines.push(
    '',
    'Mohon hadir 10–15 menit sebelum jadwal. Jika ingin konfirmasi ulang atau mengubah jadwal, silakan balas langsung pesan WhatsApp ini.'
  )
  return lines.join('\n')
}

export function BookingReminderDialog({
  open,
  onOpenChange,
  booking,
  nameOutlet,
  outletAddress,
  outletCity,
  outletProvince,
  outletWaConnected,
  outletWaPhone,
  onSent,
}: BookingReminderDialogProps) {
  const navigate = useNavigate()
  const [preset, setPreset] = useState<BookingReminderPreset>('SCHEDULE')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [nowMs, setNowMs] = useState(() => Date.now())

  const tzLabel = useMemo(
    () => getOutletTzLabel(outletCity, outletProvince),
    [outletCity, outletProvince]
  )

  useEffect(() => {
    if (!open || !booking) return
    setNowMs(Date.now())
    setPreset('SCHEDULE')
    setMessage(buildReminderTemplate('SCHEDULE', booking, nameOutlet, outletAddress, tzLabel))
  }, [open, booking, nameOutlet, outletAddress, tzLabel])

  useEffect(() => {
    if (!open) return
    const timer = setInterval(() => setNowMs(Date.now()), 15_000)
    return () => clearInterval(timer)
  }, [open])

  const cooldownRemainingMin = useMemo(() => {
    if (!booking?.notif_reminder_wa_last_sent_at) return 0
    const lastMs = new Date(booking.notif_reminder_wa_last_sent_at).getTime()
    if (Number.isNaN(lastMs)) return 0
    const elapsedMs = nowMs - lastMs
    const cooldownMs = COOLDOWN_MINUTES * 60 * 1000
    if (elapsedMs >= cooldownMs) return 0
    return Math.max(1, Math.ceil((cooldownMs - elapsedMs) / 60000))
  }, [booking?.notif_reminder_wa_last_sent_at, nowMs])

  const handleSelectPreset = (nextPreset: BookingReminderPreset) => {
    if (!booking) return
    setPreset(nextPreset)
    setMessage(buildReminderTemplate(nextPreset, booking, nameOutlet, outletAddress, tzLabel))
  }

  const handleSend = async () => {
    if (!booking || sending) return
    if (!outletWaConnected) {
      toast.error('WhatsApp Outlet belum terhubung. Silakan Scan QR di CRM > WhatsApp Outlet.')
      return
    }
    if (!booking.contact_phone_wa?.trim()) {
      toast.error('Nomor WhatsApp pemesan utama belum diisi.')
      return
    }
    if (!message.trim()) {
      toast.error('Isi pesan pengingat tidak boleh kosong.')
      return
    }

    setSending(true)
    try {
      await posBookingService.sendBookingReminder(booking.id, {
        preset,
        customMessage: message.trim(),
      })
      toast.success(
        `Pengingat WhatsApp untuk ${booking.booking_number} berhasil dikirim melalui WhatsApp Outlet.`
      )
      onOpenChange(false)
      onSent()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengirim pengingat WhatsApp.')
    } finally {
      setSending(false)
    }
  }

  if (!booking) return null

  const hasPhone = Boolean(booking.contact_phone_wa?.trim())
  const canSend =
    outletWaConnected && hasPhone && cooldownRemainingMin === 0 && message.trim().length > 0

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v && sending) return
        onOpenChange(v)
      }}
    >
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-zen-paper text-zen-charcoal border-zen-border">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg flex items-center gap-2">
            <BellRing className="h-5 w-5 text-emerald-600" />
            Kirim Reminder WhatsApp
          </DialogTitle>
          <DialogDescription>
            Pengingat dikirim langsung dari nomor WhatsApp cabang ini ke pemesan utama.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3.5 text-xs">
          {/* Ringkasan Penerima Utama */}
          <div className="rounded-lg border border-zen-border bg-muted/40 p-3 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono font-semibold text-zen-moss">
                {booking.booking_number}
              </span>
              <Badge variant="outline" className="text-[11px]">
                <Clock className="h-3 w-3 mr-1" />
                {booking.booking_time} {tzLabel}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
              <span>
                Pemesan: <strong className="text-foreground">{booking.contact_name}</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3 w-3" />
                {booking.contact_phone_wa || 'Nomor WA belum diisi'}
              </span>
            </div>
            {(booking.notif_reminder_wa_count ?? 0) > 0 && (
              <p className="text-[11px] text-muted-foreground">
                Riwayat terkirim: <strong>{booking.notif_reminder_wa_count}x</strong>
                {booking.notif_reminder_wa_last_sent_at
                  ? ` • Terakhir pada ${format(
                      new Date(booking.notif_reminder_wa_last_sent_at),
                      'dd MMM yyyy HH:mm',
                      { locale: idLocale }
                    )}`
                  : ''}
              </p>
            )}
          </div>

          {/* Status Koneksi WhatsApp Outlet (Wajib CONNECTED, Tanpa Fallback Fonnte) */}
          {outletWaConnected ? (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-950/30 px-3 py-2 text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Siap kirim via <strong>WhatsApp Outlet</strong>
                {outletWaPhone ? ` (${outletWaPhone})` : ''}. Balasan tamu akan masuk ke CRM &gt;
                WhatsApp Outlet.
              </span>
            </div>
          ) : (
            <div className="rounded-lg border border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 p-3 space-y-2 text-amber-900 dark:text-amber-200">
              <div className="flex items-start gap-2">
                <WifiOff className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">WhatsApp Outlet Belum Terhubung</p>
                  <p className="text-[11px] opacity-90 mt-0.5">
                    Reminder hanya dikirim melalui nomor WhatsApp cabang (tidak menggunakan
                    Fonnte Pusat). Silakan hubungkan WhatsApp Outlet terlebih dahulu.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  onOpenChange(false)
                  navigate('/crm/whatsapp-outlet')
                }}
                className="h-7 text-[11px] border-amber-400 bg-white/80 hover:bg-white text-amber-900 dark:bg-amber-900/40 dark:text-amber-100"
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                Buka CRM &gt; WhatsApp Outlet
              </Button>
            </div>
          )}

          {/* Peringatan Cooldown 15 Menit */}
          {cooldownRemainingMin > 0 && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/30 px-3 py-2 text-rose-800 dark:text-rose-200">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Jeda anti-spam aktif: pengingat untuk booking ini baru dikirim. Anda dapat mengirim
                ulang lagi dalam <strong>{cooldownRemainingMin} menit</strong>.
              </span>
            </div>
          )}

          {/* Pilihan Cepat Template */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Pilih Template Cepat</Label>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_OPTIONS.map((opt) => {
                const active = preset === opt.value
                return (
                  <Button
                    key={opt.value}
                    type="button"
                    variant={active ? 'default' : 'outline'}
                    size="sm"
                    disabled={sending}
                    onClick={() => handleSelectPreset(opt.value)}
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

          {/* Editor Teks Pesan */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="booking-reminder-text" className="text-xs font-medium">
                Pratinjau &amp; Edit Pesan WhatsApp
              </Label>
              <span className="text-[11px] text-muted-foreground">
                {message.length}/2000 karakter
              </span>
            </div>
            <Textarea
              id="booking-reminder-text"
              rows={9}
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={sending}
              placeholder="Tulis pesan pengingat reservasi untuk tamu..."
              className="text-xs leading-relaxed resize-y"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={sending}
          >
            Batal
          </Button>
          <Button
            type="button"
            disabled={sending || !canSend}
            onClick={() => void handleSend()}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
            ) : (
              <Send className="h-4 w-4 mr-1.5" />
            )}
            Kirim Reminder WA
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

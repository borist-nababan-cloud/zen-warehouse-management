import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, HeartHandshake, Loader2, Plus, Trash2, XCircle } from 'lucide-react'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  posBookingService,
  type PosBookingGender,
  type PosBookingRequestRecord,
  type PosBookingRequestStatus,
  type PosBookingServiceType,
  type PosBookingWellnessNotes,
  type SavePosBookingPayload,
} from '@/services/posBookingService'
import { TherapistFastSearch } from './TherapistFastSearch'
import { formatNotificationToastDetail } from './BookingNotificationStatusBar'

export const REQUEST_STATUS_LABELS: Record<PosBookingRequestStatus, string> = {
  PENDING_CONFIRMATION: 'Menunggu Resepsionis',
  IN_DISCUSSION: 'Dalam Diskusi',
  APPROVED: 'Disetujui & Diposting',
  REJECTED: 'Ditolak',
  CANCELLED_BY_MEMBER: 'Dibatalkan Member',
}

export const REQUEST_STATUS_BADGE_CLASSES: Record<PosBookingRequestStatus, string> = {
  PENDING_CONFIRMATION:
    'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700',
  IN_DISCUSSION:
    'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-900/40 dark:text-sky-200 dark:border-sky-700',
  APPROVED:
    'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700',
  REJECTED:
    'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-700',
  CANCELLED_BY_MEMBER:
    'bg-stone-200 text-stone-800 border-stone-300 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-600',
}

export function formatRequestWellnessSummary(notes?: PosBookingWellnessNotes | null): string | null {
  if (!notes) return null
  const parts: string[] = []
  if (notes.pressure_level) parts.push(`Tekanan: ${notes.pressure_level}`)
  if (notes.preferred_therapist_gender && notes.preferred_therapist_gender !== 'any') {
    parts.push(`Pref. Terapis: ${notes.preferred_therapist_gender}`)
  }
  if (notes.allergies) parts.push(`Alergi: ${notes.allergies}`)
  if (notes.medical_conditions) parts.push(`Medis: ${notes.medical_conditions}`)
  return parts.length > 0 ? parts.join(' • ') : null
}

interface ApprovalGuestDraft {
  localKey: string
  guestName: string
  guestPhoneWa: string
  guestGender: PosBookingGender | ''
  serviceType: PosBookingServiceType
  therapistPref: string
  therapistKode: string | null
  therapistId: string | null
  therapistName: string | null
  guestNotes: string
}

interface ApproveBookingRequestDialogProps {
  request: PosBookingRequestRecord | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onApproved?: (bookingNumber: string) => void
}

export function ApproveBookingRequestDialog({
  request,
  open,
  onOpenChange,
  onApproved,
}: ApproveBookingRequestDialogProps) {
  const queryClient = useQueryClient()

  const [bookingDate, setBookingDate] = useState('')
  const [bookingTime, setBookingTime] = useState('14:00')
  const [contactName, setContactName] = useState('')
  const [contactPhoneWa, setContactPhoneWa] = useState('')
  const [notes, setNotes] = useState('')
  const [guests, setGuests] = useState<ApprovalGuestDraft[]>([])
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open || !request) return
    setBookingDate(request.requested_date)
    setBookingTime(request.requested_time || '14:00')
    setContactName(request.contact_name || '')
    setContactPhoneWa(request.contact_phone_wa || '')
    setNotes(request.notes || '')

    const mapped: ApprovalGuestDraft[] =
      request.guests_payload && request.guests_payload.length > 0
        ? request.guests_payload.map((g, idx) => ({
            localKey: `${request.id}-${idx}`,
            guestName: g.guest_name || '',
            guestPhoneWa: idx === 0 ? request.contact_phone_wa || '' : '',
            guestGender: (g.guest_gender as PosBookingGender) || '',
            serviceType: g.service_type === 'BM' ? 'BM' : 'RF',
            therapistPref: g.preferred_therapist_gender || 'any',
            therapistKode: null,
            therapistId: null,
            therapistName: null,
            guestNotes: g.guest_notes || '',
          }))
        : [
            {
              localKey: `${request.id}-0`,
              guestName: request.contact_name || '',
              guestPhoneWa: request.contact_phone_wa || '',
              guestGender: '',
              serviceType: 'RF',
              therapistPref: 'any',
              therapistKode: null,
              therapistId: null,
              therapistName: null,
              guestNotes: '',
            },
          ]
    setGuests(mapped)
  }, [open, request])

  if (!request) return null

  const wellnessText = formatRequestWellnessSummary(request.wellness_snapshot)

  const handleUpdateGuest = (idx: number, patch: Partial<ApprovalGuestDraft>) => {
    setGuests((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)))
  }

  const handleAddGuest = () => {
    setGuests((prev) => [
      ...prev,
      {
        localKey: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        guestName: '',
        guestPhoneWa: '',
        guestGender: '',
        serviceType: 'RF',
        therapistPref: 'any',
        therapistKode: null,
        therapistId: null,
        therapistName: null,
        guestNotes: '',
      },
    ])
  }

  const handleRemoveGuest = (idx: number) => {
    setGuests((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return

    if (!bookingDate || !bookingTime) {
      toast.error('Tanggal dan jam final wajib diisi.')
      return
    }
    if (!contactName.trim()) {
      toast.error('Nama pemesan wajib diisi.')
      return
    }
    for (let i = 0; i < guests.length; i += 1) {
      if (!guests[i].guestName.trim()) {
        toast.error(`Nama Tamu #${i + 1} wajib diisi.`)
        return
      }
    }

    const payload: SavePosBookingPayload = {
      booking_date: bookingDate,
      booking_time: bookingTime,
      contact_name: contactName.trim(),
      contact_phone_wa: contactPhoneWa.trim() || null,
      contact_member_id: request.member_id,
      notes: notes.trim() || null,
      guests: guests.map((g, idx) => ({
        guest_name: g.guestName.trim(),
        guest_phone_wa: g.guestPhoneWa.trim() || null,
        guest_gender: g.guestGender || null,
        member_id: idx === 0 ? request.member_id : null,
        service_type: g.serviceType,
        therapist_kodekaryawan: g.therapistKode,
        guest_notes: g.guestNotes.trim() || null,
      })),
    }

    setSubmitting(true)
    try {
      const res = await posBookingService.approveAndPostBookingRequest(request.id, payload)
      void queryClient.invalidateQueries({ queryKey: ['pos-booking-requests'] })
      void queryClient.invalidateQueries({ queryKey: ['pos-bookings'] })
      void queryClient.invalidateQueries({ queryKey: ['pos-therapist-flow'] })
      void queryClient.invalidateQueries({ queryKey: ['crm-room-booking-request'] })

      try {
        const notif = await posBookingService.sendBookingConfirmation(res.booking_id)
        const waOk =
          notif.whatsapp?.status === 'SENT' || notif.whatsapp?.status === 'ALREADY_SENT'
        const emailOk =
          notif.email?.status === 'SENT' || notif.email?.status === 'ALREADY_SENT'
        const detailText = `${formatNotificationToastDetail('WhatsApp', notif.whatsapp)} • ${formatNotificationToastDetail('Email', notif.email)}`

        if (waOk && emailOk) {
          toast.success(
            `Permintaan ${res.request_number} disetujui & diposting sebagai ${res.booking_number}. Notifikasi terkirim (${detailText}).`
          )
        } else {
          toast.warning(
            `Booking ${res.booking_number} berhasil diposting, namun sebagian notifikasi belum terkirim (${detailText}). Anda dapat menekan Kirim Ulang WA/Email.`
          )
        }
      } catch (notifErr) {
        const notifMsg =
          notifErr instanceof Error ? notifErr.message : 'kesalahan pemanggilan Edge Function'
        toast.warning(
          `Booking ${res.booking_number} berhasil diposting ke POS Booking, namun notifikasi otomatis WA/Email gagal dikirim (${notifMsg}). Gunakan tombol Kirim Ulang WA/Email pada detail booking.`
        )
      }

      void queryClient.invalidateQueries({ queryKey: ['pos-booking-requests'] })
      void queryClient.invalidateQueries({ queryKey: ['pos-bookings'] })
      void queryClient.invalidateQueries({ queryKey: ['crm-room-booking-request'] })
      onOpenChange(false)
      onApproved?.(res.booking_number)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyetujui dan memposting booking.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!submitting) onOpenChange(next)
      }}
    >
      <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto bg-zen-paper text-zen-charcoal border-zen-border">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl text-zen-charcoal flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-zen-moss" />
            Setujui & Posting ke POS Booking
          </DialogTitle>
          <DialogDescription>
            Permintaan {request.request_number} • Cabang [{request.kode_outlet}] {request.name_outlet}{' '}
            • Sesuaikan jadwal atau tugaskan terapis sebelum diposting ke POS Booking.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {wellnessText && (
            <div className="rounded-xl border border-zen-matcha/30 bg-zen-matcha/10 px-3.5 py-2.5 flex items-start gap-2 text-xs text-zen-charcoal">
              <HeartHandshake className="h-4 w-4 text-zen-moss shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Preferensi Wellness Member: </span>
                <span>{wellnessText}</span>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-zen-border bg-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-zen-moss">1. Jadwal & Pemesan Final</h3>
              <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 text-[10px]">
                Member {request.member_code || 'Aktif'} • WA Terverifikasi
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <Label className="text-xs">Tanggal Final *</Label>
                <Input
                  type="date"
                  required
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs">Jam Kedatangan Final *</Label>
                <Input
                  type="time"
                  required
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs">Nama Pemesan *</Label>
                <Input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs">No. WhatsApp</Label>
                <Input
                  type="tel"
                  value={contactPhoneWa}
                  onChange={(e) => setContactPhoneWa(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs">Catatan Booking</Label>
              <Textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan ruang atau kesepakatan jam hasil diskusi..."
                className="mt-1 text-xs min-h-[54px]"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-zen-moss">
                2. Daftar Tamu & Penugasan Terapis ({guests.length} Orang)
              </h3>
              <Button
                type="button"
                size="sm"
                onClick={handleAddGuest}
                className="bg-zen-matcha hover:bg-zen-moss text-white h-8 text-xs"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Tambah Tamu
              </Button>
            </div>

            {guests.map((guest, idx) => (
              <div
                key={guest.localKey}
                className="rounded-xl border border-zen-border bg-card p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 border-b border-zen-border/50 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-zen-matcha/20 text-zen-moss text-xs font-bold">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold">Tamu #{idx + 1}</span>
                    {guest.therapistPref && guest.therapistPref !== 'any' && (
                      <Badge variant="outline" className="text-[10px]">
                        Pref. Terapis: {guest.therapistPref === 'female' ? 'Wanita' : 'Pria'}
                      </Badge>
                    )}
                  </div>
                  {guests.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveGuest(idx)}
                      className="h-7 px-2 text-[11px] text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" />
                      Hapus
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-4">
                    <Label className="text-xs">Nama Tamu *</Label>
                    <Input
                      type="text"
                      required
                      value={guest.guestName}
                      onChange={(e) => handleUpdateGuest(idx, { guestName: e.target.value })}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Label className="text-xs">Gender</Label>
                    <select
                      value={guest.guestGender}
                      onChange={(e) =>
                        handleUpdateGuest(idx, {
                          guestGender: e.target.value as PosBookingGender | '',
                        })
                      }
                      className="mt-1 w-full h-9 px-2.5 rounded-md border border-input bg-background text-xs"
                    >
                      <option value="">-</option>
                      <option value="P">P (Wanita)</option>
                      <option value="L">L (Pria)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <Label className="text-xs">Layanan *</Label>
                    <div className="mt-1 grid grid-cols-2 gap-1">
                      {(['RF', 'BM'] as const).map((svc) => (
                        <button
                          key={svc}
                          type="button"
                          onClick={() =>
                            handleUpdateGuest(idx, {
                              serviceType: svc,
                              therapistKode: null,
                              therapistId: null,
                              therapistName: null,
                            })
                          }
                          className={`h-9 rounded-md text-xs font-semibold border transition-colors ${
                            guest.serviceType === svc
                              ? 'bg-zen-matcha text-white border-zen-matcha'
                              : 'bg-background text-foreground border-input'
                          }`}
                        >
                          {svc}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <Label className="text-xs">Catatan Tamu</Label>
                    <Input
                      type="text"
                      value={guest.guestNotes}
                      onChange={(e) => handleUpdateGuest(idx, { guestNotes: e.target.value })}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs mb-1 block">
                    Tugaskan Terapis (Opsional — dapat dikosongkan / Assign Nanti)
                  </Label>
                  <TherapistFastSearch
                    kodeOutlet={request.kode_outlet}
                    serviceType={guest.serviceType}
                    value={{
                      kodekaryawan: guest.therapistKode,
                      idkaryawan: guest.therapistId,
                      namakaryawan: guest.therapistName,
                    }}
                    onChange={(next) =>
                      handleUpdateGuest(idx, {
                        therapistKode: next.kodekaryawan,
                        therapistId: next.idkaryawan,
                        therapistName: next.namakaryawan,
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-zen-matcha hover:bg-zen-moss text-white"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  Memposting Booking...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-1.5" />
                  Setujui & Posting ke POS Booking
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface RejectBookingRequestDialogProps {
  request: PosBookingRequestRecord | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onRejected?: () => void
}

export function RejectBookingRequestDialog({
  request,
  open,
  onOpenChange,
  onRejected,
}: RejectBookingRequestDialogProps) {
  const queryClient = useQueryClient()
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) setReason('')
  }, [open])

  if (!request) return null

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    if (reason.trim().length < 5) {
      toast.error('Alasan penolakan minimal 5 karakter wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      await posBookingService.rejectBookingRequest(request.id, reason)
      toast.success(`Permintaan ${request.request_number} telah ditolak.`)
      void queryClient.invalidateQueries({ queryKey: ['pos-booking-requests'] })
      void queryClient.invalidateQueries({ queryKey: ['crm-room-booking-request'] })
      onOpenChange(false)
      onRejected?.()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menolak permintaan booking.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!submitting) onOpenChange(next)
      }}
    >
      <DialogContent className="max-w-md bg-zen-paper text-zen-charcoal border-zen-border">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg flex items-center gap-2 text-rose-700 dark:text-rose-300">
            <XCircle className="h-5 w-5" />
            Tolak Permintaan Booking
          </DialogTitle>
          <DialogDescription>
            {request.request_number} • {request.contact_name} ({request.requested_date}{' '}
            {request.requested_time} WIB). Pesan alasan akan otomatis dikirimkan ke member di chat.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleReject} className="space-y-4">
          <div>
            <Label className="text-xs">Alasan Penolakan (Min. 5 Karakter) *</Label>
            <Textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="cth. Slot terapis untuk jam tersebut sudah penuh, silakan ajukan ulang di jam 16:00 WIB."
              className="mt-1 text-xs"
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Kembali
            </Button>
            <Button
              type="submit"
              disabled={submitting || reason.trim().length < 5}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {submitting ? 'Memproses...' : 'Ya, Tolak Permintaan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

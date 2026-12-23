import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Loader2,
  Plus,
  Search,
  Send,
  Trash2,
  UserPlus,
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  posBookingService,
  type PosBookingGender,
  type PosBookingMemberInfo,
  type PosBookingRecord,
  type PosBookingServiceType,
  type PosBookingWellnessNotes,
  type SavePosBookingPayload,
} from '@/services/posBookingService'
import { TherapistFastSearch } from './TherapistFastSearch'

interface GuestDraft {
  localKey: string
  guestName: string
  guestPhoneWa: string
  guestGender: PosBookingGender | ''
  memberId: string | null
  memberInfo: PosBookingMemberInfo | null
  searchingMember: boolean
  memberLookupDone: boolean
  serviceType: PosBookingServiceType
  therapistKode: string | null
  therapistId: string | null
  therapistName: string | null
  guestNotes: string
}

export interface BookingInitialContact {
  name?: string | null
  phoneWa?: string | null
  memberId?: string | null
  memberCode?: string | null
  memberVerified?: boolean
  wellnessNotes?: PosBookingWellnessNotes | null
}

interface BookingFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  kodeOutlet: string
  nameOutlet: string
  defaultDate: string
  editingBooking: PosBookingRecord | null
  initialContact?: BookingInitialContact | null
  autoSendWaOnCreate?: boolean
  outletWaConnected?: boolean
  waChatId?: string | null
  onSaved: () => void
}

function createEmptyGuestDraft(): GuestDraft {
  return {
    localKey: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    guestName: '',
    guestPhoneWa: '',
    guestGender: '',
    memberId: null,
    memberInfo: null,
    searchingMember: false,
    memberLookupDone: false,
    serviceType: 'RF',
    therapistKode: null,
    therapistId: null,
    therapistName: null,
    guestNotes: '',
  }
}

function mapMemberGenderToBooking(gender: string | null | undefined): PosBookingGender | '' {
  if (!gender) return ''
  const norm = gender.trim().toLowerCase()
  if (norm === 'male' || norm === 'l' || norm === 'pria') return 'L'
  if (norm === 'female' || norm === 'p' || norm === 'wanita') return 'P'
  return ''
}

function formatWellnessSummary(notes?: PosBookingWellnessNotes | null): string | null {
  if (!notes) return null
  const parts: string[] = []
  if (notes.pressure_level) parts.push(`Tekanan: ${notes.pressure_level}`)
  if (notes.preferred_therapist_gender && notes.preferred_therapist_gender !== 'any') {
    parts.push(`Terapis: ${notes.preferred_therapist_gender}`)
  }
  if (notes.allergies) parts.push(`Alergi: ${notes.allergies}`)
  if (notes.medical_conditions) parts.push(`Medis: ${notes.medical_conditions}`)
  return parts.length > 0 ? parts.join(' • ') : null
}

export function BookingFormDialog({
  open,
  onOpenChange,
  kodeOutlet,
  nameOutlet,
  defaultDate,
  editingBooking,
  initialContact,
  autoSendWaOnCreate = false,
  outletWaConnected = false,
  waChatId = null,
  onSaved,
}: BookingFormDialogProps) {
  const [bookingDate, setBookingDate] = useState(defaultDate)
  const [bookingTime, setBookingTime] = useState('10:00')
  const [contactPhoneWa, setContactPhoneWa] = useState('')
  const [contactName, setContactName] = useState('')
  const [contactMemberId, setContactMemberId] = useState<string | null>(null)
  const [contactMemberInfo, setContactMemberInfo] = useState<PosBookingMemberInfo | null>(null)
  const [searchingContact, setSearchingContact] = useState(false)
  const [contactLookupDone, setContactLookupDone] = useState(false)
  const [notes, setNotes] = useState('')
  const [guests, setGuests] = useState<GuestDraft[]>([createEmptyGuestDraft()])
  const [sendWaAfterCreate, setSendWaAfterCreate] = useState(Boolean(autoSendWaOnCreate))
  const [submitting, setSubmitting] = useState(false)
  const submittingRef = useRef(false)

  useEffect(() => {
    if (!open) return
    setSendWaAfterCreate(Boolean(autoSendWaOnCreate))

    if (editingBooking) {
      setBookingDate(editingBooking.booking_date || defaultDate)
      setBookingTime(editingBooking.booking_time || '10:00')
      setContactPhoneWa(editingBooking.contact_phone_wa || '')
      setContactName(editingBooking.contact_name || '')
      setContactMemberId(editingBooking.contact_member_id || null)
      setContactMemberInfo(
        editingBooking.contact_member_id
          ? {
              id: editingBooking.contact_member_id,
              member_code: editingBooking.contact_member_code,
              full_name: editingBooking.contact_name,
              phone_wa: editingBooking.contact_phone_wa,
              phone_otentication: editingBooking.contact_member_verified,
              email: null,
              gender: null,
              wellness_notes: editingBooking.contact_wellness_notes || {},
              send_bill_wa: true,
              send_bill_email: true,
            }
          : null
      )
      setContactLookupDone(Boolean(editingBooking.contact_member_id))
      setNotes(editingBooking.notes || '')

      const mappedGuests: GuestDraft[] =
        editingBooking.guests && editingBooking.guests.length > 0
          ? editingBooking.guests.map((g) => ({
              localKey: g.id,
              guestName: g.guest_name,
              guestPhoneWa: g.guest_phone_wa || '',
              guestGender: g.guest_gender || '',
              memberId: g.member_id,
              memberInfo: g.member_id
                ? {
                    id: g.member_id,
                    member_code: g.member_code,
                    full_name: g.guest_name,
                    phone_wa: g.guest_phone_wa,
                    phone_otentication: g.member_verified,
                    email: null,
                    gender: null,
                    wellness_notes: g.wellness_notes || {},
                    send_bill_wa: true,
                    send_bill_email: true,
                  }
                : null,
              searchingMember: false,
              memberLookupDone: Boolean(g.member_id),
              serviceType: g.service_type,
              therapistKode: g.therapist_kodekaryawan,
              therapistId: g.therapist_idkaryawan,
              therapistName: g.therapist_name,
              guestNotes: g.guest_notes || '',
            }))
          : [createEmptyGuestDraft()]

      setGuests(mappedGuests)
    } else if (initialContact) {
      const preName = (initialContact.name || '').trim()
      const prePhone = (initialContact.phoneWa || '').trim()
      const preMemberId = initialContact.memberId || null
      const preMemberInfo: PosBookingMemberInfo | null = preMemberId
        ? {
            id: preMemberId,
            member_code: initialContact.memberCode ?? null,
            full_name: preName || 'Member Zen',
            phone_wa: prePhone || null,
            phone_otentication: Boolean(initialContact.memberVerified),
            email: null,
            gender: null,
            wellness_notes: initialContact.wellnessNotes || {},
            send_bill_wa: true,
            send_bill_email: true,
          }
        : null

      setBookingDate(defaultDate)
      setBookingTime('10:00')
      setContactPhoneWa(prePhone)
      setContactName(preName)
      setContactMemberId(preMemberId)
      setContactMemberInfo(preMemberInfo)
      setContactLookupDone(Boolean(preMemberId))
      setNotes('')
      setGuests([
        {
          ...createEmptyGuestDraft(),
          guestName: preName,
          guestPhoneWa: prePhone,
          memberId: preMemberId,
          memberInfo: preMemberInfo,
          memberLookupDone: Boolean(preMemberId),
        },
      ])
    } else {
      setBookingDate(defaultDate)
      setBookingTime('10:00')
      setContactPhoneWa('')
      setContactName('')
      setContactMemberId(null)
      setContactMemberInfo(null)
      setContactLookupDone(false)
      setNotes('')
      setGuests([createEmptyGuestDraft()])
    }
  }, [open, editingBooking, initialContact, defaultDate, autoSendWaOnCreate])

  const handleSearchContactMember = async () => {
    const raw = contactPhoneWa.trim()
    if (!raw) {
      toast.error('Masukkan nomor WhatsApp pemesan terlebih dahulu.')
      return
    }
    setSearchingContact(true)
    setContactLookupDone(false)
    try {
      const res = await posBookingService.searchMemberByWa(raw)
      setContactLookupDone(true)
      if (res.found && res.member) {
        setContactMemberId(res.member.id)
        setContactMemberInfo(res.member)
        if (!contactName.trim()) {
          setContactName(res.member.full_name)
        }
        if (res.normalized_phone) {
          setContactPhoneWa(res.normalized_phone)
        }
        // Bantu isi Tamu ke-1 jika masih kosong
        setGuests((prev) => {
          if (prev.length === 0) return prev
          const first = prev[0]
          if (first.guestName.trim() || first.guestPhoneWa.trim()) return prev
          const next = [...prev]
          next[0] = {
            ...first,
            guestName: res.member!.full_name,
            guestPhoneWa: res.normalized_phone || res.member!.phone_wa || raw,
            guestGender: mapMemberGenderToBooking(res.member!.gender) || first.guestGender,
            memberId: res.member!.id,
            memberInfo: res.member,
            memberLookupDone: true,
          }
          return next
        })
        toast.success(`Member ditemukan: ${res.member.full_name} (${res.member.member_code || 'Member'})`)
      } else {
        setContactMemberId(null)
        setContactMemberInfo(null)
        toast.info('Nomor WhatsApp belum terdaftar sebagai member. Tetap dapat lanjut sebagai tamu umum.')
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mencari data member.')
    } finally {
      setSearchingContact(false)
    }
  }

  const updateGuest = (index: number, patch: Partial<GuestDraft>) => {
    setGuests((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  }

  const updateGuestByKey = (
    localKey: string,
    updater: (current: GuestDraft) => GuestDraft
  ) => {
    setGuests((prev) => prev.map((item) => (item.localKey === localKey ? updater(item) : item)))
  }

  const handleSearchGuestMember = async (localKey: string) => {
    const guest = guests.find((item) => item.localKey === localKey)
    if (!guest) return
    const raw = guest.guestPhoneWa.trim()
    if (!raw) {
      toast.error('Masukkan nomor WhatsApp tamu terlebih dahulu.')
      return
    }
    updateGuestByKey(localKey, (cur) => ({
      ...cur,
      searchingMember: true,
      memberLookupDone: false,
    }))
    try {
      const res = await posBookingService.searchMemberByWa(raw)
      if (res.found && res.member) {
        const mappedGender = mapMemberGenderToBooking(res.member.gender)
        let applied = false
        updateGuestByKey(localKey, (cur) => {
          if (cur.guestPhoneWa.trim() !== raw) {
            return { ...cur, searchingMember: false }
          }
          applied = true
          return {
            ...cur,
            searchingMember: false,
            memberLookupDone: true,
            memberId: res.member!.id,
            memberInfo: res.member,
            guestPhoneWa: res.normalized_phone || raw,
            guestName: cur.guestName.trim() ? cur.guestName : res.member!.full_name,
            guestGender: cur.guestGender || mappedGender,
          }
        })
        if (applied) {
          toast.success(`Member tamu ditemukan: ${res.member.full_name}`)
        }
      } else {
        updateGuestByKey(localKey, (cur) => {
          if (cur.guestPhoneWa.trim() !== raw) {
            return { ...cur, searchingMember: false }
          }
          return {
            ...cur,
            searchingMember: false,
            memberLookupDone: true,
            memberId: null,
            memberInfo: null,
          }
        })
        toast.info('Nomor WhatsApp belum terdaftar di web_members (lanjut sebagai tamu biasa).')
      }
    } catch (err) {
      updateGuestByKey(localKey, (cur) => ({ ...cur, searchingMember: false }))
      toast.error(err instanceof Error ? err.message : 'Gagal mencari member tamu.')
    }
  }

  const handleCopyContactToAllGuests = () => {
    if (guests.length === 0) return
    const trimmedName = contactName.trim()
    if (!trimmedName) {
      toast.error('Isi Nama Pemesan Utama terlebih dahulu.')
      return
    }

    const trimmedPhone = contactPhoneWa.trim()
    const mappedContactGender = mapMemberGenderToBooking(contactMemberInfo?.gender)
    const guestTotal = guests.length

    setGuests((prev) => {
      const useNumberedSuffix = prev.length > 1
      return prev.map((guest, idx) => ({
        ...guest,
        guestName: useNumberedSuffix ? `${trimmedName}#${idx + 1}` : trimmedName,
        guestPhoneWa: trimmedPhone,
        memberId: contactMemberId,
        memberInfo: contactMemberInfo,
        memberLookupDone: contactLookupDone,
        searchingMember: false,
        guestGender:
          idx === 0
            ? guest.guestGender || mappedContactGender
            : guest.guestGender,
      }))
    })

    toast.success(
      guestTotal > 1
        ? `Data pemesan disalin ke seluruh ${guestTotal} tamu.`
        : 'Data pemesan disalin ke Tamu #1.'
    )
  }

  const handleAddGuest = () => {
    if (guests.length >= 50) {
      toast.error('Maksimal 50 tamu dalam satu nomor booking.')
      return
    }
    setGuests((prev) => [...prev, createEmptyGuestDraft()])
  }

  const handleRemoveGuest = (index: number) => {
    if (guests.length <= 1) {
      toast.error('Minimal harus ada 1 tamu dalam satu booking.')
      return
    }
    setGuests((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submittingRef.current) return

    if (!bookingDate || !bookingTime) {
      toast.error('Tanggal dan jam booking wajib diisi.')
      return
    }
    if (!contactName.trim()) {
      toast.error('Nama pemesan utama wajib diisi.')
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
      contact_member_id: contactMemberId,
      notes: notes.trim() || null,
      guests: guests.map((g) => ({
        guest_name: g.guestName.trim(),
        guest_phone_wa: g.guestPhoneWa.trim() || null,
        guest_gender: g.guestGender || null,
        member_id: g.memberId,
        service_type: g.serviceType,
        therapist_kodekaryawan: g.therapistKode,
        guest_notes: g.guestNotes.trim() || null,
      })),
    }

    submittingRef.current = true
    setSubmitting(true)
    try {
      if (editingBooking) {
        const res = await posBookingService.updateBooking(editingBooking.id, payload)
        toast.success(`Booking ${res.booking_number} berhasil diperbarui.`)
      } else {
        const res = await posBookingService.createBooking(payload)
        if (sendWaAfterCreate) {
          if (contactPhoneWa.trim() || contactMemberId || waChatId) {
            try {
              const notifyRes = await posBookingService.sendBookingConfirmation(res.id, {
                channels: ['WHATSAPP'],
                preferredChatId: waChatId,
              })
              const waResult = notifyRes.whatsapp
              if (waResult?.status === 'SENT') {
                if (waResult.provider === 'OUTLET_WA_BRIDGE') {
                  toast.success(
                    `Booking ${res.booking_number} disimpan & konfirmasi terkirim via WhatsApp Outlet.`
                  )
                } else {
                  toast.success(
                    `Booking ${res.booking_number} disimpan & konfirmasi WhatsApp terkirim (via Fonnte Pusat).`
                  )
                }
              } else if (waResult?.status === 'ALREADY_SENT') {
                toast.success(`Booking baru ${res.booking_number} berhasil disimpan.`)
              } else {
                toast.warning(
                  `Booking ${res.booking_number} disimpan, namun konfirmasi WhatsApp tidak terkirim: ${
                    waResult?.error || 'Saluran WhatsApp tidak tersedia.'
                  }`
                )
              }
            } catch (waErr) {
              toast.warning(
                `Booking ${res.booking_number} disimpan, namun gagal mengirim konfirmasi WhatsApp: ${
                  waErr instanceof Error ? waErr.message : 'Kesalahan koneksi.'
                }`
              )
            }
          } else {
            toast.warning(
              `Booking ${res.booking_number} disimpan, namun konfirmasi WhatsApp dilewati karena nomor WhatsApp pemesan kosong.`
            )
          }
        } else {
          toast.success(`Booking baru ${res.booking_number} berhasil disimpan.`)
        }
      }
      onOpenChange(false)
      onSaved()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan booking.')
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  const contactWellnessText = formatWellnessSummary(contactMemberInfo?.wellness_notes)

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!submitting) onOpenChange(next)
      }}
    >
      <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto bg-zen-paper text-zen-charcoal border-zen-border">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl text-zen-charcoal">
            {editingBooking
              ? `Ubah Booking ${editingBooking.booking_number}`
              : 'Tambah Booking Baru'}
          </DialogTitle>
          <DialogDescription>
            Outlet [{kodeOutlet}] {nameOutlet} • Catat 1 atau lebih tamu dalam satu nomor booking.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Informasi Pemesan Utama */}
          <div className="rounded-xl border border-zen-border bg-card p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-zen-moss">1. Data Pemesan & Jadwal</h3>
              {contactMemberInfo && (
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-200">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Member {contactMemberInfo.member_code || 'Terdaftar'}
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Tanggal Booking *</Label>
                <Input
                  type="date"
                  required
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs">Jam Kedatangan *</Label>
                <Input
                  type="time"
                  required
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs">Nama Pemesan Utama *</Label>
                <Input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="cth. Ibu Ratna"
                  className="mt-1 h-9 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">No. WhatsApp Pemesan (Cari Member)</Label>
                <div className="mt-1 flex gap-2">
                  <Input
                    type="tel"
                    value={contactPhoneWa}
                    onChange={(e) => {
                      setContactPhoneWa(e.target.value)
                      setContactLookupDone(false)
                      if (contactMemberId || contactMemberInfo) {
                        setContactMemberId(null)
                        setContactMemberInfo(null)
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        void handleSearchContactMember()
                      }
                    }}
                    placeholder="cth. 081234567890"
                    className="h-9 text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSearchContactMember}
                    disabled={searchingContact}
                    className="h-9 shrink-0 text-xs border-zen-matcha/50 text-zen-moss hover:bg-zen-matcha/10"
                  >
                    {searchingContact ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                    ) : (
                      <Search className="h-3.5 w-3.5 mr-1" />
                    )}
                    Cari Member
                  </Button>
                </div>
                {contactLookupDone && !contactMemberInfo && (
                  <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    Belum terdaftar di web_members (tetap bisa disimpan).
                  </p>
                )}
                {contactWellnessText && (
                  <p className="mt-1 text-[11px] text-zen-moss bg-zen-matcha/10 rounded px-2 py-1">
                    Preferensi Member: {contactWellnessText}
                  </p>
                )}
              </div>

              <div>
                <Label className="text-xs">Catatan Umum Booking</Label>
                <Textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="cth. Request ruang bersebelahan / couple..."
                  className="mt-1 text-xs min-h-[60px]"
                />
              </div>
            </div>
          </div>

          {/* Daftar Multi-Tamu */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-zen-moss">
                  2. Daftar Tamu ({guests.length} Orang)
                </h3>
                <p className="text-xs text-muted-foreground">
                  Pencarian terapis langsung memfilter departemen TR (RF) atau TB (BM) tanpa memeriksa absensi harian.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyContactToAllGuests}
                  disabled={submitting || guests.length === 0}
                  className="h-8 text-xs border-zen-matcha/50 text-zen-moss hover:bg-zen-matcha/10"
                >
                  <Copy className="h-3.5 w-3.5 mr-1" />
                  Samakan Pemesan
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAddGuest}
                  disabled={submitting}
                  className="bg-zen-matcha hover:bg-zen-moss text-white h-8 text-xs"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Tambah Tamu
                </Button>
              </div>
            </div>

            {guests.map((guest, idx) => {
              const guestWellness = formatWellnessSummary(guest.memberInfo?.wellness_notes)
              return (
                <div
                  key={guest.localKey}
                  className="rounded-xl border border-zen-border bg-card p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zen-border/50 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-zen-matcha/20 text-zen-moss text-xs font-bold">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-semibold">Tamu #{idx + 1}</span>
                      {guest.memberInfo && (
                        <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-200 text-[10px]">
                          Member {guest.memberInfo.member_code || 'Aktif'}
                        </Badge>
                      )}
                    </div>

                    {guests.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveGuest(idx)}
                          className="h-7 px-2 text-[11px] text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1" />
                          Hapus
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    {/* Nama Tamu */}
                    <div className="sm:col-span-4">
                      <Label className="text-xs">Nama Tamu *</Label>
                      <Input
                        type="text"
                        required
                        value={guest.guestName}
                        onChange={(e) => updateGuest(idx, { guestName: e.target.value })}
                        placeholder="Nama lengkap tamu"
                        className="mt-1 h-9 text-xs"
                      />
                    </div>

                    {/* No WA + Cari Member */}
                    <div className="sm:col-span-5">
                      <Label className="text-xs">No. WhatsApp Tamu (Opsional)</Label>
                      <div className="mt-1 flex gap-1.5">
                        <Input
                          type="tel"
                          value={guest.guestPhoneWa}
                          onChange={(e) =>
                            updateGuest(idx, {
                              guestPhoneWa: e.target.value,
                              memberId: null,
                              memberInfo: null,
                              memberLookupDone: false,
                            })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              void handleSearchGuestMember(guest.localKey)
                            }
                          }}
                          placeholder="08..."
                          className="h-9 text-xs"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleSearchGuestMember(guest.localKey)}
                          disabled={guest.searchingMember}
                          className="h-9 px-2.5 text-xs shrink-0"
                        >
                          {guest.searchingMember ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Search className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </div>
                      {guest.memberLookupDone && !guest.memberInfo && (
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          Bukan member (tamu umum).
                        </p>
                      )}
                    </div>

                    {/* Gender */}
                    <div className="sm:col-span-3">
                      <Label className="text-xs">Gender</Label>
                      <div className="mt-1 grid grid-cols-2 gap-1.5">
                        {(
                          [
                            { val: 'L', label: 'Pria (L)' },
                            { val: 'P', label: 'Wanita (P)' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() =>
                              updateGuest(idx, {
                                guestGender: guest.guestGender === opt.val ? '' : opt.val,
                              })
                            }
                            className={`h-9 rounded-md border text-xs font-medium transition-colors ${
                              guest.guestGender === opt.val
                                ? 'bg-zen-matcha text-white border-zen-matcha'
                                : 'bg-background text-foreground border-zen-border hover:bg-muted/60'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {guestWellness && (
                    <p className="text-[11px] text-zen-moss bg-zen-matcha/10 rounded px-2.5 py-1">
                      Preferensi Member Tamu: {guestWellness}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    {/* Pilihan RF / BM */}
                    <div className="sm:col-span-3">
                      <Label className="text-xs">Layanan *</Label>
                      <div className="mt-1 grid grid-cols-2 gap-1.5">
                        {(['RF', 'BM'] as const).map((svc) => (
                          <button
                            key={svc}
                            type="button"
                            onClick={() => {
                              if (guest.serviceType !== svc) {
                                updateGuest(idx, {
                                  serviceType: svc,
                                  therapistKode: null,
                                  therapistId: null,
                                  therapistName: null,
                                })
                              }
                            }}
                            className={`h-9 rounded-md border text-xs font-semibold transition-colors ${
                              guest.serviceType === svc
                                ? svc === 'RF'
                                  ? 'bg-sky-600 text-white border-sky-600'
                                  : 'bg-zen-matcha text-white border-zen-matcha'
                                : 'bg-background text-foreground border-zen-border hover:bg-muted/60'
                            }`}
                          >
                            {svc}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Fast Search Terapis */}
                    <div className="sm:col-span-5">
                      <Label className="text-xs">
                        Terapis ({guest.serviceType === 'RF' ? 'TR' : 'TB'}) — Boleh Assign Nanti
                      </Label>
                      <div className="mt-1">
                        <TherapistFastSearch
                          kodeOutlet={kodeOutlet}
                          serviceType={guest.serviceType}
                          value={{
                            kodekaryawan: guest.therapistKode,
                            idkaryawan: guest.therapistId,
                            namakaryawan: guest.therapistName,
                          }}
                          onChange={(next) =>
                            updateGuest(idx, {
                              therapistKode: next.kodekaryawan,
                              therapistId: next.idkaryawan,
                              therapistName: next.namakaryawan,
                            })
                          }
                        />
                      </div>
                    </div>

                    {/* Catatan Singkat */}
                    <div className="sm:col-span-4">
                      <Label className="text-xs">Catatan Singkat</Label>
                      <Input
                        type="text"
                        value={guest.guestNotes}
                        onChange={(e) => updateGuest(idx, { guestNotes: e.target.value })}
                        placeholder="cth. Tekanan sedang, ruang dingin"
                        className="mt-1 h-9 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {!editingBooking && (
            <label className="flex items-start gap-2.5 rounded-lg border border-border/70 bg-muted/30 px-3 py-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={sendWaAfterCreate}
                onChange={(e) => setSendWaAfterCreate(e.target.checked)}
                disabled={submitting}
                className="mt-0.5 h-4 w-4 rounded border-border accent-zen-matcha cursor-pointer"
              />
              <div className="min-w-0 flex-1 text-xs">
                <div className="flex items-center gap-1.5 font-medium text-foreground">
                  <Send className="h-3.5 w-3.5 text-zen-matcha" />
                  <span>Kirim konfirmasi reservasi via WhatsApp setelah booking disimpan</span>
                </div>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {outletWaConnected
                    ? 'Prioritas menggunakan WhatsApp Outlet yang terhubung (otomatis fallback ke Fonnte Pusat jika bermasalah).'
                    : 'WhatsApp Outlet belum terhubung — pengiriman menggunakan Fonnte Pusat jika nomor WhatsApp tersedia.'}
                </p>
              </div>
            </label>
          )}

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
                <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
              ) : (
                <UserPlus className="h-4 w-4 mr-1.5" />
              )}
              {editingBooking ? 'Simpan Perubahan' : 'Simpan Booking'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

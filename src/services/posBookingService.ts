import { supabase } from '@/lib/supabase'
import type { MasterOutlet } from '@/types/database'

export type PosBookingStatus =
  | 'PENDING_APPROVAL'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW'

export type PosBookingServiceType = 'RF' | 'BM'
export type PosBookingGender = 'L' | 'P'

export type PosBookingRequestStatus =
  | 'PENDING_CONFIRMATION'
  | 'IN_DISCUSSION'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED_BY_MEMBER'

export interface PosBookingRequestGuest {
  guest_order: number
  guest_name: string
  guest_gender?: PosBookingGender | null
  service_type: PosBookingServiceType
  preferred_therapist_gender?: 'any' | 'male' | 'female' | string
  guest_notes?: string | null
}

export type PosBookingNotifStatus = 'SENT' | 'FAILED' | 'SKIPPED' | null

export type BookingReminderPreset = 'ONE_HOUR' | 'FIFTEEN_MINUTES' | 'LATE'
export type BookingCancellationPreset = 'GENERAL' | 'NO_CONFIRMATION_LATE' | 'GUEST_REQUEST'

export interface BookingNotificationChannelResult {
  status: 'SENT' | 'FAILED' | 'SKIPPED' | 'ALREADY_SENT'
  recipient: string | null
  error: string | null
  provider?: 'OUTLET_WA_BRIDGE' | 'FONNTE' | 'N8N_WEBHOOK' | null
}

export interface SendBookingConfirmationResponse {
  success: boolean
  booking_id: string
  booking_number: string
  whatsapp: BookingNotificationChannelResult | null
  email: BookingNotificationChannelResult | null
}

export interface PosBookingRequestRecord {
  id: string
  request_number: string
  kode_outlet: string
  name_outlet: string
  member_id: string
  member_code: string | null
  member_verified: boolean
  contact_name: string
  contact_phone_wa: string
  requested_date: string
  requested_time: string
  guest_count: number
  guests_payload: PosBookingRequestGuest[]
  wellness_snapshot: PosBookingWellnessNotes
  notes: string | null
  chat_room_id: string | null
  chat_status: string | null
  chat_unread_by_outlet: boolean
  chat_last_message: string | null
  chat_last_message_at: string | null
  status: PosBookingRequestStatus
  posted_booking_id: string | null
  posted_booking_number: string | null
  reviewed_by: string | null
  reviewed_by_name: string | null
  reviewed_at: string | null
  rejection_reason: string | null
  notif_wa_status?: PosBookingNotifStatus
  notif_wa_error?: string | null
  notif_wa_sent_at?: string | null
  notif_email_status?: PosBookingNotifStatus
  notif_email_error?: string | null
  notif_email_sent_at?: string | null
  created_at: string
  updated_at: string
}

export interface PosBookingRequestSummary {
  active_count: number
  pending_count: number
  discussion_count: number
  approved_count: number
  rejected_count: number
}

export interface PosBookingRequestListResponse {
  kode_outlet: string
  name_outlet: string
  is_outlet_locked: boolean
  can_manage_request: boolean
  summary: PosBookingRequestSummary
  requests: PosBookingRequestRecord[]
}

export interface PosBookingWellnessNotes {
  pressure_level?: string
  preferred_therapist_gender?: string
  allergies?: string
  medical_conditions?: string
}

export interface PosBookingGuest {
  id: string
  booking_id: string
  guest_order: number
  guest_name: string
  guest_phone_wa: string | null
  guest_gender: PosBookingGender | null
  member_id: string | null
  member_code: string | null
  member_verified: boolean
  wellness_notes: PosBookingWellnessNotes
  service_type: PosBookingServiceType
  therapist_kodekaryawan: string | null
  therapist_idkaryawan: string | null
  therapist_name: string | null
  guest_notes: string | null
}

export interface PosBookingRecord {
  id: string
  booking_number: string
  kode_outlet: string
  booking_date: string
  booking_time: string
  contact_name: string
  contact_phone_wa: string | null
  contact_member_id: string | null
  contact_member_code: string | null
  contact_member_verified: boolean
  contact_wellness_notes: PosBookingWellnessNotes
  guest_count: number
  source: 'WHMS' | 'MEMBERS_APP' | 'WEBSITE' | string
  status: PosBookingStatus
  notes: string | null
  created_by: string | null
  created_by_name: string | null
  created_at: string
  updated_at: string
  notif_wa_status?: PosBookingNotifStatus
  notif_wa_error?: string | null
  notif_wa_sent_at?: string | null
  notif_email_status?: PosBookingNotifStatus
  notif_email_error?: string | null
  notif_email_sent_at?: string | null
  notif_reminder_wa_count?: number
  notif_reminder_wa_last_sent_at?: string | null
  notif_reminder_wa_last_status?: PosBookingNotifStatus
  notif_reminder_wa_last_error?: string | null
  notif_cancel_wa_status?: PosBookingNotifStatus
  notif_cancel_wa_error?: string | null
  notif_cancel_wa_sent_at?: string | null
  guests: PosBookingGuest[]
}

export interface PosBookingSummary {
  total_bookings: number
  total_guests: number
  rf_guests: number
  bm_guests: number
  unassigned_guests: number
  confirmed_count: number
  checked_in_count: number
  pending_count: number
  cancelled_count: number
}

export interface PosBookingListResponse {
  kode_outlet: string
  name_outlet: string
  booking_date: string
  today_wib: string
  is_outlet_locked: boolean
  can_manage_booking: boolean
  outlet_wa_connected?: boolean
  outlet_wa_status?: string | null
  outlet_wa_phone?: string | null
  outlet_address?: string | null
  outlet_city?: string | null
  outlet_province?: string | null
  outlet_contact?: string | null
  summary: PosBookingSummary
  bookings: PosBookingRecord[]
}

export interface PosBookingMemberInfo {
  id: string
  member_code: string | null
  full_name: string
  phone_wa: string | null
  phone_otentication: boolean
  email: string | null
  gender: 'male' | 'female' | string | null
  wellness_notes: PosBookingWellnessNotes
  send_bill_wa: boolean
  send_bill_email: boolean
}

export interface PosBookingMemberLookupResult {
  found: boolean
  normalized_phone: string | null
  member: PosBookingMemberInfo | null
}

export interface PosBookingTherapistOption {
  kodekaryawan: string
  idkaryawan: string
  namakaryawan: string
  departemen: 'TR' | 'TB' | string
  foto_url: string | null
  primary_kodekaryawan: string | null
}

export interface SavePosBookingGuestInput {
  guest_name: string
  guest_phone_wa: string | null
  guest_gender: PosBookingGender | null
  member_id: string | null
  service_type: PosBookingServiceType
  therapist_kodekaryawan: string | null
  guest_notes: string | null
}

export interface SavePosBookingPayload {
  booking_date: string
  booking_time: string
  contact_name: string
  contact_phone_wa: string | null
  contact_member_id: string | null
  notes: string | null
  guests: SavePosBookingGuestInput[]
}

function formatBookingRpcError(
  error: { code?: string; message?: string; details?: string | null },
  fallbackMessage: string
): Error {
  const code = error.code || ''
  const rawMessage = (error.message || '').trim()

  if (code === '23505' || /web_bookings_booking_number_key|duplicate key/i.test(rawMessage)) {
    return new Error(
      'Nomor booking bentrok dengan data yang sudah ada. Silakan coba simpan kembali atau muat ulang halaman.'
    )
  }

  if (code === '23503') {
    return new Error(
      'Referensi data member, terapis, atau cabang tidak valid. Silakan periksa kembali data booking Anda.'
    )
  }

  return new Error(rawMessage || fallbackMessage)
}

export const posBookingService = {
  /**
   * Memuat daftar outlet aktif untuk pemilih 1 outlet pada POS > Booking.
   */
  async getActiveOutlets(): Promise<MasterOutlet[]> {
    const { data, error } = await supabase
      .from('master_outlet')
      .select('kode_outlet, name_outlet, alamat, city, no_telp, email, active')
      .eq('active', true)
      .order('kode_outlet', { ascending: true })

    if (error) {
      throw new Error(error.message || 'Gagal memuat daftar outlet aktif.')
    }

    return (data || []) as MasterOutlet[]
  },

  /**
   * Memuat daftar booking pada 1 outlet dan 1 tanggal tertentu (bawaan hari ini WIB).
   */
  async getBookings(params: {
    kodeOutlet: string | null
    bookingDate: string
    status?: string | null
    search?: string | null
  }): Promise<PosBookingListResponse> {
    const { data, error } = await supabase.rpc('get_pos_bookings', {
      p_kode_outlet: params.kodeOutlet,
      p_booking_date: params.bookingDate,
      p_status: params.status || null,
      p_search: params.search?.trim() || null,
    })

    if (error) {
      throw new Error(error.message || 'Gagal memuat data booking.')
    }

    if (!data) {
      throw new Error('Data booking tidak tersedia.')
    }

    return data as PosBookingListResponse
  },

  /**
   * Mencari profil member berdasarkan nomor WhatsApp pada `public.web_members`.
   */
  async searchMemberByWa(phoneWa: string): Promise<PosBookingMemberLookupResult> {
    const { data, error } = await supabase.rpc('search_pos_booking_member_by_wa', {
      p_phone_wa: phoneWa,
    })

    if (error) {
      throw new Error(error.message || 'Gagal mencari member berdasarkan nomor WhatsApp.')
    }

    return (data || {
      found: false,
      normalized_phone: null,
      member: null,
    }) as PosBookingMemberLookupResult
  },

  /**
   * Pencarian cepat terapis aktif berdasarkan `idkaryawan` atau `namakaryawan` (ILIKE '%xxx%')
   * sesuai departemen layanan (RF -> TR, BM -> TB) tanpa memeriksa absensi harian.
   */
  async searchTherapists(
    kodeOutlet: string,
    serviceType: PosBookingServiceType,
    query: string
  ): Promise<PosBookingTherapistOption[]> {
    const { data, error } = await supabase.rpc('search_pos_booking_therapists', {
      p_kode_outlet: kodeOutlet,
      p_service_type: serviceType,
      p_query: query.trim(),
    })

    if (error) {
      throw new Error(error.message || 'Gagal mencari daftar terapis.')
    }

    return (Array.isArray(data) ? data : []) as PosBookingTherapistOption[]
  },

  /**
   * Membuat dokumen booking baru beserta daftar multi-tamu (khusus Role 19).
   */
  async createBooking(
    payload: SavePosBookingPayload
  ): Promise<{ success: boolean; id: string; booking_number: string }> {
    const { data, error } = await supabase.rpc('create_pos_booking', {
      p_booking_date: payload.booking_date,
      p_booking_time: payload.booking_time,
      p_contact_name: payload.contact_name,
      p_contact_phone_wa: payload.contact_phone_wa,
      p_contact_member_id: payload.contact_member_id,
      p_notes: payload.notes,
      p_guests: payload.guests,
    })

    if (error) {
      throw formatBookingRpcError(error, 'Gagal menyimpan booking baru.')
    }

    return data as { success: boolean; id: string; booking_number: string }
  },

  /**
   * Memperbarui dokumen booking dan daftar tamu (khusus Role 19).
   */
  async updateBooking(
    bookingId: string,
    payload: SavePosBookingPayload
  ): Promise<{ success: boolean; id: string; booking_number: string }> {
    const { data, error } = await supabase.rpc('update_pos_booking', {
      p_booking_id: bookingId,
      p_booking_date: payload.booking_date,
      p_booking_time: payload.booking_time,
      p_contact_name: payload.contact_name,
      p_contact_phone_wa: payload.contact_phone_wa,
      p_contact_member_id: payload.contact_member_id,
      p_notes: payload.notes,
      p_guests: payload.guests,
    })

    if (error) {
      throw formatBookingRpcError(error, 'Gagal memperbarui data booking.')
    }

    return data as { success: boolean; id: string; booking_number: string }
  },

  /**
   * Menugaskan atau mengosongkan terapis pada 1 tamu booking (khusus Role 19).
   */
  async assignGuestTherapist(
    guestId: string,
    therapistKodekaryawan: string | null
  ): Promise<{
    success: boolean
    guest_id: string
    therapist_kodekaryawan: string | null
    therapist_idkaryawan: string | null
    therapist_name: string | null
  }> {
    const { data, error } = await supabase.rpc('assign_pos_booking_guest_therapist', {
      p_guest_id: guestId,
      p_therapist_kodekaryawan: therapistKodekaryawan,
    })

    if (error) {
      throw new Error(error.message || 'Gagal menetapkan terapis tamu.')
    }

    return data as {
      success: boolean
      guest_id: string
      therapist_kodekaryawan: string | null
      therapist_idkaryawan: string | null
      therapist_name: string | null
    }
  },

  /**
   * Mengubah status booking (khusus Role 19).
   */
  async updateBookingStatus(
    bookingId: string,
    status: PosBookingStatus
  ): Promise<{ success: boolean; id: string; status: PosBookingStatus }> {
    const { data, error } = await supabase.rpc('update_pos_booking_status', {
      p_booking_id: bookingId,
      p_status: status,
    })

    if (error) {
      throw new Error(error.message || 'Gagal memperbarui status booking.')
    }

    return data as { success: boolean; id: string; status: PosBookingStatus }
  },

  /**
   * Memuat daftar permintaan booking online (pra-konfirmasi) untuk 1 outlet.
   */
  async getBookingRequests(params: {
    kodeOutlet: string | null
    status?: string | null
    search?: string | null
  }): Promise<PosBookingRequestListResponse> {
    const { data, error } = await supabase.rpc('get_pos_booking_requests', {
      p_kode_outlet: params.kodeOutlet,
      p_status: params.status || 'ACTIVE',
      p_search: params.search?.trim() || null,
    })

    if (error) {
      throw new Error(error.message || 'Gagal memuat daftar permintaan booking online.')
    }

    if (!data) {
      throw new Error('Data permintaan booking tidak tersedia.')
    }

    return data as PosBookingRequestListResponse
  },

  /**
   * Mengambil data permintaan booking pra-konfirmasi yang tertaut ke sebuah room chat CRM.
   */
  async getBookingRequestByChatRoom(roomId: string): Promise<{
    can_manage_request: boolean
    request: PosBookingRequestRecord | null
  }> {
    const { data, error } = await supabase.rpc('get_booking_request_by_chat_room', {
      p_room_id: roomId,
    })

    if (error) {
      throw new Error(error.message || 'Gagal memeriksa detail pre-booking untuk chat ini.')
    }

    return (data || {
      can_manage_request: false,
      request: null,
    }) as {
      can_manage_request: boolean
      request: PosBookingRequestRecord | null
    }
  },

  /**
   * Menyetujui permintaan pre-confirmation & mempostingnya secara atomik ke POS Booking (Role 19).
   */
  async approveAndPostBookingRequest(
    requestId: string,
    payload: SavePosBookingPayload
  ): Promise<{
    success: boolean
    request_id: string
    request_number: string
    booking_id: string
    booking_number: string
  }> {
    const { data, error } = await supabase.rpc('approve_and_post_booking_request', {
      p_request_id: requestId,
      p_booking_date: payload.booking_date,
      p_booking_time: payload.booking_time,
      p_contact_name: payload.contact_name,
      p_contact_phone_wa: payload.contact_phone_wa,
      p_notes: payload.notes,
      p_guests: payload.guests,
    })

    if (error) {
      throw formatBookingRpcError(error, 'Gagal menyetujui dan memposting booking.')
    }

    return data as {
      success: boolean
      request_id: string
      request_number: string
      booking_id: string
      booking_number: string
    }
  },

  /**
   * Menolak permintaan pre-confirmation dengan alasan wajib (Role 19).
   */
  async rejectBookingRequest(
    requestId: string,
    reason: string
  ): Promise<{ success: boolean; request_id: string; status: PosBookingRequestStatus }> {
    const { data, error } = await supabase.rpc('reject_booking_request', {
      p_request_id: requestId,
      p_reason: reason.trim(),
    })

    if (error) {
      throw new Error(error.message || 'Gagal menolak permintaan booking.')
    }

    return data as { success: boolean; request_id: string; status: PosBookingRequestStatus }
  },

  /**
   * Mengirim atau mengirim ulang notifikasi konfirmasi booking via WhatsApp (Fonnte)
   * dan Email (n8n Webhook -> Gmail) melalui Edge Function `send-booking-confirmation` (Role 19).
   */
  async sendBookingConfirmation(
    bookingId: string,
    options?: {
      channels?: Array<'WHATSAPP' | 'EMAIL'>
      forceResend?: boolean
      preferredChatId?: string | null
    }
  ): Promise<SendBookingConfirmationResponse> {
    const { data, error } = await supabase.functions.invoke('send-booking-confirmation', {
      body: {
        booking_id: bookingId,
        channels: options?.channels,
        force_resend: Boolean(options?.forceResend),
        preferred_chat_id: options?.preferredChatId ?? undefined,
      },
    })

    if (error) {
      let msg = error.message || 'Gagal memanggil fungsi pengiriman notifikasi booking.'
      const ctx = (error as { context?: Response }).context
      if (ctx && typeof ctx.json === 'function') {
        try {
          const parsed = (await ctx.json()) as { error?: string }
          if (parsed?.error) msg = parsed.error
        } catch {
          // ignore JSON parse failure on error context
        }
      }
      throw new Error(msg)
    }

    if (!data || typeof data !== 'object') {
      throw new Error('Respons server notifikasi booking tidak valid.')
    }

    return data as SendBookingConfirmationResponse
  },

  async sendBookingReminder(
    bookingId: string,
    options: {
      preset: BookingReminderPreset
      customMessage: string
    }
  ): Promise<SendBookingConfirmationResponse> {
    const { data, error } = await supabase.functions.invoke('send-booking-confirmation', {
      body: {
        booking_id: bookingId,
        notification_type: 'REMINDER',
        channels: ['WHATSAPP'],
        reminder_preset: options.preset,
        custom_message: options.customMessage,
      },
    })

    if (error) {
      let msg = error.message || 'Gagal mengirim pengingat WhatsApp.'
      const ctx = (error as { context?: Response }).context
      if (ctx && typeof ctx.json === 'function') {
        try {
          const parsed = (await ctx.json()) as { error?: string }
          if (parsed?.error) msg = parsed.error
        } catch {
          // ignore JSON parse failure on error context
        }
      }
      throw new Error(msg)
    }

    if (!data || typeof data !== 'object') {
      throw new Error('Respons server pengingat booking tidak valid.')
    }

    return data as SendBookingConfirmationResponse
  },

  async sendBookingCancellation(
    bookingId: string,
    options?: {
      preset?: BookingCancellationPreset
      customMessage?: string
    }
  ): Promise<SendBookingConfirmationResponse> {
    const { data, error } = await supabase.functions.invoke('send-booking-confirmation', {
      body: {
        booking_id: bookingId,
        notification_type: 'CANCELLATION',
        channels: ['WHATSAPP'],
        cancellation_preset: options?.preset ?? 'GENERAL',
        custom_message: options?.customMessage?.trim() || undefined,
      },
    })

    if (error) {
      let msg = error.message || 'Gagal mengirim pesan pembatalan WhatsApp.'
      const ctx = (error as { context?: Response }).context
      if (ctx && typeof ctx.json === 'function') {
        try {
          const parsed = (await ctx.json()) as { error?: string }
          if (parsed?.error) msg = parsed.error
        } catch {
          // ignore JSON parse failure on error context
        }
      }
      throw new Error(msg)
    }

    if (!data || typeof data !== 'object') {
      throw new Error('Respons server notifikasi pembatalan booking tidak valid.')
    }

    return data as SendBookingConfirmationResponse
  },
}

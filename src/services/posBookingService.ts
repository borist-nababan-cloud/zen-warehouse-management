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
      throw new Error(error.message || 'Gagal menyimpan booking baru.')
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
      throw new Error(error.message || 'Gagal memperbarui data booking.')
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
}

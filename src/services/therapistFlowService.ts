import { supabase } from '@/lib/supabase'
import type { MasterOutlet } from '@/types/database'

export interface TherapistFlowServiceItem {
  trans_type_id: 'BJ' | 'BA' | string
  produk_jasa_nama: string
}

export interface TherapistFlowGuest {
  trans_id: string
  start_time: string | null
  end_time: string | null
  adjusted_end_time?: string | null
  extra_minutes?: number
  nama_customer: string | null
  room_id: string | null
  status_trans: string | null
  byrequest: string | null
  typejasa: string | null
  rcpt: string | null
  guest_kodekaryawan?: string | null
  guest_departemen?: 'TB' | 'TR' | string | null
  guest_service_label?: 'BM' | 'RF' | string | null
  is_cross_dept?: boolean
  services?: TherapistFlowServiceItem[]
}

export interface TherapistFlowBooking {
  guest_id: string
  booking_id: string
  booking_number: string
  booking_status: 'PENDING_APPROVAL' | 'CONFIRMED' | string
  source: string
  booking_time: string
  estimated_end_time: string
  adjusted_end_time: string
  estimated_duration_minutes: number
  extra_minutes: number
  guest_order: number
  guest_name: string
  guest_gender: 'L' | 'P' | string | null
  guest_phone_wa: string | null
  guest_notes: string | null
  contact_name: string | null
  booking_notes: string | null
  service_type: 'RF' | 'BM'
  therapist_kodekaryawan: string | null
  therapist_idkaryawan: string | null
  therapist_name: string | null
  is_cross_dept?: boolean
  is_unlisted_therapist?: boolean
}

export type TherapistFlowAttendanceStatus = 'PRESENT' | 'CLOCKED_OUT' | 'ABSENT'
export type TherapistFlowJadwalStatus = 'SCHEDULED' | 'OFF' | 'NO_JADWAL'
export type TherapistFlowLeaveType = 'CUTI' | 'IJIN'

export interface TherapistFlowRow {
  kodekaryawan: string
  idkaryawan: string
  namakaryawan: string
  departemen: 'TB' | 'TR'
  primary_kodekaryawan?: string | null
  canonical_kodekaryawan?: string
  is_dual_competency?: boolean
  linked_kodekaryawan?: string | null
  linked_departemen?: 'TB' | 'TR' | string | null
  ngroup: string
  noslot: string
  attendance_status: TherapistFlowAttendanceStatus
  fp_in: string | null
  fp_out: string | null
  fp_in_wib: string | null
  fp_out_wib: string | null
  jadwal_status?: TherapistFlowJadwalStatus
  jadwal_shift_name?: string | null
  jadwal_jmasuk_wib?: string | null
  jadwal_jkeluar_wib?: string | null
  effective_jmasuk_wib?: string | null
  is_nearest_jmasuk?: boolean
  shift_group_key?: string | null
  sort_bucket?: number
  leave_type?: TherapistFlowLeaveType | null
  leave_tag?: string | null
  leave_label?: string | null
  leave_note?: string | null
  total_guests: number
  own_dept_guests?: number
  cross_dept_guests?: number
  active_started_count: number
  guests: TherapistFlowGuest[]
  total_bookings?: number
  own_dept_bookings?: number
  cross_dept_bookings?: number
  bookings?: TherapistFlowBooking[]
}

export interface TherapistFlowMaster {
  status_slot: 0 | 1
  direction: 'ASC' | 'DESC'
  label: 'ATAS' | 'BAWAH'
  source: 'DESKTOP' | 'AUTO_CRON' | 'ESTIMATED_FLIP' | 'DEFAULT' | string
  master_found: boolean
  updated_by: string | null
  updated_at: string | null
}

export interface TherapistFlowSummary {
  bm_therapists: number
  bm_present: number
  bm_guests: number
  rf_therapists: number
  rf_present: number
  rf_guests: number
  total_active_started: number
  bm_bookings?: number
  rf_bookings?: number
  unassigned_bm_bookings?: number
  unassigned_rf_bookings?: number
  total_active_bookings?: number
}

export interface TherapistFlowSettings {
  scope: string
  is_outlet_override: boolean
  rf_extra_minutes: number
  bm_extra_minutes: number
  global_rf_extra_minutes: number
  global_bm_extra_minutes: number
  notes: string | null
  updated_by: string | null
  updated_at: string | null
  can_manage_settings: boolean
  can_manage_global_settings: boolean
}

export interface UpsertFlowSettingsPayload {
  kodeOutlet: string
  rfExtraMinutes?: number | null
  bmExtraMinutes?: number | null
  notes?: string | null
  resetToGlobal?: boolean
}

export interface UpsertFlowSettingsResult {
  success: boolean
  action: 'UPSERTED' | 'RESET_TO_GLOBAL' | string
  kode_outlet: string
  rf_extra_minutes: number
  bm_extra_minutes: number
  notes?: string | null
  updated_by?: string | null
  updated_at?: string | null
}

export interface TherapistFlowResponse {
  kode_outlet: string
  name_outlet: string
  tanggal: string
  today_wib: string
  is_outlet_locked: boolean
  can_manage_booking?: boolean
  settings?: TherapistFlowSettings
  master: TherapistFlowMaster
  summary: TherapistFlowSummary
  bm_rows: TherapistFlowRow[]
  rf_rows: TherapistFlowRow[]
  unassigned_bookings?: TherapistFlowBooking[]
}

export const therapistFlowService = {
  /**
   * Memuat seluruh outlet aktif (master_outlet.active = true) untuk dropdown pemilih 1 outlet.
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
   * Memanggil RPC public.get_pos_therapist_flow(...) untuk mengambil data alur terapis (Flow BM & Flow RF),
   * arah slot harian, kehadiran biometrik, dan daftar tamu dari ot_pos_trans_master.
   */
  async getTherapistFlow(
    kodeOutlet: string | null,
    tanggal: string
  ): Promise<TherapistFlowResponse> {
    const { data, error } = await supabase.rpc('get_pos_therapist_flow', {
      p_kode_outlet: kodeOutlet,
      p_tanggal: tanggal,
    })

    if (error) {
      throw new Error(error.message || 'Gagal memuat data Therapist Flow.')
    }

    if (!data) {
      throw new Error('Data Therapist Flow tidak tersedia.')
    }

    return data as TherapistFlowResponse
  },

  /**
   * Menyimpan atau mereset pengaturan jeda waktu selesai treatment (RF/BM) pada public.pos_tr_flow_settings.
   * Dibatasi untuk Role 5, 8, 14 (terkunci pada outlet sendiri), dan 20.
   */
  async upsertFlowSettings(
    payload: UpsertFlowSettingsPayload
  ): Promise<UpsertFlowSettingsResult> {
    const { data, error } = await supabase.rpc('upsert_pos_tr_flow_settings', {
      p_kode_outlet: payload.kodeOutlet,
      p_rf_extra_minutes: payload.rfExtraMinutes ?? null,
      p_bm_extra_minutes: payload.bmExtraMinutes ?? null,
      p_notes: payload.notes ?? null,
      p_reset_to_global: Boolean(payload.resetToGlobal),
    })

    if (error) {
      throw new Error(error.message || 'Gagal menyimpan pengaturan jeda waktu Therapist Flow.')
    }

    return data as UpsertFlowSettingsResult
  },
}

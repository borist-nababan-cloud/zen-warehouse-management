import { supabase } from '@/lib/supabase'

export type GuestRatingFilterType = 'ALL' | 'BAD' | 'GOOD'

export interface GuestRatingRow {
  uid: string
  ratingcode: string
  kode_outlet: string
  name_outlet: string | null
  city: string | null
  tanggal: string | null
  trans_id: string | null
  id_payment: string | null
  kodekaryawan: string | null
  namakaryawan: string | null
  departemen: string | null
  therapist_photo_url: string | null
  room_id: string | null
  customer_phone_wa: string | null
  outlet_rate: number
  outlet_tags: string[]
  outlet_notes: string | null
  tr_rate: number
  tr_tags: string[]
  tr_notes: string | null
  room_rate: number
  room_tags: string[]
  room_notes: string | null
  avg_rate: number
  is_bad_rating: boolean
  as_anonim: boolean
  guest_name: string | null
  guest_email: string | null
  language: 'id' | 'en' | string
  submitted_at: string
  notified_at: string | null
}

export interface GuestRatingSummary {
  total_count: number
  bad_count: number
  good_count: number
  avg_overall: number
  avg_outlet: number
  avg_therapist: number
  avg_room: number
  anon_count: number
  named_count: number
}

export interface GuestRatingReportResponse {
  is_outlet_locked: boolean
  locked_outlet: string | null
  date_from: string
  date_to: string
  summary: GuestRatingSummary
  rows: GuestRatingRow[]
}

export interface GuestRatingReportParams {
  dateFrom?: string
  dateTo?: string
  kodeOutlet?: string
  ratingFilter?: GuestRatingFilterType
  search?: string
}

export const crmGuestRatingService = {
  async getReport(params: GuestRatingReportParams): Promise<GuestRatingReportResponse> {
    const { data, error } = await supabase.rpc('get_crm_guest_rating_report', {
      p_date_from: params.dateFrom || null,
      p_date_to: params.dateTo || null,
      p_kode_outlet: params.kodeOutlet || null,
      p_rating_filter: params.ratingFilter || 'ALL',
      p_search: params.search?.trim() || null,
    })

    if (error) {
      throw new Error(error.message || 'Gagal memuat laporan guest rating')
    }

    const payload = (data || {}) as Partial<GuestRatingReportResponse>
    return {
      is_outlet_locked: Boolean(payload.is_outlet_locked),
      locked_outlet: payload.locked_outlet ?? null,
      date_from: payload.date_from ?? params.dateFrom ?? '',
      date_to: payload.date_to ?? params.dateTo ?? '',
      summary: {
        total_count: Number(payload.summary?.total_count ?? 0),
        bad_count: Number(payload.summary?.bad_count ?? 0),
        good_count: Number(payload.summary?.good_count ?? 0),
        avg_overall: Number(payload.summary?.avg_overall ?? 0),
        avg_outlet: Number(payload.summary?.avg_outlet ?? 0),
        avg_therapist: Number(payload.summary?.avg_therapist ?? 0),
        avg_room: Number(payload.summary?.avg_room ?? 0),
        anon_count: Number(payload.summary?.anon_count ?? 0),
        named_count: Number(payload.summary?.named_count ?? 0),
      },
      rows: Array.isArray(payload.rows) ? payload.rows : [],
    }
  },
}

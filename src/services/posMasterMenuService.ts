import { supabase } from '@/lib/supabase'

export interface PosMasterMenuRow {
  id: string
  kode_outlet: string
  name_outlet: string | null
  menuid: string
  local_menu_id: string
  menuname: string
  trans_type_id: 'BA' | 'BJ'
  type_jasa: 'BM' | 'RF' | null
  harga: number
  lama: number | null
  type_komisi: number
  value_komisi: number
  web_menu: string | null
  web_service_code: string | null
  web_service_name: string | null
  web_service_category: string | null
  web_service_duration: number | null
  web_service_active: boolean | null
  active: boolean
  last_price_date: string | null
  created_at: string
  updated_by: string | null
  updated_by_name: string | null
  update_at: string | null
}

export interface PosMasterMenuSummary {
  total: number
  active: number
  inactive: number
  linked: number
  unlinked: number
}

export interface PosMasterMenuResponse {
  is_outlet_locked: boolean
  locked_outlet: string | null
  summary: PosMasterMenuSummary
  rows: PosMasterMenuRow[]
}

export interface WebServiceOption {
  id: string
  service_code: string
  name: string
  category: string
  duration_minutes: number | null
  active: boolean
}

export interface PosMasterMenuOutletOption {
  kode_outlet: string
  name_outlet: string
  city: string | null
}

export const posMasterMenuService = {
  /**
   * Mengambil daftar Master Menu POS via RPC public.get_ot_master_menus.
   * Role 6 dan 10 dikunci ke kode_outlet masing-masing di sisi server.
   */
  async getMasterMenus(kodeOutlet?: string | null): Promise<PosMasterMenuResponse> {
    const normalizedOutlet =
      kodeOutlet && kodeOutlet !== 'ALL' ? kodeOutlet.trim() : null

    const { data, error } = await supabase.rpc('get_ot_master_menus', {
      p_kode_outlet: normalizedOutlet,
    })

    if (error) throw error

    const parsed = (data || {}) as Partial<PosMasterMenuResponse>
    return {
      is_outlet_locked: Boolean(parsed.is_outlet_locked),
      locked_outlet: parsed.locked_outlet ?? null,
      summary: {
        total: parsed.summary?.total ?? 0,
        active: parsed.summary?.active ?? 0,
        inactive: parsed.summary?.inactive ?? 0,
        linked: parsed.summary?.linked ?? 0,
        unlinked: parsed.summary?.unlinked ?? 0,
      },
      rows: Array.isArray(parsed.rows) ? parsed.rows : [],
    }
  },

  /**
   * Memperbarui tautan web_menu dan status active pada ot_master_menu.
   * Role 6 dan 10 hanya diperbolehkan mengubah menu cabang sendiri.
   */
  async updateMasterMenu(
    id: string,
    webMenu: string | null,
    active: boolean
  ): Promise<PosMasterMenuRow> {
    const { data, error } = await supabase.rpc('update_ot_master_menu', {
      p_id: id,
      p_web_menu: webMenu,
      p_active: active,
    })

    if (error) throw error
    return data as PosMasterMenuRow
  },

  /**
   * Mengambil katalog layanan global dari web_services sebagai pilihan tautan.
   */
  async getWebServices(): Promise<WebServiceOption[]> {
    const { data, error } = await supabase
      .from('web_services')
      .select('id, service_code, name, category, duration_minutes, active')
      .order('category', { ascending: true })
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })

    if (error) throw error
    return (data || []) as WebServiceOption[]
  },

  /**
   * Mengambil daftar outlet aktif untuk filter cabang (Role 5, 8, 18).
   */
  async getActiveOutlets(): Promise<PosMasterMenuOutletOption[]> {
    const { data, error } = await supabase
      .from('master_outlet')
      .select('kode_outlet, name_outlet, city')
      .eq('active', true)
      .order('kode_outlet', { ascending: true })

    if (error) throw error
    return (data || []) as PosMasterMenuOutletOption[]
  },
}

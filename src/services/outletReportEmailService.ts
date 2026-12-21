/**
 * Outlet Report Email Service
 * Manages per-outlet daily POS report email recipients (public.automation_outlet_email_recipients).
 * Strictly accessible by Role 8 (SUPERUSER) and Role 13 (Supervisor / Direksi) via RLS & Route Guard.
 */

import { supabase } from '@/lib/supabase'

export type RecipientType = 'TO' | 'CC' | 'BCC'

export interface OutletReportEmailRecipient {
  id: string
  kode_outlet: string
  nama_kontak: string
  email: string
  recipient_type: RecipientType
  role_label: string | null
  daily_outlet_report: boolean
  active: boolean
  created_at: string
  updated_at: string
  created_by: string | null
  updated_by: string | null
  master_outlet?: {
    kode_outlet: string
    name_outlet: string
    city: string | null
  } | null
}

export interface OutletReportEmailInput {
  kode_outlet: string
  nama_kontak: string
  email: string
  recipient_type: RecipientType
  role_label?: string | null
  daily_outlet_report: boolean
  active: boolean
}

export interface ActiveOutletOption {
  kode_outlet: string
  name_outlet: string
  city: string | null
}

const TABLE_NAME = 'automation_outlet_email_recipients'

export async function getActiveOutletsForReportEmail(): Promise<ActiveOutletOption[]> {
  const { data, error } = await supabase
    .from('master_outlet')
    .select('kode_outlet, name_outlet, city')
    .eq('active', true)
    .order('kode_outlet', { ascending: true })

  if (error) {
    throw new Error(error.message || 'Gagal memuat daftar outlet aktif.')
  }

  return (data || []) as ActiveOutletOption[]
}

export async function getOutletReportEmailRecipients(
  kodeOutlet?: string
): Promise<OutletReportEmailRecipient[]> {
  let query = supabase
    .from(TABLE_NAME)
    .select(`
      id,
      kode_outlet,
      nama_kontak,
      email,
      recipient_type,
      role_label,
      daily_outlet_report,
      active,
      created_at,
      updated_at,
      created_by,
      updated_by,
      master_outlet (
        kode_outlet,
        name_outlet,
        city
      )
    `)
    .order('kode_outlet', { ascending: true })
    .order('active', { ascending: false })
    .order('nama_kontak', { ascending: true })

  if (kodeOutlet && kodeOutlet !== 'ALL') {
    query = query.eq('kode_outlet', kodeOutlet)
  }

  const { data, error } = await query

  if (error) {
    throw new Error(error.message || 'Gagal memuat daftar penerima email laporan outlet.')
  }

  return ((data || []) as unknown as OutletReportEmailRecipient[]).map((row) => ({
    ...row,
    master_outlet: Array.isArray(row.master_outlet) ? row.master_outlet[0] : row.master_outlet,
  }))
}

export async function createOutletReportEmailRecipient(
  input: OutletReportEmailInput
): Promise<OutletReportEmailRecipient> {
  const payload = {
    kode_outlet: input.kode_outlet.trim(),
    nama_kontak: input.nama_kontak.trim(),
    email: input.email.trim().toLowerCase(),
    recipient_type: input.recipient_type,
    role_label: input.role_label?.trim() || null,
    daily_outlet_report: input.daily_outlet_report,
    active: input.active,
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert(payload)
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error('Email ini sudah terdaftar pada outlet yang sama.')
    }
    throw new Error(error.message || 'Gagal menambahkan penerima email.')
  }

  return data as OutletReportEmailRecipient
}

export async function updateOutletReportEmailRecipient(
  id: string,
  input: OutletReportEmailInput
): Promise<OutletReportEmailRecipient> {
  const payload = {
    kode_outlet: input.kode_outlet.trim(),
    nama_kontak: input.nama_kontak.trim(),
    email: input.email.trim().toLowerCase(),
    recipient_type: input.recipient_type,
    role_label: input.role_label?.trim() || null,
    daily_outlet_report: input.daily_outlet_report,
    active: input.active,
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error('Email ini sudah terdaftar pada outlet yang sama.')
    }
    throw new Error(error.message || 'Gagal memperbarui data penerima email.')
  }

  return data as OutletReportEmailRecipient
}

export async function toggleOutletReportEmailActive(
  id: string,
  active: boolean
): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .update({ active })
    .eq('id', id)

  if (error) {
    throw new Error(error.message || 'Gagal mengubah status aktif penerima email.')
  }
}

export async function deleteOutletReportEmailRecipient(id: string): Promise<void> {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(error.message || 'Gagal menghapus penerima email.')
  }
}

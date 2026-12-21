import { supabase } from '@/lib/supabase';
import { enrichTherapistsDualLinks } from '@/services/karyawanService';
import {
  HrdReportTrCategory,
  HrdReportTrVariable,
  HrdKpiVariable,
  HrdReportTr,
  HrdReportKpi,
  HrdEmployeeSimple,
  CreateHrdReportTrPayload,
  CreateHrdReportKpiPayload,
  HrdPayrollDetailItem,
  HrdPayrollAttendance,
  HrdOutletPayrollPeriodOption,
  HrdTherapistTreatmentSummary,
  HrdTherapistGuestRatingItem,
  HrdTherapistGuestRatingSummary,
  HrdTrFault,
  HrdKpiFault,
} from '@/types/hrd';

async function attachUserProfileNames<
  T extends { created_by?: string | null; update_by?: string | null }
>(data: T[]): Promise<(T & { update_by_name: string; created_by_name: string })[]> {
  if (!data || data.length === 0) return [];

  const userIds = Array.from(
    new Set(
      data
        .flatMap((item) => [item.update_by, item.created_by])
        .filter(Boolean) as string[]
    )
  );

  const userMap = new Map<string, string>();
  if (userIds.length > 0) {
    const { data: users } = await supabase
      .from('users_profile')
      .select('uid, full_name, email')
      .in('uid', userIds);

    if (users) {
      users.forEach((u) => {
        userMap.set(u.uid, u.full_name || u.email || 'Petugas');
      });
    }
  }

  return data.map((item) => ({
    ...item,
    update_by_name: item.update_by ? userMap.get(item.update_by) || 'Petugas' : 'Sistem',
    created_by_name: item.created_by ? userMap.get(item.created_by) || 'Petugas' : 'Sistem',
  }));
}

async function fetchRecentEvaluationsFromTable<T>(
  table: 'hrd_report_tr' | 'hrd_report_kpi',
  kodekaryawan: string,
  limit: number = 3
): Promise<T[]> {
  const { data, error } = await supabase
    .from(table)
    .select('uid, kode_report, tanggal_report, payrollperiode, nilai_total, kesimpulan, created_at')
    .eq('kodekaryawan', kodekaryawan)
    .order('tanggal_report', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data || []) as T[];
}

async function fetchFaultsByDateRangeFromTable<T>(
  table: 'hrd_tr_faults' | 'hrd_kpi_faults',
  kodekaryawan: string,
  startDate: string,
  endDate: string
): Promise<T[]> {
  if (!kodekaryawan || !startDate || !endDate) return [];

  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('kodekaryawan', kodekaryawan)
    .gte('tanggal', startDate)
    .lte('tanggal', endDate)
    .order('tanggal', { ascending: false });

  if (error) {
    console.warn(`Error fetching faults from ${table} by date range:`, error);
    return [];
  }
  return (data || []) as T[];
}

async function createEvaluationInTables<TResult>(
  config: {
    headerTable: 'hrd_report_tr' | 'hrd_report_kpi';
    detailTable: 'hrd_report_tr_detail' | 'hrd_report_kpi_detail';
    docPrefix: 'EV-TR' | 'EV-KPI';
    departemen?: string | null;
  },
  payload: CreateHrdReportTrPayload | CreateHrdReportKpiPayload,
  userId?: string
): Promise<TResult> {
  if (!payload.items || payload.items.length === 0) {
    throw new Error('Daftar variabel penilaian tidak boleh kosong');
  }

  const totalScore = payload.items.reduce((acc, item) => acc + (Number(item.nilai_variable) || 0), 0);
  const averageScore = Number((totalScore / payload.items.length).toFixed(2));

  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  const kode_report = `${config.docPrefix}-${yy}${mm}${dd}-${rand}`;

  const finalScore = payload.nilai_total !== undefined ? Number(payload.nilai_total) : averageScore;

  const headerInsert: Record<string, unknown> = {
    kode_report,
    tanggal_report: payload.tanggal_report || now.toISOString().split('T')[0],
    kode_outlet: payload.kode_outlet,
    kodekaryawan: payload.kodekaryawan,
    payrollperiode: payload.payrollperiode || null,
    total_pengurang: Number(payload.total_pengurang) || 0,
    nilai_total: finalScore,
    kesimpulan: payload.kesimpulan?.trim() || null,
    nilai_guest:
      'nilai_guest' in payload &&
      payload.nilai_guest !== undefined &&
      Number.isFinite(Number(payload.nilai_guest))
        ? Number(Number(payload.nilai_guest).toFixed(2))
        : 0,
    catatan_auto: null,
    created_by: userId || null,
    update_by: userId || null,
  };

  if (config.headerTable === 'hrd_report_kpi') {
    headerInsert.departemen = config.departemen || null;
  }
  if (config.headerTable === 'hrd_report_tr') {
    const trPayload = payload as CreateHrdReportTrPayload;
    headerInsert.rekap_kehadiran = trPayload.rekap_kehadiran?.trim() || null;
    headerInsert.total_treatment = Math.max(0, Math.trunc(Number(trPayload.total_treatment) || 0));
    headerInsert.total_by_request = Math.max(0, Math.trunc(Number(trPayload.total_by_request) || 0));
  }

  const { data: header, error: headerError } = await supabase
    .from(config.headerTable)
    .insert(headerInsert)
    .select()
    .single();

  if (headerError) throw headerError;

  const detailRecords = payload.items.map((item) => ({
    report_id: header.uid,
    variable_id: item.variable_id,
    nama_variable: item.nama_variable,
    nama_kategori: item.nama_kategori,
    nilai_variable: Number.isFinite(Number(item.nilai_variable)) ? Number(item.nilai_variable) : 5,
    catatan_variable: item.catatan_variable?.trim() || null,
  }));

  const { error: detailError } = await supabase
    .from(config.detailTable)
    .insert(detailRecords);

  if (detailError) throw detailError;

  return header as TResult;
}

async function updateEvaluationInTables<TResult>(
  config: {
    headerTable: 'hrd_report_tr' | 'hrd_report_kpi';
    detailTable: 'hrd_report_tr_detail' | 'hrd_report_kpi_detail';
    departemen?: string | null;
  },
  reportUid: string,
  payload: CreateHrdReportTrPayload | CreateHrdReportKpiPayload,
  userId?: string,
  extraDuplicateUids: string[] = []
): Promise<TResult> {
  if (!reportUid) {
    throw new Error('ID laporan evaluasi tidak valid');
  }
  if (!payload.items || payload.items.length === 0) {
    throw new Error('Daftar variabel penilaian tidak boleh kosong');
  }

  const totalScore = payload.items.reduce((acc, item) => acc + (Number(item.nilai_variable) || 0), 0);
  const averageScore = Number((totalScore / payload.items.length).toFixed(2));
  const finalScore = payload.nilai_total !== undefined ? Number(payload.nilai_total) : averageScore;

  // A. Ambil ID detail lama sebelum menyisipkan detail baru (zero-data-loss)
  const { data: oldDetails, error: oldDetailsError } = await supabase
    .from(config.detailTable)
    .select('uid')
    .eq('report_id', reportUid);

  if (oldDetailsError) throw oldDetailsError;
  const oldDetailUids = (oldDetails || []).map((d: { uid: string }) => d.uid).filter(Boolean);

  // B. Siapkan data pembaruan header tanpa menimpa kode_report, created_by, created_at, nilai_guest, catatan_auto
  const now = new Date();
  const headerUpdate: Record<string, unknown> = {
    tanggal_report: payload.tanggal_report || now.toISOString().split('T')[0],
    kode_outlet: payload.kode_outlet,
    kodekaryawan: payload.kodekaryawan,
    payrollperiode: payload.payrollperiode || null,
    total_pengurang: Number(payload.total_pengurang) || 0,
    nilai_total: finalScore,
    kesimpulan: payload.kesimpulan?.trim() || null,
    update_by: userId || null,
    update_at: now.toISOString(),
  };

  if (config.headerTable === 'hrd_report_kpi') {
    headerUpdate.departemen = config.departemen || null;
  }
  if (
    'nilai_guest' in payload &&
    payload.nilai_guest !== undefined &&
    Number.isFinite(Number(payload.nilai_guest))
  ) {
    headerUpdate.nilai_guest = Number(Number(payload.nilai_guest).toFixed(2));
  }
  if (config.headerTable === 'hrd_report_tr') {
    const trPayload = payload as CreateHrdReportTrPayload;
    if (trPayload.rekap_kehadiran !== undefined) {
      headerUpdate.rekap_kehadiran = trPayload.rekap_kehadiran?.trim() || null;
    }
    if (trPayload.total_treatment !== undefined) {
      headerUpdate.total_treatment = Math.max(0, Math.trunc(Number(trPayload.total_treatment) || 0));
    }
    if (trPayload.total_by_request !== undefined) {
      headerUpdate.total_by_request = Math.max(0, Math.trunc(Number(trPayload.total_by_request) || 0));
    }
  }

  // C. Sisipkan baris detail baru terlebih dahulu
  const detailRecords = payload.items.map((item) => ({
    report_id: reportUid,
    variable_id: item.variable_id,
    nama_variable: item.nama_variable,
    nama_kategori: item.nama_kategori,
    nilai_variable: Number.isFinite(Number(item.nilai_variable)) ? Number(item.nilai_variable) : 5,
    catatan_variable: item.catatan_variable?.trim() || null,
  }));

  const { data: insertedDetails, error: insertDetailError } = await supabase
    .from(config.detailTable)
    .insert(detailRecords)
    .select('uid');

  if (insertDetailError) throw insertDetailError;

  // D. Perbarui header; lakukan rollback detail baru jika update header gagal
  const { data: updatedHeader, error: headerError } = await supabase
    .from(config.headerTable)
    .update(headerUpdate)
    .eq('uid', reportUid)
    .select()
    .single();

  if (headerError) {
    const insertedUids = (insertedDetails || []).map((d: { uid: string }) => d.uid).filter(Boolean);
    if (insertedUids.length > 0) {
      try {
        await supabase.from(config.detailTable).delete().in('uid', insertedUids);
      } catch (rollbackErr) {
        console.warn('Rollback detail baru gagal:', rollbackErr);
      }
    }
    throw headerError;
  }

  // E. Hapus baris detail lama
  if (oldDetailUids.length > 0) {
    const { error: deleteOldError } = await supabase
      .from(config.detailTable)
      .delete()
      .in('uid', oldDetailUids);

    if (deleteOldError) throw deleteOldError;
  }

  // F. Bersihkan duplikat header historis lain pada periode yang sama (jika ada)
  const filteredExtraUids = Array.from(new Set(extraDuplicateUids)).filter(
    (uid) => uid && uid !== reportUid
  );
  if (filteredExtraUids.length > 0) {
    const { error: deleteDupError } = await supabase
      .from(config.headerTable)
      .delete()
      .in('uid', filteredExtraUids);

    if (deleteDupError) throw deleteDupError;
  }

  return updatedHeader as TResult;
}

const PAYROLL_PERIOD_CODE_REGEX = /(\d{10})$/;
const STRICT_PAYROLL_PERIOD_CODE_REGEX = /^\d{10}$/;

function extractPayrollPeriodCode(periodStr?: string | null): string | null {
  const cleaned = String(periodStr || '').trim();
  if (!cleaned) return null;
  const match = cleaned.match(PAYROLL_PERIOD_CODE_REGEX);
  return match ? match[1] : cleaned;
}

function comparePayrollPeriodCodesDesc(a: string, b: string): number {
  const aIsStrict = STRICT_PAYROLL_PERIOD_CODE_REGEX.test(a);
  const bIsStrict = STRICT_PAYROLL_PERIOD_CODE_REGEX.test(b);
  if (aIsStrict && bIsStrict) return b.localeCompare(a);
  if (aIsStrict) return -1;
  if (bIsStrict) return 1;
  return b.localeCompare(a);
}

async function fetchPayrollPeriodsFromTable(
  table: 'hrd_report_tr' | 'hrd_report_kpi',
  outletCode?: string
): Promise<string[]> {
  const PAGE_SIZE = 1000;
  const uniquePeriods = new Set<string>();
  let from = 0;

  while (true) {
    let query = supabase
      .from(table)
      .select('payrollperiode')
      .not('payrollperiode', 'is', null)
      .order('payrollperiode', { ascending: false })
      .order('uid', { ascending: false })
      .range(from, from + PAGE_SIZE - 1);

    if (outletCode && outletCode !== 'ALL') {
      query = query.eq('kode_outlet', outletCode);
    }

    const { data, error } = await query;
    if (error) {
      console.warn(`Error fetching payroll periods from ${table}:`, error);
      return Array.from(uniquePeriods).sort(comparePayrollPeriodCodesDesc);
    }

    const rows = data || [];
    for (const r of rows as Array<{ payrollperiode?: string | null }>) {
      const code = extractPayrollPeriodCode(r.payrollperiode);
      if (code) {
        uniquePeriods.add(code);
      }
    }

    if (rows.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }

  return Array.from(uniquePeriods).sort(comparePayrollPeriodCodesDesc);
}

interface EvaluationListFilters {
  outletCode?: string;
  payrollperiode?: string;
  kodekaryawan?: string;
  startDate?: string;
  endDate?: string;
  onlyAdmin?: boolean;
}

async function attachPrimaryPhotoFallbackToEvaluations<T>(rows: T[]): Promise<T[]> {
  if (!rows || rows.length === 0) return rows;

  const missingPrimaryCodes = Array.from(
    new Set(
      rows
        .map((item: any) =>
          item?.karyawan_info && !item.karyawan_info.foto_url
            ? item.karyawan_info.primary_kodekaryawan
            : null
        )
        .filter((code): code is string => Boolean(code))
    )
  );

  if (missingPrimaryCodes.length === 0) return rows;

  const { data: primaryRows, error } = await supabase
    .from('ot_hrd_karyawan_info')
    .select('kodekaryawan, foto_url')
    .in('kodekaryawan', missingPrimaryCodes);

  if (error || !primaryRows) return rows;

  const photoMap = new Map<string, string>();
  (primaryRows as any[]).forEach((p) => {
    if (p.foto_url) photoMap.set(p.kodekaryawan, p.foto_url);
  });

  if (photoMap.size === 0) return rows;

  return rows.map((item: any) => {
    const kInfo = item?.karyawan_info;
    if (kInfo && !kInfo.foto_url && kInfo.primary_kodekaryawan) {
      const fallbackUrl = photoMap.get(kInfo.primary_kodekaryawan);
      if (fallbackUrl) {
        return {
          ...item,
          karyawan_info: {
            ...kInfo,
            foto_url: fallbackUrl,
            primary_foto_url: fallbackUrl,
          },
        };
      }
    }
    return item;
  });
}

async function fetchEvaluationsListFromTable<T>(
  headerTable: 'hrd_report_tr' | 'hrd_report_kpi',
  detailTable: 'hrd_report_tr_detail' | 'hrd_report_kpi_detail',
  filters?: EvaluationListFilters
): Promise<T[]> {
  let query = supabase
    .from(headerTable)
    .select(`
      *,
      master_outlet:master_outlet(kode_outlet, name_outlet, city, alamat, no_telp),
      karyawan_info:ot_hrd_karyawan_info(kodekaryawan, namakaryawan, idkaryawan, departemen, active, foto_url, isadmin, primary_kodekaryawan),
      details:${detailTable}(*)
    `)
    .order('tanggal_report', { ascending: false })
    .order('created_at', { ascending: false });

  if (filters?.outletCode && filters.outletCode !== 'ALL') {
    query = query.eq('kode_outlet', filters.outletCode);
  }
  if (filters?.payrollperiode && filters.payrollperiode !== 'ALL') {
    const rawPeriod = filters.payrollperiode.trim();
    if (STRICT_PAYROLL_PERIOD_CODE_REGEX.test(rawPeriod)) {
      query = query.like('payrollperiode', `%${rawPeriod}`);
    } else {
      query = query.eq('payrollperiode', rawPeriod);
    }
  }
  if (filters?.kodekaryawan && filters.kodekaryawan !== 'ALL') {
    query = query.eq('kodekaryawan', filters.kodekaryawan);
  }
  if (filters?.startDate) {
    query = query.gte('tanggal_report', filters.startDate);
  }
  if (filters?.endDate) {
    query = query.lte('tanggal_report', filters.endDate);
  }

  const { data, error } = await query;
  if (error) throw error;
  if (!data || data.length === 0) return [];

  const filteredData = filters?.onlyAdmin
    ? data.filter((item: any) => String(item.karyawan_info?.isadmin || '').trim().toUpperCase() !== 'N')
    : data;

  if (filteredData.length === 0) return [];
  const withNames = await attachUserProfileNames(filteredData);
  return attachPrimaryPhotoFallbackToEvaluations(withNames) as Promise<T[]>;
}

async function fetchEvaluationDetailFromTable<T>(
  headerTable: 'hrd_report_tr' | 'hrd_report_kpi',
  detailTable: 'hrd_report_tr_detail' | 'hrd_report_kpi_detail',
  reportId: string
): Promise<T> {
  const { data, error } = await supabase
    .from(headerTable)
    .select(`
      *,
      master_outlet:master_outlet(kode_outlet, name_outlet, city, alamat, no_telp),
      karyawan_info:ot_hrd_karyawan_info(kodekaryawan, namakaryawan, idkaryawan, departemen, active, foto_url, isadmin, primary_kodekaryawan),
      details:${detailTable}(*)
    `)
    .eq('uid', reportId)
    .single();

  if (error) throw error;
  const enriched = await attachUserProfileNames([data]);
  const withPhoto = await attachPrimaryPhotoFallbackToEvaluations(enriched);
  return withPhoto[0] as T;
}

export const hrdEvaluationService = {
  // ==========================================
  // 1. CATEGORIES CRUD
  // ==========================================
  async getCategories(onlyActive: boolean = false): Promise<HrdReportTrCategory[]> {
    let query = supabase
      .from('hrd_report_tr_category')
      .select('*')
      .order('urutan', { ascending: true })
      .order('created_at', { ascending: true });

    if (onlyActive) {
      query = query.eq('active', true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []) as HrdReportTrCategory[];
  },

  async createCategory(
    nama_kategori: string,
    urutan: number = 0,
    userId?: string
  ): Promise<HrdReportTrCategory> {
    const { data, error } = await supabase
      .from('hrd_report_tr_category')
      .insert({
        nama_kategori: nama_kategori.trim(),
        urutan,
        active: true,
        created_by: userId || null,
        update_by: userId || null,
      })
      .select()
      .single();

    if (error) throw error;
    return data as HrdReportTrCategory;
  },

  async updateCategory(
    uid: string,
    payload: Partial<{ nama_kategori: string; urutan: number; active: boolean }>,
    userId?: string
  ): Promise<HrdReportTrCategory> {
    const { data, error } = await supabase
      .from('hrd_report_tr_category')
      .update({
        ...payload,
        update_by: userId || null,
        update_at: new Date().toISOString(),
      })
      .eq('uid', uid)
      .select()
      .single();

    if (error) throw error;
    return data as HrdReportTrCategory;
  },

  async deleteCategory(uid: string): Promise<void> {
    const { error } = await supabase
      .from('hrd_report_tr_category')
      .delete()
      .eq('uid', uid);

    if (error) throw error;
  },

  // ==========================================
  // 2. VARIABLES CRUD
  // ==========================================
  async getVariables(categoryId?: string, onlyActive: boolean = false): Promise<HrdReportTrVariable[]> {
    let query = supabase
      .from('hrd_report_tr_variable')
      .select(`
        *,
        category:hrd_report_tr_category(*)
      `)
      .order('urutan', { ascending: true })
      .order('created_at', { ascending: true });

    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }
    if (onlyActive) {
      query = query.eq('active', true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return attachUserProfileNames(data || []) as Promise<HrdReportTrVariable[]>;
  },

  async createVariable(
    categoryId: string,
    nama_variable: string,
    deskripsi?: string,
    urutan: number = 0,
    userId?: string
  ): Promise<HrdReportTrVariable> {
    const { data, error } = await supabase
      .from('hrd_report_tr_variable')
      .insert({
        category_id: categoryId,
        nama_variable: nama_variable.trim(),
        deskripsi: deskripsi?.trim() || null,
        urutan,
        active: true,
        created_by: userId || null,
        update_by: userId || null,
      })
      .select(`
        *,
        category:hrd_report_tr_category(*)
      `)
      .single();

    if (error) throw error;
    return data as HrdReportTrVariable;
  },

  async updateVariable(
    uid: string,
    payload: Partial<{ category_id: string; nama_variable: string; deskripsi: string | null; urutan: number; active: boolean }>,
    userId?: string
  ): Promise<HrdReportTrVariable> {
    const { data, error } = await supabase
      .from('hrd_report_tr_variable')
      .update({
        ...payload,
        update_by: userId || null,
        update_at: new Date().toISOString(),
      })
      .eq('uid', uid)
      .select(`
        *,
        category:hrd_report_tr_category(*)
      `)
      .single();

    if (error) throw error;
    return data as HrdReportTrVariable;
  },

  async deleteVariable(uid: string): Promise<void> {
    const { error } = await supabase
      .from('hrd_report_tr_variable')
      .delete()
      .eq('uid', uid);

    if (error) throw error;
  },

  // ==========================================
  // 2B. KPI VARIABLES & NON-TR/TB DEPARTMENTS
  // ==========================================
  async getKpiDepartments(): Promise<string[]> {
    const pageSize = 1000;
    const deptMap = new Map<string, string>();
    let from = 0;

    while (true) {
      const { data, error } = await supabase
        .from('ot_hrd_karyawan_info')
        .select('departemen')
        .not('departemen', 'is', null)
        .range(from, from + pageSize - 1);

      if (error) throw error;

      const rows = data || [];
      rows.forEach((row: { departemen: string | null }) => {
        const clean = (row.departemen || '').trim();
        const upper = clean.toUpperCase();
        if (clean && upper !== 'TR' && upper !== 'TB' && !deptMap.has(upper)) {
          deptMap.set(upper, clean);
        }
      });

      if (rows.length < pageSize) break;
      from += pageSize;
    }

    return Array.from(deptMap.values()).sort((a, b) => a.localeCompare(b));
  },

  async getKpiVariables(
    categoryId?: string,
    departemen?: string,
    onlyActive: boolean = false
  ): Promise<HrdKpiVariable[]> {
    let query = supabase
      .from('hrd_kpi_variable')
      .select(`
        *,
        category:hrd_report_tr_category(*)
      `)
      .order('departemen', { ascending: true })
      .order('urutan', { ascending: true })
      .order('created_at', { ascending: true });

    if (categoryId && categoryId !== 'ALL') {
      query = query.eq('category_id', categoryId);
    }
    if (departemen && departemen !== 'ALL') {
      query = query.eq('departemen', departemen);
    }
    if (onlyActive) {
      query = query.eq('active', true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return attachUserProfileNames(data || []) as Promise<HrdKpiVariable[]>;
  },

  async createKpiVariable(
    payload: {
      category_id: string;
      departemen: string;
      nama_variable: string;
      deskripsi?: string;
      urutan?: number;
      active?: boolean;
    },
    userId?: string
  ): Promise<HrdKpiVariable> {
    const { data, error } = await supabase
      .from('hrd_kpi_variable')
      .insert({
        category_id: payload.category_id,
        departemen: payload.departemen.trim(),
        nama_variable: payload.nama_variable.trim(),
        deskripsi: payload.deskripsi?.trim() || null,
        urutan: payload.urutan || 0,
        active: payload.active !== undefined ? payload.active : true,
        created_by: userId || null,
        update_by: userId || null,
      })
      .select(`
        *,
        category:hrd_report_tr_category(*)
      `)
      .single();

    if (error) throw error;
    return data as HrdKpiVariable;
  },

  async updateKpiVariable(
    uid: string,
    payload: Partial<{
      category_id: string;
      departemen: string;
      nama_variable: string;
      deskripsi: string | null;
      urutan: number;
      active: boolean;
    }>,
    userId?: string
  ): Promise<HrdKpiVariable> {
    const { data, error } = await supabase
      .from('hrd_kpi_variable')
      .update({
        ...payload,
        update_by: userId || null,
        update_at: new Date().toISOString(),
      })
      .eq('uid', uid)
      .select(`
        *,
        category:hrd_report_tr_category(*)
      `)
      .single();

    if (error) throw error;
    return data as HrdKpiVariable;
  },

  async deleteKpiVariable(uid: string): Promise<void> {
    const { error } = await supabase
      .from('hrd_kpi_variable')
      .delete()
      .eq('uid', uid);

    if (error) throw error;
  },

  // ==========================================
  // 3. EMPLOYEE & THERAPIST LOOKUP
  // ==========================================
  async getTherapists(outletCode?: string): Promise<HrdEmployeeSimple[]> {
    let query = supabase
      .from('ot_hrd_karyawan_info')
      .select('kodekaryawan, idkaryawan, namakaryawan, kode_outlet, departemen, active, foto_url, isadmin, primary_kodekaryawan')
      .in('departemen', ['TR', 'TB'])
      .eq('active', 'Y')
      .order('namakaryawan', { ascending: true });

    if (outletCode && outletCode !== 'ALL') {
      query = query.eq('kode_outlet', outletCode);
    }

    const { data, error } = await query;
    if (error) throw error;
    return enrichTherapistsDualLinks((data || []) as HrdEmployeeSimple[]);
  },

  async getKpiEmployees(outletCode?: string, onlyAdmin: boolean = false): Promise<HrdEmployeeSimple[]> {
    let query = supabase
      .from('ot_hrd_karyawan_info')
      .select('kodekaryawan, idkaryawan, namakaryawan, kode_outlet, departemen, active, foto_url, isadmin')
      .eq('active', 'Y')
      .not('departemen', 'is', null)
      .neq('departemen', 'TR')
      .neq('departemen', 'TB')
      .order('namakaryawan', { ascending: true });

    if (outletCode && outletCode !== 'ALL') {
      query = query.eq('kode_outlet', outletCode);
    }
    if (onlyAdmin) {
      query = query.or('isadmin.neq.N,isadmin.is.null');
    }

    const { data, error } = await query;
    if (error) throw error;

    return ((data || []) as HrdEmployeeSimple[]).filter((emp) => {
      const dept = (emp.departemen || '').trim().toUpperCase();
      if (dept === '' || dept === 'TR' || dept === 'TB') return false;
      if (onlyAdmin && String(emp.isadmin || '').trim().toUpperCase() === 'N') return false;
      return true;
    });
  },

  // ==========================================
  // 4. 3 RECENT EVALUATIONS
  // ==========================================
  async getRecentEvaluations(kodekaryawan: string, limit: number = 3): Promise<HrdReportTr[]> {
    return fetchRecentEvaluationsFromTable<HrdReportTr>('hrd_report_tr', kodekaryawan, limit);
  },

  async getRecentKpiEvaluations(kodekaryawan: string, limit: number = 3): Promise<HrdReportKpi[]> {
    return fetchRecentEvaluationsFromTable<HrdReportKpi>('hrd_report_kpi', kodekaryawan, limit);
  },

  // ==========================================
  // 5. CREATE & UPDATE EVALUATION
  // ==========================================
  async findExistingEvaluationsByPeriod(
    kodekaryawan: string,
    payrollperiode: string
  ): Promise<HrdReportTr[]> {
    const cleanKode = (kodekaryawan || '').trim();
    const cleanPeriod = (payrollperiode || '').trim();
    if (!cleanKode || !cleanPeriod) return [];

    const periodCode = extractPayrollPeriodCode(cleanPeriod);

    let query = supabase
      .from('hrd_report_tr')
      .select(
        'uid, kode_report, tanggal_report, kode_outlet, kodekaryawan, payrollperiode, total_pengurang, nilai_total, kesimpulan, nilai_guest, rekap_kehadiran, total_treatment, total_by_request, catatan_auto, created_by, created_at, update_by, update_at'
      )
      .eq('kodekaryawan', cleanKode);

    if (periodCode && STRICT_PAYROLL_PERIOD_CODE_REGEX.test(periodCode)) {
      query = query.like('payrollperiode', `%${periodCode}`);
    } else {
      query = query.eq('payrollperiode', cleanPeriod);
    }

    const { data, error } = await query
      .order('update_at', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) throw error;
    return attachUserProfileNames((data || []) as HrdReportTr[]);
  },

  async createEvaluation(payload: CreateHrdReportTrPayload, userId?: string): Promise<HrdReportTr> {
    return createEvaluationInTables<HrdReportTr>(
      {
        headerTable: 'hrd_report_tr',
        detailTable: 'hrd_report_tr_detail',
        docPrefix: 'EV-TR',
      },
      payload,
      userId
    );
  },

  async updateEvaluation(
    reportUid: string,
    payload: CreateHrdReportTrPayload,
    userId?: string,
    extraDuplicateUids: string[] = []
  ): Promise<HrdReportTr> {
    return updateEvaluationInTables<HrdReportTr>(
      {
        headerTable: 'hrd_report_tr',
        detailTable: 'hrd_report_tr_detail',
      },
      reportUid,
      payload,
      userId,
      extraDuplicateUids
    );
  },

  async createKpiEvaluation(payload: CreateHrdReportKpiPayload, userId?: string): Promise<HrdReportKpi> {
    return createEvaluationInTables<HrdReportKpi>(
      {
        headerTable: 'hrd_report_kpi',
        detailTable: 'hrd_report_kpi_detail',
        docPrefix: 'EV-KPI',
        departemen: payload.departemen || null,
      },
      payload,
      userId
    );
  },

  // ==========================================
  // 6. GET EVALUATIONS LIST & PERIODS (REPORT VIEW)
  // ==========================================
  async getPayrollPeriods(outletCode?: string): Promise<string[]> {
    return fetchPayrollPeriodsFromTable('hrd_report_tr', outletCode);
  },

  async getKpiPayrollPeriods(outletCode?: string): Promise<string[]> {
    return fetchPayrollPeriodsFromTable('hrd_report_kpi', outletCode);
  },

  async getEvaluationsList(filters?: {
    outletCode?: string;
    payrollperiode?: string;
    kodekaryawan?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<HrdReportTr[]> {
    return fetchEvaluationsListFromTable<HrdReportTr>(
      'hrd_report_tr',
      'hrd_report_tr_detail',
      filters
    );
  },

  async getKpiEvaluationsList(filters?: {
    outletCode?: string;
    payrollperiode?: string;
    kodekaryawan?: string;
    startDate?: string;
    endDate?: string;
    onlyAdmin?: boolean;
  }): Promise<HrdReportKpi[]> {
    return fetchEvaluationsListFromTable<HrdReportKpi>(
      'hrd_report_kpi',
      'hrd_report_kpi_detail',
      filters
    );
  },

  async getEvaluationDetail(reportId: string): Promise<HrdReportTr> {
    return fetchEvaluationDetailFromTable<HrdReportTr>(
      'hrd_report_tr',
      'hrd_report_tr_detail',
      reportId
    );
  },

  async getKpiEvaluationDetail(reportId: string): Promise<HrdReportKpi> {
    return fetchEvaluationDetailFromTable<HrdReportKpi>(
      'hrd_report_kpi',
      'hrd_report_kpi_detail',
      reportId
    );
  },

  // ==========================================
  // 7. PAYROLL & FAULTS INTEGRATION FOR EVALUATION
  // ==========================================
  extractPayrollPeriodCode(periodStr?: string | null): string | null {
    return extractPayrollPeriodCode(periodStr);
  },

  formatPayrollPeriodLabel(periodStr?: string | null): string {
    if (!periodStr || periodStr === 'ALL') return 'SEMUA PERIODE PAYROLL';
    const code = extractPayrollPeriodCode(periodStr) || periodStr.trim();
    const parsed = this.parsePayrollPeriod(code);
    if (!parsed) return code;
    return `${parsed.startDate} s/d ${parsed.endDate} (${code})`;
  },

  parsePayrollPeriod(periodStr: string): { startDate: string; endDate: string } | null {
    if (!periodStr) return null;
    const match = periodStr.match(/(\d{4})(\d{2})(\d{2})(\d{2})$/);
    if (!match) return null;

    const year = parseInt(match[1], 10);
    const startMonth = parseInt(match[2], 10);
    const startDay = parseInt(match[3], 10);
    const endDay = parseInt(match[4], 10);

    const startMonthStr = String(startMonth).padStart(2, '0');
    const startDayStr = String(startDay).padStart(2, '0');
    const startDate = `${year}-${startMonthStr}-${startDayStr}`;

    let endYear = year;
    let endMonth = startMonth;
    if (startDay > endDay) {
      endMonth = startMonth + 1;
      if (endMonth > 12) {
        endMonth = 1;
        endYear = year + 1;
      }
    }

    const endMonthStr = String(endMonth).padStart(2, '0');
    const endDayStr = String(endDay).padStart(2, '0');
    const endDate = `${endYear}-${endMonthStr}-${endDayStr}`;

    return { startDate, endDate };
  },

  async getTherapistPayrolls(kodekaryawan: string, limit: number = 5): Promise<HrdPayrollDetailItem[]> {
    if (!kodekaryawan) return [];

    // Over-fetch slightly and deduplicate by payrollperiode (keeping latest revision)
    const fetchLimit = Math.max(limit * 3, 15);
    const { data, error } = await supabase
      .from('ot_hrd_karyawan_payroll_details')
      .select('id, payrollperiode, kode_outlet, kodekaryawan, payroll_data, local_autonum, updated_at')
      .eq('kodekaryawan', kodekaryawan)
      .order('payrollperiode', { ascending: false })
      .order('local_autonum', { ascending: false, nullsFirst: false })
      .order('updated_at', { ascending: false, nullsFirst: false })
      .limit(fetchLimit);

    if (error) {
      console.warn('Error fetching therapist payroll details:', error);
      return [];
    }

    const seenPeriods = new Set<string>();
    const uniqueRows: any[] = [];
    for (const row of data || []) {
      const periodKey = String(row.payrollperiode || '').trim();
      if (!periodKey || seenPeriods.has(periodKey)) continue;
      seenPeriods.add(periodKey);
      uniqueRows.push(row);
      if (uniqueRows.length >= limit) break;
    }

    return uniqueRows.map((row: any) => {
      const dates = this.parsePayrollPeriod(row.payrollperiode);
      const pd = row.payroll_data || {};
      const attendance: HrdPayrollAttendance = {
        halpa: Number(pd.halpa) || 0,
        hcuti: Number(pd.hcuti) || 0,
        hlate1: Number(pd.hlate1) || 0,
        hlate2: Number(pd.hlate2) || 0,
        hsakit: Number(pd.hsakit) || 0,
        hunder: Number(pd.hunder) || 0,
        hitidakabsen: Number(pd.hitidakabsen) || 0,
        hitidakmasuk: Number(pd.hitidakmasuk) || 0,
      };

      return {
        id: row.id,
        payrollperiode: row.payrollperiode,
        kode_outlet: row.kode_outlet,
        kodekaryawan: row.kodekaryawan,
        payroll_data: pd,
        attendance,
        startDate: dates?.startDate,
        endDate: dates?.endDate,
      };
    });
  },

  async getOutletPayrollPeriods(
    outletCode: string,
    limit: number = 5
  ): Promise<HrdOutletPayrollPeriodOption[]> {
    const cleanOutlet = String(outletCode || '').trim();
    if (!cleanOutlet || cleanOutlet === 'ALL' || limit <= 0) return [];

    const PAGE_SIZE = 1000;
    const collectPeriods = async (useOutletPrefix: boolean): Promise<Map<string, string>> => {
      const periodMap = new Map<string, string>();
      let from = 0;

      while (true) {
        let query = supabase
          .from('ot_hrd_karyawan_payroll_details')
          .select('payrollperiode')
          .eq('kode_outlet', cleanOutlet)
          .order('payrollperiode', { ascending: false })
          .order('id', { ascending: false })
          .range(from, from + PAGE_SIZE - 1);

        if (useOutletPrefix) {
          query = query.like('payrollperiode', `PYZ.${cleanOutlet}.%`);
        } else {
          query = query.not('payrollperiode', 'is', null);
        }

        const { data, error } = await query;
        if (error) {
          console.warn(
            `Error fetching outlet payroll periods for ${cleanOutlet} (prefix=${useOutletPrefix}):`,
            error
          );
          break;
        }

        const rows = (data || []) as Array<{ payrollperiode?: string | null }>;
        for (const row of rows) {
          const rawPeriod = String(row.payrollperiode || '').trim();
          if (!rawPeriod) continue;
          const periodCode = extractPayrollPeriodCode(rawPeriod);
          if (!periodCode) continue;
          if (!periodMap.has(periodCode)) {
            periodMap.set(periodCode, rawPeriod);
          }
        }

        if ((useOutletPrefix && periodMap.size >= limit) || rows.length < PAGE_SIZE) break;
        from += PAGE_SIZE;
      }

      return periodMap;
    };

    // Primary path: prefer branch's own PYZ.<outlet>. prefix to avoid transfer prefixes
    let periodMap = await collectPeriods(true);
    // Fallback path: if outlet uses a non-standard prefix
    if (periodMap.size === 0) {
      periodMap = await collectPeriods(false);
    }

    return Array.from(periodMap.entries())
      .sort((a, b) => comparePayrollPeriodCodesDesc(a[0], b[0]))
      .slice(0, limit)
      .map(([periodCode, payrollperiode]) => {
        const dates = this.parsePayrollPeriod(payrollperiode);
        return {
          payrollperiode,
          periodCode,
          startDate: dates?.startDate,
          endDate: dates?.endDate,
        };
      });
  },

  async getEmployeePayrollByPeriod(
    kodekaryawan: string,
    payrollperiode: string
  ): Promise<HrdPayrollDetailItem | null> {
    const cleanKode = String(kodekaryawan || '').trim();
    const cleanPeriod = String(payrollperiode || '').trim();
    if (!cleanKode || !cleanPeriod) return null;

    const periodCode = extractPayrollPeriodCode(cleanPeriod);

    let query = supabase
      .from('ot_hrd_karyawan_payroll_details')
      .select('id, payrollperiode, kode_outlet, kodekaryawan, payroll_data, local_autonum, updated_at')
      .eq('kodekaryawan', cleanKode);

    if (periodCode && STRICT_PAYROLL_PERIOD_CODE_REGEX.test(periodCode)) {
      query = query.like('payrollperiode', `%${periodCode}`);
    } else {
      query = query.eq('payrollperiode', cleanPeriod);
    }

    const { data, error } = await query
      .order('local_autonum', { ascending: false, nullsFirst: false })
      .order('updated_at', { ascending: false, nullsFirst: false })
      .limit(1);

    if (error) {
      console.warn('Error fetching employee payroll detail for period:', error);
      return null;
    }

    const row: any = data && data.length > 0 ? data[0] : null;
    if (!row) return null;

    const dates = this.parsePayrollPeriod(row.payrollperiode);
    const pd = row.payroll_data || {};
    const attendance: HrdPayrollAttendance = {
      halpa: Number(pd.halpa) || 0,
      hcuti: Number(pd.hcuti) || 0,
      hlate1: Number(pd.hlate1) || 0,
      hlate2: Number(pd.hlate2) || 0,
      hsakit: Number(pd.hsakit) || 0,
      hunder: Number(pd.hunder) || 0,
      hitidakabsen: Number(pd.hitidakabsen) || 0,
      hitidakmasuk: Number(pd.hitidakmasuk) || 0,
    };

    return {
      id: row.id,
      payrollperiode: row.payrollperiode,
      kode_outlet: row.kode_outlet,
      kodekaryawan: row.kodekaryawan,
      payroll_data: pd,
      attendance,
      startDate: dates?.startDate,
      endDate: dates?.endDate,
    };
  },

  async getTherapistFaultsByDateRange(
    kodekaryawan: string,
    startDate: string,
    endDate: string
  ): Promise<HrdTrFault[]> {
    return fetchFaultsByDateRangeFromTable<HrdTrFault>('hrd_tr_faults', kodekaryawan, startDate, endDate);
  },

  async getTherapistTreatmentSummaryByDateRange(
    kodekaryawan: string,
    startDate: string,
    endDate: string
  ): Promise<HrdTherapistTreatmentSummary> {
    const cleanKode = (kodekaryawan || '').trim();
    if (!cleanKode || !startDate || !endDate) {
      return { totalTreatment: 0, totalByRequest: 0 };
    }

    const completedStatuses = ['PAID', 'CHECKOUT', 'FINISHED'];

    const [totalRes, requestRes] = await Promise.all([
      supabase
        .from('ot_pos_trans_master')
        .select('trans_id', { count: 'exact', head: true })
        .eq('kodekaryawan', cleanKode)
        .gte('tanggal', startDate)
        .lte('tanggal', endDate)
        .in('status_trans', completedStatuses)
        .gt('subtotal', 0),
      supabase
        .from('ot_pos_trans_master')
        .select('trans_id', { count: 'exact', head: true })
        .eq('kodekaryawan', cleanKode)
        .gte('tanggal', startDate)
        .lte('tanggal', endDate)
        .in('status_trans', completedStatuses)
        .gt('subtotal', 0)
        .ilike('byrequest', 'Y'),
    ]);

    if (totalRes.error) {
      console.warn('Error fetching therapist total treatment:', totalRes.error);
      throw totalRes.error;
    }
    if (requestRes.error) {
      console.warn('Error fetching therapist byrequest count:', requestRes.error);
      throw requestRes.error;
    }

    return {
      totalTreatment: totalRes.count ?? 0,
      totalByRequest: requestRes.count ?? 0,
    };
  },

  async getTherapistGuestRatingSummaryByDateRange(
    kodekaryawan: string,
    startDate: string,
    endDate: string
  ): Promise<HrdTherapistGuestRatingSummary> {
    const cleanKode = (kodekaryawan || '').trim();
    if (!cleanKode || !startDate || !endDate) {
      return {
        ratedCount: 0,
        averageScore10: 0,
        averageStar5: 0,
        badRatingCount: 0,
        items: [],
      };
    }

    const pageSize = 1000;
    const rawRows: any[] = [];
    let from = 0;

    while (true) {
      const { data, error } = await supabase
        .from('web_guest_rating_submissions')
        .select('uid, trans_id, tanggal, tr_rate, tr_tags, tr_notes, is_bad_rating, submitted_at')
        .eq('kodekaryawan', cleanKode)
        .gte('tanggal', startDate)
        .lte('tanggal', endDate)
        .order('tanggal', { ascending: false })
        .order('submitted_at', { ascending: false })
        .range(from, from + pageSize - 1);

      if (error) {
        console.warn('Error fetching therapist guest ratings:', error);
        throw error;
      }

      const batch = data || [];
      rawRows.push(...batch);
      if (batch.length < pageSize) break;
      from += pageSize;
    }

    const seenKeys = new Set<string>();
    const items: HrdTherapistGuestRatingItem[] = [];
    let sumRaw = 0;
    let sumScaled = 0;

    for (const row of rawRows) {
      const rawRate = Number(row.tr_rate);
      if (!Number.isFinite(rawRate) || rawRate <= 0) continue;

      const cleanTransId = row.trans_id ? String(row.trans_id).trim() : '';
      const dedupKey = cleanTransId || String(row.uid);
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);

      const scaledRate = Number((rawRate * 2).toFixed(2));
      sumRaw += rawRate;
      sumScaled += scaledRate;

      items.push({
        uid: String(row.uid),
        trans_id: cleanTransId || null,
        tanggal: row.tanggal || null,
        tr_rate: rawRate,
        scaled_rate: scaledRate,
        tr_tags: Array.isArray(row.tr_tags) ? row.tr_tags : [],
        tr_notes: row.tr_notes || null,
        is_bad_rating: Boolean(row.is_bad_rating) || rawRate < 3,
      });
    }

    const ratedCount = items.length;
    const averageScore10 = ratedCount > 0 ? Number((sumScaled / ratedCount).toFixed(2)) : 0;
    const averageStar5 = ratedCount > 0 ? Number((sumRaw / ratedCount).toFixed(2)) : 0;
    const badRatingCount = items.filter((it) => it.tr_rate < 3).length;

    return {
      ratedCount,
      averageScore10,
      averageStar5,
      badRatingCount,
      items,
    };
  },

  async getEmployeeKpiFaultsByDateRange(
    kodekaryawan: string,
    startDate: string,
    endDate: string
  ): Promise<HrdKpiFault[]> {
    return fetchFaultsByDateRangeFromTable<HrdKpiFault>('hrd_kpi_faults', kodekaryawan, startDate, endDate);
  },
};


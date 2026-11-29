import { supabase } from '@/lib/supabase';
import {
  HrdEmployeeSimple,
  HrdKaryawanInfo,
  HrdLinkedAliasSummary,
  KaryawanListParams,
  KaryawanListResponse,
} from '@/types/hrd';

const EMPLOYEE_BUCKET = 'employee-photos';

/**
 * Compresses an image file client-side to ensure fast uploads and low bandwidth.
 * Scales down to max 1000px dimension and converts to JPEG at 0.82 quality.
 */
async function compressEmployeeImage(file: File): Promise<File> {
  // If already very small (< 200KB) and JPEG/WEBP, return as is
  if (file.size <= 200 * 1024 && (file.type === 'image/jpeg' || file.type === 'image/webp')) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1000;
      let { width, height } = img;

      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^/.]+$/, '') || 'employee';
          const compressedFile = new File([blob], `${baseName}.jpg`, {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
          resolve(compressedFile);
        },
        'image/jpeg',
        0.82
      );
    };

    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };

    img.src = objectUrl;
  });
}

export async function enrichTherapistsDualLinks(
  rows: HrdEmployeeSimple[]
): Promise<HrdEmployeeSimple[]> {
  if (!rows || rows.length === 0) return [];

  const byCode = new Map<string, HrdEmployeeSimple>();
  rows.forEach((r) => byCode.set(r.kodekaryawan, r));

  const missingPrimaryCodes = Array.from(
    new Set(
      rows
        .map((r) => r.primary_kodekaryawan)
        .filter((code): code is string => Boolean(code && !byCode.has(code)))
    )
  );

  if (missingPrimaryCodes.length > 0) {
    const { data: extraRows, error: extraErr } = await supabase
      .from('ot_hrd_karyawan_info')
      .select(
        'kodekaryawan, idkaryawan, namakaryawan, kode_outlet, departemen, active, foto_url, isadmin, primary_kodekaryawan'
      )
      .in('kodekaryawan', missingPrimaryCodes);

    if (!extraErr && extraRows) {
      (extraRows as HrdEmployeeSimple[]).forEach((er) => byCode.set(er.kodekaryawan, er));
    }
  }

  const aliasesByPrimary = new Map<string, HrdLinkedAliasSummary[]>();
  rows.forEach((r) => {
    if (r.primary_kodekaryawan) {
      const list = aliasesByPrimary.get(r.primary_kodekaryawan) || [];
      list.push({
        kodekaryawan: r.kodekaryawan,
        idkaryawan: r.idkaryawan,
        namakaryawan: r.namakaryawan,
        departemen: r.departemen,
      });
      aliasesByPrimary.set(r.primary_kodekaryawan, list);
    }
  });

  return rows.map((r) => {
    const primaryObj = r.primary_kodekaryawan ? byCode.get(r.primary_kodekaryawan) : undefined;
    const aliases = aliasesByPrimary.get(r.kodekaryawan);
    return {
      ...r,
      primary_namakaryawan: primaryObj?.namakaryawan || null,
      primary_departemen: primaryObj?.departemen || null,
      primary_foto_url: primaryObj?.foto_url || null,
      linked_aliases: aliases && aliases.length > 0 ? aliases : undefined,
    };
  });
}

export const karyawanService = {
  /**
   * Mengambil daftar karyawan dengan server-side pagination, filter status aktif, outlet, dan pencarian nama.
   */
  async getKaryawanList(params: KaryawanListParams): Promise<KaryawanListResponse> {
    const { page = 1, pageSize = 25, kode_outlet, activeStatus = 'Y', search } = params;

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from('ot_hrd_karyawan_info')
      .select('*, master_outlet(kode_outlet, name_outlet)', { count: 'exact' });

    // Filter outlet jika diberikan dan bukan 'ALL'
    if (kode_outlet && kode_outlet !== 'ALL') {
      query = query.eq('kode_outlet', kode_outlet);
    }

    // Filter status aktif: default 'Y', bisa 'N' atau 'ALL'
    if (activeStatus && activeStatus !== 'ALL') {
      query = query.eq('active', activeStatus);
    }

    // Pencarian nama karyawan (case-insensitive LIKE)
    if (search && search.trim() !== '') {
      query = query.ilike('namakaryawan', `%${search.trim()}%`);
    }

    // Urutan: status 'Y' lebih dulu, lalu nama karyawan urut alfabetis
    query = query
      .order('active', { ascending: false })
      .order('namakaryawan', { ascending: true })
      .range(from, to);

    const { data, count, error } = await query;

    if (error) {
      console.error('Error fetching karyawan list:', error);
      throw error;
    }

    const rows = (data || []) as HrdKaryawanInfo[];
    let enrichedRows = rows;

    if (rows.length > 0) {
      const pageCodes = Array.from(new Set(rows.map((r) => r.kodekaryawan).filter(Boolean)));
      const primaryCodes = Array.from(
        new Set(
          rows
            .map((r) => r.primary_kodekaryawan)
            .filter((code): code is string => Boolean(code && code.trim()))
        )
      );

      const [parentsRes, aliasesRes] = await Promise.all([
        primaryCodes.length > 0
          ? supabase
              .from('ot_hrd_karyawan_info')
              .select('kodekaryawan, idkaryawan, namakaryawan, departemen, foto_url')
              .in('kodekaryawan', primaryCodes)
          : Promise.resolve({ data: [], error: null }),
        pageCodes.length > 0
          ? supabase
              .from('ot_hrd_karyawan_info')
              .select('kodekaryawan, idkaryawan, namakaryawan, departemen, primary_kodekaryawan')
              .in('primary_kodekaryawan', pageCodes)
          : Promise.resolve({ data: [], error: null }),
      ]);

      const parentMap = new Map<
        string,
        {
          kodekaryawan: string;
          idkaryawan?: string | null;
          namakaryawan?: string | null;
          departemen?: string | null;
          foto_url?: string | null;
        }
      >();
      if (!parentsRes.error && parentsRes.data) {
        (parentsRes.data as any[]).forEach((p) => {
          parentMap.set(p.kodekaryawan, p);
        });
      }

      const aliasMap = new Map<string, HrdLinkedAliasSummary[]>();
      if (!aliasesRes.error && aliasesRes.data) {
        (aliasesRes.data as any[]).forEach((a) => {
          const key = a.primary_kodekaryawan;
          if (!key) return;
          const list = aliasMap.get(key) || [];
          list.push({
            kodekaryawan: a.kodekaryawan,
            idkaryawan: a.idkaryawan,
            namakaryawan: a.namakaryawan,
            departemen: a.departemen,
          });
          aliasMap.set(key, list);
        });
      }

      enrichedRows = rows.map((emp) => {
        const pInfo = emp.primary_kodekaryawan
          ? parentMap.get(emp.primary_kodekaryawan) || null
          : null;
        const aliases = aliasMap.get(emp.kodekaryawan) || [];
        return {
          ...emp,
          primary_info: pInfo,
          linked_aliases: aliases,
          effective_foto_url: emp.foto_url || pInfo?.foto_url || null,
        };
      });
    }

    const totalCount = count || 0;
    const totalPages = Math.ceil(totalCount / pageSize) || 1;

    return {
      data: enrichedRows,
      count: totalCount,
      page,
      pageSize,
      totalPages,
    };
  },

  /**
   * Mengambil daftar kandidat ID Utama pada outlet yang sama dengan departemen berlawanan (TB <-> TR).
   */
  async getPrimaryLinkCandidates(emp: HrdKaryawanInfo): Promise<HrdKaryawanInfo[]> {
    const dept = (emp.departemen || '').trim().toUpperCase();
    if (dept !== 'TB' && dept !== 'TR') return [];

    const oppositeDept = dept === 'TB' ? 'TR' : 'TB';

    const [candidatesRes, existingAliasesRes] = await Promise.all([
      supabase
        .from('ot_hrd_karyawan_info')
        .select('*')
        .eq('kode_outlet', emp.kode_outlet)
        .eq('departemen', oppositeDept)
        .is('primary_kodekaryawan', null)
        .neq('kodekaryawan', emp.kodekaryawan)
        .order('active', { ascending: false })
        .order('namakaryawan', { ascending: true }),
      supabase
        .from('ot_hrd_karyawan_info')
        .select('kodekaryawan, departemen, primary_kodekaryawan')
        .eq('kode_outlet', emp.kode_outlet)
        .not('primary_kodekaryawan', 'is', null),
    ]);

    if (candidatesRes.error) {
      throw candidatesRes.error;
    }

    const busyPrimaries = new Set<string>();
    if (!existingAliasesRes.error && existingAliasesRes.data) {
      (existingAliasesRes.data as any[]).forEach((row) => {
        const aliasDept = (row.departemen || '').trim().toUpperCase();
        if (
          row.primary_kodekaryawan &&
          row.kodekaryawan !== emp.kodekaryawan &&
          aliasDept === dept
        ) {
          busyPrimaries.add(row.primary_kodekaryawan);
        }
      });
    }

    return ((candidatesRes.data || []) as HrdKaryawanInfo[]).filter(
      (cand) => !busyPrimaries.has(cand.kodekaryawan)
    );
  },

  /**
   * Menautkan atau melepas tautan ID Utama (primary_kodekaryawan) via RPC tervalidasi RBAC.
   */
  async setPrimaryLink(
    secondaryKodekaryawan: string,
    primaryKodekaryawan: string | null
  ): Promise<void> {
    const { error } = await supabase.rpc('set_karyawan_primary_link', {
      p_secondary_kodekaryawan: secondaryKodekaryawan,
      p_primary_kodekaryawan: primaryKodekaryawan,
    });

    if (error) {
      throw new Error(error.message || 'Gagal memperbarui tautan dual kompetensi.');
    }
  },

  /**
   * Mengubah status aktif ('Y' atau 'N') untuk satu karyawan berdasarkan ID.
   */
  async updateKaryawanStatus(id: string, active: 'Y' | 'N'): Promise<void> {
    const { error } = await supabase
      .from('ot_hrd_karyawan_info')
      .update({
        active,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) {
      console.error('Error updating karyawan status:', error);
      throw error;
    }
  },

  /**
   * Mengunggah foto resmi karyawan ke Supabase Storage dan memperbarui kolom `foto_url`.
   */
  async uploadEmployeePhoto(
    file: File,
    kode_outlet: string,
    kodekaryawan: string,
    id: string
  ): Promise<string> {
    const compressed = await compressEmployeeImage(file);

    const safeOutlet = (kode_outlet || 'general').replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeKdk = (kodekaryawan || 'emp').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filePath = `${safeOutlet}/${safeKdk}_${Date.now()}.jpg`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from(EMPLOYEE_BUCKET)
      .upload(filePath, compressed, {
        cacheControl: '3600',
        upsert: true,
        contentType: 'image/jpeg',
      });

    if (uploadError) {
      console.error('Error uploading employee photo:', uploadError);
      throw new Error(`Gagal mengunggah foto karyawan: ${uploadError.message}`);
    }

    // Dapatkan URL publik
    const { data: publicData } = supabase.storage
      .from(EMPLOYEE_BUCKET)
      .getPublicUrl(filePath);

    const fotoUrl = publicData.publicUrl;

    // Simpan ke database
    const { error: updateError } = await supabase
      .from('ot_hrd_karyawan_info')
      .update({
        foto_url: fotoUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (updateError) {
      console.error('Error saving foto_url to ot_hrd_karyawan_info:', updateError);
      throw new Error(`Gagal menyimpan URL foto ke database: ${updateError.message}`);
    }

    return fotoUrl;
  },

  /**
   * Menghapus foto karyawan dari database (mengosongkan foto_url).
   */
  async removeEmployeePhoto(id: string): Promise<void> {
    const { error } = await supabase
      .from('ot_hrd_karyawan_info')
      .update({
        foto_url: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) {
      console.error('Error removing foto_url:', error);
      throw error;
    }
  },
};


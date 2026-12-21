import { useState, useEffect, useMemo, useCallback } from 'react';
import { DashboardLayout } from '@/components/layout/Sidebar';
import { useAuthUser } from '@/hooks/useAuth';
import { hrdEvaluationService } from '@/services/hrdEvaluationService';
import { supabase } from '@/lib/supabase';
import { MasterOutlet } from '@/types/database';
import { HrdReportTr, HrdReportTrDetail, HrdTrFault } from '@/types/hrd';
import {
  printReportA4,
  printTherapistEvaluationA4,
} from '@/utils/reportPrintUtils';
import {
  Trophy,
  TrendingDown,
  Award,
  Activity,
  HeartHandshake,
  Star,
  Building2,
  Calendar,
  Search,
  RefreshCw,
  Printer,
  Eye,
  CheckCircle2,
  AlertCircle,
  Clock,
  Info,
  X,
  Users,
  Sparkles,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

type RankingMode = 'best' | 'worst';
type PerformanceView = 'performance' | 'treatment' | 'request' | 'guest_rating';
type DepartmentFilter = 'ALL' | 'TR' | 'TB';
type RankingLimit = 5 | 10 | 20;

const PERFECT_ATTENDANCE_LABEL = 'Rekap Absensi 100%';
const RANKING_LIMITS: RankingLimit[] = [5, 10, 20];

const VIEW_LABELS: Record<PerformanceView, string> = {
  performance: 'Performance',
  treatment: 'Treatment',
  request: 'Request',
  guest_rating: 'Guest Rating',
};

const DEPT_LABELS: Record<DepartmentFilter, string> = {
  ALL: 'Semua (TR & TB)',
  TR: 'TR — Reflexology',
  TB: 'TB — Body Massage',
};

function getRequestRate(row: HrdReportTr): number {
  const total = Number(row.total_treatment) || 0;
  const req = Number(row.total_by_request) || 0;
  if (total <= 0) return 0;
  return (req / total) * 100;
}

function getAttendanceSeverity(label?: string | null): number {
  if (!label) return 1; // NULL (Belum Ada Data Payroll)
  if (label === PERFECT_ATTENDANCE_LABEL) return 2; // 100% Hadir
  return 0; // Ada Alpa/Cuti/Sakit/Terlambat/Ijin
}

function getTherapistName(row: HrdReportTr): string {
  return row.karyawan_info?.namakaryawan || row.kodekaryawan || '';
}

function getInitials(name?: string | null): string {
  if (!name) return 'TR';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function TrPerformancePage() {
  const { user } = useAuthUser();

  const userRole = Number(user?.user_role || 0);
  const isOutletRestricted = [6, 14, 15].includes(userRole);
  const userOutletCode = user?.kode_outlet?.trim() || '';

  // 1. Filter States
  const [outlets, setOutlets] = useState<MasterOutlet[]>([]);
  const [selectedOutlet, setSelectedOutlet] = useState<string>(
    isOutletRestricted ? userOutletCode : 'ALL'
  );
  const [payrollPeriods, setPayrollPeriods] = useState<string[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('ALL');
  const [periodsReady, setPeriodsReady] = useState<boolean>(false);
  const [departmentFilter, setDepartmentFilter] = useState<DepartmentFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 2. Ranking Controls
  const [rankingMode, setRankingMode] = useState<RankingMode>('best');
  const [activeView, setActiveView] = useState<PerformanceView>('performance');
  const [rankingLimit, setRankingLimit] = useState<RankingLimit>(10);

  // 3. Data States
  const [reports, setReports] = useState<HrdReportTr[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingPeriods, setLoadingPeriods] = useState<boolean>(false);

  // 4. Detail Modal & Photo Zoom
  const [selectedReport, setSelectedReport] = useState<HrdReportTr | null>(null);
  const [reportFaults, setReportFaults] = useState<HrdTrFault[]>([]);
  const [loadingFaults, setLoadingFaults] = useState<boolean>(false);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);

  // Sync locked outlet if user profile hydrates asynchronously
  useEffect(() => {
    if (isOutletRestricted) {
      setSelectedOutlet(userOutletCode);
    }
  }, [isOutletRestricted, userOutletCode]);

  const effectiveOutlet = isOutletRestricted ? userOutletCode : selectedOutlet;
  const missingRestrictedOutlet = isOutletRestricted && !userOutletCode;

  // Initial Load: Active Outlets
  useEffect(() => {
    let isCancelled = false;
    const fetchOutlets = async () => {
      try {
        const { data, error } = await supabase
          .from('master_outlet')
          .select('kode_outlet, name_outlet, city, province, alamat, no_telp, active')
          .eq('active', true)
          .order('kode_outlet', { ascending: true });

        if (error) throw error;
        if (!isCancelled) {
          setOutlets((data as MasterOutlet[]) || []);
        }
      } catch (err) {
        console.error('Gagal memuat daftar cabang outlet:', err);
      }
    };

    fetchOutlets();
    return () => {
      isCancelled = true;
    };
  }, []);

  // Load Payroll Periods when Effective Outlet changes
  useEffect(() => {
    if (missingRestrictedOutlet || !effectiveOutlet) {
      setPayrollPeriods([]);
      setSelectedPeriod('ALL');
      setPeriodsReady(true);
      return;
    }

    let isCancelled = false;
    const fetchPeriods = async () => {
      try {
        setLoadingPeriods(true);
        const periods = await hrdEvaluationService.getPayrollPeriods(effectiveOutlet);
        if (isCancelled) return;
        setPayrollPeriods(periods);
        setSelectedPeriod((prev) => {
          if (prev !== 'ALL' && periods.includes(prev)) return prev;
          return periods.length > 0 ? periods[0] : 'ALL';
        });
      } catch (err) {
        if (!isCancelled) {
          console.error('Gagal memuat periode payroll:', err);
        }
      } finally {
        if (!isCancelled) {
          setLoadingPeriods(false);
          setPeriodsReady(true);
        }
      }
    };

    fetchPeriods();
    return () => {
      isCancelled = true;
    };
  }, [effectiveOutlet, missingRestrictedOutlet]);

  // Fetch Reports once periods are ready
  const fetchReports = useCallback(async () => {
    if (missingRestrictedOutlet || !effectiveOutlet || !periodsReady) {
      setReports([]);
      return;
    }

    try {
      setLoading(true);
      const data = await hrdEvaluationService.getEvaluationsList({
        outletCode: effectiveOutlet,
        payrollperiode: selectedPeriod,
      });
      setReports(data);
    } catch (err) {
      console.error('Gagal memuat data performa terapis:', err);
      toast.error('Gagal memuat data performa terapis');
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [effectiveOutlet, selectedPeriod, missingRestrictedOutlet, periodsReady]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Base scope filtering (Department + Search)
  const scopedReports = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return reports.filter((row) => {
      if (departmentFilter !== 'ALL') {
        const dept = String(row.karyawan_info?.departemen || '').trim().toUpperCase();
        if (dept !== departmentFilter) return false;
      }

      if (!q) return true;
      const nama = row.karyawan_info?.namakaryawan?.toLowerCase() || '';
      const kodeKar = row.kodekaryawan?.toLowerCase() || '';
      const idKar = row.karyawan_info?.idkaryawan?.toLowerCase() || '';
      const kodeRep = row.kode_report?.toLowerCase() || '';
      const outletCode = row.kode_outlet?.toLowerCase() || '';
      const outletName = row.master_outlet?.name_outlet?.toLowerCase() || '';
      return (
        nama.includes(q) ||
        kodeKar.includes(q) ||
        idKar.includes(q) ||
        kodeRep.includes(q) ||
        outletCode.includes(q) ||
        outletName.includes(q)
      );
    });
  }, [reports, departmentFilter, searchQuery]);

  // Eligible & Ranked Pool (before limit slicing)
  const eligibleAndSorted = useMemo(() => {
    let pool = [...scopedReports];

    if (activeView === 'performance' && rankingMode === 'best') {
      pool = pool.filter((r) => r.rekap_kehadiran === PERFECT_ATTENDANCE_LABEL);
    } else if (activeView === 'guest_rating') {
      pool = pool.filter((r) => Number(r.nilai_guest) > 0);
    }

    pool.sort((a, b) => {
      const scoreA = Number(a.nilai_total) || 0;
      const scoreB = Number(b.nilai_total) || 0;
      const faultA = Number(a.total_pengurang) || 0;
      const faultB = Number(b.total_pengurang) || 0;
      const guestA = Number(a.nilai_guest) || 0;
      const guestB = Number(b.nilai_guest) || 0;
      const treatA = Number(a.total_treatment) || 0;
      const treatB = Number(b.total_treatment) || 0;
      const reqA = Number(a.total_by_request) || 0;
      const reqB = Number(b.total_by_request) || 0;
      const rateA = getRequestRate(a);
      const rateB = getRequestRate(b);
      const nameCmp = getTherapistName(a).localeCompare(getTherapistName(b), 'id');

      if (activeView === 'performance') {
        if (rankingMode === 'best') {
          if (scoreB !== scoreA) return scoreB - scoreA;
          if (faultA !== faultB) return faultA - faultB;
          if (guestB !== guestA) return guestB - guestA;
          if (treatB !== treatA) return treatB - treatA;
          return nameCmp;
        }
        // Worst Performance: include all attendance statuses, lowest score first
        if (scoreA !== scoreB) return scoreA - scoreB;
        const sevA = getAttendanceSeverity(a.rekap_kehadiran);
        const sevB = getAttendanceSeverity(b.rekap_kehadiran);
        if (sevA !== sevB) return sevA - sevB;
        if (faultB !== faultA) return faultB - faultA;
        if (treatA !== treatB) return treatA - treatB;
        return nameCmp;
      }

      if (activeView === 'treatment') {
        if (rankingMode === 'best') {
          if (treatB !== treatA) return treatB - treatA;
          if (reqB !== reqA) return reqB - reqA;
          if (scoreB !== scoreA) return scoreB - scoreA;
          return nameCmp;
        }
        if (treatA !== treatB) return treatA - treatB;
        if (reqA !== reqB) return reqA - reqB;
        if (scoreA !== scoreB) return scoreA - scoreB;
        return nameCmp;
      }

      if (activeView === 'request') {
        if (rankingMode === 'best') {
          if (reqB !== reqA) return reqB - reqA;
          if (rateB !== rateA) return rateB - rateA;
          if (treatB !== treatA) return treatB - treatA;
          if (scoreB !== scoreA) return scoreB - scoreA;
          return nameCmp;
        }
        if (reqA !== reqB) return reqA - reqB;
        if (rateA !== rateB) return rateA - rateB;
        if (treatB !== treatA) return treatB - treatA;
        if (scoreA !== scoreB) return scoreA - scoreB;
        return nameCmp;
      }

      // guest_rating
      if (rankingMode === 'best') {
        if (guestB !== guestA) return guestB - guestA;
        if (scoreB !== scoreA) return scoreB - scoreA;
        if (treatB !== treatA) return treatB - treatA;
        return nameCmp;
      }
      if (guestA !== guestB) return guestA - guestB;
      if (scoreA !== scoreB) return scoreA - scoreB;
      if (faultB !== faultA) return faultB - faultA;
      return nameCmp;
    });

    return pool;
  }, [scopedReports, activeView, rankingMode]);

  const rankedReports = useMemo(() => {
    return eligibleAndSorted.slice(0, rankingLimit);
  }, [eligibleAndSorted, rankingLimit]);

  const podiumReports = useMemo(() => {
    return rankedReports.slice(0, 3);
  }, [rankedReports]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const scopeCount = scopedReports.length;
    const perfectCount = scopedReports.filter(
      (r) => r.rekap_kehadiran === PERFECT_ATTENDANCE_LABEL
    ).length;
    const nullPayrollCount = scopedReports.filter((r) => !r.rekap_kehadiran).length;
    const totalTreat = scopedReports.reduce(
      (acc, r) => acc + (Number(r.total_treatment) || 0),
      0
    );
    const totalReq = scopedReports.reduce(
      (acc, r) => acc + (Number(r.total_by_request) || 0),
      0
    );

    const shown = rankedReports.length;
    let avgLabel = 'Rata-rata Nilai Total';
    let avgDisplay = '-';
    if (shown > 0) {
      if (activeView === 'performance') {
        const avg =
          rankedReports.reduce((acc, r) => acc + (Number(r.nilai_total) || 0), 0) / shown;
        avgLabel = 'Rata-rata Nilai Total';
        avgDisplay = `${avg.toFixed(2)} / 10`;
      } else if (activeView === 'treatment') {
        const avg =
          rankedReports.reduce((acc, r) => acc + (Number(r.total_treatment) || 0), 0) / shown;
        avgLabel = 'Rata-rata Treatment';
        avgDisplay = `${avg.toFixed(1)} sesi`;
      } else if (activeView === 'request') {
        const avg =
          rankedReports.reduce((acc, r) => acc + (Number(r.total_by_request) || 0), 0) / shown;
        avgLabel = 'Rata-rata Request';
        avgDisplay = `${avg.toFixed(1)} req`;
      } else {
        const avg =
          rankedReports.reduce((acc, r) => acc + (Number(r.nilai_guest) || 0), 0) / shown;
        avgLabel = 'Rata-rata Guest Rating';
        avgDisplay = `${avg.toFixed(2)} / 10`;
      }
    }

    return {
      scopeCount,
      eligibleCount: eligibleAndSorted.length,
      shownCount: shown,
      perfectCount,
      nullPayrollCount,
      totalTreat,
      totalReq,
      avgLabel,
      avgDisplay,
    };
  }, [scopedReports, eligibleAndSorted.length, rankedReports, activeView]);

  const formatPeriodLabel = (periodStr: string) =>
    hrdEvaluationService.formatPayrollPeriodLabel(periodStr);

  // Open Detail Modal & Fetch Faults
  const handleOpenDetail = async (report: HrdReportTr) => {
    setSelectedReport(report);
    setIsDetailOpen(true);
    setReportFaults([]);

    if (report.payrollperiode) {
      const dates = hrdEvaluationService.parsePayrollPeriod(report.payrollperiode);
      if (dates) {
        try {
          setLoadingFaults(true);
          const faults = await hrdEvaluationService.getTherapistFaultsByDateRange(
            report.kodekaryawan,
            dates.startDate,
            dates.endDate
          );
          setReportFaults(faults);
        } catch (err) {
          console.warn('Gagal memuat riwayat pelanggaran untuk modal:', err);
        } finally {
          setLoadingFaults(false);
        }
      }
    }
  };

  const modalGroupedDetails = useMemo(() => {
    if (!selectedReport?.details) return {};
    const groups: Record<string, HrdReportTrDetail[]> = {};
    selectedReport.details.forEach((det) => {
      const cat = det.nama_kategori || 'Variabel Penilaian';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(det);
    });
    return groups;
  }, [selectedReport]);

  const getScoreBadgeColor = (score: number) => {
    if (score >= 8.5)
      return 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30 dark:text-emerald-300';
    if (score >= 7.0)
      return 'bg-blue-500/10 text-blue-700 border-blue-500/30 dark:text-blue-300';
    if (score >= 5.0)
      return 'bg-amber-500/10 text-amber-700 border-amber-500/30 dark:text-amber-300';
    return 'bg-rose-500/10 text-rose-700 border-rose-500/30 dark:text-rose-300';
  };

  const renderAttendanceBadge = (attendance?: string | null) => {
    if (!attendance) {
      return (
        <Badge
          variant="outline"
          className="bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700 text-[10.5px] font-medium whitespace-nowrap"
        >
          Belum Ada Data Payroll
        </Badge>
      );
    }
    if (attendance === PERFECT_ATTENDANCE_LABEL) {
      return (
        <Badge
          variant="outline"
          className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 text-[10.5px] font-semibold whitespace-nowrap inline-flex items-center gap-1"
        >
          <CheckCircle2 className="w-3 h-3" />
          Absensi 100%
        </Badge>
      );
    }
    const isSevere = attendance.includes('Alpa') || attendance.includes('Tidak Absen');
    return (
      <span
        className={`inline-block px-2 py-0.5 rounded-md border text-[10.5px] font-medium max-w-[200px] leading-snug ${
          isSevere
            ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
            : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
        }`}
        title={attendance}
      >
        {attendance}
      </span>
    );
  };

  const getPrimaryMetricDisplay = (row: HrdReportTr) => {
    if (activeView === 'performance') {
      return {
        label: 'Nilai Total',
        value: Number(row.nilai_total || 0).toFixed(2),
        sub: '/ 10',
      };
    }
    if (activeView === 'treatment') {
      return {
        label: 'Total Treatment',
        value: (Number(row.total_treatment) || 0).toLocaleString('id-ID'),
        sub: 'sesi',
      };
    }
    if (activeView === 'request') {
      const rate = getRequestRate(row);
      return {
        label: 'Total Request',
        value: (Number(row.total_by_request) || 0).toLocaleString('id-ID'),
        sub: `${rate.toFixed(1)}% dari ${Number(row.total_treatment) || 0}`,
      };
    }
    return {
      label: 'Guest Rating',
      value: Number(row.nilai_guest || 0).toFixed(2),
      sub: '/ 10',
    };
  };

  // Main A4 Print Handler
  const handlePrintMainReport = async () => {
    if (rankedReports.length === 0) {
      toast.error('Tidak ada data performa terapis untuk dicetak');
      return;
    }

    const isAll = effectiveOutlet === 'ALL';
    const modeLabel = rankingMode === 'best' ? 'Best Performa (Top' : 'Worst Performa (Bottom';
    const periodDates =
      selectedPeriod !== 'ALL'
        ? hrdEvaluationService.parsePayrollPeriod(selectedPeriod)
        : null;

    const columns = isAll
      ? [
          { header: 'Rank', width: '36px', align: 'center' as const },
          { header: 'Outlet', width: '80px', align: 'left' as const },
          { header: 'Kode TR', width: '54px', align: 'left' as const },
          { header: 'Nama Terapis', width: '110px', align: 'left' as const },
          { header: 'Dept', width: '34px', align: 'center' as const },
          { header: 'Nilai Total', width: '54px', align: 'center' as const },
          { header: 'Rekap Kehadiran', width: '115px', align: 'left' as const },
          { header: 'Treatment', width: '52px', align: 'center' as const },
          { header: 'Request (%)', width: '68px', align: 'center' as const },
          { header: 'Guest Rating', width: '56px', align: 'center' as const },
          { header: 'Pengurang', width: '50px', align: 'center' as const },
        ]
      : [
          { header: 'Rank', width: '38px', align: 'center' as const },
          { header: 'Kode TR', width: '60px', align: 'left' as const },
          { header: 'ID Karyawan', width: '68px', align: 'left' as const },
          { header: 'Nama Terapis', width: '125px', align: 'left' as const },
          { header: 'Dept', width: '36px', align: 'center' as const },
          { header: 'Nilai Total', width: '56px', align: 'center' as const },
          { header: 'Rekap Kehadiran', width: '130px', align: 'left' as const },
          { header: 'Treatment', width: '56px', align: 'center' as const },
          { header: 'Request (%)', width: '74px', align: 'center' as const },
          { header: 'Guest Rating', width: '58px', align: 'center' as const },
          { header: 'Pengurang', width: '52px', align: 'center' as const },
        ];

    const rows = rankedReports.map((r, idx) => {
      const dept = r.karyawan_info?.departemen || '-';
      const scoreStr = Number(r.nilai_total || 0).toFixed(2);
      const kehadiranStr = r.rekap_kehadiran || 'Belum Ada Data Payroll';
      const treatStr = String(Number(r.total_treatment) || 0);
      const reqCount = Number(r.total_by_request) || 0;
      const reqStr = `${reqCount} (${getRequestRate(r).toFixed(1)}%)`;
      const guestStr = Number(r.nilai_guest) > 0 ? Number(r.nilai_guest).toFixed(2) : '-';
      const faultStr = r.total_pengurang ? `-${r.total_pengurang}` : '0';

      if (isAll) {
        return [
          `#${idx + 1}`,
          `[${r.kode_outlet}] ${r.master_outlet?.name_outlet || ''}`,
          r.kodekaryawan,
          getTherapistName(r),
          dept,
          scoreStr,
          kehadiranStr,
          treatStr,
          reqStr,
          guestStr,
          faultStr,
        ];
      }

      return [
        `#${idx + 1}`,
        r.kodekaryawan,
        r.karyawan_info?.idkaryawan || '-',
        getTherapistName(r),
        dept,
        scoreStr,
        kehadiranStr,
        treatStr,
        reqStr,
        guestStr,
        faultStr,
      ];
    });

    await printReportA4({
      title: 'Laporan Performa Terapis (Performa TR)',
      subtitle: `${modeLabel} ${rankingLimit}) — Kategori ${VIEW_LABELS[activeView]} — ${formatPeriodLabel(selectedPeriod)}`,
      canSelectOutlet: !isOutletRestricted,
      selectedOutlet: effectiveOutlet || 'ALL',
      userOutletCode,
      availableOutlets: outlets,
      startDate: periodDates?.startDate,
      endDate: periodDates?.endDate,
      statusLabel: `${rankingMode === 'best' ? 'Best Performa' : 'Worst Performa'} • ${VIEW_LABELS[activeView]}`,
      extraFilters: [
        {
          label: 'Mode Peringkat',
          value: rankingMode === 'best' ? 'Best Performa' : 'Worst Performa',
        },
        { label: 'Kategori', value: VIEW_LABELS[activeView] },
        { label: 'Departemen', value: DEPT_LABELS[departmentFilter] },
        {
          label: 'Batas Peringkat',
          value: `${rankingMode === 'best' ? 'Top' : 'Bottom'} ${rankingLimit}`,
        },
        {
          label: 'Periode Payroll',
          value:
            selectedPeriod === 'ALL' ? 'Semua Periode' : formatPeriodLabel(selectedPeriod),
        },
      ],
      summaryItems: [
        { label: 'Kandidat Memenuhi Syarat', value: `${metrics.eligibleCount} Terapis` },
        { label: 'Ditampilkan', value: `${metrics.shownCount} Terapis` },
        { label: metrics.avgLabel, value: metrics.avgDisplay },
        { label: 'Absensi 100%', value: `${metrics.perfectCount} Terapis` },
      ],
      columns,
      rows,
      signatures: [
        { title: 'Dibuat Oleh', name: user?.full_name || 'Petugas' },
        {
          title: 'Mengetahui (Manager Cabang)',
          name: '( ........................................ )',
        },
        {
          title: 'Disetujui (HR Holding)',
          name: '( ........................................ )',
        },
      ],
    });
  };

  // Individual Sheet Print Handler
  const handlePrintIndividualEvaluation = async () => {
    if (!selectedReport) return;
    const periodDates = selectedReport.payrollperiode
      ? hrdEvaluationService.parsePayrollPeriod(selectedReport.payrollperiode)
      : null;

    await printTherapistEvaluationA4({
      report: selectedReport,
      details: selectedReport.details || [],
      faults: reportFaults,
      evaluatorName: user?.full_name,
      availableOutlets: outlets,
      periodDates,
    });
  };

  const showOutletColumn = effectiveOutlet === 'ALL';
  const isBest = rankingMode === 'best';
  const selectedOutletObj = outlets.find((o) => o.kode_outlet === effectiveOutlet) || null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#22221B] p-6 rounded-2xl border border-[#D2C0A7]/30 dark:border-[#38382E] shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-2 rounded-lg bg-[#889D35]/10 text-[#889D35]">
                <Trophy className="w-5 h-5" />
              </span>
              <span className="text-xs font-semibold tracking-wider text-[#889D35] uppercase">
                HRD & Analisis Kinerja
              </span>
            </div>
            <h1 className="text-2xl font-serif font-bold text-[#3C3C32] dark:text-[#EBE6DF]">
              Performa TR
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Peringkat Best &amp; Worst Performa terapis berdasarkan skor evaluasi, kedisiplinan absensi, jumlah treatment, request tamu, dan Guest Rating.
            </p>
            {isOutletRestricted && userOutletCode && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#889D35]/30 bg-[#889D35]/10 px-3 py-0.5 text-xs font-semibold text-[#6E8027] dark:text-[#9BB33B]">
                <Building2 className="w-3.5 h-3.5" />
                <span>
                  Terkunci Cabang Anda: [{userOutletCode}] {selectedOutletObj?.name_outlet || ''}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 print:hidden flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrintMainReport}
              disabled={loading || rankedReports.length === 0}
              className="border-[#D2C0A7]/40 dark:border-[#38382E] text-gray-700 dark:text-gray-300 rounded-xl flex items-center gap-2 text-sm"
            >
              <Printer className="w-4 h-4 text-[#889D35]" />
              <span>Cetak Laporan</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchReports}
              disabled={loading || missingRestrictedOutlet}
              className="border-[#D2C0A7]/40 dark:border-[#38382E] text-gray-700 dark:text-gray-300 rounded-xl flex items-center gap-2 text-sm"
            >
              <RefreshCw className={`w-4 h-4 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
              <span>Segarkan</span>
            </Button>
          </div>
        </div>

        {/* Warning if locked role has no outlet assigned */}
        {missingRestrictedOutlet && (
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-sm text-amber-900 dark:text-amber-200 flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              Akun Anda belum memiliki penugasan cabang outlet (`kode_outlet`). Silakan hubungi Administrator untuk mengatur cabang Anda agar dapat melihat laporan Performa TR.
            </span>
          </div>
        )}

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-white dark:bg-[#22221B] border-[#D2C0A7]/30 dark:border-[#38382E] shadow-sm rounded-xl">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Kandidat / Ditampilkan
                </p>
                <p className="text-2xl font-bold text-[#3C3C32] dark:text-[#EBE6DF] mt-1">
                  {metrics.shownCount}
                  <span className="text-sm font-normal text-gray-400 ml-1.5">
                    / {metrics.eligibleCount}
                  </span>
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Dari {metrics.scopeCount} evaluasi terfilter
                </p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600">
                <Users className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-[#22221B] border-[#D2C0A7]/30 dark:border-[#38382E] shadow-sm rounded-xl">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {metrics.avgLabel}
                </p>
                <p
                  className={`text-2xl font-bold mt-1 ${
                    isBest ? 'text-[#889D35]' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {metrics.avgDisplay}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Rata-rata pada {isBest ? 'Top' : 'Bottom'} {metrics.shownCount}
                </p>
              </div>
              <div
                className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                  isBest
                    ? 'bg-[#889D35]/15 text-[#889D35]'
                    : 'bg-rose-500/10 text-rose-600'
                }`}
              >
                {isBest ? <Award className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-[#22221B] border-[#D2C0A7]/30 dark:border-[#38382E] shadow-sm rounded-xl">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Absensi 100%
                </p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {metrics.perfectCount}
                  <span className="text-sm font-normal text-gray-400 ml-1.5">
                    / {metrics.scopeCount}
                  </span>
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {metrics.nullPayrollCount > 0
                    ? `${metrics.nullPayrollCount} belum ada data payroll`
                    : 'Seluruh data absensi tersedia'}
                </p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-[#22221B] border-[#D2C0A7]/30 dark:border-[#38382E] shadow-sm rounded-xl">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Total Treatment / Request
                </p>
                <p className="text-2xl font-bold text-[#3C3C32] dark:text-[#EBE6DF] mt-1">
                  {metrics.totalTreat.toLocaleString('id-ID')}
                  <span className="text-sm font-semibold text-[#889D35] ml-1.5">
                    / {metrics.totalReq.toLocaleString('id-ID')}
                  </span>
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {metrics.totalTreat > 0
                    ? `Rasio request global ${((metrics.totalReq / metrics.totalTreat) * 100).toFixed(1)}%`
                    : 'Belum ada transaksi tercatat'}
                </p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
                <Activity className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter & Ranking Controls */}
        <div className="bg-white dark:bg-[#22221B] p-4 rounded-xl border border-[#D2C0A7]/30 dark:border-[#38382E] shadow-sm space-y-4 print:hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Langkah 1: Outlet */}
            <div>
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1 flex items-center justify-between gap-1.5">
                <span className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#889D35]" />
                  <span>Langkah 1: Cabang Outlet</span>
                </span>
                {isOutletRestricted && (
                  <span className="text-[10px] font-semibold text-[#889D35]">
                    Terkunci (Cabang Anda)
                  </span>
                )}
              </label>
              <select
                value={effectiveOutlet}
                onChange={(e) => setSelectedOutlet(e.target.value)}
                disabled={isOutletRestricted}
                className="w-full h-9 bg-[#F8F5F1]/50 dark:bg-[#191914] border border-[#D2C0A7]/40 dark:border-[#38382E] rounded-xl px-3 text-sm text-[#3C3C32] dark:text-[#EBE6DF] focus:outline-none focus:ring-1 focus:ring-[#889D35] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {!isOutletRestricted && (
                  <option value="ALL">SEMUA OUTLET (NASIONAL)</option>
                )}
                {(isOutletRestricted
                  ? outlets.filter((o) => o.kode_outlet === userOutletCode)
                  : outlets
                ).map((ot) => (
                  <option key={ot.kode_outlet} value={ot.kode_outlet}>
                    [{ot.kode_outlet}] {ot.name_outlet} - {ot.city}
                  </option>
                ))}
              </select>
            </div>

            {/* Langkah 2: Periode Payroll */}
            <div>
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#889D35]" />
                <span>Langkah 2: Periode Payroll</span>
                {loadingPeriods && (
                  <RefreshCw className="w-3 h-3 text-[#889D35] animate-spin ml-1" />
                )}
              </label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                disabled={missingRestrictedOutlet}
                className="w-full h-9 bg-[#F8F5F1]/50 dark:bg-[#191914] border border-[#D2C0A7]/40 dark:border-[#38382E] rounded-xl px-3 text-sm text-[#3C3C32] dark:text-[#EBE6DF] focus:outline-none focus:ring-1 focus:ring-[#889D35] disabled:opacity-60"
              >
                <option value="ALL">SEMUA PERIODE PAYROLL</option>
                {payrollPeriods.map((period) => (
                  <option key={period} value={period}>
                    {formatPeriodLabel(period)}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Departemen (TR / TB / Both) */}
            <div>
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#889D35]" />
                <span>Departemen Terapis</span>
              </label>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value as DepartmentFilter)}
                className="w-full h-9 bg-[#F8F5F1]/50 dark:bg-[#191914] border border-[#D2C0A7]/40 dark:border-[#38382E] rounded-xl px-3 text-sm text-[#3C3C32] dark:text-[#EBE6DF] focus:outline-none focus:ring-1 focus:ring-[#889D35]"
              >
                <option value="ALL">Semua (TR &amp; TB)</option>
                <option value="TR">TR — Reflexology</option>
                <option value="TB">TB — Body Massage</option>
              </select>
            </div>

            {/* Pencarian Cepat */}
            <div>
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1 flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-[#889D35]" />
                <span>Pencarian Cepat Terapis</span>
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Nama, Kode TR, ID, Outlet..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 bg-[#F8F5F1]/50 dark:bg-[#191914] border-[#D2C0A7]/40 dark:border-[#38382E] rounded-xl text-sm"
                />
              </div>
            </div>
          </div>

          {/* Mode Peringkat, Kategori View Tabs, & Limit */}
          <div className="pt-3 border-t border-[#D2C0A7]/25 dark:border-[#38382E] flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            {/* Best vs Worst Toggle */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl p-1 bg-[#F8F5F1] dark:bg-[#191914] border border-[#D2C0A7]/35 dark:border-[#38382E]">
                <button
                  type="button"
                  onClick={() => setRankingMode('best')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                    isBest
                      ? 'bg-[#889D35] text-white shadow-sm'
                      : 'text-[#3C3C32]/75 dark:text-[#EBE6DF]/70 hover:text-[#3C3C32]'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Best Performa</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRankingMode('worst')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                    !isBest
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-[#3C3C32]/75 dark:text-[#EBE6DF]/70 hover:text-[#3C3C32]'
                  }`}
                >
                  <TrendingDown className="w-3.5 h-3.5" />
                  <span>Worst Performa</span>
                </button>
              </div>

              {/* Strict Top/Bottom 5 | 10 | 20 */}
              <div className="inline-flex items-center gap-1 rounded-xl p-1 bg-[#F8F5F1] dark:bg-[#191914] border border-[#D2C0A7]/35 dark:border-[#38382E]">
                {RANKING_LIMITS.map((lim) => (
                  <button
                    key={lim}
                    type="button"
                    onClick={() => setRankingLimit(lim)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      rankingLimit === lim
                        ? 'bg-white dark:bg-[#2F2F26] text-[#3C3C32] dark:text-[#EBE6DF] shadow-xs border border-[#D2C0A7]/40 dark:border-[#38382E]'
                        : 'text-[#3C3C32]/65 dark:text-[#A6A095] hover:text-[#3C3C32]'
                    }`}
                  >
                    {isBest ? `Top ${lim}` : `Bottom ${lim}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Category View Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'performance', label: 'Performance', icon: Award },
                  { id: 'treatment', label: 'Treatment', icon: Activity },
                  { id: 'request', label: 'Request', icon: HeartHandshake },
                  { id: 'guest_rating', label: 'Guest Rating', icon: Star },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveView(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                      active
                        ? isBest
                          ? 'bg-[#889D35]/15 text-[#6E8027] border-[#889D35]/40 dark:bg-[#9BB33B]/20 dark:text-[#9BB33B] dark:border-[#9BB33B]/40'
                          : 'bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800'
                        : 'bg-transparent text-gray-600 dark:text-gray-300 border-[#D2C0A7]/30 dark:border-[#38382E] hover:bg-[#F8F5F1] dark:hover:bg-[#191914]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contextual Rule Note */}
          <div className="flex items-start gap-2 text-xs text-[#3C3C32]/75 dark:text-[#A6A095] bg-[#F8F5F1]/70 dark:bg-[#191914]/70 rounded-lg px-3 py-2 border border-[#D2C0A7]/25 dark:border-[#38382E]">
            <Info className="w-3.5 h-3.5 text-[#889D35] mt-0.5 shrink-0" />
            <span>
              {activeView === 'performance' && isBest && (
                <>
                  <strong>Best Performa — Performance:</strong> hanya menampilkan terapis dengan{' '}
                  <strong>Rekap Absensi 100%</strong>, diurutkan dari <strong>Nilai Total tertinggi</strong> (tie-breaker: poin pengurang terkecil, Guest Rating tertinggi, total treatment terbanyak).
                </>
              )}
              {activeView === 'performance' && !isBest && (
                <>
                  <strong>Worst Performa — Performance:</strong> mencakup <strong>seluruh terapis</strong> (termasuk yang absensinya tidak 100% atau belum ada data payroll), diurutkan dari <strong>Nilai Total terendah</strong> (tie-breaker: absensi bermasalah lebih dulu, poin pengurang terbesar).
                </>
              )}
              {activeView === 'treatment' && (
                <>
                  <strong>{isBest ? 'Best' : 'Worst'} Performa — Treatment:</strong> diurutkan berdasarkan{' '}
                  <strong>Total Treatment {isBest ? 'terbanyak' : 'tersedikit'}</strong> (gunakan filter Departemen TR / TB untuk perbandingan sepadan antar layanan).
                </>
              )}
              {activeView === 'request' && (
                <>
                  <strong>{isBest ? 'Best' : 'Worst'} Performa — Request:</strong> diurutkan berdasarkan{' '}
                  <strong>jumlah Total Request {isBest ? 'terbanyak' : 'tersedikit'}</strong> disertai indikator persentase Request Rate sebagai pembanding utama.
                </>
              )}
              {activeView === 'guest_rating' && (
                <>
                  <strong>{isBest ? 'Best' : 'Worst'} Performa — Guest Rating:</strong> menampilkan terapis yang telah memiliki penilaian tamu (<strong>Guest Rating &gt; 0</strong>), diurutkan dari skor {isBest ? 'tertinggi' : 'terendah'} (skala 10).
                </>
              )}
            </span>
          </div>
        </div>

        {/* Highlight Podium Cards (Top 3 / 3 Prioritas Pembinaan) */}
        {!loading && podiumReports.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold text-[#3C3C32] dark:text-[#EBE6DF] flex items-center gap-2">
              {isBest ? (
                <>
                  <Trophy className="w-4 h-4 text-amber-500" />
                  <span>Podium Top {podiumReports.length} — {VIEW_LABELS[activeView]}</span>
                </>
              ) : (
                <>
                  <TrendingDown className="w-4 h-4 text-rose-600" />
                  <span>
                    {podiumReports.length} Prioritas Pembinaan — {VIEW_LABELS[activeView]}
                  </span>
                </>
              )}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {podiumReports.map((row, idx) => {
                const rank = idx + 1;
                const primary = getPrimaryMetricDisplay(row);
                const reqRate = getRequestRate(row);
                const fotoUrl = row.karyawan_info?.foto_url || row.karyawan_info?.primary_foto_url;
                const dept = row.karyawan_info?.departemen || '-';

                const accentClass = isBest
                  ? rank === 1
                    ? 'border-amber-300 bg-gradient-to-br from-amber-50/70 to-white dark:from-amber-950/25 dark:to-[#22221B]'
                    : rank === 2
                      ? 'border-slate-300 bg-gradient-to-br from-slate-50/80 to-white dark:from-slate-800/30 dark:to-[#22221B]'
                      : 'border-orange-200 bg-gradient-to-br from-orange-50/50 to-white dark:from-orange-950/20 dark:to-[#22221B]'
                  : 'border-rose-200 bg-gradient-to-br from-rose-50/60 to-white dark:from-rose-950/25 dark:to-[#22221B]';

                const rankBadgeClass = isBest
                  ? rank === 1
                    ? 'bg-amber-500 text-white'
                    : rank === 2
                      ? 'bg-slate-500 text-white'
                      : 'bg-orange-500 text-white'
                  : 'bg-rose-600 text-white';

                return (
                  <Card
                    key={row.uid}
                    onClick={() => handleOpenDetail(row)}
                    className={`rounded-2xl border shadow-sm cursor-pointer hover:shadow-md transition-all ${accentClass}`}
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          {fotoUrl ? (
                            <img
                              src={fotoUrl}
                              alt={getTherapistName(row)}
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewPhotoUrl(fotoUrl);
                              }}
                              className="w-12 h-12 rounded-full object-cover border-2 border-[#889D35]/60 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-[#3C3C32] text-white font-bold flex items-center justify-center border-2 border-[#D2C0A7] shrink-0 text-sm">
                              {getInitials(getTherapistName(row))}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-[#3C3C32] dark:text-[#EBE6DF] truncate">
                              {getTherapistName(row)}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                              <span className="text-[10.5px] font-mono text-gray-500 dark:text-gray-400">
                                {row.kodekaryawan}
                              </span>
                              <Badge
                                variant="outline"
                                className="text-[9.5px] px-1.5 py-0 border-[#D2C0A7]/50 text-[#6E8027] dark:text-[#9BB33B]"
                              >
                                {dept}
                              </Badge>
                              <Badge
                                variant="outline"
                                className="text-[9.5px] px-1.5 py-0 border-[#D2C0A7]/40 text-gray-600 dark:text-gray-300"
                              >
                                {row.kode_outlet}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-black shrink-0 ${rankBadgeClass}`}
                        >
                          #{rank}
                        </span>
                      </div>

                      <div className="flex items-end justify-between pt-2 border-t border-[#D2C0A7]/25 dark:border-[#38382E]">
                        <div>
                          <span className="text-[10.5px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 block">
                            {primary.label}
                          </span>
                          <div className="flex items-baseline gap-1.5 mt-0.5">
                            <span
                              className={`text-2xl font-black ${
                                isBest
                                  ? 'text-[#3C3C32] dark:text-[#EBE6DF]'
                                  : 'text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {primary.value}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {primary.sub}
                            </span>
                          </div>
                        </div>

                        <div className="text-right text-[10.5px] space-y-0.5 text-gray-600 dark:text-gray-300">
                          <div>
                            Nilai: <strong>{Number(row.nilai_total || 0).toFixed(2)}</strong>
                          </div>
                          <div>
                            Treat/Req:{' '}
                            <strong>
                              {Number(row.total_treatment) || 0}/{Number(row.total_by_request) || 0}
                            </strong>{' '}
                            ({reqRate.toFixed(0)}%)
                          </div>
                          <div>
                            Rating:{' '}
                            <strong>
                              {Number(row.nilai_guest) > 0
                                ? Number(row.nilai_guest).toFixed(2)
                                : '-'}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Ranked Table */}
        <Card className="bg-white dark:bg-[#22221B] border-[#D2C0A7]/30 dark:border-[#38382E] shadow-sm rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#D2C0A7]/25 dark:border-[#38382E] flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#3C3C32] dark:text-[#EBE6DF]">
              Daftar Peringkat — {isBest ? 'Top' : 'Bottom'} {rankingLimit} ({VIEW_LABELS[activeView]})
            </h2>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Menampilkan <strong>{rankedReports.length}</strong> dari{' '}
              <strong>{eligibleAndSorted.length}</strong> kandidat yang memenuhi kriteria
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F5F1] dark:bg-[#191914] text-xs font-semibold uppercase tracking-wider text-[#3C3C32]/80 dark:text-[#A6A095] border-b border-[#D2C0A7]/30 dark:border-[#38382E]">
                <tr>
                  <th className="px-4 py-3 text-center w-16">Rank</th>
                  <th className="px-4 py-3">Terapis</th>
                  {showOutletColumn && <th className="px-4 py-3">Cabang</th>}
                  <th className="px-4 py-3 text-center">Nilai Total</th>
                  <th className="px-4 py-3">Rekap Kehadiran</th>
                  <th className="px-4 py-3 text-center">Treatment</th>
                  <th className="px-4 py-3 text-center">Request (%)</th>
                  <th className="px-4 py-3 text-center">Guest Rating</th>
                  <th className="px-4 py-3 text-center">Pengurang</th>
                  <th className="px-4 py-3 text-center w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D2C0A7]/20 dark:divide-[#38382E]">
                {loading ? (
                  <tr>
                    <td
                      colSpan={showOutletColumn ? 10 : 9}
                      className="px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#889D35]" />
                      Memuat peringkat performa terapis...
                    </td>
                  </tr>
                ) : rankedReports.length === 0 ? (
                  <tr>
                    <td
                      colSpan={showOutletColumn ? 10 : 9}
                      className="px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                      {activeView === 'guest_rating'
                        ? 'Belum ada data Guest Rating pada periode ini.'
                        : activeView === 'performance' && isBest
                          ? 'Tidak ada terapis dengan Rekap Absensi 100% pada filter yang dipilih.'
                          : 'Tidak ada data evaluasi terapis yang sesuai dengan filter.'}
                    </td>
                  </tr>
                ) : (
                  rankedReports.map((row, idx) => {
                    const rank = idx + 1;
                    const fotoUrl =
                      row.karyawan_info?.foto_url || row.karyawan_info?.primary_foto_url;
                    const dept = row.karyawan_info?.departemen || '-';
                    const treatCount = Number(row.total_treatment) || 0;
                    const reqCount = Number(row.total_by_request) || 0;
                    const reqRate = getRequestRate(row);
                    const guestScore = Number(row.nilai_guest) || 0;
                    const faultPts = Number(row.total_pengurang) || 0;

                    return (
                      <tr
                        key={row.uid}
                        className="hover:bg-[#F8F5F1]/60 dark:hover:bg-[#2B2B22] transition-colors"
                      >
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-black ${
                              rank <= 3
                                ? isBest
                                  ? rank === 1
                                    ? 'bg-amber-500 text-white'
                                    : rank === 2
                                      ? 'bg-slate-400 text-white'
                                      : 'bg-orange-400 text-white'
                                  : 'bg-rose-600 text-white'
                                : 'bg-[#F8F5F1] dark:bg-[#191914] text-[#3C3C32] dark:text-[#EBE6DF] border border-[#D2C0A7]/40 dark:border-[#38382E]'
                            }`}
                          >
                            {rank}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {fotoUrl ? (
                              <img
                                src={fotoUrl}
                                alt={getTherapistName(row)}
                                onClick={() => setPreviewPhotoUrl(fotoUrl)}
                                className="w-10 h-10 rounded-full object-cover border border-[#889D35]/50 cursor-pointer shrink-0 hover:scale-105 transition-transform"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-[#3C3C32] text-white text-xs font-bold flex items-center justify-center border border-[#D2C0A7] shrink-0">
                                {getInitials(getTherapistName(row))}
                              </div>
                            )}
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-semibold text-[#3C3C32] dark:text-[#EBE6DF]">
                                  {getTherapistName(row)}
                                </span>
                                <Badge
                                  variant="outline"
                                  className="text-[10px] px-1.5 py-0 border-[#D2C0A7]/50 text-[#6E8027] dark:text-[#9BB33B]"
                                >
                                  {dept}
                                </Badge>
                              </div>
                              <div className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
                                {row.kodekaryawan}
                                {row.karyawan_info?.idkaryawan
                                  ? ` • ID: ${row.karyawan_info.idkaryawan}`
                                  : ''}
                              </div>
                            </div>
                          </div>
                        </td>

                        {showOutletColumn && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="text-xs font-semibold text-[#3C3C32] dark:text-[#EBE6DF] block">
                              [{row.kode_outlet}] {row.master_outlet?.name_outlet || '-'}
                            </span>
                            <span className="text-[11px] text-gray-400">
                              {row.master_outlet?.city || ''}
                            </span>
                          </td>
                        )}

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <Badge
                            variant="outline"
                            className={`font-mono font-bold text-xs ${getScoreBadgeColor(
                              Number(row.nilai_total) || 0
                            )} ${activeView === 'performance' ? 'ring-2 ring-[#889D35]/30' : ''}`}
                          >
                            {Number(row.nilai_total || 0).toFixed(2)}
                          </Badge>
                        </td>

                        <td className="px-4 py-3">
                          {renderAttendanceBadge(row.rekap_kehadiran)}
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <span
                            className={`font-mono font-bold ${
                              activeView === 'treatment'
                                ? 'text-base text-[#889D35]'
                                : 'text-sm text-[#3C3C32] dark:text-[#EBE6DF]'
                            }`}
                          >
                            {treatCount.toLocaleString('id-ID')}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <div className="inline-flex flex-col items-center">
                            <span
                              className={`font-mono font-bold ${
                                activeView === 'request'
                                  ? 'text-base text-[#889D35]'
                                  : 'text-sm text-[#3C3C32] dark:text-[#EBE6DF]'
                              }`}
                            >
                              {reqCount.toLocaleString('id-ID')}
                            </span>
                            <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400">
                              {reqRate.toFixed(1)}%
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          {guestScore > 0 ? (
                            <span
                              className={`inline-flex items-center gap-1 font-mono font-bold ${
                                activeView === 'guest_rating'
                                  ? 'text-base text-amber-600 dark:text-amber-400'
                                  : 'text-sm text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              {guestScore.toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">-</span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          {faultPts > 0 ? (
                            <span className="font-mono font-bold text-xs text-rose-600 dark:text-rose-400">
                              -{faultPts}
                            </span>
                          ) : (
                            <span className="font-mono text-xs text-gray-400">0</span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDetail(row)}
                            className="h-8 px-2.5 rounded-lg border-[#D2C0A7]/50 dark:border-[#38382E] text-xs font-semibold text-[#3C3C32] dark:text-[#EBE6DF] hover:bg-[#889D35]/10"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1 text-[#889D35]" />
                            Rincian
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Detail Modal */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#22221B] border-[#D2C0A7]/40 dark:border-[#38382E]">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between gap-2 pr-6 font-serif text-[#3C3C32] dark:text-[#EBE6DF]">
                <span className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#889D35]" />
                  Rincian Evaluasi Terapis
                </span>
                {selectedReport && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrintIndividualEvaluation}
                    className="h-8 text-xs rounded-lg border-[#D2C0A7]/50"
                  >
                    <Printer className="w-3.5 h-3.5 mr-1.5 text-[#889D35]" />
                    Cetak Lembar Individual
                  </Button>
                )}
              </DialogTitle>
              <DialogDescription>
                {selectedReport
                  ? `${selectedReport.kode_report} — ${selectedReport.payrollperiode || '-'}`
                  : 'Detail hasil penilaian kinerja terapis.'}
              </DialogDescription>
            </DialogHeader>

            {selectedReport && (
              <div className="space-y-4 text-sm">
                {/* Therapist Identity */}
                <div className="p-4 rounded-xl bg-[#F8F5F1] dark:bg-[#191914] border border-[#D2C0A7]/35 dark:border-[#38382E] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    {(() => {
                      const fotoUrl =
                        selectedReport.karyawan_info?.foto_url ||
                        selectedReport.karyawan_info?.primary_foto_url;
                      return fotoUrl ? (
                        <img
                          src={fotoUrl}
                          alt={getTherapistName(selectedReport)}
                          onClick={() => setPreviewPhotoUrl(fotoUrl)}
                          className="w-16 h-16 rounded-full object-cover border-2 border-[#889D35] cursor-pointer"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-[#3C3C32] text-white font-bold flex items-center justify-center border-2 border-[#D2C0A7]">
                          {getInitials(getTherapistName(selectedReport))}
                        </div>
                      );
                    })()}
                    <div>
                      <p className="font-bold text-base text-[#3C3C32] dark:text-[#EBE6DF]">
                        {getTherapistName(selectedReport)}
                      </p>
                      <p className="text-xs font-mono text-gray-500 dark:text-gray-400">
                        {selectedReport.kodekaryawan}
                        {selectedReport.karyawan_info?.idkaryawan
                          ? ` • ID: ${selectedReport.karyawan_info.idkaryawan}`
                          : ''}
                        {selectedReport.karyawan_info?.departemen
                          ? ` • ${selectedReport.karyawan_info.departemen}`
                          : ''}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        [{selectedReport.kode_outlet}] {selectedReport.master_outlet?.name_outlet || '-'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#22221B] border border-[#D2C0A7]/30 dark:border-[#38382E]">
                      <span className="text-[10px] text-gray-500 block">Nilai Total</span>
                      <span className="text-base font-black text-[#889D35]">
                        {Number(selectedReport.nilai_total || 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#22221B] border border-[#D2C0A7]/30 dark:border-[#38382E]">
                      <span className="text-[10px] text-gray-500 block">Pengurang</span>
                      <span className="text-base font-black text-rose-600">
                        -{Number(selectedReport.total_pengurang) || 0}
                      </span>
                    </div>
                    <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#22221B] border border-[#D2C0A7]/30 dark:border-[#38382E]">
                      <span className="text-[10px] text-gray-500 block">Treat / Req</span>
                      <span className="text-base font-black text-[#3C3C32] dark:text-[#EBE6DF]">
                        {Number(selectedReport.total_treatment) || 0}/
                        {Number(selectedReport.total_by_request) || 0}
                      </span>
                    </div>
                    <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#22221B] border border-[#D2C0A7]/30 dark:border-[#38382E]">
                      <span className="text-[10px] text-gray-500 block">Guest Rating</span>
                      <span className="text-base font-black text-amber-600">
                        {Number(selectedReport.nilai_guest) > 0
                          ? Number(selectedReport.nilai_guest).toFixed(2)
                          : '-'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Attendance Status */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F8F5F1]/60 dark:bg-[#191914]/60 border border-[#D2C0A7]/25 dark:border-[#38382E] text-xs">
                  <span className="font-semibold text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#889D35]" />
                    Rekap Kehadiran:
                  </span>
                  {renderAttendanceBadge(selectedReport.rekap_kehadiran)}
                </div>

                {/* Variable Details */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Rincian Skor Variabel Evaluasi
                  </h3>
                  {Object.keys(modalGroupedDetails).length === 0 ? (
                    <p className="text-xs text-gray-400 italic">
                      Tidak ada rincian variabel tersimpan.
                    </p>
                  ) : (
                    Object.entries(modalGroupedDetails).map(([catName, items]) => (
                      <div
                        key={catName}
                        className="rounded-xl border border-[#D2C0A7]/30 dark:border-[#38382E] overflow-hidden"
                      >
                        <div className="px-3.5 py-2 bg-[#F8F5F1] dark:bg-[#191914] text-xs font-bold text-[#3C3C32] dark:text-[#EBE6DF]">
                          {catName}
                        </div>
                        <div className="divide-y divide-[#D2C0A7]/20 dark:divide-[#38382E]">
                          {items.map((det) => (
                            <div
                              key={det.uid}
                              className="px-3.5 py-2 flex items-start justify-between gap-3 text-xs"
                            >
                              <div>
                                <p className="font-semibold text-[#3C3C32] dark:text-[#EBE6DF]">
                                  {det.nama_variable}
                                </p>
                                {det.catatan_variable && (
                                  <p className="text-gray-500 dark:text-gray-400 mt-0.5 italic">
                                    Catatan: {det.catatan_variable}
                                  </p>
                                )}
                              </div>
                              <Badge
                                variant="outline"
                                className={`font-mono font-bold shrink-0 ${getScoreBadgeColor(
                                  Number(det.nilai_variable) || 0
                                )}`}
                              >
                                {det.nilai_variable} / 10
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Faults History */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Riwayat Pelanggaran SOP pada Periode Ini
                  </h3>
                  {loadingFaults ? (
                    <p className="text-xs text-gray-400 animate-pulse">
                      Memuat catatan pelanggaran...
                    </p>
                  ) : reportFaults.length === 0 ? (
                    <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Nihil pelanggaran pada periode evaluasi ini.</span>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-rose-200 dark:border-rose-800 overflow-hidden">
                      <table className="w-full text-xs">
                        <thead className="bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200">
                          <tr>
                            <th className="px-3 py-2 text-left">Tanggal</th>
                            <th className="px-3 py-2 text-left">Kesalahan</th>
                            <th className="px-3 py-2 text-center">Kategori</th>
                            <th className="px-3 py-2 text-center">Pengurang</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-rose-100 dark:divide-rose-900">
                          {reportFaults.map((f) => (
                            <tr key={f.uid}>
                              <td className="px-3 py-2 font-mono">{f.tanggal}</td>
                              <td className="px-3 py-2">
                                <span className="font-semibold">{f.nama_faults}</span>
                                {f.keterangan && (
                                  <span className="block text-[10.5px] text-gray-500">
                                    {f.keterangan}
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-2 text-center">{f.kategori}</td>
                              <td className="px-3 py-2 text-center font-mono font-bold text-rose-600">
                                -{f.pengurang}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Conclusion */}
                <div className="p-3.5 rounded-xl bg-[#F8F5F1] dark:bg-[#191914] border border-[#D2C0A7]/30 dark:border-[#38382E] space-y-1">
                  <span className="text-xs font-bold text-gray-600 dark:text-gray-300 block">
                    Kesimpulan Evaluator
                  </span>
                  <p className="text-xs text-[#3C3C32] dark:text-[#EBE6DF] whitespace-pre-wrap">
                    {selectedReport.kesimpulan || 'Tidak ada catatan kesimpulan.'}
                  </p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Photo Zoom Modal */}
        <Dialog
          open={Boolean(previewPhotoUrl)}
          onOpenChange={(open) => {
            if (!open) setPreviewPhotoUrl(null);
          }}
        >
          <DialogContent className="max-w-lg p-2 bg-white dark:bg-[#22221B] border-[#D2C0A7]/40 dark:border-[#38382E]">
            <DialogHeader className="sr-only">
              <DialogTitle>Pratinjau Foto Terapis</DialogTitle>
              <DialogDescription>Foto profil resmi terapis.</DialogDescription>
            </DialogHeader>
            <div className="relative">
              <button
                type="button"
                onClick={() => setPreviewPhotoUrl(null)}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80"
                aria-label="Tutup pratinjau foto"
              >
                <X className="w-4 h-4" />
              </button>
              {previewPhotoUrl && (
                <img
                  src={previewPhotoUrl}
                  alt="Foto Terapis"
                  className="w-full max-h-[75vh] object-contain rounded-lg"
                />
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

export default TrPerformancePage;

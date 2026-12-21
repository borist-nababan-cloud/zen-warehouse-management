import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/Sidebar';
import { useAuthUser } from '@/hooks/useAuth';
import { hrdEvaluationService } from '@/services/hrdEvaluationService';
import { supabase } from '@/lib/supabase';
import { MasterOutlet } from '@/types/database';
import {
  HrdReportTr,
  HrdEmployeeSimple,
  HrdPayrollDetailItem,
  HrdPayrollAttendance,
  HrdOutletPayrollPeriodOption,
  HrdTherapistTreatmentSummary,
  HrdTherapistGuestRatingSummary,
  HrdTrFault,
  CreateHrdReportTrPayload,
} from '@/types/hrd';
import {
  UserCheck,
  Store,
  History,
  Save,
  CheckCircle2,
  Calendar,
  Award,
  Sparkles,
  Info,
  Clock,
  CalendarRange,
  ShieldAlert,
  FileText,
  AlertTriangle,
  Activity,
  HeartHandshake,
  Star,
  MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

interface FormVariableItem {
  variable_id: string;
  nama_variable: string;
  nama_kategori: string;
  category_id: string;
  deskripsi?: string | null;
  nilai_variable: number; // 0 to 10, default 5
  catatan_variable: string;
}

export function TrCreateEvaluationPage() {
  const { user } = useAuthUser();
  const navigate = useNavigate();

  // Role 15 (Evaluator) is locked strictly to their own assigned outlet
  const isOutletRestricted = Number(user?.user_role) === 15;

  // Outlets & Employees State
  const [outlets, setOutlets] = useState<MasterOutlet[]>([]);
  const [selectedOutlet, setSelectedOutlet] = useState<string>('');
  const [therapists, setTherapists] = useState<HrdEmployeeSimple[]>([]);
  const [selectedKaryawan, setSelectedKaryawan] = useState<string>('');

  // Photo Preview State
  const [photoPreviewOpen, setPhotoPreviewOpen] = useState<boolean>(false);
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string>('');
  const [previewPhotoName, setPreviewPhotoName] = useState<string>('');

  // Payroll Periods (by Outlet) & Employee Attendance Detail State
  const [outletPayrollPeriods, setOutletPayrollPeriods] = useState<HrdOutletPayrollPeriodOption[]>([]);
  const [selectedPayrollPeriod, setSelectedPayrollPeriod] = useState<string>('');
  const [loadingPayrolls, setLoadingPayrolls] = useState<boolean>(false);
  const [employeePayrollDetail, setEmployeePayrollDetail] = useState<HrdPayrollDetailItem | null>(null);
  const [loadingAttendance, setLoadingAttendance] = useState<boolean>(false);
  const [periodFaults, setPeriodFaults] = useState<HrdTrFault[]>([]);
  const [loadingFaults, setLoadingFaults] = useState<boolean>(false);
  const [treatmentSummary, setTreatmentSummary] = useState<HrdTherapistTreatmentSummary>({
    totalTreatment: 0,
    totalByRequest: 0,
  });
  const [loadingTreatmentSummary, setLoadingTreatmentSummary] = useState<boolean>(false);
  const [guestRatingSummary, setGuestRatingSummary] = useState<HrdTherapistGuestRatingSummary>({
    ratedCount: 0,
    averageScore10: 0,
    averageStar5: 0,
    badRatingCount: 0,
    items: [],
  });
  const [loadingGuestRating, setLoadingGuestRating] = useState<boolean>(false);

  // 3 Latest Evaluations
  const [recentEvaluations, setRecentEvaluations] = useState<HrdReportTr[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(false);

  // Categories & Variables Form State
  const [formItems, setFormItems] = useState<FormVariableItem[]>([]);
  const [kesimpulan, setKesimpulan] = useState<string>('');
  const [tanggalReport, setTanggalReport] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const [loadingInitial, setLoadingInitial] = useState<boolean>(true);
  const [loadingTherapists, setLoadingTherapists] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Duplicate evaluation confirmation state (same kodekaryawan + payrollperiode)
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState<boolean>(false);
  const [existingEvaluations, setExistingEvaluations] = useState<HrdReportTr[]>([]);
  const [pendingPayload, setPendingPayload] = useState<CreateHrdReportTrPayload | null>(null);

  // 1. Initial Load: Outlets & Active Variables with Categories
  useEffect(() => {
    const initData = async () => {
      try {
        setLoadingInitial(true);
        const [outletsRes, , vars] = await Promise.all([
          supabase
            .from('master_outlet')
            .select('kode_outlet, name_outlet, city, province, active')
            .eq('active', true)
            .order('kode_outlet', { ascending: true }),
          hrdEvaluationService.getCategories(true),
          hrdEvaluationService.getVariables(undefined, true),
        ]);

        const rawOutlets = (outletsRes.data as MasterOutlet[]) || [];
        setOutlets(rawOutlets);

        // Pre-fill form items with default score = 5
        const items: FormVariableItem[] = vars.map((v) => ({
          variable_id: v.uid,
          nama_variable: v.nama_variable,
          nama_kategori: v.category?.nama_kategori || 'Umum',
          category_id: v.category_id,
          deskripsi: v.deskripsi,
          nilai_variable: 5, // Default = 5
          catatan_variable: '',
        }));
        setFormItems(items);

        // Set default outlet: if Role 15 or assigned to an outlet, lock to user.kode_outlet
        if (isOutletRestricted && user?.kode_outlet) {
          setSelectedOutlet(user.kode_outlet);
        } else if (user?.kode_outlet && rawOutlets.some((o) => o.kode_outlet === user.kode_outlet)) {
          setSelectedOutlet(user.kode_outlet);
        } else if (rawOutlets.length > 0) {
          setSelectedOutlet(rawOutlets[0].kode_outlet);
        }
      } catch (err: any) {
        console.error('Error initializing evaluation form:', err);
        toast.error('Gagal memuat data master evaluasi');
      } finally {
        setLoadingInitial(false);
      }
    };

    initData();
  }, [user, isOutletRestricted]);

  const getInitials = (name: string) => {
    if (!name) return 'TR';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  // 2. When Outlet changes: Fetch Therapists in that outlet
  useEffect(() => {
    if (!selectedOutlet) return;

    const fetchTherapists = async () => {
      try {
        setLoadingTherapists(true);
        setSelectedKaryawan('');
        setRecentEvaluations([]);
        const data = await hrdEvaluationService.getTherapists(selectedOutlet);
        setTherapists(data);
        if (data.length > 0) {
          setSelectedKaryawan(data[0].kodekaryawan);
        }
      } catch (err: any) {
        console.error('Error fetching therapists for outlet:', err);
        toast.error('Gagal memuat daftar terapis cabang');
      } finally {
        setLoadingTherapists(false);
      }
    };

    fetchTherapists();
  }, [selectedOutlet]);

  const selectedTherapistObj = useMemo(
    () => therapists.find((t) => t.kodekaryawan === selectedKaryawan) || null,
    [therapists, selectedKaryawan]
  );

  // 2B. When Outlet changes: Fetch last 5 payroll periods for that branch (decoupled from therapist)
  useEffect(() => {
    if (!selectedOutlet) {
      setOutletPayrollPeriods([]);
      setSelectedPayrollPeriod('');
      return;
    }

    let isCancelled = false;
    const fetchOutletPeriods = async () => {
      try {
        setLoadingPayrolls(true);
        setOutletPayrollPeriods([]);
        setSelectedPayrollPeriod('');
        const periods = await hrdEvaluationService.getOutletPayrollPeriods(selectedOutlet, 5);
        if (isCancelled) return;
        setOutletPayrollPeriods(periods);
        if (periods.length > 0) {
          setSelectedPayrollPeriod(periods[0].payrollperiode);
        }
      } catch (err: any) {
        if (!isCancelled) {
          console.error('Error fetching payroll periods for outlet:', err);
        }
      } finally {
        if (!isCancelled) {
          setLoadingPayrolls(false);
        }
      }
    };

    fetchOutletPeriods();
    return () => {
      isCancelled = true;
    };
  }, [selectedOutlet]);

  // Selected payroll period option (from outlet)
  const selectedPeriodOption = useMemo(() => {
    return (
      outletPayrollPeriods.find((p) => p.payrollperiode === selectedPayrollPeriod) || null
    );
  }, [outletPayrollPeriods, selectedPayrollPeriod]);

  // 3. When Selected Karyawan changes: Fetch 3 most recent evaluations (do NOT reset selectedPayrollPeriod)
  useEffect(() => {
    if (!selectedKaryawan) {
      setRecentEvaluations([]);
      setEmployeePayrollDetail(null);
      setPeriodFaults([]);
      setTreatmentSummary({ totalTreatment: 0, totalByRequest: 0 });
      setGuestRatingSummary({
        ratedCount: 0,
        averageScore10: 0,
        averageStar5: 0,
        badRatingCount: 0,
        items: [],
      });
      return;
    }

    let isCancelled = false;
    const fetchRecent = async () => {
      try {
        setLoadingHistory(true);
        const data = await hrdEvaluationService.getRecentEvaluations(selectedKaryawan, 3);
        if (!isCancelled) {
          setRecentEvaluations(data);
        }
      } catch (err: any) {
        if (!isCancelled) {
          console.error('Error loading recent evaluations:', err);
        }
      } finally {
        if (!isCancelled) {
          setLoadingHistory(false);
        }
      }
    };

    fetchRecent();
    return () => {
      isCancelled = true;
    };
  }, [selectedKaryawan]);

  // 3B. When Selected Karyawan or Payroll Period changes: Fetch individual attendance detail (nullable if not posted)
  useEffect(() => {
    if (!selectedKaryawan || !selectedPayrollPeriod) {
      setEmployeePayrollDetail(null);
      setLoadingAttendance(false);
      return;
    }

    let isCancelled = false;
    const fetchEmployeeAttendance = async () => {
      try {
        setLoadingAttendance(true);
        setEmployeePayrollDetail(null);

        const primaryKode = selectedTherapistObj?.primary_kodekaryawan || null;
        const payrollTargetKode = primaryKode || selectedKaryawan;

        let detail = await hrdEvaluationService.getEmployeePayrollByPeriod(
          payrollTargetKode,
          selectedPayrollPeriod
        );
        if (!detail && primaryKode && payrollTargetKode !== selectedKaryawan) {
          detail = await hrdEvaluationService.getEmployeePayrollByPeriod(
            selectedKaryawan,
            selectedPayrollPeriod
          );
        }

        if (!isCancelled) {
          setEmployeePayrollDetail(detail);
        }
      } catch (err: any) {
        if (!isCancelled) {
          console.error('Error fetching employee attendance from payroll:', err);
          setEmployeePayrollDetail(null);
        }
      } finally {
        if (!isCancelled) {
          setLoadingAttendance(false);
        }
      }
    };

    fetchEmployeeAttendance();
    return () => {
      isCancelled = true;
    };
  }, [selectedKaryawan, selectedPayrollPeriod, selectedTherapistObj?.primary_kodekaryawan]);

  // 4. When Selected Period changes: Fetch faults for the therapist within that date range
  useEffect(() => {
    if (!selectedKaryawan || !selectedPeriodOption?.startDate || !selectedPeriodOption?.endDate) {
      setPeriodFaults([]);
      setLoadingFaults(false);
      return;
    }

    let isCancelled = false;
    const fetchFaults = async () => {
      try {
        setLoadingFaults(true);
        const faults = await hrdEvaluationService.getTherapistFaultsByDateRange(
          selectedKaryawan,
          selectedPeriodOption.startDate!,
          selectedPeriodOption.endDate!
        );
        if (!isCancelled) {
          setPeriodFaults(faults);
        }
      } catch (err: any) {
        if (!isCancelled) {
          console.error('Error loading therapist faults for payroll period:', err);
          setPeriodFaults([]);
        }
      } finally {
        if (!isCancelled) {
          setLoadingFaults(false);
        }
      }
    };

    fetchFaults();
    return () => {
      isCancelled = true;
    };
  }, [selectedKaryawan, selectedPeriodOption?.startDate, selectedPeriodOption?.endDate]);

  // 4B. When Selected Period changes: Fetch Total Treatment & Total by Request from ot_pos_trans_master
  useEffect(() => {
    if (!selectedKaryawan || !selectedPeriodOption?.startDate || !selectedPeriodOption?.endDate) {
      setTreatmentSummary({ totalTreatment: 0, totalByRequest: 0 });
      setLoadingTreatmentSummary(false);
      return;
    }

    let cancelled = false;
    const fetchTreatmentSummary = async () => {
      try {
        setLoadingTreatmentSummary(true);
        const summary = await hrdEvaluationService.getTherapistTreatmentSummaryByDateRange(
          selectedKaryawan,
          selectedPeriodOption.startDate!,
          selectedPeriodOption.endDate!
        );
        if (!cancelled) {
          setTreatmentSummary(summary);
        }
      } catch (err: any) {
        console.error('Error loading therapist treatment summary:', err);
        if (!cancelled) {
          setTreatmentSummary({ totalTreatment: 0, totalByRequest: 0 });
        }
      } finally {
        if (!cancelled) {
          setLoadingTreatmentSummary(false);
        }
      }
    };

    fetchTreatmentSummary();
    return () => {
      cancelled = true;
    };
  }, [selectedKaryawan, selectedPeriodOption?.startDate, selectedPeriodOption?.endDate]);

  // 4C. When Selected Period changes: Fetch Guest Rating from web_guest_rating_submissions
  useEffect(() => {
    if (!selectedKaryawan || !selectedPeriodOption?.startDate || !selectedPeriodOption?.endDate) {
      setGuestRatingSummary({
        ratedCount: 0,
        averageScore10: 0,
        averageStar5: 0,
        badRatingCount: 0,
        items: [],
      });
      setLoadingGuestRating(false);
      return;
    }

    let cancelled = false;
    const fetchGuestRating = async () => {
      try {
        setLoadingGuestRating(true);
        const summary = await hrdEvaluationService.getTherapistGuestRatingSummaryByDateRange(
          selectedKaryawan,
          selectedPeriodOption.startDate!,
          selectedPeriodOption.endDate!
        );
        if (!cancelled) {
          setGuestRatingSummary(summary);
        }
      } catch (err: any) {
        console.error('Error loading therapist guest rating summary:', err);
        if (!cancelled) {
          setGuestRatingSummary({
            ratedCount: 0,
            averageScore10: 0,
            averageStar5: 0,
            badRatingCount: 0,
            items: [],
          });
        }
      } finally {
        if (!cancelled) {
          setLoadingGuestRating(false);
        }
      }
    };

    fetchGuestRating();
    return () => {
      cancelled = true;
    };
  }, [selectedKaryawan, selectedPeriodOption?.startDate, selectedPeriodOption?.endDate]);

  // Reset pending duplicate confirmation whenever outlet, therapist, or payroll period changes
  useEffect(() => {
    setDuplicateDialogOpen(false);
    setExistingEvaluations([]);
    setPendingPayload(null);
  }, [selectedOutlet, selectedKaryawan, selectedPayrollPeriod]);

  // Update Score or Notes for an item
  const handleScoreChange = (variableId: string, score: number) => {
    const clamped = Math.max(0, Math.min(10, score));
    setFormItems((prev) =>
      prev.map((item) =>
        item.variable_id === variableId ? { ...item, nilai_variable: clamped } : item
      )
    );
  };

  const handleNotesChange = (variableId: string, notes: string) => {
    setFormItems((prev) =>
      prev.map((item) =>
        item.variable_id === variableId ? { ...item, catatan_variable: notes } : item
      )
    );
  };

  // Group form items by Category
  const groupedItems = useMemo(() => {
    const map = new Map<string, { categoryName: string; items: FormVariableItem[] }>();
    for (const item of formItems) {
      if (!map.has(item.category_id)) {
        map.set(item.category_id, {
          categoryName: item.nama_kategori,
          items: [],
        });
      }
      map.get(item.category_id)!.items.push(item);
    }
    return Array.from(map.entries()).map(([catId, group]) => ({
      categoryId: catId,
      categoryName: group.categoryName,
      items: group.items,
    }));
  }, [formItems]);

  // Total Poin Pengurang (Pelanggaran pada Periode Terpilih)
  const totalPengurang = useMemo(() => {
    return periodFaults.reduce((sum, f) => sum + (Number(f.pengurang) || 0), 0);
  }, [periodFaults]);

  // Total Skor Variabel Standar (Langkah 2)
  const sumSkorVariabel = useMemo(() => {
    return formItems.reduce((acc, i) => acc + (Number(i.nilai_variable) || 0), 0);
  }, [formItems]);

  // Rata-rata Variabel Standar (Langkah 2)
  const rataRataVariabel = useMemo(() => {
    if (formItems.length === 0) return 0;
    return Number((sumSkorVariabel / formItems.length).toFixed(1));
  }, [sumSkorVariabel, formItems.length]);

  // Nilai Total Rata-Rata Akhir (Opsi B: (sumSkorVariabel - totalPengurang) / formItems.length)
  const nilaiTotalAkhir = useMemo(() => {
    if (formItems.length === 0) return 0;
    const score = (sumSkorVariabel - totalPengurang) / formItems.length;
    return Math.max(0, Number(score.toFixed(1)));
  }, [sumSkorVariabel, totalPengurang, formItems.length]);

  const formatAttendanceSummary = (attendance?: HrdPayrollAttendance): string => {
    if (!attendance) return 'Rekap Absensi 100%';
    const entries: Array<[string, number]> = [
      ['Alpa', Number(attendance.halpa) || 0],
      ['Cuti', Number(attendance.hcuti) || 0],
      ['Terlambat <30m', Number(attendance.hlate1) || 0],
      ['Terlambat >30m', Number(attendance.hlate2) || 0],
      ['Sakit', Number(attendance.hsakit) || 0],
      ['Under Time', Number(attendance.hunder) || 0],
      ['Tidak Absen', Number(attendance.hitidakabsen) || 0],
      ['Ijin Tdk Masuk', Number(attendance.hitidakmasuk) || 0],
    ];
    const nonZero = entries.filter(([, val]) => val > 0).map(([label, val]) => `${label}: ${val}`);
    return nonZero.length === 0 ? 'Rekap Absensi 100%' : nonZero.join(', ');
  };

  const buildSubmissionPayload = (): CreateHrdReportTrPayload => ({
    kode_outlet: selectedOutlet,
    kodekaryawan: selectedKaryawan,
    tanggal_report: tanggalReport,
    payrollperiode: selectedPayrollPeriod.trim() || null,
    total_pengurang: totalPengurang,
    nilai_total: nilaiTotalAkhir,
    nilai_guest: guestRatingSummary.ratedCount > 0 ? guestRatingSummary.averageScore10 : 0,
    rekap_kehadiran: employeePayrollDetail?.attendance
      ? formatAttendanceSummary(employeePayrollDetail.attendance)
      : null,
    total_treatment: Math.max(0, Math.trunc(Number(treatmentSummary.totalTreatment) || 0)),
    total_by_request: Math.max(0, Math.trunc(Number(treatmentSummary.totalByRequest) || 0)),
    kesimpulan: kesimpulan.trim() || null,
    items: formItems.map((fi) => ({
      variable_id: fi.variable_id,
      nama_variable: fi.nama_variable,
      nama_kategori: fi.nama_kategori,
      nilai_variable: fi.nilai_variable,
      catatan_variable: fi.catatan_variable,
    })),
  });

  // Submit Evaluation
  const handleSubmit = async () => {
    if (submitting) return;
    if (!selectedOutlet) {
      toast.error('Silakan pilih outlet cabang terlebih dahulu');
      return;
    }
    if (!selectedKaryawan) {
      toast.error('Silakan pilih terapis yang akan dievaluasi');
      return;
    }
    if (formItems.length === 0) {
      toast.error('Tidak ada variabel penilaian yang aktif');
      return;
    }
    if (loadingPayrolls || loadingAttendance) {
      toast.error('Sedang memuat data periode payroll / absensi, mohon tunggu sebentar.');
      return;
    }
    if (loadingTreatmentSummary) {
      toast.error('Sedang memuat data treatment terapis, mohon tunggu sebentar.');
      return;
    }
    if (loadingGuestRating) {
      toast.error('Sedang memuat data Guest Rating, mohon tunggu sebentar.');
      return;
    }
    if (outletPayrollPeriods.length > 0 && !selectedPayrollPeriod.trim()) {
      toast.error('Silakan pilih periode payroll terlebih dahulu');
      return;
    }

    const payload = buildSubmissionPayload();
    const trimmedPeriod = selectedPayrollPeriod.trim();

    try {
      setSubmitting(true);

      // Check whether an evaluation already exists for the same therapist and payroll period
      if (trimmedPeriod) {
        const existing = await hrdEvaluationService.findExistingEvaluationsByPeriod(
          selectedKaryawan,
          trimmedPeriod
        );

        if (existing.length > 0) {
          setExistingEvaluations(existing);
          setPendingPayload(payload);
          setDuplicateDialogOpen(true);
          toast.warning(
            'Laporan evaluasi untuk terapis ini pada periode payroll tersebut sudah ada. Silakan konfirmasi apakah ingin memperbarui data sebelumnya.'
          );
          return;
        }
      }

      await hrdEvaluationService.createEvaluation(payload, user?.id);

      toast.success('Laporan evaluasi terapis berhasil disimpan!');
      setKesimpulan('');
      const updatedRecent = await hrdEvaluationService.getRecentEvaluations(selectedKaryawan, 3);
      setRecentEvaluations(updatedRecent);
    } catch (err: any) {
      console.error('Error saving evaluation report:', err);
      toast.error(err.message || 'Gagal menyimpan evaluasi terapis');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelUpdateExisting = () => {
    if (submitting) return;
    setDuplicateDialogOpen(false);
    setExistingEvaluations([]);
    setPendingPayload(null);
    toast.info('Penyimpanan dibatalkan. Laporan evaluasi sebelumnya tidak diubah.');
  };

  const handleConfirmUpdateExisting = async () => {
    if (submitting || !pendingPayload || existingEvaluations.length === 0) return;

    const targetReport = existingEvaluations[0];
    const extraDuplicateUids = existingEvaluations
      .slice(1)
      .map((r) => r.uid)
      .filter(Boolean);

    try {
      setSubmitting(true);
      const updated = await hrdEvaluationService.updateEvaluation(
        targetReport.uid,
        pendingPayload,
        user?.id,
        extraDuplicateUids
      );

      setDuplicateDialogOpen(false);
      setExistingEvaluations([]);
      setPendingPayload(null);

      toast.success(`Laporan evaluasi terapis (${updated.kode_report}) berhasil diperbarui!`);
      setKesimpulan('');
      const updatedRecent = await hrdEvaluationService.getRecentEvaluations(selectedKaryawan, 3);
      setRecentEvaluations(updatedRecent);
    } catch (err: any) {
      console.error('Error updating evaluation report:', err);
      toast.error(err.message || 'Gagal memperbarui laporan evaluasi terapis');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white rounded-2xl border border-zen-sand/40 shadow-zen">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-zen-matcha/10 flex items-center justify-center border border-zen-matcha/20 text-zen-moss">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold font-serif text-zen-charcoal">
                  Buat Evaluasi TR
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-zen-paper text-zen-moss border border-zen-sand/40">
                  Role: HR / Leader (8, 16)
                </span>
              </div>
              <p className="text-xs text-zen-muted mt-0.5">
                Formulir penilaian berkala kinerja, keramahan, dan kepatuhan SOP Terapis Reflexology & Body Massage
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button
              onClick={() => navigate('/hrd/tr-laporan')}
              variant="outline"
              size="sm"
              className="rounded-xl border-zen-sand/60 text-zen-charcoal hover:bg-zen-paper text-xs font-semibold"
            >
              Lihat Laporan Evaluasi &rarr;
            </Button>
          </div>
        </div>

        {/* STEP 1 & 2: OUTLET & THERAPIST SELECTION CARD */}
        <Card className="rounded-2xl border-zen-sand/40 shadow-zen bg-white overflow-hidden">
          <CardContent className="p-6">
            <h2 className="text-sm font-bold text-zen-charcoal flex items-center gap-2 mb-4 pb-2 border-b border-zen-stone/60">
              <Store className="w-4 h-4 text-zen-matcha" />
              <span>Langkah 1: Pilih Cabang & Terapis</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Outlet Selector */}
              <div>
                <label className="block text-xs font-bold text-zen-charcoal mb-1.5 flex items-center justify-between">
                  <span>Cabang Outlet <span className="text-red-500">*</span></span>
                  {isOutletRestricted && (
                    <span className="text-[10px] text-zen-matcha font-semibold">Terkunci (Cabang Anda)</span>
                  )}
                </label>
                <select
                  value={selectedOutlet}
                  onChange={(e) => setSelectedOutlet(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-zen-sand/60 text-xs font-semibold text-zen-charcoal focus:ring-2 focus:ring-zen-matcha/30 disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                  disabled={loadingInitial || isOutletRestricted}
                >
                  <option value="" disabled>Pilih Outlet...</option>
                  {(isOutletRestricted && user?.kode_outlet
                    ? outlets.filter((o) => o.kode_outlet === user.kode_outlet)
                    : outlets
                  ).map((o) => (
                    <option key={o.kode_outlet} value={o.kode_outlet}>
                      {o.kode_outlet} - {o.name_outlet}
                    </option>
                  ))}
                </select>
              </div>

              {/* Therapist Selector */}
              <div>
                <label className="block text-xs font-bold text-zen-charcoal mb-1.5 flex items-center justify-between">
                  <span>Pilih Terapis (TR / TB) <span className="text-red-500">*</span></span>
                  {loadingTherapists && (
                    <span className="text-[10px] text-zen-muted animate-pulse">Memuat...</span>
                  )}
                </label>
                <select
                  value={selectedKaryawan}
                  onChange={(e) => setSelectedKaryawan(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-zen-sand/60 text-xs font-semibold text-zen-charcoal focus:ring-2 focus:ring-zen-matcha/30"
                  disabled={loadingTherapists || therapists.length === 0}
                >
                  {therapists.length === 0 ? (
                    <option value="">Tidak ada terapis aktif di cabang ini</option>
                  ) : (
                    therapists.map((t) => {
                      const dualTag = t.primary_kodekaryawan
                        ? ` • Alias → ${t.primary_kodekaryawan}`
                        : t.linked_aliases && t.linked_aliases.length > 0
                          ? ' • Utama'
                          : '';
                      return (
                        <option key={t.kodekaryawan} value={t.kodekaryawan}>
                          {t.namakaryawan || t.kodekaryawan} ({t.kodekaryawan} • {t.departemen || 'TR'}{dualTag})
                        </option>
                      );
                    })
                  )}
                </select>
              </div>

              {/* Tanggal Evaluasi */}
              <div>
                <label className="block text-xs font-bold text-zen-charcoal mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-zen-muted" />
                  <span>Tanggal Evaluasi</span>
                </label>
                <input
                  type="date"
                  value={tanggalReport}
                  onChange={(e) => setTanggalReport(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-zen-sand/60 text-xs font-semibold text-zen-charcoal focus:ring-2 focus:ring-zen-matcha/30"
                />
              </div>

              {/* Periode Payroll Dropdown */}
              <div>
                <label className="block text-xs font-bold text-zen-charcoal mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <CalendarRange className="w-3.5 h-3.5 text-zen-matcha" />
                    <span>Periode Payroll (5 Terakhir)</span>
                  </span>
                  {loadingPayrolls && (
                    <span className="text-[10px] text-zen-muted animate-pulse">Memuat...</span>
                  )}
                </label>
                <select
                  value={selectedPayrollPeriod}
                  onChange={(e) => setSelectedPayrollPeriod(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-zen-sand/60 text-xs font-semibold text-zen-charcoal focus:ring-2 focus:ring-zen-matcha/30"
                  disabled={loadingPayrolls || outletPayrollPeriods.length === 0}
                >
                  {outletPayrollPeriods.length === 0 ? (
                    <option value="">
                      {loadingPayrolls ? 'Memuat periode...' : 'Tidak ada data payroll cabang'}
                    </option>
                  ) : (
                    outletPayrollPeriods.map((p) => (
                      <option key={p.payrollperiode} value={p.payrollperiode}>
                        {hrdEvaluationService.formatPayrollPeriodLabel(p.payrollperiode)}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            {/* Selected Therapist Details & Parsed Date Range Badge with Photo */}
            {selectedTherapistObj && (() => {
              const displayFotoUrl = selectedTherapistObj.foto_url || selectedTherapistObj.primary_foto_url;
              return (
              <div className="mt-4 p-3.5 bg-zen-paper/60 rounded-xl border border-zen-sand/40 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex items-center space-x-3.5">
                  {displayFotoUrl ? (
                    <img
                      src={displayFotoUrl}
                      alt={selectedTherapistObj.namakaryawan || 'Terapis'}
                      onClick={() => {
                        setPreviewPhotoUrl(displayFotoUrl);
                        setPreviewPhotoName(selectedTherapistObj.namakaryawan || 'Terapis');
                        setPhotoPreviewOpen(true);
                      }}
                      className="w-14 h-14 rounded-full object-cover border-2 border-zen-matcha shadow-xs cursor-pointer hover:border-zen-moss hover:scale-105 transition-all"
                      title={
                        !selectedTherapistObj.foto_url && selectedTherapistObj.primary_foto_url
                          ? `Foto mengikuti ID Utama (${selectedTherapistObj.primary_kodekaryawan})`
                          : 'Klik untuk melihat foto ukuran penuh'
                      }
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-zen-charcoal text-white font-bold flex flex-col items-center justify-center border-2 border-zen-sand shadow-xs">
                      <span className="text-sm tracking-wider">{getInitials(selectedTherapistObj.namakaryawan || '')}</span>
                      <span className="text-[9px] text-zen-sand font-mono">{selectedTherapistObj.departemen || 'TR'}</span>
                    </div>
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-zen-charcoal text-sm">
                        {selectedTherapistObj.namakaryawan}
                      </span>
                      {selectedTherapistObj.departemen && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-zen-matcha/15 text-zen-moss border border-zen-matcha/30">
                          {selectedTherapistObj.departemen === 'TR' ? 'Reflexology (TR)' : 'Body Massage (TB)'}
                        </span>
                      )}
                      {selectedTherapistObj.primary_kodekaryawan && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200">
                          Alias dari ID Utama: {selectedTherapistObj.primary_kodekaryawan}
                          {selectedTherapistObj.primary_departemen ? ` (${selectedTherapistObj.primary_departemen})` : ''}
                        </span>
                      )}
                      {selectedTherapistObj.linked_aliases && selectedTherapistObj.linked_aliases.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Dual Kompetensi (Utama)
                        </span>
                      )}
                    </div>
                    <div className="text-zen-muted text-xs mt-0.5 flex items-center gap-2 font-mono">
                      <span>Kode: <strong className="text-zen-charcoal">{selectedTherapistObj.kodekaryawan}</strong></span>
                      {selectedTherapistObj.idkaryawan && (
                        <>
                          <span>•</span>
                          <span>ID: {selectedTherapistObj.idkaryawan}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedPeriodOption?.startDate && selectedPeriodOption?.endDate ? (
                    <Badge variant="outline" className="bg-white border-zen-matcha/40 text-zen-moss font-mono text-xs font-bold px-2.5 py-1">
                      📅 Rentang Periode Evaluasi: {selectedPeriodOption.startDate} s/d {selectedPeriodOption.endDate}
                    </Badge>
                  ) : (
                    <span className="text-[11px] text-zen-muted italic">
                      Periode payroll belum dipilih
                    </span>
                  )}
                  <Badge variant="outline" className="font-mono text-[10px] bg-white border-zen-sand/60">
                    {selectedTherapistObj.departemen === 'TR' ? 'Reflexology (TR)' : 'Body Massage (TB)'}
                  </Badge>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Aktif
                  </span>
                </div>
              </div>
              );
            })()}

            {/* Matrix Data Kehadiran dari Payroll Data */}
            {selectedPeriodOption && selectedKaryawan && (
              <div className="mt-4 pt-4 border-t border-zen-stone/40">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xs font-bold text-zen-charcoal flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-zen-matcha" />
                      <span>Rekap Kehadiran Terapis (ot_hrd_karyawan_payroll_details)</span>
                    </h3>
                    {employeePayrollDetail && employeePayrollDetail.kodekaryawan !== selectedKaryawan && (
                      <Badge
                        variant="outline"
                        className="bg-indigo-50 text-indigo-800 border-indigo-200 font-semibold text-[10.5px]"
                      >
                        Sumber Rekap Kehadiran: ID Utama {employeePayrollDetail.kodekaryawan}
                        {selectedTherapistObj?.primary_departemen
                          ? ` (${selectedTherapistObj.primary_departemen})`
                          : ''}
                      </Badge>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-zen-muted">
                    Periode: {selectedPeriodOption.payrollperiode}
                  </span>
                </div>

                {loadingAttendance ? (
                  <div className="py-4 text-center text-xs text-zen-muted animate-pulse">
                    Memeriksa rekap kehadiran dari data payroll...
                  </div>
                ) : !employeePayrollDetail ? (
                  <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/70 text-xs text-amber-900 flex items-start gap-2">
                    <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <span>
                      Data payroll/absensi untuk terapis ini pada periode tersebut belum diposting oleh admin cabang. Anda tetap dapat melanjutkan dan menyimpan evaluasi (kolom rekap kehadiran akan dikosongkan).
                    </span>
                  </div>
                ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                  {/* H. Alpa */}
                  <div className={`p-2.5 rounded-xl border text-center transition-all ${(employeePayrollDetail.attendance?.halpa || 0) > 0
                      ? 'bg-red-50/70 border-red-200 text-red-900'
                      : 'bg-zen-paper/40 border-zen-sand/30 text-zen-charcoal'
                    }`}>
                    <span className="text-[10px] font-semibold text-zen-muted block">H. Alpa</span>
                    <span className={`text-base font-extrabold ${(employeePayrollDetail.attendance?.halpa || 0) > 0 ? 'text-red-600' : 'text-zen-charcoal'
                      }`}>
                      {employeePayrollDetail.attendance?.halpa ?? 0}
                    </span>
                  </div>

                  {/* H. Cuti */}
                  <div className="p-2.5 rounded-xl border bg-zen-paper/40 border-zen-sand/30 text-center text-zen-charcoal">
                    <span className="text-[10px] font-semibold text-zen-muted block">H. Cuti</span>
                    <span className="text-base font-extrabold text-zen-charcoal">
                      {employeePayrollDetail.attendance?.hcuti ?? 0}
                    </span>
                  </div>

                  {/* H. Terlambat < 30 Menit */}
                  <div className={`p-2.5 rounded-xl border text-center transition-all ${(employeePayrollDetail.attendance?.hlate1 || 0) > 0
                      ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                      : 'bg-zen-paper/40 border-zen-sand/30 text-zen-charcoal'
                    }`}>
                    <span className="text-[10px] font-semibold text-zen-muted block leading-tight">Terlambat &lt;30m</span>
                    <span className={`text-base font-extrabold ${(employeePayrollDetail.attendance?.hlate1 || 0) > 0 ? 'text-amber-600' : 'text-zen-charcoal'
                      }`}>
                      {employeePayrollDetail.attendance?.hlate1 ?? 0}
                    </span>
                  </div>

                  {/* H. Terlambat > 30 Menit */}
                  <div className={`p-2.5 rounded-xl border text-center transition-all ${(employeePayrollDetail.attendance?.hlate2 || 0) > 0
                      ? 'bg-orange-50/70 border-orange-200 text-orange-900'
                      : 'bg-zen-paper/40 border-zen-sand/30 text-zen-charcoal'
                    }`}>
                    <span className="text-[10px] font-semibold text-zen-muted block leading-tight">Terlambat &gt;30m</span>
                    <span className={`text-base font-extrabold ${(employeePayrollDetail.attendance?.hlate2 || 0) > 0 ? 'text-orange-600' : 'text-zen-charcoal'
                      }`}>
                      {employeePayrollDetail.attendance?.hlate2 ?? 0}
                    </span>
                  </div>

                  {/* H. Sakit */}
                  <div className="p-2.5 rounded-xl border bg-zen-paper/40 border-zen-sand/30 text-center text-zen-charcoal">
                    <span className="text-[10px] font-semibold text-zen-muted block">H. Sakit</span>
                    <span className="text-base font-extrabold text-zen-charcoal">
                      {employeePayrollDetail.attendance?.hsakit ?? 0}
                    </span>
                  </div>

                  {/* H. Under Time */}
                  <div className={`p-2.5 rounded-xl border text-center transition-all ${(employeePayrollDetail.attendance?.hunder || 0) > 0
                      ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                      : 'bg-zen-paper/40 border-zen-sand/30 text-zen-charcoal'
                    }`}>
                    <span className="text-[10px] font-semibold text-zen-muted block">Under Time</span>
                    <span className={`text-base font-extrabold ${(employeePayrollDetail.attendance?.hunder || 0) > 0 ? 'text-amber-600' : 'text-zen-charcoal'
                      }`}>
                      {employeePayrollDetail.attendance?.hunder ?? 0}
                    </span>
                  </div>

                  {/* H. Tidak Absen */}
                  <div className={`p-2.5 rounded-xl border text-center transition-all ${(employeePayrollDetail.attendance?.hitidakabsen || 0) > 0
                      ? 'bg-red-50/70 border-red-200 text-red-900'
                      : 'bg-zen-paper/40 border-zen-sand/30 text-zen-charcoal'
                    }`}>
                    <span className="text-[10px] font-semibold text-zen-muted block">Tidak Absen</span>
                    <span className={`text-base font-extrabold ${(employeePayrollDetail.attendance?.hitidakabsen || 0) > 0 ? 'text-red-600' : 'text-zen-charcoal'
                      }`}>
                      {employeePayrollDetail.attendance?.hitidakabsen ?? 0}
                    </span>
                  </div>

                  {/* H. Ijin Tidak Masuk */}
                  <div className={`p-2.5 rounded-xl border text-center transition-all ${(employeePayrollDetail.attendance?.hitidakmasuk || 0) > 0
                      ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                      : 'bg-zen-paper/40 border-zen-sand/30 text-zen-charcoal'
                    }`}>
                    <span className="text-[10px] font-semibold text-zen-muted block leading-tight">Ijin Tdk Masuk</span>
                    <span className={`text-base font-extrabold ${(employeePayrollDetail.attendance?.hitidakmasuk || 0) > 0 ? 'text-amber-600' : 'text-zen-charcoal'
                      }`}>
                      {employeePayrollDetail.attendance?.hitidakmasuk ?? 0}
                    </span>
                  </div>
                </div>
                )}
              </div>
            )}

            {/* Rekap Treatment & By Request Terapis (ot_pos_trans_master) */}
            {selectedPeriodOption && (
              <div className="mt-4 pt-4 border-t border-zen-stone/40">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Activity className="w-4 h-4 text-zen-matcha" />
                    <h3 className="text-xs font-bold text-zen-charcoal">
                      Rekap Treatment Terapis (ot_pos_trans_master)
                    </h3>
                    {(selectedTherapistObj?.primary_kodekaryawan ||
                      (selectedTherapistObj?.linked_aliases &&
                        selectedTherapistObj.linked_aliases.length > 0)) && (
                      <Badge
                        variant="outline"
                        className="bg-amber-50 text-amber-900 border-amber-200 text-[10px] font-semibold"
                      >
                        Khusus kompetensi {selectedTherapistObj.departemen} ({selectedKaryawan})
                      </Badge>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-zen-muted">
                    ({selectedPeriodOption.startDate} s/d {selectedPeriodOption.endDate})
                  </span>
                </div>

                {loadingTreatmentSummary ? (
                  <div className="py-4 text-center text-xs text-zen-muted animate-pulse">
                    Memuat data treatment &amp; by request terapis...
                  </div>
                ) : (
                  (() => {
                    const requestPct =
                      treatmentSummary.totalTreatment > 0
                        ? ((treatmentSummary.totalByRequest / treatmentSummary.totalTreatment) * 100).toFixed(1)
                        : '0.0';
                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-xl border border-zen-sand/40 bg-zen-paper/40 flex items-center justify-between">
                          <div>
                            <span className="text-[11px] font-semibold text-zen-muted block">
                              Total Treatment
                            </span>
                            <div className="flex items-baseline gap-1.5 mt-1">
                              <span className="text-2xl font-extrabold text-zen-charcoal">
                                {treatmentSummary.totalTreatment.toLocaleString('id-ID')}
                              </span>
                              <span className="text-xs font-semibold text-zen-muted">
                                Treatment
                              </span>
                            </div>
                            <span className="text-[10px] text-zen-muted block mt-0.5">
                              Total transaksi selesai pada periode payroll terpilih
                            </span>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-zen-matcha/15 border border-zen-matcha/30 flex items-center justify-center text-zen-moss">
                            <Activity className="w-5 h-5" />
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl border border-zen-matcha/30 bg-zen-matcha/5 flex items-center justify-between">
                          <div>
                            <span className="text-[11px] font-semibold text-zen-moss block">
                              Total by Request
                            </span>
                            <div className="flex items-baseline gap-1.5 mt-1">
                              <span className="text-2xl font-extrabold text-zen-moss">
                                {treatmentSummary.totalByRequest.toLocaleString('id-ID')}
                              </span>
                              <span className="text-xs font-semibold text-zen-muted">
                                Request
                              </span>
                            </div>
                            <span className="text-[10px] text-zen-muted block mt-0.5">
                              {requestPct}% dari total treatment
                            </span>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-zen-matcha/15 border border-zen-matcha/30 flex items-center justify-center text-zen-moss">
                            <HeartHandshake className="w-5 h-5" />
                          </div>
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
            )}

            {/* Guest Rating Terapis (web_guest_rating_submissions) */}
            {selectedPeriodOption && (
              <div className="mt-4 pt-4 border-t border-zen-stone/40">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500" />
                    <h3 className="text-xs font-bold text-zen-charcoal">
                      Guest Rating Terapis (web_guest_rating_submissions)
                    </h3>
                    {(selectedTherapistObj?.primary_kodekaryawan ||
                      (selectedTherapistObj?.linked_aliases &&
                        selectedTherapistObj.linked_aliases.length > 0)) && (
                      <Badge
                        variant="outline"
                        className="bg-amber-50 text-amber-900 border-amber-200 text-[10px] font-semibold"
                      >
                        Khusus kompetensi {selectedTherapistObj.departemen} ({selectedKaryawan})
                      </Badge>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-zen-muted">
                    ({selectedPeriodOption.startDate} s/d {selectedPeriodOption.endDate})
                  </span>
                </div>

                {loadingGuestRating ? (
                  <div className="py-4 text-center text-xs text-zen-muted animate-pulse">
                    Memuat data Guest Rating terapis...
                  </div>
                ) : guestRatingSummary.ratedCount === 0 ? (
                  <div className="p-3 bg-zen-paper/50 rounded-xl border border-zen-sand/40 text-xs text-zen-muted flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Info className="w-4 h-4 text-zen-sand flex-shrink-0" />
                      <span>
                        Belum ada penilaian tamu (<strong>0 trans_id dinilai</strong>) pada rentang periode payroll ini.
                      </span>
                    </div>
                    <span className="font-mono font-bold text-zen-charcoal">-</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(() => {
                      const responsePct =
                        treatmentSummary.totalTreatment > 0
                          ? ((guestRatingSummary.ratedCount / treatmentSummary.totalTreatment) * 100).toFixed(1)
                          : null;
                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="p-3.5 rounded-xl border border-amber-200/80 bg-amber-50/50 flex items-center justify-between">
                            <div>
                              <span className="text-[11px] font-semibold text-amber-800 block">
                                Rata-Rata Guest Rating (Skala 10)
                              </span>
                              <div className="flex items-baseline gap-1.5 mt-1">
                                <span className="text-2xl font-extrabold text-amber-700">
                                  {guestRatingSummary.averageScore10.toFixed(2)}
                                </span>
                                <span className="text-xs font-semibold text-zen-muted">
                                  / 10
                                </span>
                              </div>
                              <span className="text-[10px] text-amber-800/80 block mt-0.5">
                                Setara {guestRatingSummary.averageStar5.toFixed(2)} ★ / 5 (tr_rate &times; 2)
                              </span>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-600">
                              <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
                            </div>
                          </div>

                          <div className="p-3.5 rounded-xl border border-zen-sand/40 bg-zen-paper/40 flex items-center justify-between">
                            <div>
                              <span className="text-[11px] font-semibold text-zen-muted block">
                                Total Penilaian Tamu (trans_id)
                              </span>
                              <div className="flex items-baseline gap-1.5 mt-1">
                                <span className="text-2xl font-extrabold text-zen-charcoal">
                                  {guestRatingSummary.ratedCount.toLocaleString('id-ID')}
                                </span>
                                <span className="text-xs font-semibold text-zen-muted">
                                  Transaksi Dinilai
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                {responsePct !== null ? (
                                  <span className="text-[10px] text-zen-muted">
                                    {responsePct}% dari {treatmentSummary.totalTreatment.toLocaleString('id-ID')} treatment
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-zen-muted">
                                    Penilaian masuk pada periode payroll ini
                                  </span>
                                )}
                                {guestRatingSummary.badRatingCount > 0 && (
                                  <Badge className="bg-red-100 text-red-700 border border-red-200 text-[9.5px] px-1.5 py-0 font-bold">
                                    {guestRatingSummary.badRatingCount} rating &lt; 3★
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-zen-matcha/15 border border-zen-matcha/30 flex items-center justify-center text-zen-moss">
                              <MessageSquare className="w-5 h-5" />
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {guestRatingSummary.items.some((it) => it.tr_notes || it.tr_tags.length > 0) && (
                      <div className="rounded-xl border border-zen-sand/40 bg-zen-paper/30 p-3">
                        <div className="text-[11px] font-bold text-zen-charcoal mb-2 flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-zen-matcha" />
                          <span>Catatan &amp; Tag Ulasan Tamu</span>
                        </div>
                        <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                          {guestRatingSummary.items
                            .filter((it) => it.tr_notes || it.tr_tags.length > 0)
                            .map((it) => (
                              <div
                                key={it.uid}
                                className="p-2.5 rounded-lg bg-white border border-zen-sand/30 text-[11px] space-y-1"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-[10px] text-zen-muted">
                                    {it.tanggal || '-'} {it.trans_id ? `• ${it.trans_id}` : ''}
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded font-bold text-[10px] border ${
                                      it.tr_rate < 3
                                        ? 'bg-red-50 text-red-700 border-red-200'
                                        : 'bg-amber-50 text-amber-800 border-amber-200'
                                    }`}
                                  >
                                    {it.tr_rate} ★ (Skor {it.scaled_rate.toFixed(1)})
                                  </span>
                                </div>
                                {it.tr_tags.length > 0 && (
                                  <div className="flex flex-wrap gap-1">
                                    {it.tr_tags.map((tag, idx) => (
                                      <span
                                        key={`${it.uid}-tag-${idx}`}
                                        className="px-1.5 py-0.5 rounded-full bg-zen-paper text-zen-charcoal border border-zen-sand/40 text-[10px]"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                {it.tr_notes && (
                                  <p className="text-zen-charcoal italic">"{it.tr_notes}"</p>
                                )}
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Tabel Catatan Kesalahan Terapis (hrd_tr_faults) */}
            {selectedPeriodOption && (
              <div className="mt-4 pt-4 border-t border-zen-stone/40">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                    <h3 className="text-xs font-bold text-zen-charcoal">
                      Catatan Kesalahan Terapis Pada Periode Evaluasi ({selectedPeriodOption.startDate} s/d {selectedPeriodOption.endDate})
                    </h3>
                    {(selectedTherapistObj?.primary_kodekaryawan ||
                      (selectedTherapistObj?.linked_aliases &&
                        selectedTherapistObj.linked_aliases.length > 0)) && (
                      <Badge
                        variant="outline"
                        className="bg-amber-50 text-amber-900 border-amber-200 text-[10px] font-semibold"
                      >
                        Khusus kompetensi {selectedTherapistObj.departemen} ({selectedKaryawan})
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zen-muted font-medium">
                      Total Poin Pengurang:
                    </span>
                    <Badge
                      className={`font-mono text-xs font-black px-2.5 py-0.5 ${totalPengurang > 0
                          ? 'bg-red-500 text-white border-red-600'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        }`}
                    >
                      {totalPengurang > 0 ? `-${totalPengurang} Poin` : '0 Poin (Nihil)'}
                    </Badge>
                  </div>
                </div>

                {loadingFaults ? (
                  <div className="py-4 text-center text-xs text-zen-muted animate-pulse">
                    Memeriksa catatan kesalahan terapis...
                  </div>
                ) : periodFaults.length === 0 ? (
                  <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200/60 text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>
                      Terapis ini <strong>tidak memiliki catatan kesalahan (faults)</strong> pada rentang tanggal periode evaluasi terpilih.
                    </span>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-zen-sand/40">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-zen-paper text-zen-charcoal uppercase font-bold text-[10px] tracking-wider border-b border-zen-sand/40">
                        <tr>
                          <th className="px-3 py-2">Tanggal</th>
                          <th className="px-3 py-2">Nama Kesalahan</th>
                          <th className="px-3 py-2">Kategori</th>
                          <th className="px-3 py-2 text-center">Pengurang</th>
                          <th className="px-3 py-2">Keterangan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zen-stone/40 bg-white">
                        {periodFaults.map((f) => (
                          <tr key={f.uid} className="hover:bg-zen-paper/30 transition-colors">
                            <td className="px-3 py-2 font-mono whitespace-nowrap text-zen-charcoal">
                              {f.tanggal}
                            </td>
                            <td className="px-3 py-2 font-semibold text-zen-charcoal">
                              {f.nama_faults}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${f.kategori === 'Berat'
                                    ? 'bg-red-50 text-red-700 border-red-200'
                                    : f.kategori === 'Sedang'
                                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                                      : 'bg-blue-50 text-blue-700 border-blue-200'
                                  }`}
                              >
                                {f.kategori}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-center font-mono font-bold text-red-600 whitespace-nowrap">
                              -{f.pengurang}
                            </td>
                            <td className="px-3 py-2 text-zen-muted text-[11px]">
                              {f.keterangan || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* STEP 3: 3 RECENT EVALUATIONS HISTORY PEEK */}
        <Card className="rounded-2xl border-zen-sand/40 shadow-zen bg-white overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-zen-stone/60">
              <h2 className="text-sm font-bold text-zen-charcoal flex items-center gap-2">
                <History className="w-4 h-4 text-zen-matcha" />
                <span>3 Riwayat Evaluasi Terakhir Karyawan Ini</span>
              </h2>
              {loadingHistory && (
                <span className="text-xs text-zen-muted animate-pulse">Memuat riwayat...</span>
              )}
            </div>

            {recentEvaluations.length === 0 ? (
              <div className="py-6 text-center text-xs text-zen-muted bg-zen-paper/30 rounded-xl border border-dashed border-zen-sand/40">
                <Info className="w-5 h-5 mx-auto mb-1 text-zen-sand" />
                <p>Belum ada catatan evaluasi sebelumnya untuk terapis ini.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {recentEvaluations.map((rev, idx) => (
                  <div
                    key={rev.uid || idx}
                    className="p-3.5 bg-zen-paper/50 rounded-xl border border-zen-sand/40 hover:border-zen-matcha/50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-semibold text-zen-muted flex items-center gap-1">
                        <Clock className="w-3 h-3 text-zen-sand" />
                        {rev.tanggal_report}
                      </span>
                      <span
                        className={`text-xs font-black px-2 py-0.5 rounded-full border ${rev.nilai_total >= 8.5
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : rev.nilai_total >= 7.0
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                      >
                        Skor: {Number(rev.nilai_total).toFixed(1)} / 10
                      </span>
                    </div>

                    <p className="text-xs font-bold text-zen-charcoal mb-0.5 font-mono text-[11px]">
                      {rev.kode_report}
                    </p>
                    {rev.payrollperiode && (
                      <p className="text-[10px] font-mono text-zen-moss mb-1">
                        Periode: {rev.payrollperiode}
                      </p>
                    )}

                    <p className="text-[11px] text-zen-muted line-clamp-2 italic">
                      "{rev.kesimpulan || 'Tidak ada catatan kesimpulan'}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* STEP 4: VARIABLE EVALUATION MATRIX */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-serif text-zen-charcoal flex items-center gap-2">
              <Award className="w-5 h-5 text-zen-matcha" />
              <span>Langkah 2: Penilaian Variabel Standar (Default Nilai: 5, Maksimal: 10)</span>
            </h2>
            <span className="text-xs text-zen-muted">
              Total {formItems.length} variabel penilaian
            </span>
          </div>

          {groupedItems.map((group) => (
            <Card key={group.categoryId} className="rounded-2xl border-zen-sand/40 shadow-zen bg-white overflow-hidden">
              <div className="bg-zen-paper/80 px-5 py-3 border-b border-zen-stone/60 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-zen-charcoal flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-zen-matcha"></span>
                  {group.categoryName}
                </span>
                <span className="text-[11px] text-zen-muted">
                  {group.items.length} variabel
                </span>
              </div>

              <CardContent className="p-5 divide-y divide-zen-stone/40">
                {group.items.map((item) => (
                  <div key={item.variable_id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-2.5">
                      {/* Variable Name & Guide */}
                      <div className="sm:max-w-md">
                        <p className="text-sm font-bold text-zen-charcoal">
                          {item.nama_variable}
                        </p>
                        {item.deskripsi && (
                          <p className="text-xs text-zen-muted mt-0.5 leading-relaxed">
                            {item.deskripsi}
                          </p>
                        )}
                      </div>

                      {/* Score Selector (Buttons 1 to 10) */}
                      <div className="flex flex-col items-end">
                        <div className="flex items-center gap-1 bg-zen-paper p-1 rounded-xl border border-zen-sand/40">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                            const isSelected = item.nilai_variable === num;
                            return (
                              <button
                                key={num}
                                type="button"
                                onClick={() => handleScoreChange(item.variable_id, num)}
                                className={`w-6 h-7 sm:w-7 sm:h-8 rounded-lg text-xs font-bold transition-all ${isSelected
                                    ? 'bg-zen-matcha text-white shadow-xs scale-105'
                                    : 'text-zen-charcoal hover:bg-white hover:text-zen-moss'
                                  }`}
                              >
                                {num}
                              </button>
                            );
                          })}
                        </div>
                        <span className="text-[10px] text-zen-muted font-medium mt-1">
                          Nilai terpilih: <strong className="text-zen-moss font-bold">{item.nilai_variable}</strong> / 10
                        </span>
                      </div>
                    </div>

                    {/* Catatan Variabel Text Input */}
                    <div className="mt-2">
                      <Input
                        type="text"
                        placeholder="Catatan / observasi spesifik untuk variabel ini (opsional)..."
                        value={item.catatan_variable}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleNotesChange(item.variable_id, e.target.value)}
                        className="h-8 text-xs rounded-xl bg-zen-paper/30 border-zen-sand/40"
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* STEP 5: FINAL SCORE SUMMARY & KESIMPULAN */}
        <Card className="rounded-2xl border-zen-sand/40 shadow-zen bg-white overflow-hidden">
          <CardContent className="p-6">
            <h2 className="text-sm font-bold text-zen-charcoal flex items-center gap-2 mb-4 pb-2 border-b border-zen-stone/60">
              <Sparkles className="w-4 h-4 text-zen-matcha" />
              <span>Langkah 3: Kesimpulan & Nilai Total Evaluasi</span>
            </h2>

            {/* 3 Summary Score Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {/* Card 1: Total Langkah 2: Variabel Standar */}
              <div className="p-4 rounded-2xl bg-zen-paper/60 border border-zen-sand/50 text-center flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-zen-muted uppercase tracking-wider block mb-1">
                    Total Langkah 2: Variabel Standar
                  </span>
                  <div className="flex items-baseline justify-center">
                    <span className="text-3xl font-extrabold text-zen-charcoal tracking-tight">
                      {rataRataVariabel.toFixed(1)}
                    </span>
                    <span className="text-xs text-zen-muted ml-1">/ 10</span>
                  </div>
                </div>
                <p className="text-[10px] text-zen-muted mt-2">
                  Total Skor: <strong className="text-zen-charcoal font-bold">{sumSkorVariabel}</strong> dari {formItems.length * 10} ({formItems.length} variabel)
                </p>
              </div>

              {/* Card 2: Total Poin Pengurang */}
              <div className="p-4 rounded-2xl bg-zen-paper/60 border border-zen-sand/50 text-center flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-zen-muted uppercase tracking-wider block mb-1">
                    Total Poin Pengurang (Pelanggaran)
                  </span>
                  <div className="flex items-baseline justify-center">
                    <span className={`text-3xl font-extrabold tracking-tight ${totalPengurang > 0 ? 'text-red-600' : 'text-zen-moss'
                      }`}>
                      {totalPengurang > 0 ? `-${totalPengurang}` : '0'}
                    </span>
                    <span className="text-xs text-zen-muted ml-1">Poin</span>
                  </div>
                </div>
                <p className="text-[10px] text-zen-muted mt-2">
                  {periodFaults.length > 0 ? (
                    <span className="text-red-600 font-semibold">{periodFaults.length} catatan kesalahan terapis</span>
                  ) : (
                    <span>Nihil (0 demerit kesalahan)</span>
                  )}
                </p>
              </div>

              {/* Card 3: Nilai Total Rata-Rata Akhir */}
              <div className="p-4 rounded-2xl bg-zen-matcha/10 border border-zen-matcha/30 text-center flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-bold text-zen-moss uppercase tracking-wider block mb-1">
                    Nilai Total Rata-Rata Akhir
                  </span>
                  <div className="flex items-baseline justify-center">
                    <span className="text-3xl font-black text-zen-charcoal tracking-tight">
                      {nilaiTotalAkhir.toFixed(1)}
                    </span>
                    <span className="text-xs text-zen-muted ml-1">/ 10</span>
                  </div>

                  <div className="mt-2">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${nilaiTotalAkhir >= 8.5
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : nilaiTotalAkhir >= 7.0
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                    >
                      {nilaiTotalAkhir >= 8.5
                        ? 'Sangat Baik (Exceeds Standard)'
                        : nilaiTotalAkhir >= 7.0
                          ? 'Baik (Meets Standard)'
                          : 'Perlu Bimbingan (Needs Improvement)'}
                    </span>
                  </div>
                </div>
                <p className="text-[9px] text-zen-muted mt-2 font-mono">
                  ({sumSkorVariabel} skor - {totalPengurang} pengurang) / {formItems.length} var
                </p>
              </div>
            </div>

            {/* Kesimpulan Text Area */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-zen-charcoal mb-1">
                  Kesimpulan & Catatan Evaluator <span className="text-red-500">*</span>
                </label>
                <Textarea
                  placeholder="Tuliskan kesimpulan evaluasi kinerja, apresiasi, atau rekomendasi tindakan perbaikan (coaching/training) untuk terapis ini..."
                  value={kesimpulan}
                  onChange={(e) => setKesimpulan(e.target.value)}
                  rows={4}
                  className="rounded-xl text-xs leading-relaxed"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div className="text-[11px] text-zen-muted flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-zen-matcha" />
                  <span>Rekap Kehadiran, Total Treatment/By Request, dan Guest Rating tersimpan otomatis pada laporan tanpa mengubah Nilai Total Akhir.</span>
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="rounded-xl bg-zen-matcha hover:bg-zen-moss text-white px-6 font-bold shadow-sm"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {submitting ? 'Menyimpan...' : 'Simpan Laporan Evaluasi'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Modal Konfirmasi Pembaruan Laporan Evaluasi Duplikat */}
        <Dialog
          open={duplicateDialogOpen}
          onOpenChange={(open) => {
            if (!open && !submitting) handleCancelUpdateExisting();
          }}
        >
          <DialogContent className="sm:max-w-lg bg-white dark:bg-[#22221B] border-zen-sand dark:border-[#38382E] p-6">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base font-bold font-serif text-zen-charcoal dark:text-[#EBE6DF]">
                <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <span>Laporan Evaluasi Sudah Ada</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-zen-muted dark:text-[#A6A095] pt-1 leading-relaxed">
                Laporan evaluasi untuk terapis ini pada periode payroll yang dipilih sudah tersimpan sebelumnya. Setiap terapis hanya diperbolehkan memiliki 1 laporan pada periode payroll yang sama.
              </DialogDescription>
            </DialogHeader>

            {existingEvaluations[0] && (
              <div className="space-y-3 my-1">
                <div className="p-4 rounded-xl bg-zen-paper/70 dark:bg-[#191914] border border-zen-sand/60 dark:border-[#38382E] space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-zen-sand/40 dark:border-[#38382E]">
                    <div>
                      <p className="font-bold text-zen-charcoal dark:text-[#EBE6DF]">
                        {selectedTherapistObj?.namakaryawan || selectedKaryawan}
                      </p>
                      <p className="text-[11px] font-mono text-zen-muted dark:text-[#A6A095]">
                        Kode: {selectedKaryawan}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="font-mono text-[11px] bg-white dark:bg-[#22221B] border-zen-matcha/40 text-zen-moss dark:text-[#9BB33B]"
                    >
                      {existingEvaluations[0].payrollperiode || selectedPayrollPeriod}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <span className="text-[10px] text-zen-muted dark:text-[#A6A095] block">
                        No. Laporan Sebelumnya
                      </span>
                      <span className="font-mono font-bold text-zen-charcoal dark:text-[#EBE6DF]">
                        {existingEvaluations[0].kode_report}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-zen-muted dark:text-[#A6A095] block">
                        Tanggal Evaluasi
                      </span>
                      <span className="font-mono font-semibold text-zen-charcoal dark:text-[#EBE6DF]">
                        {existingEvaluations[0].tanggal_report}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-zen-muted dark:text-[#A6A095] block">
                        Nilai Total Sebelumnya
                      </span>
                      <span className="font-bold text-zen-moss dark:text-[#9BB33B]">
                        {Number(existingEvaluations[0].nilai_total).toFixed(1)} / 10
                      </span>
                      <span className="text-[10px] text-zen-muted dark:text-[#A6A095] ml-1.5">
                        (Pengurang: -{existingEvaluations[0].total_pengurang ?? 0})
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-zen-muted dark:text-[#A6A095] block">
                        Terakhir Diperbarui Oleh
                      </span>
                      <span className="font-semibold text-zen-charcoal dark:text-[#EBE6DF] truncate block">
                        {existingEvaluations[0].update_by_name ||
                          existingEvaluations[0].created_by_name ||
                          'Petugas'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-1">
                    <span className="text-[10px] text-zen-muted dark:text-[#A6A095] block">
                      Kesimpulan Sebelumnya
                    </span>
                    <p className="text-[11px] text-zen-charcoal dark:text-[#EBE6DF] italic line-clamp-2 mt-0.5">
                      "{existingEvaluations[0].kesimpulan || 'Tidak ada catatan kesimpulan'}"
                    </p>
                  </div>
                </div>

                {existingEvaluations.length > 1 && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
                    Ditemukan <strong>{existingEvaluations.length}</strong> data duplikat pada periode payroll ini. Memilih pembaruan akan memperbarui laporan terbaru dan membersihkan duplikat lainnya agar hanya tersisa 1 laporan.
                  </div>
                )}

                <p className="text-xs font-semibold text-zen-charcoal dark:text-[#EBE6DF]">
                  Apakah Anda ingin memperbarui laporan evaluasi sebelumnya dengan hasil penilaian yang baru?
                </p>
              </div>
            )}

            <DialogFooter className="gap-2 sm:gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={submitting}
                onClick={handleCancelUpdateExisting}
                className="rounded-xl border-zen-sand/70 text-zen-charcoal dark:text-[#EBE6DF] text-xs font-semibold"
              >
                Tidak, Batalkan
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={submitting}
                onClick={handleConfirmUpdateExisting}
                className="rounded-xl bg-zen-matcha hover:bg-zen-moss text-white text-xs font-bold"
              >
                {submitting ? 'Memperbarui...' : 'Ya, Perbarui Laporan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal Pratinjau Foto Terapis Ukuran Penuh */}
        <Dialog open={photoPreviewOpen} onOpenChange={setPhotoPreviewOpen}>
          <DialogContent className="sm:max-w-md bg-white border-zen-sand p-4">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold text-zen-charcoal truncate">
                Foto Resmi: {previewPhotoName}
              </DialogTitle>
            </DialogHeader>
            {previewPhotoUrl && (
              <div className="flex items-center justify-center p-3">
                <img
                  src={previewPhotoUrl}
                  alt={previewPhotoName}
                  className="max-h-[65vh] max-w-full rounded-2xl object-contain border border-zen-sand/60 shadow-md"
                />
              </div>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPhotoPreviewOpen(false)}
                className="border-zen-sand text-xs"
              >
                Tutup
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

export default TrCreateEvaluationPage;


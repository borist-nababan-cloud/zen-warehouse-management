import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { format, startOfMonth, startOfYear, subDays } from 'date-fns'
import {
  AlertTriangle,
  Calendar,
  ExternalLink,
  Eye,
  Filter,
  Lock,
  MessageCircle,
  MessageSquare,
  Printer,
  RefreshCw,
  Search,
  Star,
  Store,
  UserCheck,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { DashboardLayout } from '@/components/layout/Sidebar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAuthUser } from '@/hooks/useAuth'
import {
  crmGuestRatingService,
  type GuestRatingFilterType,
  type GuestRatingRow,
} from '@/services/crmGuestRatingService'
import { masterOutletService } from '@/services/masterOutletService'
import type { MasterOutlet } from '@/types/database'
import { printReportA4 } from '@/utils/reportPrintUtils'

type DatePreset = 'TODAY' | 'WEEK' | 'MONTH' | 'YEAR' | 'CUSTOM'

function getDateRangeForPreset(preset: Exclude<DatePreset, 'CUSTOM'>): { from: string; to: string } {
  const today = new Date()
  const to = format(today, 'yyyy-MM-dd')

  if (preset === 'TODAY') {
    return { from: to, to }
  }
  if (preset === 'WEEK') {
    return { from: format(subDays(today, 6), 'yyyy-MM-dd'), to }
  }
  if (preset === 'YEAR') {
    return { from: format(startOfYear(today), 'yyyy-MM-dd'), to }
  }
  return { from: format(startOfMonth(today), 'yyyy-MM-dd'), to }
}

function formatVisitDate(dateStr?: string | null): string {
  if (!dateStr) return '-'
  try {
    const parsed = new Date(`${dateStr.slice(0, 10)}T00:00:00`)
    if (isNaN(parsed.getTime())) return String(dateStr)
    return format(parsed, 'dd/MMM/yyyy')
  } catch {
    return String(dateStr)
  }
}

function formatSubmittedWib(ts?: string | null): string {
  if (!ts) return '-'
  try {
    const parsed = new Date(ts)
    if (isNaN(parsed.getTime())) return String(ts)
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(parsed)
  } catch {
    return String(ts)
  }
}

function formatCombinedNotes(row: GuestRatingRow): string {
  const parts: string[] = []
  if (row.outlet_notes?.trim()) {
    parts.push(`[Out] ${row.outlet_notes.trim()}`)
  }
  if (row.tr_notes?.trim()) {
    parts.push(`[TR] ${row.tr_notes.trim()}`)
  }
  if (row.room_notes?.trim()) {
    parts.push(`[Rm] ${row.room_notes.trim()}`)
  }
  return parts.length > 0 ? parts.join(' | ') : '-'
}

function getGuestDisplay(row: GuestRatingRow): string {
  if (row.as_anonim) return 'Anonim'
  return row.guest_name?.trim() || '-'
}

function buildWhatsAppUrl(phone?: string | null): string | null {
  if (!phone) return null
  const digits = phone.replace(/\D/g, '')
  if (!digits) return null
  const normalized = digits.startsWith('0')
    ? `62${digits.slice(1)}`
    : digits.startsWith('8')
      ? `62${digits}`
      : digits
  if (normalized.length < 8) return null
  return `https://wa.me/${normalized}?text=${encodeURIComponent('Hai, kami dari Zen Family Spa')}`
}

function getScoreBadgeClass(score: number): string {
  if (score <= 2) {
    return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
  }
  if (score === 3) {
    return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
  }
  return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
}

function getStatusFilterLabel(filter: GuestRatingFilterType): string {
  if (filter === 'BAD') return 'Perlu Atensi (< 3★)'
  if (filter === 'GOOD') return 'Baik (≥ 3★)'
  return 'Semua Rating'
}

export function GuestRatingReportPage() {
  const { user } = useAuthUser()
  const roleId = Number(user?.user_role || 0)
  const canSelectOutlet = [5, 8, 13, 18, 20].includes(roleId)
  const isOutletLockedRole = [14, 15].includes(roleId)

  const initialRange = useMemo(() => getDateRangeForPreset('MONTH'), [])
  const [dateFrom, setDateFrom] = useState<string>(initialRange.from)
  const [dateTo, setDateTo] = useState<string>(initialRange.to)
  const [activePreset, setActivePreset] = useState<DatePreset>('MONTH')
  const [selectedOutlet, setSelectedOutlet] = useState<string>('ALL')
  const [ratingFilter, setRatingFilter] = useState<GuestRatingFilterType>('ALL')
  const [searchInput, setSearchInput] = useState<string>('')

  const [appliedFilters, setAppliedFilters] = useState<{
    dateFrom: string
    dateTo: string
    selectedOutlet: string
    ratingFilter: GuestRatingFilterType
    search: string
  }>({
    dateFrom: initialRange.from,
    dateTo: initialRange.to,
    selectedOutlet: 'ALL',
    ratingFilter: 'ALL',
    search: '',
  })

  const [selectedRow, setSelectedRow] = useState<GuestRatingRow | null>(null)
  const [isPrinting, setIsPrinting] = useState(false)

  const { data: outletOptions = [] } = useQuery<MasterOutlet[]>({
    queryKey: ['crm-guest-rating-outlets', roleId, user?.kode_outlet],
    queryFn: async () => {
      if (canSelectOutlet) {
        return masterOutletService.getAllOutlets(false)
      }
      if (isOutletLockedRole && user?.kode_outlet) {
        try {
          const own = await masterOutletService.getOutletByCode(user.kode_outlet)
          return own ? [own] : []
        } catch {
          return []
        }
      }
      return []
    },
    enabled: Boolean(user?.id),
  })

  const {
    data: report,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      'crm-guest-rating-report',
      user?.id,
      appliedFilters.dateFrom,
      appliedFilters.dateTo,
      canSelectOutlet ? appliedFilters.selectedOutlet : user?.kode_outlet,
      appliedFilters.ratingFilter,
      appliedFilters.search,
    ],
    queryFn: () =>
      crmGuestRatingService.getReport({
        dateFrom: appliedFilters.dateFrom,
        dateTo: appliedFilters.dateTo,
        kodeOutlet: canSelectOutlet ? appliedFilters.selectedOutlet : user?.kode_outlet || undefined,
        ratingFilter: appliedFilters.ratingFilter,
        search: appliedFilters.search,
      }),
    enabled: Boolean(user?.id),
  })

  useEffect(() => {
    if (error instanceof Error) {
      toast.error(error.message)
    }
  }, [error])

  const rows = report?.rows ?? []
  const summary = report?.summary ?? {
    total_count: 0,
    bad_count: 0,
    good_count: 0,
    avg_overall: 0,
    avg_outlet: 0,
    avg_therapist: 0,
    avg_room: 0,
    anon_count: 0,
    named_count: 0,
  }

  const effectiveLockedOutlet = report?.locked_outlet || user?.kode_outlet || ''
  const lockedOutletDetail = useMemo(
    () => outletOptions.find((o) => o.kode_outlet === effectiveLockedOutlet),
    [outletOptions, effectiveLockedOutlet]
  )

  const applyDatePreset = useCallback(
    (preset: Exclude<DatePreset, 'CUSTOM'>) => {
      const range = getDateRangeForPreset(preset)
      setDateFrom(range.from)
      setDateTo(range.to)
      setActivePreset(preset)
      setAppliedFilters({
        dateFrom: range.from,
        dateTo: range.to,
        selectedOutlet,
        ratingFilter,
        search: searchInput.trim(),
      })
    },
    [selectedOutlet, ratingFilter, searchInput]
  )

  const handleApplyFilter = useCallback(() => {
    if (dateFrom && dateTo && dateFrom > dateTo) {
      toast.error('Tanggal Mulai tidak boleh lebih besar dari Tanggal Sampai')
      return
    }
    setAppliedFilters({
      dateFrom,
      dateTo,
      selectedOutlet,
      ratingFilter,
      search: searchInput.trim(),
    })
  }, [dateFrom, dateTo, selectedOutlet, ratingFilter, searchInput])

  const handlePrint = async () => {
    if (rows.length === 0) {
      toast.error('Tidak ada data untuk dicetak')
      return
    }

    setIsPrinting(true)
    try {
      const printableRows = rows.map((row, idx) => {
        const outletLabel = row.name_outlet
          ? `${row.kode_outlet} - ${row.name_outlet}`
          : row.kode_outlet
        const therapistRoom = [
          row.namakaryawan || row.kodekaryawan || '-',
          row.room_id ? `Rm: ${row.room_id}` : '',
        ]
          .filter(Boolean)
          .join(' / ')

        return [
          idx + 1,
          formatVisitDate(row.tanggal),
          outletLabel,
          therapistRoom,
          Number(row.outlet_rate || 0),
          Number(row.tr_rate || 0),
          Number(row.room_rate || 0),
          Number(row.avg_rate || 0).toFixed(2),
          getGuestDisplay(row),
          formatCombinedNotes(row),
        ]
      })

      await printReportA4({
        title: 'Guest Rating Report',
        subtitle: 'Laporan penilaian tamu berdasarkan tanggal kunjungan (Outlet, Terapis, dan Ruangan).',
        canSelectOutlet,
        selectedOutlet: canSelectOutlet ? appliedFilters.selectedOutlet : effectiveLockedOutlet,
        userOutletCode: effectiveLockedOutlet,
        availableOutlets: outletOptions,
        startDate: appliedFilters.dateFrom,
        endDate: appliedFilters.dateTo,
        statusLabel: getStatusFilterLabel(appliedFilters.ratingFilter),
        extraFilters: [
          { label: 'Acuan Tanggal', value: 'Tanggal Kunjungan' },
          ...(appliedFilters.search
            ? [{ label: 'Pencarian', value: appliedFilters.search }]
            : []),
        ],
        summaryItems: [
          { label: 'Total Ulasan', value: `${summary.total_count} Ulasan` },
          { label: 'Rata-rata Total', value: `${summary.avg_overall.toFixed(2)} / 5.00` },
          { label: 'Rata-rata Outlet', value: summary.avg_outlet.toFixed(2) },
          { label: 'Rata-rata Terapis', value: summary.avg_therapist.toFixed(2) },
          { label: 'Rata-rata Ruangan', value: summary.avg_room.toFixed(2) },
          { label: 'Perlu Atensi (< 3★)', value: `${summary.bad_count} Ulasan` },
        ],
        columns: [
          { header: 'No', align: 'center', width: '4%' },
          { header: 'Tgl Kunj.', align: 'center', width: '9%' },
          { header: 'Outlet', align: 'left', width: '11%' },
          { header: 'Terapis / Ruang', align: 'left', width: '15%' },
          { header: 'Out', align: 'center', width: '5%' },
          { header: 'TR', align: 'center', width: '5%' },
          { header: 'Rm', align: 'center', width: '5%' },
          { header: 'Avg', align: 'center', width: '6%' },
          { header: 'Tamu', align: 'left', width: '10%' },
          { header: 'Catatan', align: 'left', width: '30%' },
        ],
        rows: printableRows,
        totalRow: [
          '',
          'RATA-RATA',
          '',
          `${summary.total_count} Ulasan`,
          summary.avg_outlet.toFixed(2),
          summary.avg_therapist.toFixed(2),
          summary.avg_room.toFixed(2),
          summary.avg_overall.toFixed(2),
          `${summary.bad_count} <3★`,
          '',
        ],
        rowsPerPage: 16,
      })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menyiapkan pratinjau cetak A4'
      toast.error(msg)
    } finally {
      setIsPrinting(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Star className="h-6 w-6 text-amber-500 fill-amber-400" />
              CRM Guest Rating Report
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Laporan ulasan dan penilaian kepuasan tamu berdasarkan tanggal kunjungan (Outlet, Terapis, &amp; Ruangan).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isOutletLockedRole && (
              <Badge variant="outline" className="h-9 px-3 gap-1.5 text-xs font-medium bg-amber-50/70 border-amber-300 text-amber-800 dark:bg-amber-950/30 dark:border-amber-700 dark:text-amber-300">
                <Lock className="h-3.5 w-3.5" />
                Cabang Terkunci: {effectiveLockedOutlet}
                {lockedOutletDetail?.name_outlet ? ` — ${lockedOutletDetail.name_outlet}` : ''}
              </Badge>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => refetch()}
              disabled={isLoading || isFetching}
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
              Muat Ulang
            </Button>
            <Button
              type="button"
              onClick={handlePrint}
              disabled={isLoading || isPrinting || rows.length === 0}
              className="gap-2"
            >
              <Printer className="h-4 w-4" />
              {isPrinting ? 'Menyiapkan Cetak...' : 'Print'}
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                Filter Laporan (Acuan: Tanggal Kunjungan)
              </CardTitle>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { key: 'TODAY', label: 'Hari Ini' },
                    { key: 'WEEK', label: '7 Hari' },
                    { key: 'MONTH', label: 'Bulan Ini' },
                    { key: 'YEAR', label: 'Tahun Ini' },
                  ] as const
                ).map((preset) => (
                  <Button
                    key={preset.key}
                    type="button"
                    size="sm"
                    variant={activePreset === preset.key ? 'default' : 'outline'}
                    onClick={() => applyDatePreset(preset.key)}
                    className="h-8 text-xs"
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 items-end">
              <div className="lg:col-span-2 space-y-1.5">
                <Label htmlFor="guest-rating-date-from" className="text-xs font-medium">
                  Dari Tanggal
                </Label>
                <div className="relative">
                  <Calendar className="h-4 w-4 text-muted-foreground absolute left-2.5 top-2.5 pointer-events-none" />
                  <Input
                    id="guest-rating-date-from"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => {
                      setDateFrom(e.target.value)
                      setActivePreset('CUSTOM')
                    }}
                    className="pl-8"
                  />
                </div>
              </div>

              <div className="lg:col-span-2 space-y-1.5">
                <Label htmlFor="guest-rating-date-to" className="text-xs font-medium">
                  Sampai Tanggal
                </Label>
                <div className="relative">
                  <Calendar className="h-4 w-4 text-muted-foreground absolute left-2.5 top-2.5 pointer-events-none" />
                  <Input
                    id="guest-rating-date-to"
                    type="date"
                    value={dateTo}
                    onChange={(e) => {
                      setDateTo(e.target.value)
                      setActivePreset('CUSTOM')
                    }}
                    className="pl-8"
                  />
                </div>
              </div>

              {canSelectOutlet && (
                <div className="lg:col-span-3 space-y-1.5">
                  <Label className="text-xs font-medium">Outlet / Cabang</Label>
                  <Select value={selectedOutlet} onValueChange={setSelectedOutlet}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih outlet" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">Semua Outlet (ALL)</SelectItem>
                      {outletOptions.map((o) => (
                        <SelectItem key={o.kode_outlet} value={o.kode_outlet}>
                          {o.kode_outlet} — {o.name_outlet}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className={canSelectOutlet ? 'lg:col-span-2 space-y-1.5' : 'lg:col-span-3 space-y-1.5'}>
                <Label className="text-xs font-medium">Kategori Rating</Label>
                <Select
                  value={ratingFilter}
                  onValueChange={(v) => setRatingFilter(v as GuestRatingFilterType)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua Rating</SelectItem>
                    <SelectItem value="BAD">Perlu Atensi (&lt; 3★)</SelectItem>
                    <SelectItem value="GOOD">Baik (≥ 3★)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className={canSelectOutlet ? 'lg:col-span-2 space-y-1.5' : 'lg:col-span-4 space-y-1.5'}>
                <Label htmlFor="guest-rating-search" className="text-xs font-medium">
                  Pencarian
                </Label>
                <div className="relative">
                  <Search className="h-4 w-4 text-muted-foreground absolute left-2.5 top-2.5 pointer-events-none" />
                  <Input
                    id="guest-rating-search"
                    type="text"
                    placeholder="Terapis, ruang, trans, catatan..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleApplyFilter()
                    }}
                    className="pl-8"
                  />
                </div>
              </div>

              <div className="lg:col-span-1">
                <Button type="button" onClick={handleApplyFilter} disabled={isLoading || isFetching} className="w-full">
                  Tampilkan
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Total Ulasan
                </span>
                <Users className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="mt-2 text-2xl font-bold">{summary.total_count}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                Baik: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{summary.good_count}</span>
                {' · '}Anonim: <span className="font-semibold">{summary.anon_count}</span>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Rata-rata Skor Total
                </span>
                <Star className="h-4 w-4 text-amber-500 fill-amber-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold">{summary.avg_overall.toFixed(2)}</span>
                <span className="text-sm text-muted-foreground">/ 5.00</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Rata-rata gabungan 3 dimensi penilaian
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Rata-rata Per Dimensi
                </span>
                <Store className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-md bg-muted/50 px-1.5 py-1">
                  <div className="text-[11px] text-muted-foreground">Outlet</div>
                  <div className="text-sm font-bold">{summary.avg_outlet.toFixed(2)}</div>
                </div>
                <div className="rounded-md bg-muted/50 px-1.5 py-1">
                  <div className="text-[11px] text-muted-foreground">Terapis</div>
                  <div className="text-sm font-bold">{summary.avg_therapist.toFixed(2)}</div>
                </div>
                <div className="rounded-md bg-muted/50 px-1.5 py-1">
                  <div className="text-[11px] text-muted-foreground">Ruangan</div>
                  <div className="text-sm font-bold">{summary.avg_room.toFixed(2)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={summary.bad_count > 0 ? 'border-rose-300 dark:border-rose-800' : ''}>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Perlu Atensi (&lt; 3★)
                </span>
                <AlertTriangle
                  className={`h-4 w-4 ${summary.bad_count > 0 ? 'text-rose-600' : 'text-muted-foreground'}`}
                />
              </div>
              <div
                className={`mt-2 text-2xl font-bold ${
                  summary.bad_count > 0 ? 'text-rose-600 dark:text-rose-400' : ''
                }`}
              >
                {summary.bad_count}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {summary.total_count > 0
                  ? `${((summary.bad_count / summary.total_count) * 100).toFixed(1)}% dari total ulasan`
                  : 'Belum ada ulasan pada periode ini'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Table */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">
                Daftar Ulasan Tamu ({rows.length})
              </CardTitle>
              <span className="text-xs text-muted-foreground">
                Periode Kunjungan: {formatVisitDate(appliedFilters.dateFrom)} s/d {formatVisitDate(appliedFilters.dateTo)}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[46px] text-center">No</TableHead>
                    <TableHead className="min-w-[130px]">Tgl Kunjungan</TableHead>
                    <TableHead className="min-w-[140px]">Outlet</TableHead>
                    <TableHead className="min-w-[180px]">Terapis &amp; Ruangan</TableHead>
                    <TableHead className="w-[70px] text-center">Outlet</TableHead>
                    <TableHead className="w-[70px] text-center">Terapis</TableHead>
                    <TableHead className="w-[75px] text-center">Ruangan</TableHead>
                    <TableHead className="min-w-[105px] text-center">Rata-rata</TableHead>
                    <TableHead className="min-w-[120px]">Tamu</TableHead>
                    <TableHead className="min-w-[240px]">Catatan &amp; Tag</TableHead>
                    <TableHead className="w-[80px] text-center">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={11} className="h-32 text-center text-muted-foreground">
                        Memuat data laporan guest rating...
                      </TableCell>
                    </TableRow>
                  ) : rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={11} className="h-32 text-center text-muted-foreground">
                        Tidak ada data ulasan tamu pada rentang tanggal dan filter yang dipilih.
                      </TableCell>
                    </TableRow>
                  ) : (
                    rows.map((row, idx) => {
                      const combinedNotes = formatCombinedNotes(row)
                      const totalTags =
                        (row.outlet_tags?.length || 0) +
                        (row.tr_tags?.length || 0) +
                        (row.room_tags?.length || 0)
                      return (
                        <TableRow
                          key={row.uid}
                          className={
                            row.is_bad_rating
                              ? 'bg-rose-50/40 hover:bg-rose-50/70 dark:bg-rose-950/15 dark:hover:bg-rose-950/25'
                              : undefined
                          }
                        >
                          <TableCell className="text-center text-xs text-muted-foreground">
                            {idx + 1}
                          </TableCell>
                          <TableCell>
                            <div className="font-medium text-sm">{formatVisitDate(row.tanggal)}</div>
                            <div className="text-[11px] text-muted-foreground">
                              Kirim: {formatSubmittedWib(row.submitted_at)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium text-sm">{row.kode_outlet}</div>
                            <div className="text-xs text-muted-foreground line-clamp-1">
                              {row.name_outlet || '-'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium text-sm">
                              {row.namakaryawan || row.kodekaryawan || '-'}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {row.kodekaryawan ? `ID: ${row.kodekaryawan}` : ''}
                              {row.kodekaryawan && row.room_id ? ' · ' : ''}
                              {row.room_id ? `Ruang: ${row.room_id}` : ''}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className={getScoreBadgeClass(row.outlet_rate)}>
                              {row.outlet_rate}★
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className={getScoreBadgeClass(row.tr_rate)}>
                              {row.tr_rate}★
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className={getScoreBadgeClass(row.room_rate)}>
                              {row.room_rate}★
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="font-semibold text-sm">
                              {Number(row.avg_rate || 0).toFixed(2)}
                            </div>
                            {row.is_bad_rating && (
                              <Badge variant="destructive" className="mt-0.5 text-[10px] px-1.5 py-0">
                                Perlu Atensi
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm font-medium">{getGuestDisplay(row)}</div>
                            <div className="text-[11px] text-muted-foreground uppercase">
                              {row.language || 'id'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-xs text-foreground line-clamp-2" title={combinedNotes}>
                              {combinedNotes}
                            </div>
                            {totalTags > 0 && (
                              <div className="mt-1 text-[11px] text-muted-foreground">
                                {totalTags} tag dipilih
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedRow(row)}
                              className="h-8 px-2.5 gap-1 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Detail
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
                {rows.length > 0 && (
                  <TableFooter>
                    <TableRow className="font-semibold">
                      <TableCell colSpan={4} className="text-right text-xs uppercase tracking-wide">
                        Rata-rata ({summary.total_count} Ulasan)
                      </TableCell>
                      <TableCell className="text-center text-sm">{summary.avg_outlet.toFixed(2)}</TableCell>
                      <TableCell className="text-center text-sm">{summary.avg_therapist.toFixed(2)}</TableCell>
                      <TableCell className="text-center text-sm">{summary.avg_room.toFixed(2)}</TableCell>
                      <TableCell className="text-center text-sm font-bold text-primary">
                        {summary.avg_overall.toFixed(2)}
                      </TableCell>
                      <TableCell colSpan={3} className="text-xs text-muted-foreground">
                        Perlu Atensi (&lt; 3★): {summary.bad_count} ulasan
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                )}
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detail Modal */}
      <Dialog open={Boolean(selectedRow)} onOpenChange={(open) => !open && setSelectedRow(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedRow && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  Detail Ulasan Tamu
                </DialogTitle>
                <DialogDescription>
                  Kode Rating: <span className="font-mono font-medium">{selectedRow.ratingcode}</span>
                  {selectedRow.trans_id ? ` · No. Transaksi: ${selectedRow.trans_id}` : ''}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Therapist & Visit Metadata */}
                <div className="flex flex-col gap-4 rounded-lg border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    {selectedRow.therapist_photo_url ? (
                      <img
                        src={selectedRow.therapist_photo_url}
                        alt={selectedRow.namakaryawan || 'Terapis'}
                        className="h-12 w-12 rounded-full object-cover border"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold border">
                        <UserCheck className="h-5 w-5" />
                      </div>
                    )}
                    <div>
                      <div className="font-semibold text-sm">
                        {selectedRow.namakaryawan || selectedRow.kodekaryawan || 'Terapis tidak tercatat'}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {selectedRow.kodekaryawan ? `Kode: ${selectedRow.kodekaryawan}` : ''}
                        {selectedRow.departemen ? ` (${selectedRow.departemen})` : ''}
                        {selectedRow.room_id ? ` · Ruang ${selectedRow.room_id}` : ''}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Outlet: <span className="font-medium text-foreground">{selectedRow.kode_outlet}</span>
                        {selectedRow.name_outlet ? ` — ${selectedRow.name_outlet}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="text-xs text-muted-foreground">Rata-rata Skor</div>
                    <div className="text-2xl font-bold flex items-center sm:justify-end gap-1">
                      {Number(selectedRow.avg_rate || 0).toFixed(2)}
                      <Star className="h-5 w-5 text-amber-500 fill-amber-400" />
                    </div>
                    {selectedRow.is_bad_rating && (
                      <Badge variant="destructive" className="mt-1">
                        Perlu Atensi (&lt; 3★)
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Guest & Timestamp Meta */}
                <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 rounded-lg border p-3">
                  <div>
                    <div className="text-muted-foreground">Tgl Kunjungan</div>
                    <div className="font-semibold mt-0.5">{formatVisitDate(selectedRow.tanggal)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Waktu Kirim (WIB)</div>
                    <div className="font-semibold mt-0.5">{formatSubmittedWib(selectedRow.submitted_at)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Nama Tamu</div>
                    <div className="font-semibold mt-0.5">{getGuestDisplay(selectedRow)}</div>
                    {!selectedRow.as_anonim && selectedRow.guest_email && (
                      <div className="text-[11px] text-muted-foreground break-all">
                        {selectedRow.guest_email}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="text-muted-foreground">Bahasa / Notifikasi</div>
                    <div className="font-semibold mt-0.5 uppercase">
                      {selectedRow.language || 'id'}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {selectedRow.notified_at
                        ? `Alert: ${formatSubmittedWib(selectedRow.notified_at)}`
                        : 'Tanpa alert'}
                    </div>
                  </div>
                </div>

                {/* WhatsApp Customer Contact */}
                {(() => {
                  const waUrl = buildWhatsAppUrl(selectedRow.customer_phone_wa)
                  return (
                    <div className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="text-xs">
                        <div className="text-muted-foreground">No. WhatsApp Tamu (POS)</div>
                        <div className="font-mono font-semibold text-sm mt-0.5">
                          {selectedRow.customer_phone_wa || 'Tidak tersedia'}
                        </div>
                      </div>
                      {waUrl ? (
                        <Button
                          asChild
                          size="sm"
                          className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <a href={waUrl} target="_blank" rel="noopener noreferrer">
                            <MessageCircle className="h-4 w-4" />
                            WhatsApp Tamu
                            <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                          </a>
                        </Button>
                      ) : (
                        <Button type="button" size="sm" variant="outline" disabled>
                          <MessageCircle className="h-4 w-4 mr-1.5" />
                          WhatsApp Tidak Tersedia
                        </Button>
                      )}
                    </div>
                  )
                })()}

                {/* 3 Dimension Cards */}
                {(
                  [
                    {
                      title: '1. Penilaian Outlet & Resepsionis',
                      score: selectedRow.outlet_rate,
                      tags: selectedRow.outlet_tags || [],
                      notes: selectedRow.outlet_notes,
                    },
                    {
                      title: '2. Penilaian Terapis',
                      score: selectedRow.tr_rate,
                      tags: selectedRow.tr_tags || [],
                      notes: selectedRow.tr_notes,
                    },
                    {
                      title: '3. Penilaian Ruangan & Kebersihan',
                      score: selectedRow.room_rate,
                      tags: selectedRow.room_tags || [],
                      notes: selectedRow.room_notes,
                    },
                  ] as const
                ).map((dim) => (
                  <div key={dim.title} className="rounded-lg border p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{dim.title}</span>
                      <Badge variant="outline" className={getScoreBadgeClass(dim.score)}>
                        {dim.score} / 5 ★
                      </Badge>
                    </div>
                    {dim.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {dim.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs font-normal">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground bg-muted/40 rounded-md p-2.5 whitespace-pre-wrap">
                      {dim.notes?.trim() ? dim.notes : 'Tidak ada catatan tambahan.'}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}

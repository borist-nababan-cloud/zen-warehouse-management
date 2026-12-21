import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { format, parseISO } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FilterX,
  Link2,
  Link2Off,
  Lock,
  Pencil,
  RefreshCw,
  Search,
  Sparkles,
  Store,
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SearchableSelect } from '@/components/ui/searchable-select'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAuthUser } from '@/hooks/useAuth'
import {
  posMasterMenuService,
  type PosMasterMenuRow,
} from '@/services/posMasterMenuService'

const MULTI_OUTLET_ROLES = [5, 8, 18]
const NONE_WEB_SERVICE_VALUE = '__NONE__'
const PAGE_SIZE = 50

function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)
}

function formatKomisi(typeKomisi: number, valueKomisi: number): {
  label: string
  className: string
} {
  const val = Number(valueKomisi) || 0
  if (val <= 0) {
    return {
      label: '0% (Tanpa Komisi)',
      className:
        'bg-stone-100 text-stone-600 border-stone-200 dark:bg-[#2F2F26] dark:text-[#A6A095] dark:border-[#38382E]',
    }
  }
  if (typeKomisi === 1) {
    return {
      label: formatRupiah(val),
      className:
        'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800',
    }
  }
  return {
    label: `${val}%`,
    className:
      'bg-[#889D35]/15 text-[#6E8027] border-[#889D35]/30 dark:bg-[#9BB33B]/20 dark:text-[#9BB33B] dark:border-[#9BB33B]/40',
  }
}

function formatDateId(dateStr: string | null, withTime = false): string {
  if (!dateStr) return '—'
  try {
    const parsed = parseISO(dateStr)
    return format(parsed, withTime ? 'dd MMM yyyy HH:mm' : 'dd MMM yyyy', {
      locale: idLocale,
    })
  } catch {
    return dateStr
  }
}

export function PosMasterMenuPage() {
  const { user } = useAuthUser()
  const queryClient = useQueryClient()

  const userRole = user?.user_role ?? 0
  const isMultiOutlet = MULTI_OUTLET_ROLES.includes(userRole)
  const lockedOutlet = user?.kode_outlet?.trim() || ''

  const [selectedOutlet, setSelectedOutlet] = useState<string>(
    isMultiOutlet ? 'ALL' : lockedOutlet
  )
  const [filterTransType, setFilterTransType] = useState<'ALL' | 'BJ' | 'BA'>('ALL')
  const [filterTypeJasa, setFilterTypeJasa] = useState<'ALL' | 'BM' | 'RF' | 'NULL'>('ALL')
  const [filterLinkStatus, setFilterLinkStatus] = useState<'ALL' | 'LINKED' | 'UNLINKED'>('ALL')
  const [filterActive, setFilterActive] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [editingRow, setEditingRow] = useState<PosMasterMenuRow | null>(null)
  const [editWebMenu, setEditWebMenu] = useState<string>(NONE_WEB_SERVICE_VALUE)
  const [editActive, setEditActive] = useState<boolean>(true)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  useEffect(() => {
    if (!isMultiOutlet && lockedOutlet) {
      setSelectedOutlet(lockedOutlet)
    }
  }, [isMultiOutlet, lockedOutlet])

  const effectiveOutletQuery = isMultiOutlet ? selectedOutlet : lockedOutlet

  const outletsQuery = useQuery({
    queryKey: ['pos-master-menu-outlets'],
    queryFn: () => posMasterMenuService.getActiveOutlets(),
    enabled: isMultiOutlet,
  })

  const webServicesQuery = useQuery({
    queryKey: ['pos-master-menu-web-services'],
    queryFn: () => posMasterMenuService.getWebServices(),
  })

  const menusQuery = useQuery({
    queryKey: ['pos-master-menus', effectiveOutletQuery],
    queryFn: () => posMasterMenuService.getMasterMenus(effectiveOutletQuery),
    enabled: isMultiOutlet || Boolean(lockedOutlet),
  })

  const updateMutation = useMutation({
    mutationFn: (payload: { id: string; webMenu: string | null; active: boolean }) =>
      posMasterMenuService.updateMasterMenu(payload.id, payload.webMenu, payload.active),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['pos-master-menus'] })
    },
  })

  const allRows = menusQuery.data?.rows ?? []

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return allRows.filter((row) => {
      if (filterTransType !== 'ALL' && row.trans_type_id !== filterTransType) {
        return false
      }
      if (filterTypeJasa === 'NULL' && row.type_jasa !== null) {
        return false
      }
      if (
        filterTypeJasa !== 'ALL' &&
        filterTypeJasa !== 'NULL' &&
        row.type_jasa !== filterTypeJasa
      ) {
        return false
      }
      if (filterLinkStatus === 'LINKED' && !row.web_menu) {
        return false
      }
      if (filterLinkStatus === 'UNLINKED' && row.web_menu) {
        return false
      }
      if (filterActive === 'ACTIVE' && !row.active) {
        return false
      }
      if (filterActive === 'INACTIVE' && row.active) {
        return false
      }
      if (q) {
        const haystack = [
          row.menuid,
          row.local_menu_id,
          row.menuname,
          row.kode_outlet,
          row.name_outlet || '',
          row.web_service_name || '',
          row.web_service_code || '',
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [
    allRows,
    filterTransType,
    filterTypeJasa,
    filterLinkStatus,
    filterActive,
    searchTerm,
  ])

  useEffect(() => {
    setCurrentPage(1)
  }, [
    effectiveOutletQuery,
    filterTransType,
    filterTypeJasa,
    filterLinkStatus,
    filterActive,
    searchTerm,
  ])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE))
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredRows.slice(start, start + PAGE_SIZE)
  }, [filteredRows, currentPage])

  const webServiceOptions = useMemo(() => {
    const services = webServicesQuery.data ?? []
    return [
      {
        value: NONE_WEB_SERVICE_VALUE,
        label: '— Tidak Ditautkan (Kosong) —',
        subLabel: 'Lepas tautan Web Services',
      },
      ...services.map((ws) => ({
        value: ws.id,
        label: ws.name,
        subLabel: `${ws.category}${ws.duration_minutes ? ` • ${ws.duration_minutes} mnt` : ''} • ${ws.service_code}${!ws.active ? ' (Nonaktif)' : ''}`,
      })),
    ]
  }, [webServicesQuery.data])

  const handleOpenEdit = (row: PosMasterMenuRow) => {
    setEditingRow(row)
    setEditWebMenu(row.web_menu || NONE_WEB_SERVICE_VALUE)
    setEditActive(row.active)
  }

  const handleSaveEdit = async () => {
    if (!editingRow) return
    const targetWebMenu =
      editWebMenu === NONE_WEB_SERVICE_VALUE ? null : editWebMenu

    try {
      await updateMutation.mutateAsync({
        id: editingRow.id,
        webMenu: targetWebMenu,
        active: editActive,
      })
      toast.success(`Menu "${editingRow.menuname}" berhasil diperbarui`)
      setEditingRow(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memperbarui menu POS'
      toast.error(msg)
    }
  }

  const handleQuickToggleActive = async (row: PosMasterMenuRow, nextActive: boolean) => {
    setTogglingId(row.id)
    try {
      await updateMutation.mutateAsync({
        id: row.id,
        webMenu: row.web_menu,
        active: nextActive,
      })
      toast.success(
        `Status menu "${row.menuname}" diubah menjadi ${nextActive ? 'Aktif' : 'Nonaktif'}`
      )
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengubah status menu'
      toast.error(msg)
    } finally {
      setTogglingId(null)
    }
  }

  const handleResetFilters = () => {
    if (isMultiOutlet) setSelectedOutlet('ALL')
    setFilterTransType('ALL')
    setFilterTypeJasa('ALL')
    setFilterLinkStatus('ALL')
    setFilterActive('ALL')
    setSearchTerm('')
  }

  const summary = menusQuery.data?.summary ?? {
    total: 0,
    active: 0,
    inactive: 0,
    linked: 0,
    unlinked: 0,
  }

  const lockedOutletInfo = useMemo(() => {
    if (isMultiOutlet) return null
    const firstRow = allRows[0]
    return firstRow?.name_outlet
      ? `${lockedOutlet} — ${firstRow.name_outlet}`
      : lockedOutlet || 'Belum Ditetapkan'
  }, [isMultiOutlet, allRows, lockedOutlet])

  const showOutletColumn = isMultiOutlet && selectedOutlet === 'ALL'

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#889D35]/15 text-[#889D35] dark:bg-[#9BB33B]/20 dark:text-[#9BB33B]">
                <BookOpen className="h-5 w-5" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[#3C3C32] dark:text-[#EBE6DF]">
                Master Menu POS
              </h1>
            </div>
            <p className="text-sm text-[#3C3C32]/70 dark:text-[#A6A095] mt-1">
              Katalog layanan POS cabang (<span className="font-medium">BJ</span> &{' '}
              <span className="font-medium">BA</span>) tersinkron otomatis dari transaksi kasir.
              Anda dapat menautkan ke <span className="font-medium">Web Services</span> dan
              mengatur status aktif menu.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={() => void menusQuery.refetch()}
            disabled={menusQuery.isFetching}
            className="border-[#D2C0A7] dark:border-[#38382E] self-start sm:self-auto"
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${menusQuery.isFetching ? 'animate-spin' : ''}`}
            />
            Segarkan Data
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-[#D2C0A7]/70 dark:border-[#38382E] bg-white dark:bg-[#22221B]">
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium text-[#3C3C32]/70 dark:text-[#A6A095]">
                Total Menu POS
              </CardTitle>
              <BookOpen className="h-4 w-4 text-[#889D35] dark:text-[#9BB33B]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#3C3C32] dark:text-[#EBE6DF]">
                {summary.total}
              </div>
              <p className="text-xs text-[#3C3C32]/60 dark:text-[#A6A095] mt-0.5">
                {filteredRows.length} tampil sesuai filter
              </p>
            </CardContent>
          </Card>

          <Card className="border-[#D2C0A7]/70 dark:border-[#38382E] bg-white dark:bg-[#22221B]">
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium text-[#3C3C32]/70 dark:text-[#A6A095]">
                Menu Aktif
              </CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {summary.active}
              </div>
              <p className="text-xs text-[#3C3C32]/60 dark:text-[#A6A095] mt-0.5">
                {summary.inactive} menu nonaktif
              </p>
            </CardContent>
          </Card>

          <Card className="border-[#D2C0A7]/70 dark:border-[#38382E] bg-white dark:bg-[#22221B]">
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium text-[#3C3C32]/70 dark:text-[#A6A095]">
                Tertaut Web Service
              </CardTitle>
              <Link2 className="h-4 w-4 text-[#889D35] dark:text-[#9BB33B]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#889D35] dark:text-[#9BB33B]">
                {summary.linked}
              </div>
              <p className="text-xs text-[#3C3C32]/60 dark:text-[#A6A095] mt-0.5">
                Terhubung ke katalog global
              </p>
            </CardContent>
          </Card>

          <Card className="border-[#D2C0A7]/70 dark:border-[#38382E] bg-white dark:bg-[#22221B]">
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-xs font-medium text-[#3C3C32]/70 dark:text-[#A6A095]">
                Belum Ditautkan
              </CardTitle>
              <Link2Off className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-700 dark:text-amber-400">
                {summary.unlinked}
              </div>
              <p className="text-xs text-[#3C3C32]/60 dark:text-[#A6A095] mt-0.5">
                Menunggu pemetaan layanan
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border-[#D2C0A7]/70 dark:border-[#38382E] bg-white dark:bg-[#22221B]">
          <CardContent className="pt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              {/* Outlet Scope */}
              <div className="space-y-1.5">
                <Label className="text-xs text-[#3C3C32]/75 dark:text-[#A6A095]">
                  Cabang / Outlet
                </Label>
                {isMultiOutlet ? (
                  <Select value={selectedOutlet} onValueChange={setSelectedOutlet}>
                    <SelectTrigger className="border-[#D2C0A7] dark:border-[#38382E]">
                      <SelectValue placeholder="Pilih Outlet" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">Semua Outlet</SelectItem>
                      {(outletsQuery.data ?? []).map((o) => (
                        <SelectItem key={o.kode_outlet} value={o.kode_outlet}>
                          [{o.kode_outlet}] {o.name_outlet}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="h-9 px-3 rounded-md border border-[#D2C0A7] dark:border-[#38382E] bg-[#F8F5F1] dark:bg-[#191914] flex items-center gap-2 text-xs font-medium text-[#3C3C32] dark:text-[#EBE6DF]">
                    <Lock className="h-3.5 w-3.5 text-[#889D35] shrink-0" />
                    <span className="truncate">{lockedOutletInfo}</span>
                  </div>
                )}
              </div>

              {/* Trans Type */}
              <div className="space-y-1.5">
                <Label className="text-xs text-[#3C3C32]/75 dark:text-[#A6A095]">
                  Jenis Transaksi
                </Label>
                <Select
                  value={filterTransType}
                  onValueChange={(v) => setFilterTransType(v as 'ALL' | 'BJ' | 'BA')}
                >
                  <SelectTrigger className="border-[#D2C0A7] dark:border-[#38382E]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua (BJ & BA)</SelectItem>
                    <SelectItem value="BJ">BJ — Layanan Utama</SelectItem>
                    <SelectItem value="BA">BA — Tambahan (Add-on)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Type Jasa */}
              <div className="space-y-1.5">
                <Label className="text-xs text-[#3C3C32]/75 dark:text-[#A6A095]">
                  Tipe Jasa
                </Label>
                <Select
                  value={filterTypeJasa}
                  onValueChange={(v) =>
                    setFilterTypeJasa(v as 'ALL' | 'BM' | 'RF' | 'NULL')
                  }
                >
                  <SelectTrigger className="border-[#D2C0A7] dark:border-[#38382E]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua Tipe</SelectItem>
                    <SelectItem value="BM">BM — Body Massage</SelectItem>
                    <SelectItem value="RF">RF — Foot Reflexology</SelectItem>
                    <SelectItem value="NULL">Belum Terisi</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Web Service Link Status */}
              <div className="space-y-1.5">
                <Label className="text-xs text-[#3C3C32]/75 dark:text-[#A6A095]">
                  Tautan Web Service
                </Label>
                <Select
                  value={filterLinkStatus}
                  onValueChange={(v) =>
                    setFilterLinkStatus(v as 'ALL' | 'LINKED' | 'UNLINKED')
                  }
                >
                  <SelectTrigger className="border-[#D2C0A7] dark:border-[#38382E]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua Tautan</SelectItem>
                    <SelectItem value="LINKED">Sudah Ditautkan</SelectItem>
                    <SelectItem value="UNLINKED">Belum Ditautkan</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Active Status */}
              <div className="space-y-1.5">
                <Label className="text-xs text-[#3C3C32]/75 dark:text-[#A6A095]">
                  Status Menu
                </Label>
                <Select
                  value={filterActive}
                  onValueChange={(v) =>
                    setFilterActive(v as 'ALL' | 'ACTIVE' | 'INACTIVE')
                  }
                >
                  <SelectTrigger className="border-[#D2C0A7] dark:border-[#38382E]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua Status</SelectItem>
                    <SelectItem value="ACTIVE">Aktif</SelectItem>
                    <SelectItem value="INACTIVE">Nonaktif</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Search */}
              <div className="space-y-1.5">
                <Label className="text-xs text-[#3C3C32]/75 dark:text-[#A6A095]">
                  Cari Menu / ID
                </Label>
                <div className="relative">
                  <Search className="h-4 w-4 text-[#3C3C32]/50 dark:text-[#A6A095] absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Nama menu, menuid..."
                    className="pl-9 border-[#D2C0A7] dark:border-[#38382E]"
                  />
                </div>
              </div>
            </div>

            {(filterTransType !== 'ALL' ||
              filterTypeJasa !== 'ALL' ||
              filterLinkStatus !== 'ALL' ||
              filterActive !== 'ALL' ||
              searchTerm !== '' ||
              (isMultiOutlet && selectedOutlet !== 'ALL')) && (
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  className="text-xs text-[#3C3C32]/70 hover:text-[#3C3C32] dark:text-[#A6A095]"
                >
                  <FilterX className="h-3.5 w-3.5 mr-1.5" />
                  Reset Filter
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card className="border-[#D2C0A7]/70 dark:border-[#38382E] bg-white dark:bg-[#22221B] overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-[#F8F5F1] dark:bg-[#191914]">
                <TableRow className="border-[#D2C0A7]/60 dark:border-[#38382E]">
                  {showOutletColumn && (
                    <TableHead className="font-semibold text-[#3C3C32] dark:text-[#EBE6DF]">
                      Cabang
                    </TableHead>
                  )}
                  <TableHead className="font-semibold text-[#3C3C32] dark:text-[#EBE6DF]">
                    Menu ID
                  </TableHead>
                  <TableHead className="font-semibold text-[#3C3C32] dark:text-[#EBE6DF]">
                    Nama Menu POS
                  </TableHead>
                  <TableHead className="font-semibold text-[#3C3C32] dark:text-[#EBE6DF]">
                    Jenis / Tipe
                  </TableHead>
                  <TableHead className="font-semibold text-[#3C3C32] dark:text-[#EBE6DF] text-right">
                    Harga Cabang
                  </TableHead>
                  <TableHead className="font-semibold text-[#3C3C32] dark:text-[#EBE6DF] text-center">
                    Komisi
                  </TableHead>
                  <TableHead className="font-semibold text-[#3C3C32] dark:text-[#EBE6DF]">
                    Tautan Web Service
                  </TableHead>
                  <TableHead className="font-semibold text-[#3C3C32] dark:text-[#EBE6DF] text-center">
                    Aktif
                  </TableHead>
                  <TableHead className="font-semibold text-[#3C3C32] dark:text-[#EBE6DF]">
                    Diperbarui
                  </TableHead>
                  <TableHead className="font-semibold text-[#3C3C32] dark:text-[#EBE6DF] text-right">
                    Aksi
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {menusQuery.isLoading ? (
                  <TableRow>
                    <TableCell
                      colSpan={showOutletColumn ? 10 : 9}
                      className="text-center py-12 text-sm text-[#3C3C32]/60 dark:text-[#A6A095]"
                    >
                      Memuat daftar Master Menu POS...
                    </TableCell>
                  </TableRow>
                ) : menusQuery.isError ? (
                  <TableRow>
                    <TableCell
                      colSpan={showOutletColumn ? 10 : 9}
                      className="text-center py-12 text-sm text-red-600 dark:text-red-400"
                    >
                      Gagal memuat data Master Menu POS. Silakan coba segarkan data.
                    </TableCell>
                  </TableRow>
                ) : paginatedRows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={showOutletColumn ? 10 : 9}
                      className="text-center py-12 text-sm text-[#3C3C32]/60 dark:text-[#A6A095]"
                    >
                      Tidak ada data menu POS yang sesuai dengan filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedRows.map((row) => (
                    <TableRow
                      key={row.id}
                      className={`border-[#D2C0A7]/40 dark:border-[#38382E] ${
                        !row.active ? 'opacity-65 bg-stone-50/50 dark:bg-[#191914]/40' : ''
                      }`}
                    >
                      {showOutletColumn && (
                        <TableCell className="whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <Badge
                              variant="outline"
                              className="border-[#D2C0A7] dark:border-[#38382E] font-mono text-xs"
                            >
                              {row.kode_outlet}
                            </Badge>
                            <span className="text-xs text-[#3C3C32]/75 dark:text-[#A6A095] max-w-[140px] truncate">
                              {row.name_outlet || '-'}
                            </span>
                          </div>
                        </TableCell>
                      )}

                      <TableCell className="whitespace-nowrap">
                        <div className="font-mono text-xs font-semibold text-[#3C3C32] dark:text-[#EBE6DF]">
                          {row.menuid}
                        </div>
                        {row.local_menu_id !== row.menuid && (
                          <div className="font-mono text-[11px] text-[#3C3C32]/55 dark:text-[#A6A095]">
                            Lokal: {row.local_menu_id}
                          </div>
                        )}
                      </TableCell>

                      <TableCell>
                        <div className="font-medium text-sm text-[#3C3C32] dark:text-[#EBE6DF]">
                          {row.menuname}
                        </div>
                        {row.lama && row.lama > 0 ? (
                          <div className="inline-flex items-center gap-1 text-[11px] text-[#3C3C32]/60 dark:text-[#A6A095] mt-0.5">
                            <Clock className="h-3 w-3" />
                            <span>{row.lama} menit</span>
                          </div>
                        ) : null}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Badge
                            variant="secondary"
                            className={
                              row.trans_type_id === 'BJ'
                                ? 'bg-[#889D35]/15 text-[#6E8027] dark:bg-[#9BB33B]/20 dark:text-[#9BB33B]'
                                : 'bg-[#D2C0A7]/40 text-[#3C3C32] dark:bg-[#38382E] dark:text-[#EBE6DF]'
                            }
                          >
                            {row.trans_type_id}
                          </Badge>
                          {row.type_jasa ? (
                            <Badge
                              variant="outline"
                              className={
                                row.type_jasa === 'BM'
                                  ? 'border-sky-300 text-sky-700 dark:border-sky-700 dark:text-sky-300'
                                  : 'border-amber-300 text-amber-700 dark:border-amber-700 dark:text-amber-300'
                              }
                            >
                              {row.type_jasa}
                            </Badge>
                          ) : (
                            <span className="text-[11px] text-[#3C3C32]/45 dark:text-[#A6A095]">
                              —
                            </span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="text-right whitespace-nowrap">
                        <div className="font-semibold text-sm text-[#3C3C32] dark:text-[#EBE6DF]">
                          {formatRupiah(row.harga)}
                        </div>
                        {row.last_price_date && (
                          <div className="text-[11px] text-[#3C3C32]/55 dark:text-[#A6A095]">
                            Sync: {formatDateId(row.last_price_date)}
                          </div>
                        )}
                      </TableCell>

                      <TableCell className="text-center whitespace-nowrap">
                        {(() => {
                          const komisiBadge = formatKomisi(row.type_komisi, row.value_komisi)
                          return (
                            <Badge variant="outline" className={komisiBadge.className}>
                              {komisiBadge.label}
                            </Badge>
                          )
                        })()}
                      </TableCell>

                      <TableCell>
                        {row.web_menu && row.web_service_name ? (
                          <div className="space-y-0.5 max-w-[240px]">
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#889D35] dark:text-[#9BB33B]">
                              <Sparkles className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{row.web_service_name}</span>
                            </div>
                            <div className="text-[11px] text-[#3C3C32]/65 dark:text-[#A6A095] truncate">
                              {row.web_service_category || '-'}
                              {row.web_service_duration
                                ? ` • ${row.web_service_duration} mnt`
                                : ''}
                              {row.web_service_active === false ? ' (Nonaktif)' : ''}
                            </div>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-700/80 dark:text-amber-400/80">
                            <Link2Off className="h-3.5 w-3.5" />
                            <span>Belum ditautkan</span>
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="text-center">
                        <div className="flex justify-center">
                          <Switch
                            checked={row.active}
                            disabled={togglingId === row.id || updateMutation.isPending}
                            onCheckedChange={(checked) =>
                              void handleQuickToggleActive(row, checked)
                            }
                            aria-label={`Ubah status aktif ${row.menuname}`}
                          />
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {row.update_at ? (
                          <div className="text-xs">
                            <div className="font-medium text-[#3C3C32] dark:text-[#EBE6DF] max-w-[140px] truncate">
                              {row.updated_by_name || 'Admin'}
                            </div>
                            <div className="text-[11px] text-[#3C3C32]/55 dark:text-[#A6A095]">
                              {formatDateId(row.update_at, true)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-[#3C3C32]/45 dark:text-[#A6A095]">
                            Auto POS
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="text-right whitespace-nowrap">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenEdit(row)}
                          className="border-[#D2C0A7] hover:border-[#889D35] hover:text-[#889D35] dark:border-[#38382E]"
                        >
                          <Pencil className="h-3.5 w-3.5 mr-1.5" />
                          Atur Tautan
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {filteredRows.length > PAGE_SIZE && (
            <div className="px-4 py-3 border-t border-[#D2C0A7]/50 dark:border-[#38382E] flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#F8F5F1]/60 dark:bg-[#191914]/60">
              <p className="text-xs text-[#3C3C32]/70 dark:text-[#A6A095]">
                Menampilkan {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(currentPage * PAGE_SIZE, filteredRows.length)} dari{' '}
                {filteredRows.length} menu
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="border-[#D2C0A7] dark:border-[#38382E]"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Sebelumnya
                </Button>
                <span className="text-xs font-medium text-[#3C3C32] dark:text-[#EBE6DF] px-2">
                  Halaman {currentPage} / {totalPages}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="border-[#D2C0A7] dark:border-[#38382E]"
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Edit Dialog (ONLY web_menu & active) */}
        <Dialog
          open={Boolean(editingRow)}
          onOpenChange={(open) => {
            if (!open && !updateMutation.isPending) setEditingRow(null)
          }}
        >
          <DialogContent className="flex flex-col w-[calc(100vw-2rem)] sm:max-w-lg max-h-[90dvh] overflow-visible bg-white dark:bg-[#22221B] border-[#D2C0A7] dark:border-[#38382E] p-5 sm:p-6">
            <DialogHeader className="min-w-0 pr-6">
              <DialogTitle className="text-[#3C3C32] dark:text-[#EBE6DF] flex items-center gap-2">
                <Link2 className="h-5 w-5 text-[#889D35] shrink-0" />
                <span>Atur Tautan Web Service & Status</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-[#3C3C32]/70 dark:text-[#A6A095]">
                Detail menu dan harga cabang disinkronkan otomatis dari POS. Anda hanya
                dapat mengubah tautan ke katalog Web Services dan status aktif menu.
              </DialogDescription>
            </DialogHeader>

            {editingRow && (
              <div className="space-y-4 py-1 min-w-0 w-full">
                {/* Read-only POS Metadata */}
                <div className="rounded-lg border border-[#D2C0A7]/70 dark:border-[#38382E] bg-[#F8F5F1] dark:bg-[#191914] p-3.5 space-y-2 text-xs min-w-0 overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#3C3C32]/75 dark:text-[#A6A095] min-w-0">
                      <Store className="h-3.5 w-3.5 text-[#889D35] shrink-0" />
                      <span className="truncate">
                        Cabang {editingRow.kode_outlet}
                        {editingRow.name_outlet ? ` — ${editingRow.name_outlet}` : ''}
                      </span>
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <Badge variant="secondary">{editingRow.trans_type_id}</Badge>
                      {editingRow.type_jasa && (
                        <Badge variant="outline">{editingRow.type_jasa}</Badge>
                      )}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#3C3C32] dark:text-[#EBE6DF] break-words">
                      {editingRow.menuname}
                    </div>
                    <div className="font-mono text-[11px] text-[#3C3C32]/65 dark:text-[#A6A095] mt-0.5 break-all">
                      Menu ID: {editingRow.menuid}
                      {editingRow.lama ? ` • Durasi: ${editingRow.lama} menit` : ''}
                    </div>
                  </div>

                  <div className="pt-1 border-t border-[#D2C0A7]/50 dark:border-[#38382E] flex items-center justify-between gap-2">
                    <span className="text-[#3C3C32]/70 dark:text-[#A6A095]">
                      Harga Cabang (POS):
                    </span>
                    <span className="font-bold text-sm text-[#3C3C32] dark:text-[#EBE6DF] shrink-0">
                      {formatRupiah(editingRow.harga)}
                    </span>
                  </div>

                  <div className="pt-1 border-t border-[#D2C0A7]/50 dark:border-[#38382E] flex items-center justify-between gap-2">
                    <span className="text-[#3C3C32]/70 dark:text-[#A6A095]">
                      Komisi Terapis (Baca-Saja):
                    </span>
                    {(() => {
                      const komisiBadge = formatKomisi(
                        editingRow.type_komisi,
                        editingRow.value_komisi
                      )
                      return (
                        <Badge variant="outline" className={komisiBadge.className}>
                          {komisiBadge.label}
                        </Badge>
                      )
                    })()}
                  </div>
                </div>

                {/* Editable: web_menu */}
                <div className="space-y-2 min-w-0 w-full">
                  <Label className="text-sm font-medium text-[#3C3C32] dark:text-[#EBE6DF]">
                    Tautan Layanan Global (Web Services)
                  </Label>
                  <SearchableSelect
                    options={webServiceOptions}
                    value={editWebMenu}
                    onChange={setEditWebMenu}
                    placeholder="Pilih layanan Web Services..."
                    searchPlaceholder="Cari nama atau kode layanan..."
                    emptyMessage="Layanan Web Services tidak ditemukan."
                    disablePortal
                  />
                  <p className="text-[11px] text-[#3C3C32]/65 dark:text-[#A6A095]">
                    Beberapa menu POS cabang dapat ditautkan ke satu layanan global yang
                    sama. Pilih &ldquo;Tidak Ditautkan (Kosong)&rdquo; untuk melepas tautan.
                  </p>
                </div>

                {/* Editable: active */}
                <div className="flex items-center justify-between gap-3 rounded-lg border border-[#D2C0A7]/70 dark:border-[#38382E] p-3.5 min-w-0">
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <Label className="text-sm font-medium text-[#3C3C32] dark:text-[#EBE6DF]">
                      Status Menu Aktif
                    </Label>
                    <p className="text-xs text-[#3C3C32]/65 dark:text-[#A6A095]">
                      Nonaktifkan apabila menu POS ini sudah tidak digunakan di cabang.
                    </p>
                  </div>
                  <Switch
                    checked={editActive}
                    onCheckedChange={setEditActive}
                    className="shrink-0"
                  />
                </div>
              </div>
            )}

            <DialogFooter className="gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingRow(null)}
                disabled={updateMutation.isPending}
                className="border-[#D2C0A7] dark:border-[#38382E]"
              >
                Batal
              </Button>
              <Button
                type="button"
                onClick={() => void handleSaveEdit()}
                disabled={updateMutation.isPending}
                className="bg-[#889D35] hover:bg-[#6E8027] text-white"
              >
                {updateMutation.isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}

export default PosMasterMenuPage

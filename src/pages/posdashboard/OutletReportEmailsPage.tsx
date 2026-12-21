/**
 * Halaman Pengelolaan Email Laporan Harian POS Per Outlet
 * Hanya dapat diakses oleh Role 8 (SUPERUSER) dan Role 13 (Supervisor / Direksi).
 */

import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardLayout } from '@/components/layout/Sidebar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import {
  Mail,
  Plus,
  Search,
  Edit2,
  Trash2,
  Loader2,
  Store,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  ShieldCheck,
} from 'lucide-react'
import {
  createOutletReportEmailRecipient,
  deleteOutletReportEmailRecipient,
  getActiveOutletsForReportEmail,
  getOutletReportEmailRecipients,
  toggleOutletReportEmailActive,
  updateOutletReportEmailRecipient,
  type OutletReportEmailInput,
  type OutletReportEmailRecipient,
  type RecipientType,
} from '@/services/outletReportEmailService'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const EMPTY_FORM: OutletReportEmailInput = {
  kode_outlet: '101',
  nama_kontak: '',
  email: '',
  recipient_type: 'TO',
  role_label: '',
  daily_outlet_report: true,
  active: false,
}

export function OutletReportEmailsPage() {
  const queryClient = useQueryClient()

  // Filters
  const [outletFilter, setOutletFilter] = useState<string>('ALL')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL')
  const [typeFilter, setTypeFilter] = useState<'ALL' | RecipientType>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  // Form Modal
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingRow, setEditingRow] = useState<OutletReportEmailRecipient | null>(null)
  const [formState, setFormState] = useState<OutletReportEmailInput>(EMPTY_FORM)

  // Delete Dialog
  const [deleteTarget, setDeleteTarget] = useState<OutletReportEmailRecipient | null>(null)

  const { data: outlets = [], isLoading: isLoadingOutlets } = useQuery({
    queryKey: ['outlet-report-emails-outlets'],
    queryFn: getActiveOutletsForReportEmail,
    staleTime: 1000 * 60 * 5,
  })

  const { data: recipients = [], isLoading: isLoadingRecipients } = useQuery({
    queryKey: ['outlet-report-emails'],
    queryFn: () => getOutletReportEmailRecipients('ALL'),
    staleTime: 1000 * 30,
  })

  const outletMap = useMemo(() => {
    const map = new Map<string, string>()
    outlets.forEach((o) => map.set(o.kode_outlet, o.name_outlet))
    return map
  }, [outlets])

  const filteredRecipients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return recipients.filter((row) => {
      if (outletFilter !== 'ALL' && row.kode_outlet !== outletFilter) return false
      if (statusFilter === 'ACTIVE' && !row.active) return false
      if (statusFilter === 'INACTIVE' && row.active) return false
      if (typeFilter !== 'ALL' && row.recipient_type !== typeFilter) return false
      if (q) {
        const outletName = (row.master_outlet?.name_outlet || outletMap.get(row.kode_outlet) || '').toLowerCase()
        const match =
          row.nama_kontak.toLowerCase().includes(q) ||
          row.email.toLowerCase().includes(q) ||
          (row.role_label || '').toLowerCase().includes(q) ||
          row.kode_outlet.toLowerCase().includes(q) ||
          outletName.includes(q)
        if (!match) return false
      }
      return true
    })
  }, [recipients, outletFilter, statusFilter, typeFilter, searchQuery, outletMap])

  const stats = useMemo(() => {
    const total = recipients.length
    const activeCount = recipients.filter((r) => r.active).length
    const inactiveCount = total - activeCount
    return {
      activeOutlets: outlets.length,
      total,
      activeCount,
      inactiveCount,
    }
  }, [recipients, outlets])

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!formState.kode_outlet.trim()) {
        throw new Error('Silakan pilih outlet tujuan.')
      }
      if (!formState.nama_kontak.trim()) {
        throw new Error('Nama kontak wajib diisi.')
      }
      if (!EMAIL_REGEX.test(formState.email.trim())) {
        throw new Error('Format alamat email tidak valid.')
      }
      if (editingRow) {
        return updateOutletReportEmailRecipient(editingRow.id, formState)
      }
      return createOutletReportEmailRecipient(formState)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outlet-report-emails'] })
      toast.success(
        editingRow
          ? 'Data penerima email berhasil diperbarui.'
          : 'Penerima email baru berhasil ditambahkan.'
      )
      setIsFormOpen(false)
      setEditingRow(null)
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Gagal menyimpan penerima email.')
    },
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      toggleOutletReportEmailActive(id, active),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['outlet-report-emails'] })
      toast.success(
        variables.active
          ? 'Penerima email diaktifkan untuk laporan harian 07:07 WIB.'
          : 'Penerima email dinonaktifkan.'
      )
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Gagal mengubah status aktif.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteOutletReportEmailRecipient(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outlet-report-emails'] })
      toast.success('Penerima email berhasil dihapus.')
      setDeleteTarget(null)
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Gagal menghapus penerima email.')
    },
  })

  const openCreateModal = () => {
    setEditingRow(null)
    setFormState({
      ...EMPTY_FORM,
      kode_outlet: outletFilter !== 'ALL' ? outletFilter : outlets[0]?.kode_outlet || '101',
    })
    setIsFormOpen(true)
  }

  const openEditModal = (row: OutletReportEmailRecipient) => {
    setEditingRow(row)
    setFormState({
      kode_outlet: row.kode_outlet,
      nama_kontak: row.nama_kontak,
      email: row.email,
      recipient_type: row.recipient_type,
      role_label: row.role_label || '',
      daily_outlet_report: row.daily_outlet_report,
      active: row.active,
    })
    setIsFormOpen(true)
  }

  const getTypeBadgeClass = (type: RecipientType) => {
    if (type === 'TO') {
      return 'bg-[#889D35]/15 text-[#5c6b21] border-[#889D35]/30 dark:bg-[#9BB33B]/20 dark:text-[#c7df65]'
    }
    if (type === 'CC') {
      return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-700/50'
    }
    return 'bg-[#D2C0A7]/30 text-[#5c4f3b] border-[#D2C0A7] dark:bg-[#38382E] dark:text-[#D2C0A7]'
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#3C3C32] dark:text-[#EBE6DF] flex items-center gap-2.5">
              <Mail className="h-6 w-6 text-[#889D35] dark:text-[#9BB33B]" />
              Email Laporan Outlet
            </h1>
            <p className="text-sm text-[#6b655a] dark:text-[#A6A095] mt-1">
              Kelola daftar penerima email otomatis Laporan Harian POS per cabang (H-1) yang dikirim oleh n8n.
            </p>
          </div>
          <Button
            onClick={openCreateModal}
            className="bg-[#889D35] hover:bg-[#73852c] text-white shrink-0"
          >
            <Plus className="h-4 w-4 mr-2" />
            Tambah Penerima
          </Button>
        </div>

        {/* Info Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-[#D2C0A7] bg-[#F8F5F1] dark:bg-[#22221B] dark:border-[#38382E] px-4 py-3 text-sm">
          <div className="flex items-start gap-2.5 text-[#3C3C32] dark:text-[#EBE6DF]">
            <Clock className="h-4 w-4 mt-0.5 text-[#889D35] dark:text-[#9BB33B] shrink-0" />
            <span>
              <strong>Jadwal Kirim Otomatis:</strong> Setiap hari pukul <strong>07:07 WIB</strong> (data transaksi H-1 penuh dari Supabase Production). Terpisah penuh dari direktori moderasi testimoni (<code className="text-xs px-1 py-0.5 rounded bg-black/5 dark:bg-white/10">master_email</code>).
            </span>
          </div>
          <Badge variant="outline" className="w-fit shrink-0 border-[#889D35]/40 text-[#5c6b21] dark:text-[#9BB33B] flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5" />
            Khusus Role 8 &amp; 13
          </Badge>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-[#D2C0A7]/70 dark:border-[#38382E]">
            <CardContent className="pt-5 pb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Cabang Aktif</p>
                <p className="text-2xl font-bold text-[#3C3C32] dark:text-[#EBE6DF] mt-1">
                  {stats.activeOutlets}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-[#D2C0A7]/25 flex items-center justify-center">
                <Store className="h-5 w-5 text-[#6b5c43] dark:text-[#D2C0A7]" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#D2C0A7]/70 dark:border-[#38382E]">
            <CardContent className="pt-5 pb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Total Penerima</p>
                <p className="text-2xl font-bold text-[#3C3C32] dark:text-[#EBE6DF] mt-1">
                  {stats.total}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <Users className="h-5 w-5 text-slate-600 dark:text-slate-300" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#D2C0A7]/70 dark:border-[#38382E]">
            <CardContent className="pt-5 pb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Status Aktif</p>
                <p className="text-2xl font-bold text-[#6E8027] dark:text-[#9BB33B] mt-1">
                  {stats.activeCount}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-[#889D35]/15 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-[#889D35] dark:text-[#9BB33B]" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#D2C0A7]/70 dark:border-[#38382E]">
            <CardContent className="pt-5 pb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Status Nonaktif</p>
                <p className="text-2xl font-bold text-slate-600 dark:text-slate-300 mt-1">
                  {stats.inactiveCount}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <XCircle className="h-5 w-5 text-slate-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters & Table */}
        <Card className="border-[#D2C0A7]/70 dark:border-[#38382E]">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg text-[#3C3C32] dark:text-[#EBE6DF]">
              Daftar Penerima Email Laporan Cabang
            </CardTitle>
            <CardDescription>
              Aktifkan saklar pada kolom <strong>Aktif</strong> agar alamat email mulai menerima laporan harian cabang terkait pada pukul 07:07 WIB.
            </CardDescription>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3">
              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, email, jabatan, outlet..."
                  className="pl-9"
                />
              </div>

              <Select value={outletFilter} onValueChange={setOutletFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Cabang" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">SEMUA OUTLET ({outlets.length})</SelectItem>
                  {outlets.map((o) => (
                    <SelectItem key={o.kode_outlet} value={o.kode_outlet}>
                      [{o.kode_outlet}] {o.name_outlet}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={statusFilter}
                onValueChange={(val) => setStatusFilter(val as 'ALL' | 'ACTIVE' | 'INACTIVE')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Semua Status</SelectItem>
                  <SelectItem value="ACTIVE">Hanya Aktif</SelectItem>
                  <SelectItem value="INACTIVE">Hanya Nonaktif</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={typeFilter}
                onValueChange={(val) => setTypeFilter(val as 'ALL' | RecipientType)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tipe Penerima" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Semua Tipe (TO/CC/BCC)</SelectItem>
                  <SelectItem value="TO">TO (Utama)</SelectItem>
                  <SelectItem value="CC">CC (Tembusan)</SelectItem>
                  <SelectItem value="BCC">BCC (Tersembunyi)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#F8F5F1] dark:bg-[#191914]">
                    <TableHead className="w-[210px]">Outlet</TableHead>
                    <TableHead>Nama Kontak</TableHead>
                    <TableHead>Alamat Email</TableHead>
                    <TableHead className="w-[140px]">Jabatan / Label</TableHead>
                    <TableHead className="w-[80px] text-center">Tipe</TableHead>
                    <TableHead className="w-[100px] text-center">Aktif</TableHead>
                    <TableHead className="w-[120px] text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingRecipients || isLoadingOutlets ? (
                    <TableRow>
                      <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                        <Loader2 className="h-5 w-5 animate-spin inline mr-2" />
                        Memuat daftar penerima email...
                      </TableCell>
                    </TableRow>
                  ) : filteredRecipients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                        Tidak ada penerima email yang sesuai dengan filter saat ini.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRecipients.map((row) => {
                      const outletName =
                        row.master_outlet?.name_outlet || outletMap.get(row.kode_outlet) || '-'
                      const isToggling =
                        toggleMutation.isPending && toggleMutation.variables?.id === row.id

                      return (
                        <TableRow key={row.id} className="hover:bg-[#F8F5F1]/60 dark:hover:bg-[#2a2a22]">
                          <TableCell>
                            <div className="font-medium text-[#3C3C32] dark:text-[#EBE6DF] text-sm">
                              {outletName}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Kode: {row.kode_outlet}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium text-sm">{row.nama_kontak}</TableCell>
                          <TableCell className="text-sm font-mono text-[#3C3C32] dark:text-[#EBE6DF]">
                            {row.email}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {row.role_label || '-'}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className={getTypeBadgeClass(row.recipient_type)}>
                              {row.recipient_type}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center">
                              <Switch
                                checked={row.active}
                                disabled={isToggling}
                                onCheckedChange={(checked) =>
                                  toggleMutation.mutate({ id: row.id, active: checked })
                                }
                                aria-label={`Aktifkan email ${row.email}`}
                              />
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditModal(row)}
                                title="Ubah Penerima"
                              >
                                <Edit2 className="h-4 w-4 text-[#6E8027] dark:text-[#9BB33B]" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteTarget(row)}
                                title="Hapus Penerima"
                              >
                                <Trash2 className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="px-4 py-3 border-t border-[#D2C0A7]/50 dark:border-[#38382E] text-xs text-muted-foreground flex items-center justify-between">
              <span>
                Menampilkan <strong>{filteredRecipients.length}</strong> dari <strong>{recipients.length}</strong> penerima.
              </span>
              <span>
                Email aktif per outlet akan menerima laporan otomatis pukul 07:07 WIB.
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Form Modal Create / Edit */}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingRow ? 'Ubah Penerima Email Outlet' : 'Tambah Penerima Email Outlet'}
              </DialogTitle>
              <DialogDescription>
                Tentukan outlet cabang, nama kontak, alamat email, dan tipe pengiriman laporan harian.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="aoer-outlet">Cabang / Outlet *</Label>
                <Select
                  value={formState.kode_outlet}
                  onValueChange={(val) => setFormState((prev) => ({ ...prev, kode_outlet: val }))}
                >
                  <SelectTrigger id="aoer-outlet">
                    <SelectValue placeholder="Pilih Cabang" />
                  </SelectTrigger>
                  <SelectContent>
                    {outlets.map((o) => (
                      <SelectItem key={o.kode_outlet} value={o.kode_outlet}>
                        [{o.kode_outlet}] {o.name_outlet}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="aoer-name">Nama Kontak *</Label>
                  <Input
                    id="aoer-name"
                    value={formState.nama_kontak}
                    onChange={(e) => setFormState((prev) => ({ ...prev, nama_kontak: e.target.value }))}
                    placeholder="Contoh: OM Sukajadi"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="aoer-role">Jabatan / Label (Opsional)</Label>
                  <Input
                    id="aoer-role"
                    value={formState.role_label || ''}
                    onChange={(e) => setFormState((prev) => ({ ...prev, role_label: e.target.value }))}
                    placeholder="Contoh: OM / Reception / Owner"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="aoer-email">Alamat Email *</Label>
                <Input
                  id="aoer-email"
                  type="email"
                  value={formState.email}
                  onChange={(e) => setFormState((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="nama@domain.com"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="aoer-type">Tipe Penerima</Label>
                  <Select
                    value={formState.recipient_type}
                    onValueChange={(val) =>
                      setFormState((prev) => ({ ...prev, recipient_type: val as RecipientType }))
                    }
                  >
                    <SelectTrigger id="aoer-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TO">TO (Penerima Utama)</SelectItem>
                      <SelectItem value="CC">CC (Tembusan)</SelectItem>
                      <SelectItem value="BCC">BCC (Tersembunyi)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between rounded-md border border-[#D2C0A7]/70 dark:border-[#38382E] px-3 py-2 mt-6">
                  <div>
                    <Label htmlFor="aoer-active" className="text-sm font-medium">
                      Status Aktif
                    </Label>
                    <p className="text-[11px] text-muted-foreground">Terima laporan 07:07 WIB</p>
                  </div>
                  <Switch
                    id="aoer-active"
                    checked={formState.active}
                    onCheckedChange={(checked) =>
                      setFormState((prev) => ({ ...prev, active: checked }))
                    }
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsFormOpen(false)} disabled={saveMutation.isPending}>
                Batal
              </Button>
              <Button
                onClick={() => saveMutation.mutate()}
                disabled={saveMutation.isPending}
                className="bg-[#889D35] hover:bg-[#73852c] text-white"
              >
                {saveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editingRow ? 'Simpan Perubahan' : 'Tambah Penerima'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Konfirmasi Hapus Penerima Email</DialogTitle>
              <DialogDescription>
                Apakah Anda yakin ingin menghapus penerima{' '}
                <strong>{deleteTarget?.nama_kontak}</strong> (
                <span className="font-mono">{deleteTarget?.email}</span>) dari outlet{' '}
                <strong>[{deleteTarget?.kode_outlet}]</strong>? Tindakan ini tidak dapat dibatalkan.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDeleteTarget(null)}
                disabled={deleteMutation.isPending}
              >
                Batal
              </Button>
              <Button
                variant="destructive"
                onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Hapus Penerima
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}

export default OutletReportEmailsPage

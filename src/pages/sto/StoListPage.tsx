import { useNavigate } from 'react-router-dom'
import { Plus, Truck, ArrowRight, Calendar, Printer } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'

import { DashboardLayout } from '@/components/layout/Sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'

import { useAuthUser } from '@/hooks/useAuth'
import { stoService } from '@/services/stoService'

// Helper for formatting IDR
const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount)
}

export default function StoListPage() {
    const navigate = useNavigate()
    const { user } = useAuthUser()

    // Fetch STOs
    const { data: stoData, isLoading } = useQuery({
        queryKey: ['sto_orders', 'list', user?.kode_outlet],
        queryFn: () => stoService.getStoOrders(1, 100, {
            outlet_code: user?.kode_outlet || undefined
        }),
        enabled: !!user?.kode_outlet
    })

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'DRAFT': return 'bg-gray-100 text-gray-800'
            case 'ISSUED': return 'bg-blue-100 text-blue-800'
            case 'SHIPPED': return 'bg-purple-100 text-purple-800'
            case 'RECEIVED': return 'bg-orange-100 text-orange-800'
            case 'COMPLETED': return 'bg-green-100 text-green-800'
            case 'CANCELLED': return 'bg-red-100 text-red-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    const getRecipientStatusColor = (status: string) => {
        switch (status) {
            case 'COMPLETED': return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-950/40 dark:text-green-300'
            case 'ACCEPTED': return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300'
            case 'PENDING': return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300'
            case 'REJECTED': return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-300'
            default: return 'bg-gray-100 text-gray-800 border-gray-200'
        }
    }

    return (
        <DashboardLayout>
            <div className="p-6 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold font-serif tracking-tight text-zen-charcoal">Kirim Barang Ke Outlet (STO)</h1>
                        <p className="text-muted-foreground text-sm">Kelola daftar pengiriman dan transfer stok antar outlet</p>
                    </div>
                    <Button onClick={() => navigate('/sto/create')} className="bg-zen-moss hover:bg-zen-moss/90 text-white font-medium">
                        <Plus className="mr-2 h-4 w-4" />
                        Kirim Barang Baru (STO)
                    </Button>
                </div>

                {/* Filters & Stats could go here */}

                <Card className="shadow-xs border-zen-border">
                    <CardHeader className="bg-zen-sand/10 dark:bg-zen-stone/40 border-b border-zen-border pb-4">
                        <div className="flex items-center gap-2">
                            <Truck className="h-5 w-5 text-zen-moss" />
                            <CardTitle className="text-base font-semibold text-zen-charcoal">Daftar Dokumen Transfer (STO)</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/40">
                                    <TableHead>No. Dokumen</TableHead>
                                    <TableHead>Tanggal</TableHead>
                                    <TableHead>Rute Pengiriman</TableHead>
                                    <TableHead>Status Pengirim</TableHead>
                                    <TableHead>Status Penerima</TableHead>
                                    <TableHead className="text-right">Total Nilai</TableHead>
                                    <TableHead className="w-[100px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                                            Memuat data transfer stok...
                                        </TableCell>
                                    </TableRow>
                                ) : stoData?.data?.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                                            Belum ada data transfer stok.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    stoData?.data?.map((sto) => (
                                        <TableRow key={sto.id} className="hover:bg-slate-50">
                                            <TableCell className="font-mono font-medium">
                                                <div>{sto.document_number}</div>
                                                {sto.request_number && (
                                                    <div className="text-[11px] text-zen-moss dark:text-zen-matcha font-normal mt-0.5">
                                                        Ref: {sto.request_number}
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2 text-muted-foreground">
                                                    <Calendar className="h-3 w-3" />
                                                    {format(new Date(sto.created_at), 'dd MMM yyyy')}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2 text-sm">
                                                    <span className={sto.from_outlet === user?.kode_outlet ? 'font-bold text-gray-900' : 'text-gray-500'}>
                                                        {sto.from_master_outlet?.name_outlet || sto.from_outlet}
                                                    </span>
                                                    <ArrowRight className="h-4 w-4 text-gray-400" />
                                                    <span className={sto.to_outlet === user?.kode_outlet ? 'font-bold text-gray-900' : 'text-gray-500'}>
                                                        {sto.to_master_outlet?.name_outlet || sto.to_outlet}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={getStatusColor(sto.sender_status)} variant="secondary">
                                                    {sto.sender_status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="space-y-1">
                                                    <Badge variant="outline" className={getRecipientStatusColor(sto.recipient_status)}>
                                                        {sto.recipient_status}
                                                    </Badge>
                                                    {sto.recipient_status === 'REJECTED' && sto.rejection_reason && (
                                                        <p
                                                            className="text-[11px] text-red-700 dark:text-red-400 max-w-[220px] truncate"
                                                            title={sto.rejection_reason}
                                                        >
                                                            {sto.rejection_reason}
                                                        </p>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right font-medium">
                                                {formatCurrency(sto.grand_total || sto.total_items_price)}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Button variant="ghost" size="sm" onClick={() => navigate(`/sto/${sto.id}`)}>
                                                        Detail
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => window.open(`/sto/${sto.id}/print`, '_blank')}>
                                                        <Printer className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    )
}

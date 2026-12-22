import React, { useEffect, useState } from 'react'
import { Printer, X } from 'lucide-react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export interface PoPrintTarget {
    poId: string
    documentNumber?: string | null
    kodeOutlet?: string | null
}

interface PoPrintApprovalModalProps {
    target: PoPrintTarget | null
    defaultOutletCode?: string | null
    onClose: () => void
}

const STORAGE_PREFIX = 'zen_whms_po_approved_by_'
const MAX_NAME_LENGTH = 80

function sanitizeApproverName(raw: string): string {
    return raw.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH)
}

function getStorageKey(outletCode?: string | null, fallbackOutletCode?: string | null): string {
    const resolved = (outletCode || fallbackOutletCode || 'GLOBAL').trim().toUpperCase()
    return `${STORAGE_PREFIX}${resolved || 'GLOBAL'}`
}

export function PoPrintApprovalModal({
    target,
    defaultOutletCode,
    onClose,
}: PoPrintApprovalModalProps) {
    const [approvedBy, setApprovedBy] = useState('')

    useEffect(() => {
        if (!target) return
        const key = getStorageKey(target.kodeOutlet, defaultOutletCode)
        try {
            const saved = localStorage.getItem(key) || ''
            setApprovedBy(sanitizeApproverName(saved))
        } catch {
            setApprovedBy('')
        }
    }, [target, defaultOutletCode])

    const sanitizedPreview = sanitizeApproverName(approvedBy)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!target) return

        const sanitized = sanitizeApproverName(approvedBy)
        const key = getStorageKey(target.kodeOutlet, defaultOutletCode)
        try {
            if (sanitized) {
                localStorage.setItem(key, sanitized)
            } else {
                localStorage.removeItem(key)
            }
        } catch {
            // Abaikan error penyimpanan (mis. mode privat browser)
        }

        const baseUrl = `/procurement/purchase-orders/${encodeURIComponent(target.poId)}/print`
        const url = sanitized ? `${baseUrl}?approvedBy=${encodeURIComponent(sanitized)}` : baseUrl

        // Dipanggil sinkron di dalam event submit agar aman dari popup blocker
        window.open(url, '_blank')
        onClose()
    }

    return (
        <Dialog open={target !== null} onOpenChange={(open) => { if (!open) onClose() }}>
            <DialogContent className="sm:max-w-md bg-white dark:bg-[#22221B] border-[#D2C0A7]/70 dark:border-[#38382E] text-[#3C3C32] dark:text-[#EBE6DF]">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-[#3C3C32] dark:text-[#EBE6DF]">
                            <Printer className="h-5 w-5 text-[#889D35] dark:text-[#9BB33B]" />
                            Cetak Purchase Order (A5)
                        </DialogTitle>
                        <DialogDescription className="text-[#3C3C32]/70 dark:text-[#A6A095]">
                            Masukkan nama penyetuju yang akan dicantumkan pada kolom tanda tangan{' '}
                            <span className="font-medium text-[#3C3C32] dark:text-[#EBE6DF]">Approved By</span>.
                            Biarkan kosong jika ingin ditandatangani secara manual.
                        </DialogDescription>
                    </DialogHeader>

                    {target?.documentNumber && (
                        <div className="inline-flex items-center gap-2 rounded-md border border-[#D2C0A7] dark:border-[#38382E] bg-[#F8F5F1] dark:bg-[#191914] px-3 py-1.5 text-xs font-mono text-[#3C3C32] dark:text-[#EBE6DF]">
                            <span className="font-sans font-semibold text-[#3C3C32]/70 dark:text-[#A6A095]">
                                No. PO:
                            </span>
                            <span>{target.documentNumber}</span>
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="po-approved-by-input" className="text-[#3C3C32] dark:text-[#EBE6DF]">
                            Disetujui Oleh (Approved By){' '}
                            <span className="text-xs font-normal text-[#3C3C32]/60 dark:text-[#A6A095]">
                                (Opsional)
                            </span>
                        </Label>
                        <div className="relative">
                            <Input
                                id="po-approved-by-input"
                                type="text"
                                autoFocus
                                maxLength={MAX_NAME_LENGTH}
                                value={approvedBy}
                                onChange={(e) => setApprovedBy(e.target.value)}
                                placeholder="Contoh: Budi Santoso (kosongkan untuk tanda tangan manual)"
                                className="pr-9 bg-white dark:bg-[#191914] border-[#D2C0A7] dark:border-[#38382E] text-[#3C3C32] dark:text-[#EBE6DF] placeholder:text-[#3C3C32]/40 dark:placeholder:text-[#A6A095]/60 focus-visible:ring-[#889D35]"
                            />
                            {approvedBy && (
                                <button
                                    type="button"
                                    onClick={() => setApprovedBy('')}
                                    aria-label="Kosongkan nama penyetuju"
                                    title="Kosongkan"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#3C3C32]/50 hover:text-[#3C3C32] dark:text-[#A6A095] dark:hover:text-[#EBE6DF]"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="rounded-lg border border-dashed border-[#D2C0A7] dark:border-[#38382E] bg-[#F8F5F1]/80 dark:bg-[#191914] p-3 text-center">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#3C3C32]/60 dark:text-[#A6A095] mb-4">
                            Pratinjau Tanda Tangan
                        </p>
                        <div className="border-t border-[#3C3C32] dark:border-[#A6A095] w-48 mx-auto" />
                        <p className="text-sm mt-1.5 text-[#3C3C32] dark:text-[#EBE6DF]">
                            {sanitizedPreview ? `( ${sanitizedPreview} )` : '( ................................ )'}
                        </p>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="border-[#D2C0A7] dark:border-[#38382E] text-[#3C3C32] dark:text-[#EBE6DF] hover:bg-[#F8F5F1] dark:hover:bg-[#191914]"
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            className="bg-[#889D35] hover:bg-[#6E8027] text-white"
                        >
                            <Printer className="h-4 w-4 mr-2" />
                            Lanjut ke Pratinjau Cetak
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

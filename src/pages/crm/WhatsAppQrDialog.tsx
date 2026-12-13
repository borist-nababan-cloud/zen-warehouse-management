import { useCallback, useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { CheckCircle2, Loader2, QrCode, RefreshCw, Smartphone } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { supabase } from '@/lib/supabase'
import { crmWhatsappService } from '@/services/crmWhatsappService'

interface WhatsAppQrDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  kodeOutlet: string
  nameOutlet: string
  onConnected: () => void
}

export function WhatsAppQrDialog({
  open,
  onOpenChange,
  kodeOutlet,
  nameOutlet,
  onConnected,
}: WhatsAppQrDialogProps) {
  const [loading, setLoading] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState<string>('')
  const [qrExpiresAt, setQrExpiresAt] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [connectedSuccess, setConnectedSuccess] = useState(false)
  const completedRef = useRef(false)

  const renderQrString = useCallback(async (rawQr: string) => {
    try {
      const dataUrl = await QRCode.toDataURL(rawQr, {
        width: 280,
        margin: 2,
        color: {
          dark: '#1F2416',
          light: '#FFFFFF',
        },
      })
      setQrDataUrl(dataUrl)
      setErrorMsg(null)
    } catch {
      setErrorMsg('Gagal merender gambar kode QR.')
    }
  }, [])

  const fetchLatestQr = useCallback(async () => {
    if (!kodeOutlet) return
    try {
      const qrRow = await crmWhatsappService.getSessionQr(kodeOutlet)
      if (qrRow?.qr_code) {
        setQrExpiresAt(qrRow.expires_at)
        await renderQrString(qrRow.qr_code)
      }
    } catch {
      // ignore transient polling failure
    }
  }, [kodeOutlet, renderQrString])

  const startPairing = useCallback(async () => {
    if (!kodeOutlet) return
    setLoading(true)
    setErrorMsg(null)
    setQrDataUrl('')
    setConnectedSuccess(false)
    completedRef.current = false

    try {
      const res = await crmWhatsappService.connectSession(kodeOutlet)
      if (res?.status === 'CONNECTED') {
        completedRef.current = true
        setConnectedSuccess(true)
        toast.success(`WhatsApp cabang ${nameOutlet} sudah terhubung.`)
        onConnected()
        onOpenChange(false)
        return
      }
      await fetchLatestQr()
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memulai sesi pairing WhatsApp.')
    } finally {
      setLoading(false)
    }
  }, [kodeOutlet, nameOutlet, fetchLatestQr, onConnected, onOpenChange])

  useEffect(() => {
    if (!open || !kodeOutlet) return

    void startPairing()

    const channel = supabase
      .channel(`crm_wa_qr_${kodeOutlet}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crm_wa_session_qr',
          filter: `kode_outlet=eq.${kodeOutlet}`,
        },
        (payload) => {
          const row = payload.new as { qr_code?: string; expires_at?: string | null } | null
          if (row?.qr_code) {
            setQrExpiresAt(row.expires_at ?? null)
            void renderQrString(row.qr_code)
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crm_wa_sessions',
          filter: `kode_outlet=eq.${kodeOutlet}`,
        },
        (payload) => {
          const row = payload.new as { status?: string; last_error?: string | null } | null
          if (row?.status === 'CONNECTED' && !completedRef.current) {
            completedRef.current = true
            setConnectedSuccess(true)
            toast.success(`WhatsApp cabang ${nameOutlet} berhasil terhubung!`)
            onConnected()
            setTimeout(() => onOpenChange(false), 700)
          } else if (row?.status === 'DISCONNECTED' && row.last_error) {
            setErrorMsg(row.last_error)
            setQrDataUrl('')
          }
        }
      )
      .subscribe()

    const pollTimer = setInterval(() => {
      if (!completedRef.current) {
        void fetchLatestQr()
      }
    }, 3000)

    return () => {
      clearInterval(pollTimer)
      void supabase.removeChannel(channel)
    }
  }, [open, kodeOutlet, nameOutlet, startPairing, fetchLatestQr, renderQrString, onConnected, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-[#F8F5F1] dark:bg-[#22221B] border-[#D2C0A7] dark:border-[#38382E] text-[#3C3C32] dark:text-[#EBE6DF]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#3C3C32] dark:text-[#EBE6DF]">
            <QrCode className="h-5 w-5 text-[#889D35] dark:text-[#9BB33B]" />
            Hubungkan WhatsApp Outlet
          </DialogTitle>
          <DialogDescription className="text-[#6E6D61] dark:text-[#A6A095]">
            Cabang: <strong className="text-[#3C3C32] dark:text-[#EBE6DF]">{kodeOutlet} — {nameOutlet}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#D2C0A7] dark:border-[#38382E] bg-white dark:bg-[#191914] p-5 min-h-[290px]">
            {connectedSuccess ? (
              <div className="flex flex-col items-center gap-2 text-center">
                <CheckCircle2 className="h-12 w-12 text-[#889D35]" />
                <p className="font-semibold text-base">WhatsApp Berhasil Terhubung</p>
                <p className="text-xs text-[#6E6D61] dark:text-[#A6A095]">
                  Menutup jendela dan memuat percakapan...
                </p>
              </div>
            ) : loading ? (
              <div className="flex flex-col items-center gap-2 text-center">
                <Loader2 className="h-9 w-9 animate-spin text-[#889D35]" />
                <p className="text-sm font-medium">Menyiapkan kode QR WhatsApp...</p>
                <p className="text-xs text-[#6E6D61] dark:text-[#A6A095]">
                  Mohon tunggu sebentar, sedang menghubungi WhatsApp Bridge.
                </p>
              </div>
            ) : errorMsg ? (
              <div className="flex flex-col items-center gap-3 text-center">
                <p className="text-sm text-rose-600 dark:text-rose-400">{errorMsg}</p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void startPairing()}
                  className="bg-[#889D35] hover:bg-[#6E8027] text-white"
                >
                  <RefreshCw className="h-4 w-4 mr-1.5" />
                  Muat Ulang QR
                </Button>
              </div>
            ) : qrDataUrl ? (
              <div className="flex flex-col items-center gap-2">
                <div className="rounded-lg bg-white p-2 shadow-sm border border-[#EAE3D7]">
                  <img
                    src={qrDataUrl}
                    alt="QR Code WhatsApp Outlet"
                    className="h-60 w-60 object-contain"
                  />
                </div>
                <p className="text-[11px] text-[#6E6D61] dark:text-[#A6A095]">
                  {qrExpiresAt
                    ? 'Kode QR otomatis diperbarui bila belum dipindai.'
                    : 'Pindai segera menggunakan HP WhatsApp resmi cabang.'}
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#889D35]" />
                <p className="text-sm">Menunggu kode QR dari server...</p>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-[#D2C0A7]/70 dark:border-[#38382E] bg-white/70 dark:bg-[#191914]/60 p-3 text-xs space-y-1.5 text-[#5A594D] dark:text-[#A6A095]">
            <div className="flex items-center gap-1.5 font-semibold text-[#3C3C32] dark:text-[#EBE6DF]">
              <Smartphone className="h-4 w-4 text-[#889D35]" />
              Langkah Menghubungkan HP Cabang:
            </div>
            <ol className="list-decimal list-inside space-y-1">
              <li>Buka aplikasi <strong>WhatsApp</strong> pada HP resmi cabang.</li>
              <li>Ketuk menu <strong>⋮ / Pengaturan</strong> &rarr; <strong>Perangkat Tertaut</strong>.</li>
              <li>Ketuk <strong>Tautkan Perangkat</strong> lalu arahkan kamera ke kode QR di atas.</li>
              <li>Pastikan hanya nomor WhatsApp operasional cabang yang ditautkan.</li>
            </ol>
          </div>
        </div>

        <DialogFooter className="flex flex-row justify-between sm:justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void startPairing()}
            disabled={loading || connectedSuccess}
            className="border-[#D2C0A7] dark:border-[#38382E]"
          >
            <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Segarkan QR
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
          >
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

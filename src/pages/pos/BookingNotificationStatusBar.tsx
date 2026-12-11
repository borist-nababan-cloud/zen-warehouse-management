import { useState } from 'react'
import { Loader2, Mail, MessageCircle, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  posBookingService,
  type BookingNotificationChannelResult,
  type PosBookingNotifStatus,
} from '@/services/posBookingService'

interface BookingNotificationStatusBarProps {
  bookingId: string
  waStatus?: PosBookingNotifStatus
  waError?: string | null
  emailStatus?: PosBookingNotifStatus
  emailError?: string | null
  canResend: boolean
  onResent?: () => void
  compact?: boolean
}

function getChannelBadgeMeta(
  channelLabel: 'WA' | 'Email',
  status: PosBookingNotifStatus,
  error?: string | null
): { text: string; className: string; title: string } {
  if (status === 'SENT') {
    return {
      text: `${channelLabel} Terkirim`,
      className:
        'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700',
      title: `Notifikasi ${channelLabel} berhasil dikirim.`,
    }
  }
  if (status === 'FAILED') {
    return {
      text: `${channelLabel} Gagal`,
      className:
        'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-700',
      title: error ? `Gagal: ${error}` : `Pengiriman ${channelLabel} gagal.`,
    }
  }
  if (status === 'SKIPPED') {
    return {
      text: `${channelLabel} Dilewati`,
      className:
        'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700',
      title: error ? `Dilewati: ${error}` : `Pengiriman ${channelLabel} dilewati.`,
    }
  }
  return {
    text: `${channelLabel} Belum Dikirim`,
    className:
      'bg-stone-100 text-stone-700 border-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-600',
    title: `Notifikasi ${channelLabel} belum dikirim.`,
  }
}

export function formatNotificationToastDetail(
  label: 'WhatsApp' | 'Email',
  res: BookingNotificationChannelResult | null | undefined
): string {
  if (!res) return `${label}: tidak diproses`
  if (res.status === 'SENT') return `${label}: terkirim`
  if (res.status === 'ALREADY_SENT') return `${label}: sudah terkirim`
  if (res.status === 'SKIPPED') return `${label}: dilewati (${res.error || 'data belum tersedia'})`
  return `${label}: gagal (${res.error || 'kesalahan server'})`
}

export function BookingNotificationStatusBar({
  bookingId,
  waStatus = null,
  waError = null,
  emailStatus = null,
  emailError = null,
  canResend,
  onResent,
  compact = false,
}: BookingNotificationStatusBarProps) {
  const [resending, setResending] = useState(false)

  const waMeta = getChannelBadgeMeta('WA', waStatus, waError)
  const emailMeta = getChannelBadgeMeta('Email', emailStatus, emailError)

  const waNeedsResend = waStatus !== 'SENT'
  const emailNeedsResend = emailStatus !== 'SENT'
  const showResendButton = canResend && (waNeedsResend || emailNeedsResend)

  const handleResend = async () => {
    if (resending || !bookingId) return
    const channels: Array<'WHATSAPP' | 'EMAIL'> = []
    if (waNeedsResend) channels.push('WHATSAPP')
    if (emailNeedsResend) channels.push('EMAIL')
    if (channels.length === 0) return

    setResending(true)
    try {
      const res = await posBookingService.sendBookingConfirmation(bookingId, {
        channels,
        forceResend: true,
      })

      const summaryParts: string[] = []
      if (channels.includes('WHATSAPP')) {
        summaryParts.push(formatNotificationToastDetail('WhatsApp', res.whatsapp))
      }
      if (channels.includes('EMAIL')) {
        summaryParts.push(formatNotificationToastDetail('Email', res.email))
      }

      const anyFailedOrSkipped = [res.whatsapp, res.email].some(
        (item) => item && (item.status === 'FAILED' || item.status === 'SKIPPED')
      )

      if (anyFailedOrSkipped) {
        toast.warning(`Hasil kirim ulang notifikasi: ${summaryParts.join(' • ')}`)
      } else {
        toast.success(`Notifikasi berhasil dikirim: ${summaryParts.join(' • ')}`)
      }

      onResent?.()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengirim ulang notifikasi booking.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 ${
        compact ? 'text-[10px]' : 'text-[11px]'
      }`}
    >
      <Badge
        variant="outline"
        title={waMeta.title}
        className={`border gap-1 ${compact ? 'text-[10px] px-1.5 py-0' : 'text-[11px]'} ${waMeta.className}`}
      >
        <MessageCircle className="h-3 w-3 shrink-0" />
        {waMeta.text}
      </Badge>

      <Badge
        variant="outline"
        title={emailMeta.title}
        className={`border gap-1 ${compact ? 'text-[10px] px-1.5 py-0' : 'text-[11px]'} ${emailMeta.className}`}
      >
        <Mail className="h-3 w-3 shrink-0" />
        {emailMeta.text}
      </Badge>

      {showResendButton && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={resending}
          onClick={handleResend}
          className={
            compact
              ? 'h-6 px-2 text-[10px] border-zen-border'
              : 'h-7 px-2.5 text-[11px] border-zen-border'
          }
        >
          {resending ? (
            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
          ) : (
            <RefreshCw className="h-3 w-3 mr-1" />
          )}
          Kirim Ulang WA/Email
        </Button>
      )}
    </div>
  )
}

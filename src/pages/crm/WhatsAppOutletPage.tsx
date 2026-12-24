import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  Award,
  Building2,
  CalendarPlus,
  Check,
  CheckCheck,
  Clock,
  Download,
  Eye,
  FileText,
  Image as ImageIcon,
  Loader2,
  Lock,
  MessageSquare,
  Paperclip,
  Phone,
  PowerOff,
  QrCode,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { DashboardLayout } from '@/components/layout/Sidebar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useAuthUser } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { BookingFormDialog, type BookingInitialContact } from '@/pages/pos/BookingFormDialog'
import { WhatsAppQrDialog } from './WhatsAppQrDialog'
import { buildZenSopQuickReplies } from '@/utils/crmQuickReplies'
import {
  crmWhatsappService,
  type CrmWaChatFilter,
  type CrmWaChatItem,
  type CrmWaMessage,
  type CrmWaSessionStatus,
} from '@/services/crmWhatsappService'

const SESSION_STATUS_META: Record<
  CrmWaSessionStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  CONNECTED: {
    label: 'Terhubung',
    dotClass: 'bg-emerald-500',
    badgeClass:
      'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700',
  },
  CONNECTING: {
    label: 'Menghubungkan...',
    dotClass: 'bg-amber-500 animate-pulse',
    badgeClass:
      'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700',
  },
  RECONNECTING: {
    label: 'Menyambung Ulang...',
    dotClass: 'bg-amber-500 animate-pulse',
    badgeClass:
      'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700',
  },
  QR_REQUIRED: {
    label: 'Menunggu Scan QR',
    dotClass: 'bg-sky-500 animate-pulse',
    badgeClass:
      'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-900/40 dark:text-sky-200 dark:border-sky-700',
  },
  ERROR: {
    label: 'Gangguan Koneksi',
    dotClass: 'bg-rose-500',
    badgeClass:
      'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-700',
  },
  DISCONNECTED: {
    label: 'Terputus',
    dotClass: 'bg-stone-400',
    badgeClass:
      'bg-stone-200 text-stone-700 border-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-600',
  },
}

function getLocalTimezoneLabel(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (tz === 'Asia/Jakarta' || tz === 'Asia/Pontianak') return 'WIB'
    if (tz === 'Asia/Makassar') return 'WITA'
    if (tz === 'Asia/Jayapura') return 'WIT'
    const parts = new Intl.DateTimeFormat('id-ID', { timeZoneName: 'short' }).formatToParts(
      new Date()
    )
    return parts.find((p) => p.type === 'timeZoneName')?.value || tz || 'Lokal'
  } catch {
    return 'Lokal'
  }
}

function getLocalTodayKey(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date())
  } catch {
    return new Date().toISOString().slice(0, 10)
  }
}

function formatLocalTime(iso: string | null | undefined): string {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

function formatLocalDateLabel(iso: string | null | undefined): string {
  if (!iso) return ''
  try {
    const dt = new Date(iso)
    const msgDay = new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(dt)
    if (msgDay === getLocalTodayKey()) return 'Hari Ini'

    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(dt)
  } catch {
    return ''
  }
}

function formatLocalDayKey(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(iso))
  } catch {
    return iso.slice(0, 10)
  }
}

function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function isSlaDelayed(chat: CrmWaChatItem, nowMs: number): boolean {
  if (chat.last_message_from_me || chat.unread_count <= 0) return false
  const ts = new Date(chat.last_message_at).getTime()
  if (Number.isNaN(ts)) return false
  return nowMs - ts >= 5 * 60 * 1000
}

function PrivateMediaImage({
  mediaPath,
  alt,
  onZoom,
}: {
  mediaPath: string
  alt: string
  onZoom: (url: string) => void
}) {
  const [url, setUrl] = useState<string>('')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    setFailed(false)
    crmWhatsappService
      .getSignedMediaUrl(mediaPath)
      .then((signed) => {
        if (active) setUrl(signed)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [mediaPath])

  if (failed) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-[#D2C0A7] p-3 text-xs opacity-80">
        <ImageIcon className="h-4 w-4" />
        <span>Gambar tidak dapat dimuat</span>
      </div>
    )
  }

  if (!url) {
    return (
      <div className="flex h-36 w-52 items-center justify-center rounded-lg bg-black/5 dark:bg-white/5">
        <Loader2 className="h-5 w-5 animate-spin opacity-60" />
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => onZoom(url)}
      className="group relative block overflow-hidden rounded-lg border border-black/10 dark:border-white/10"
    >
      <img
        src={url}
        alt={alt}
        className="max-h-64 w-auto max-w-full object-cover transition-transform group-hover:scale-[1.02]"
      />
    </button>
  )
}

function PrivateMediaDocument({
  mediaPath,
  filename,
  fileSize,
}: {
  mediaPath: string
  filename: string
  fileSize: number | null
}) {
  const [downloading, setDownloading] = useState(false)

  const handleOpen = async () => {
    setDownloading(true)
    try {
      const signed = await crmWhatsappService.getSignedMediaUrl(mediaPath)
      window.open(signed, '_blank', 'noopener,noreferrer')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunduh dokumen.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleOpen()}
      disabled={downloading}
      className="flex w-full items-center gap-2.5 rounded-lg border border-black/10 dark:border-white/15 bg-black/5 dark:bg-white/5 px-3 py-2 text-left hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
    >
      <FileText className="h-5 w-5 shrink-0 text-[#889D35]" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium">{filename || 'Dokumen'}</p>
        {fileSize ? (
          <p className="text-[10px] opacity-70">{formatFileSize(fileSize)}</p>
        ) : null}
      </div>
      {downloading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
      ) : (
        <Download className="h-4 w-4 shrink-0 opacity-70" />
      )}
    </button>
  )
}

export interface WhatsAppOutletPageProps {
  mode?: 'OUTLET' | 'HOLDING'
}

export function WhatsAppOutletPage({ mode = 'OUTLET' }: WhatsAppOutletPageProps = {}) {
  const isHolding = mode === 'HOLDING'
  const overviewQueryKey = isHolding ? 'crm-wa-holding-overview' : 'crm-wa-overview'
  const { user } = useAuthUser()
  const queryClient = useQueryClient()

  const [selectedOutlet, setSelectedOutlet] = useState<string>('')
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [chatFilter, setChatFilter] = useState<CrmWaChatFilter>('ALL')
  const [nowMs, setNowMs] = useState(() => Date.now())

  // Composer state
  const [draftText, setDraftText] = useState('')
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [sending, setSending] = useState(false)
  const [showQuickReplies, setShowQuickReplies] = useState(false)
  const [showWellnessDetail, setShowWellnessDetail] = useState(false)

  // Modals
  const [qrDialogOpen, setQrDialogOpen] = useState(false)
  const [disconnectConfirmOpen, setDisconnectConfirmOpen] = useState(false)
  const [disconnecting, setDisconnecting] = useState(false)
  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null)
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput.trim()), 250)
    return () => clearTimeout(t)
  }, [searchInput])

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 30_000)
    return () => clearInterval(t)
  }, [])

  const overviewQuery = useQuery({
    queryKey: [overviewQueryKey, user?.id],
    queryFn: () =>
      isHolding ? crmWhatsappService.getHoldingOverview() : crmWhatsappService.getOverview(),
    enabled: Boolean(user?.id),
    refetchInterval: 60_000,
  })

  const overview = overviewQuery.data
  const userRole = overview?.user_role ?? Number(user?.user_role || 0)
  const isMultiOutlet = isHolding
    ? false
    : (overview?.is_multi_outlet ?? [5, 8, 13].includes(userRole))

  const capabilities = useMemo(
    () => ({
      can_reply: isHolding
        ? (overview?.capabilities?.can_reply ?? [5, 8, 13, 18, 20].includes(userRole))
        : (overview?.capabilities?.can_reply ?? (userRole === 19 || userRole === 6)),
      can_scan_qr: isHolding
        ? (overview?.capabilities?.can_scan_qr ?? [5, 8, 13, 18, 20].includes(userRole))
        : (overview?.capabilities?.can_scan_qr ?? userRole === 19),
      can_disconnect: isHolding
        ? (overview?.capabilities?.can_disconnect ?? [5, 8, 13, 18, 20].includes(userRole))
        : (overview?.capabilities?.can_disconnect ?? (userRole === 19 || userRole === 8)),
      can_create_booking: isHolding
        ? false
        : (overview?.capabilities?.can_create_booking ?? userRole === 19),
    }),
    [isHolding, overview?.capabilities, userRole]
  )

  const outlets = overview?.outlets ?? []

  // Initialize selectedOutlet cleanly
  useEffect(() => {
    if (!overview) return
    if (!overview.is_multi_outlet && overview.locked_outlet) {
      setSelectedOutlet(overview.locked_outlet)
      return
    }
    if (overview.outlets.length > 0) {
      const stillExists = overview.outlets.some((o) => o.kode_outlet === selectedOutlet)
      if (!selectedOutlet || !stillExists) {
        const preferred =
          overview.outlets.find((o) => o.status === 'CONNECTED') || overview.outlets[0]
        setSelectedOutlet(preferred.kode_outlet)
      }
    }
  }, [overview, selectedOutlet])

  const activeOutletObj = useMemo(
    () => outlets.find((o) => o.kode_outlet === selectedOutlet) || null,
    [outlets, selectedOutlet]
  )

  const chatsQuery = useQuery({
    queryKey: ['crm-wa-chats', selectedOutlet, debouncedSearch, chatFilter],
    queryFn: () => crmWhatsappService.getChats(selectedOutlet, debouncedSearch, chatFilter),
    enabled: Boolean(selectedOutlet),
  })

  const chats = chatsQuery.data ?? []

  useEffect(() => {
    if (chats.length === 0) {
      setSelectedChatId(null)
      return
    }
    if (!selectedChatId || !chats.some((c) => c.id === selectedChatId)) {
      setSelectedChatId(chats[0].id)
    }
  }, [chats, selectedChatId])

  const selectedChat = useMemo(
    () => chats.find((c) => c.id === selectedChatId) || null,
    [chats, selectedChatId]
  )

  const messagesQuery = useQuery({
    queryKey: ['crm-wa-messages', selectedChatId],
    queryFn: () => crmWhatsappService.getMessages(selectedChatId!),
    enabled: Boolean(selectedChatId),
  })

  const messages = messagesQuery.data ?? []

  // Clear unread count ONLY for Role 6 and Role 19 (Read-Only roles MUST NOT clear unread!)
  useEffect(() => {
    if (!selectedChat || !capabilities.can_reply) return
    if (selectedChat.unread_count <= 0) return

    crmWhatsappService
      .markChatRead(selectedChat.id)
      .then((ok) => {
        if (ok) {
          void queryClient.invalidateQueries({ queryKey: ['crm-wa-chats', selectedOutlet] })
          void queryClient.invalidateQueries({ queryKey: [overviewQueryKey] })
        }
      })
      .catch(() => {
        // non-blocking
      })
  }, [selectedChat, capabilities.can_reply, selectedOutlet, queryClient, overviewQueryKey])

  // Auto-scroll to bottom when messages load/change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, selectedChatId])

  // Realtime sync for sessions, chats, and messages
  useEffect(() => {
    if (!selectedOutlet) return

    const channel = supabase
      .channel(`crm_wa_live_${selectedOutlet}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crm_wa_sessions',
        },
        () => {
          void queryClient.invalidateQueries({ queryKey: [overviewQueryKey] })
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crm_wa_chats',
          filter: `kode_outlet=eq.${selectedOutlet}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey: ['crm-wa-chats', selectedOutlet] })
          void queryClient.invalidateQueries({ queryKey: [overviewQueryKey] })
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crm_wa_messages',
          filter: `kode_outlet=eq.${selectedOutlet}`,
        },
        (payload) => {
          const row = (payload.new || payload.old) as { chat_id?: string } | null
          if (row?.chat_id && row.chat_id === selectedChatId) {
            void queryClient.invalidateQueries({ queryKey: ['crm-wa-messages', selectedChatId] })
          }
          void queryClient.invalidateQueries({ queryKey: ['crm-wa-chats', selectedOutlet] })
        }
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [selectedOutlet, selectedChatId, queryClient])

  const handleRefreshAll = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: [overviewQueryKey] }),
      selectedOutlet
        ? queryClient.invalidateQueries({ queryKey: ['crm-wa-chats', selectedOutlet] })
        : Promise.resolve(),
      selectedChatId
        ? queryClient.invalidateQueries({ queryKey: ['crm-wa-messages', selectedChatId] })
        : Promise.resolve(),
    ])
    toast.success(
      isHolding ? 'Data WhatsApp Holding diperbarui.' : 'Data WhatsApp Outlet diperbarui.'
    )
  }, [queryClient, overviewQueryKey, isHolding, selectedOutlet, selectedChatId])

  const handleDisconnect = async () => {
    if (!selectedOutlet || !capabilities.can_disconnect) return
    setDisconnecting(true)
    try {
      await crmWhatsappService.disconnectSession(selectedOutlet)
      toast.success(
        isHolding
          ? 'Koneksi WhatsApp Holding (111) berhasil diputuskan.'
          : `Koneksi WhatsApp cabang ${selectedOutlet} berhasil diputuskan.`
      )
      setDisconnectConfirmOpen(false)
      await queryClient.invalidateQueries({ queryKey: [overviewQueryKey] })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal memutuskan koneksi WhatsApp.')
    } finally {
      setDisconnecting(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran lampiran maksimal 5 MB.')
      return
    }
    setPendingFile(file)
  }

  const handleSend = async () => {
    if (!capabilities.can_reply || !selectedOutlet || !selectedChat) return
    if (activeOutletObj?.status !== 'CONNECTED') {
      toast.error('WhatsApp outlet belum terhubung. Silakan tunggu atau hubungi resepsionis cabang.')
      return
    }

    const trimmed = draftText.trim()
    if (!pendingFile && !trimmed) return

    setSending(true)
    try {
      if (pendingFile) {
        const uploaded = await crmWhatsappService.uploadOutgoingMedia(
          selectedOutlet,
          selectedChat.id,
          pendingFile
        )
        await crmWhatsappService.sendMediaMessage({
          kodeOutlet: selectedOutlet,
          chatId: selectedChat.id,
          mediaPath: uploaded.mediaPath,
          mediaMime: uploaded.mediaMime,
          mediaFilename: uploaded.mediaFilename,
          caption: trimmed,
        })
        setPendingFile(null)
        setDraftText('')
      } else {
        await crmWhatsappService.sendTextMessage(selectedOutlet, selectedChat.id, trimmed)
        setDraftText('')
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['crm-wa-messages', selectedChat.id] }),
        queryClient.invalidateQueries({ queryKey: ['crm-wa-chats', selectedOutlet] }),
      ])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengirim pesan WhatsApp.')
    } finally {
      setSending(false)
    }
  }

  const quickReplies = useMemo(
    () => buildZenSopQuickReplies(activeOutletObj),
    [activeOutletObj]
  )

  const bookingInitialContact = useMemo<BookingInitialContact | null>(() => {
    if (!selectedChat) return null
    return {
      name: selectedChat.member_name || selectedChat.contact_name || '',
      phoneWa: selectedChat.phone_number || '',
      memberId: selectedChat.member_id,
      memberCode: selectedChat.member_code,
      memberVerified: selectedChat.member_verified,
      wellnessNotes: selectedChat.member_wellness_notes,
    }
  }, [selectedChat])

  const localTzLabel = useMemo(() => getLocalTimezoneLabel(), [])

  const handleQrConnected = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: [overviewQueryKey] })
  }, [queryClient, overviewQueryKey])

  const connectedOutletCount = useMemo(
    () => outlets.filter((o) => o.status === 'CONNECTED').length,
    [outlets]
  )

  const sessionMeta =
    SESSION_STATUS_META[activeOutletObj?.status || 'DISCONNECTED'] ||
    SESSION_STATUS_META.DISCONNECTED

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Top Header */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between rounded-2xl border border-[#D2C0A7] dark:border-[#38382E] bg-white dark:bg-[#22221B] p-4 shadow-sm">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-[#3C3C32] dark:text-[#EBE6DF] flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-[#889D35] dark:text-[#9BB33B]" />
                {isHolding ? 'CRM — WhatsApp Holding' : 'CRM — WhatsApp Outlet'}
              </h1>
              <Badge variant="outline" className={sessionMeta.badgeClass}>
                <span className={`mr-1.5 h-2 w-2 rounded-full ${sessionMeta.dotClass}`} />
                {sessionMeta.label}
              </Badge>
              <Badge
                variant="outline"
                title="Jam pesan mengikuti zona waktu perangkat cabang"
                className="border-[#D2C0A7] dark:border-[#38382E] text-[11px] text-[#5A594D] dark:text-[#A6A095]"
              >
                <Clock className="h-3 w-3 mr-1" />
                Zona Waktu: {localTzLabel}
              </Badge>
              {!capabilities.can_reply && (
                <Badge
                  variant="outline"
                  className="bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-700"
                >
                  <Eye className="h-3 w-3 mr-1" />
                  Mode Pantau (Baca-Saja)
                </Badge>
              )}
            </div>
            <p className="text-xs text-[#6E6D61] dark:text-[#A6A095]">
              {activeOutletObj?.wa_phone
                ? `Nomor tertaut: ${activeOutletObj.wa_phone}${activeOutletObj.wa_push_name ? ` (${activeOutletObj.wa_push_name})` : ''}`
                : isHolding
                  ? 'Kelola WhatsApp resmi Holding (111) untuk verifikasi member baru dan komunikasi pusat.'
                  : 'Kelola chat tamu 1-on-1 langsung di WHM App tanpa membuka WhatsApp Web di Chrome terpisah.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Outlet selector (Multi-outlet ONLY for Role 5, 8, 13; Locked for Role 6, 14, 19) */}
            {isMultiOutlet ? (
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="hidden sm:inline-flex border-[#D2C0A7] dark:border-[#38382E] text-xs"
                >
                  <Wifi className="h-3 w-3 mr-1 text-emerald-600" />
                  {connectedOutletCount}/{outlets.length} Online
                </Badge>
                <Select value={selectedOutlet} onValueChange={(v) => {
                  setSelectedOutlet(v)
                  setSelectedChatId(null)
                }}>
                  <SelectTrigger className="w-[240px] bg-[#F8F5F1] dark:bg-[#191914] border-[#D2C0A7] dark:border-[#38382E]">
                    <SelectValue placeholder="Pilih Cabang Outlet" />
                  </SelectTrigger>
                  <SelectContent>
                    {outlets.map((o) => {
                      const st = SESSION_STATUS_META[o.status] || SESSION_STATUS_META.DISCONNECTED
                      return (
                        <SelectItem key={o.kode_outlet} value={o.kode_outlet}>
                          <div className="flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full ${st.dotClass}`} />
                            <span>
                              [{o.kode_outlet}] {o.name_outlet}
                            </span>
                            {o.unread_total > 0 && (
                              <span className="ml-1 rounded-full bg-[#889D35] px-1.5 text-[10px] text-white">
                                {o.unread_total}
                              </span>
                            )}
                          </div>
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#D2C0A7] dark:border-[#38382E] bg-[#F8F5F1] dark:bg-[#191914] px-3 py-1.5 text-xs font-medium text-[#3C3C32] dark:text-[#EBE6DF]">
                <Lock className="h-3.5 w-3.5 text-[#889D35]" />
                <span>
                  [{selectedOutlet}] {activeOutletObj?.name_outlet || 'Cabang Terkunci'}
                </span>
              </div>
            )}

            {/* Scan QR button: STRICTLY Role 19 only */}
            {capabilities.can_scan_qr && activeOutletObj?.status !== 'CONNECTED' && (
              <Button
                type="button"
                size="sm"
                onClick={() => setQrDialogOpen(true)}
                className="bg-[#889D35] hover:bg-[#6E8027] text-white"
              >
                <QrCode className="h-4 w-4 mr-1.5" />
                Hubungkan WhatsApp (Scan QR)
              </Button>
            )}

            {/* Disconnect button: STRICTLY Role 19 or Role 8 */}
            {capabilities.can_disconnect &&
              activeOutletObj &&
              activeOutletObj.status !== 'DISCONNECTED' && (
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => setDisconnectConfirmOpen(true)}
                >
                  <PowerOff className="h-4 w-4 mr-1.5" />
                  Putuskan Koneksi
                </Button>
              )}

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void handleRefreshAll()}
              className="border-[#D2C0A7] dark:border-[#38382E]"
            >
              <RefreshCw
                className={`h-4 w-4 mr-1.5 ${overviewQuery.isFetching || chatsQuery.isFetching ? 'animate-spin' : ''}`}
              />
              Segarkan
            </Button>
          </div>
        </div>

        {/* Read-Only Governance Banner for Roles 5, 8, 13, 14 */}
        {!capabilities.can_reply && (
          <div className="flex items-center gap-2 rounded-xl border border-amber-300 dark:border-amber-700/70 bg-amber-50/90 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>
              Anda masuk dengan akses <strong>Pantau (Baca-Saja)</strong>. Anda dapat membaca seluruh
              percakapan dan melihat nama staf pengirim
              {userRole === 8
                ? ', serta memutuskan koneksi WhatsApp cabang bila diperlukan.'
                : '.'}
            </span>
          </div>
        )}

        {/* Disconnected Alert Banner for Role 19 */}
            {activeOutletObj && activeOutletObj.status !== 'CONNECTED' && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl border border-[#D2C0A7] dark:border-[#38382E] bg-[#F8F5F1] dark:bg-[#1E1E18] px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-[#5A594D] dark:text-[#A6A095]">
              <WifiOff className="h-4 w-4 text-rose-500 shrink-0" />
              <span>
                {activeOutletObj.last_error
                  ? activeOutletObj.last_error
                  : isHolding
                    ? 'Sesi WhatsApp Holding (111) sedang terputus.'
                    : `Sesi WhatsApp cabang ${activeOutletObj.name_outlet} sedang terputus.`}
                {!capabilities.can_scan_qr &&
                  ' Hubungi Resepsionis Cabang (Role 19) untuk melakukan Scan QR ulang.'}
              </span>
            </div>
            {capabilities.can_scan_qr && (
              <Button
                type="button"
                size="sm"
                onClick={() => setQrDialogOpen(true)}
                className="bg-[#889D35] hover:bg-[#6E8027] text-white shrink-0"
              >
                <QrCode className="h-4 w-4 mr-1.5" />
                Scan QR Sekarang
              </Button>
            )}
          </div>
        )}

        {/* Main 2-Pane CRM WhatsApp Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[calc(100dvh-250px)] min-h-[540px]">
          {/* Left Pane: Chat List */}
          <div className="lg:col-span-4 flex flex-col rounded-2xl border border-[#D2C0A7] dark:border-[#38382E] bg-white dark:bg-[#22221B] overflow-hidden shadow-sm">
            <div className="p-3 border-b border-[#EAE3D7] dark:border-[#38382E] space-y-2.5">
              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C8A7E]" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Cari nama, no. WA, kode member..."
                  className="pl-9 bg-[#F8F5F1] dark:bg-[#191914] border-[#D2C0A7] dark:border-[#38382E] text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F8F5F1] dark:bg-[#191914] p-1">
                {(
                  [
                    { key: 'ALL', label: 'Semua' },
                    { key: 'UNREAD', label: 'Belum Dibaca' },
                    { key: 'MEMBER', label: 'Member' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setChatFilter(tab.key)}
                    className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                      chatFilter === tab.key
                        ? 'bg-[#889D35] text-white shadow-sm'
                        : 'text-[#6E6D61] dark:text-[#A6A095] hover:text-[#3C3C32] dark:hover:text-[#EBE6DF]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#F0EAE0] dark:divide-[#2E2E26]">
              {chatsQuery.isLoading ? (
                <div className="flex flex-col items-center justify-center h-48 gap-2 text-xs text-[#6E6D61]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#889D35]" />
                  <span>Memuat daftar percakapan...</span>
                </div>
              ) : chats.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-56 p-6 text-center text-xs text-[#6E6D61] dark:text-[#A6A095] gap-2">
                  <MessageSquare className="h-8 w-8 opacity-40" />
                  <p className="font-medium">Belum ada percakapan WhatsApp</p>
                  <p>Chat tamu 1-on-1 yang masuk ke nomor cabang akan muncul otomatis di sini.</p>
                </div>
              ) : (
                chats.map((chat) => {
                  const isSelected = chat.id === selectedChatId
                  const displayName =
                    chat.member_name ||
                    chat.contact_name ||
                    chat.phone_number ||
                    chat.remote_jid
                  const delayed = isSlaDelayed(chat, nowMs)

                  return (
                    <button
                      key={chat.id}
                      type="button"
                      onClick={() => {
                        setSelectedChatId(chat.id)
                        setShowWellnessDetail(false)
                      }}
                      className={`w-full text-left p-3 transition-colors hover:bg-[#F8F5F1] dark:hover:bg-[#2A2A22] ${
                        isSelected
                          ? 'bg-[#889D35]/12 dark:bg-[#9BB33B]/15 border-l-4 border-l-[#889D35]'
                          : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-[#3C3C32] dark:text-[#EBE6DF]">
                              {displayName}
                            </span>
                            {chat.member_code && (
                              <Badge
                                variant="outline"
                                className="shrink-0 px-1.5 py-0 text-[10px] bg-[#889D35]/15 text-[#5E6D24] dark:text-[#9BB33B] border-[#889D35]/40"
                              >
                                {chat.member_code}
                              </Badge>
                            )}
                          </div>
                          {chat.phone_number && displayName !== chat.phone_number && (
                            <p className="text-[11px] text-[#6E6D61] dark:text-[#A6A095]">
                              {chat.phone_number}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end shrink-0 gap-1">
                          <span className="text-[10px] text-[#6E6D61] dark:text-[#A6A095]">
                            {formatLocalTime(chat.last_message_at)} {localTzLabel}
                          </span>
                          <div className="flex items-center gap-1">
                            {delayed && (
                              <span
                                title="Belum dibalas lebih dari 5 menit"
                                className="inline-flex items-center gap-0.5 rounded bg-rose-100 dark:bg-rose-900/40 px-1 py-0.5 text-[9px] font-semibold text-rose-700 dark:text-rose-200"
                              >
                                <Clock className="h-2.5 w-2.5" />
                                &gt;5m
                              </span>
                            )}
                            {chat.unread_count > 0 && (
                              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#889D35] px-1.5 text-[10px] font-bold text-white">
                                {chat.unread_count > 99 ? '99+' : chat.unread_count}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <p className="mt-1 truncate text-xs text-[#6E6D61] dark:text-[#A6A095]">
                        {chat.last_message_from_me ? 'Anda: ' : ''}
                        {chat.last_message_preview || '—'}
                      </p>
                    </button>
                  )
                })
              )}
            </div>
          </div>

          {/* Right Pane: Conversation Thread */}
          <div className="lg:col-span-8 flex flex-col rounded-2xl border border-[#D2C0A7] dark:border-[#38382E] bg-white dark:bg-[#22221B] overflow-hidden shadow-sm">
            {!selectedChat ? (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-[#6E6D61] dark:text-[#A6A095] gap-3">
                <Smartphone className="h-12 w-12 text-[#889D35]/60" />
                <div className="space-y-1 max-w-md">
                  <p className="font-semibold text-base text-[#3C3C32] dark:text-[#EBE6DF]">
                    Pilih Percakapan Tamu
                  </p>
                  <p className="text-xs">
                    Pilih salah satu chat di sebelah kiri untuk membaca riwayat pesan, memeriksa
                    profil member Zen, atau membalas tamu langsung dari WHM App.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Conversation Header */}
                <div className="border-b border-[#EAE3D7] dark:border-[#38382E] bg-[#FAF8F5] dark:bg-[#1D1D17] px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-sm sm:text-base text-[#3C3C32] dark:text-[#EBE6DF] truncate">
                          {selectedChat.member_name ||
                            selectedChat.contact_name ||
                            selectedChat.phone_number ||
                            selectedChat.remote_jid}
                        </h2>
                        {selectedChat.member_id ? (
                          <Badge className="bg-[#889D35] text-white text-[10px]">
                            <UserCheck className="h-3 w-3 mr-1" />
                            Member {selectedChat.member_code || 'Zen'}
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] border-[#D2C0A7]">
                            Tamu Non-Member
                          </Badge>
                        )}
                        {selectedChat.member_tier_level && (
                          <Badge variant="outline" className="text-[10px] border-amber-400 text-amber-800 dark:text-amber-300">
                            <Award className="h-3 w-3 mr-1" />
                            {selectedChat.member_tier_level} • {selectedChat.member_loyalty_points ?? 0} pts
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 mt-0.5 text-xs text-[#6E6D61] dark:text-[#A6A095]">
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {selectedChat.phone_number || selectedChat.remote_jid}
                        </span>
                        {selectedChat.member_id && selectedChat.member_wellness_notes && (
                          <button
                            type="button"
                            onClick={() => setShowWellnessDetail((v) => !v)}
                            className="inline-flex items-center gap-1 text-[#6E8027] dark:text-[#9BB33B] hover:underline font-medium"
                          >
                            <Sparkles className="h-3 w-3" />
                            {showWellnessDetail ? 'Tutup Wellness Profile' : 'Lihat Wellness Profile'}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* 1-Click Create Booking: STRICTLY Role 19 */}
                    {capabilities.can_create_booking && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setBookingDialogOpen(true)}
                        className="bg-[#889D35] hover:bg-[#6E8027] text-white"
                      >
                        <CalendarPlus className="h-4 w-4 mr-1.5" />
                        Buat Booking
                      </Button>
                    )}
                  </div>

                  {/* Expandable Member Wellness Notes */}
                  {showWellnessDetail && selectedChat.member_wellness_notes && (
                    <div className="mt-2.5 rounded-lg border border-[#D2C0A7] dark:border-[#38382E] bg-white dark:bg-[#22221B] p-2.5 text-xs grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      <div>
                        <span className="font-semibold">Tekanan Pijat:</span>{' '}
                        {selectedChat.member_wellness_notes.pressure_level || '—'}
                      </div>
                      <div>
                        <span className="font-semibold">Preferensi Terapis:</span>{' '}
                        {selectedChat.member_wellness_notes.preferred_therapist_gender || '—'}
                      </div>
                      <div>
                        <span className="font-semibold">Alergi:</span>{' '}
                        {selectedChat.member_wellness_notes.allergies || 'Tidak ada'}
                      </div>
                      <div>
                        <span className="font-semibold">Kondisi Medis:</span>{' '}
                        {selectedChat.member_wellness_notes.medical_conditions || 'Tidak ada'}
                      </div>
                    </div>
                  )}
                </div>

                {/* Messages Stream */}
                <div className="flex-1 overflow-y-auto bg-[#F4EFE6] dark:bg-[#191914] p-4 space-y-2.5">
                  {messagesQuery.isLoading ? (
                    <div className="flex items-center justify-center h-32 gap-2 text-xs text-[#6E6D61]">
                      <Loader2 className="h-4 w-4 animate-spin text-[#889D35]" />
                      <span>Memuat riwayat pesan...</span>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex items-center justify-center h-32 text-xs text-[#6E6D61]">
                      Belum ada pesan pada percakapan ini.
                    </div>
                  ) : (
                    messages.map((msg: CrmWaMessage, idx: number) => {
                      const prevMsg = idx > 0 ? messages[idx - 1] : null
                      const dayKey = formatLocalDayKey(msg.message_timestamp)
                      const prevDayKey = prevMsg ? formatLocalDayKey(prevMsg.message_timestamp) : ''
                      const showDateDivider = idx === 0 || dayKey !== prevDayKey
                      const isOutbound = msg.from_me || msg.direction === 'OUTBOUND'

                      return (
                        <div key={msg.id} className="space-y-2">
                          {showDateDivider && (
                            <div className="flex justify-center my-2">
                              <span className="rounded-full bg-white/90 dark:bg-[#2A2A22] border border-[#D2C0A7]/70 dark:border-[#38382E] px-3 py-0.5 text-[10px] font-medium text-[#6E6D61] dark:text-[#A6A095] shadow-sm">
                                {formatLocalDateLabel(msg.message_timestamp)}
                              </span>
                            </div>
                          )}

                          <div className={`flex ${isOutbound ? 'justify-end' : 'justify-start'}`}>
                            <div
                              className={`max-w-[82%] sm:max-w-[70%] rounded-2xl px-3.5 py-2 shadow-sm text-sm space-y-1.5 ${
                                isOutbound
                                  ? 'bg-[#E3ECC4] dark:bg-[#35401C] text-[#2A2E1A] dark:text-[#F0F4E4] rounded-tr-sm border border-[#C6D692] dark:border-[#4B5B27]'
                                  : 'bg-white dark:bg-[#26261F] text-[#3C3C32] dark:text-[#EBE6DF] rounded-tl-sm border border-[#E6DEC8] dark:border-[#38382E]'
                              }`}
                            >
                              {/* Quoted Reply */}
                              {msg.quoted_preview && (
                                <div className="rounded-lg border-l-4 border-[#889D35] bg-black/5 dark:bg-white/5 px-2.5 py-1 text-[11px] opacity-80">
                                  {msg.quoted_preview}
                                </div>
                              )}

                              {/* Image Attachment */}
                              {msg.message_type === 'image' && msg.media_path && (
                                <PrivateMediaImage
                                  mediaPath={msg.media_path}
                                  alt={msg.media_filename || 'Gambar WhatsApp'}
                                  onZoom={(url) => setZoomImageUrl(url)}
                                />
                              )}

                              {/* Document Attachment */}
                              {msg.message_type === 'document' && msg.media_path && (
                                <PrivateMediaDocument
                                  mediaPath={msg.media_path}
                                  filename={msg.media_filename || 'Dokumen'}
                                  fileSize={msg.media_size}
                                />
                              )}

                              {/* Message Body */}
                              {msg.body && (
                                <p className="whitespace-pre-wrap break-words leading-relaxed text-[13px]">
                                  {msg.body}
                                </p>
                              )}

                              {/* Timestamp, Ticks, and Mandatory Outbound Staff Audit Trail */}
                              <div className="flex flex-wrap items-center justify-end gap-1.5 pt-0.5 text-[10px] opacity-75">
                                {isOutbound && (
                                  <span className="mr-auto font-medium">
                                    {msg.sent_by_source === 'WHM'
                                      ? `Dikirim oleh: ${msg.sent_by_name || 'Staf WHM'}`
                                      : msg.sent_by_source === 'PHONE'
                                        ? 'Dikirim dari: HP Outlet'
                                        : 'Sistem'}
                                  </span>
                                )}
                                <span>{formatLocalTime(msg.message_timestamp)} {localTzLabel}</span>
                                {isOutbound && (
                                  <span>
                                    {msg.status === 'READ' ? (
                                      <CheckCheck className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                                    ) : msg.status === 'DELIVERED' ? (
                                      <CheckCheck className="h-3.5 w-3.5" />
                                    ) : msg.status === 'FAILED' ? (
                                      <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                                    ) : (
                                      <Check className="h-3.5 w-3.5" />
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Bottom Composer or Read-Only Notice */}
                {capabilities.can_reply ? (
                  <div className="border-t border-[#EAE3D7] dark:border-[#38382E] bg-white dark:bg-[#22221B] p-3 space-y-2">
                    {/* Quick Replies Popover Strip */}
                    {showQuickReplies && (
                      <div className="rounded-xl border border-[#D2C0A7] dark:border-[#38382E] bg-[#F8F5F1] dark:bg-[#191914] p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>Balasan Cepat SOP Zen</span>
                          <button
                            type="button"
                            onClick={() => setShowQuickReplies(false)}
                            className="text-[#6E6D61] hover:text-[#3C3C32]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-64 overflow-y-auto pr-0.5">
                          {quickReplies.map((qr) => (
                            <button
                              key={qr.label}
                              type="button"
                              onClick={() => {
                                setDraftText(qr.text)
                                setShowQuickReplies(false)
                              }}
                              className="rounded-lg border border-[#D2C0A7]/70 dark:border-[#38382E] bg-white dark:bg-[#22221B] px-2.5 py-1.5 text-left text-xs hover:border-[#889D35] transition-colors"
                            >
                              <p className="font-semibold text-[#5E6D24] dark:text-[#9BB33B]">
                                {qr.label}
                              </p>
                              <p className="truncate text-[11px] opacity-75">{qr.text}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Pending File Preview */}
                    {pendingFile && (
                      <div className="flex items-center justify-between rounded-lg border border-[#889D35]/50 bg-[#889D35]/10 px-3 py-1.5 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <Paperclip className="h-3.5 w-3.5 text-[#889D35] shrink-0" />
                          <span className="truncate font-medium">{pendingFile.name}</span>
                          <span className="opacity-70 shrink-0">
                            ({formatFileSize(pendingFile.size)})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPendingFile(null)}
                          className="text-rose-600 hover:text-rose-700 ml-2"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}

                    <div className="flex items-end gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,.doc,.docx,.xls,.xlsx,.txt"
                        className="hidden"
                        onChange={handleFileChange}
                      />

                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        title="Lampirkan Gambar / Dokumen (Maks. 5 MB)"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={sending || activeOutletObj?.status !== 'CONNECTED'}
                        className="shrink-0 border-[#D2C0A7] dark:border-[#38382E]"
                      >
                        <Paperclip className="h-4 w-4" />
                      </Button>

                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        title="Balasan Cepat SOP Zen"
                        onClick={() => setShowQuickReplies((v) => !v)}
                        disabled={sending || activeOutletObj?.status !== 'CONNECTED'}
                        className="shrink-0 border-[#D2C0A7] dark:border-[#38382E]"
                      >
                        <Sparkles className="h-4 w-4 text-[#889D35]" />
                      </Button>

                      <Textarea
                        rows={draftText.includes('\n') ? 4 : 1}
                        value={draftText}
                        onChange={(e) => setDraftText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault()
                            void handleSend()
                          }
                        }}
                        placeholder={
                          activeOutletObj?.status === 'CONNECTED'
                            ? pendingFile
                              ? 'Tambahkan keterangan lampiran (opsional)...'
                              : 'Ketik balasan WhatsApp... (Enter untuk kirim, Shift+Enter baris baru)'
                            : 'WhatsApp outlet belum terhubung...'
                        }
                        disabled={sending || activeOutletObj?.status !== 'CONNECTED'}
                        className="min-h-[40px] max-h-44 resize-none bg-[#F8F5F1] dark:bg-[#191914] border-[#D2C0A7] dark:border-[#38382E] text-sm"
                      />

                      <Button
                        type="button"
                        onClick={() => void handleSend()}
                        disabled={
                          sending ||
                          activeOutletObj?.status !== 'CONNECTED' ||
                          (!draftText.trim() && !pendingFile)
                        }
                        className="shrink-0 bg-[#889D35] hover:bg-[#6E8027] text-white"
                      >
                        {sending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-[#EAE3D7] dark:border-[#38382E] bg-[#FAF8F5] dark:bg-[#1D1D17] px-4 py-2.5 text-center text-xs text-[#6E6D61] dark:text-[#A6A095]">
                    Mode Baca-Saja aktif — pengiriman balasan WhatsApp hanya tersedia untuk
                    Resepsionis (Role 19) dan Admin Cabang (Role 6).
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* QR Pairing Modal (Role 19 for Outlet; Role 5, 8, 13, 18, 20 for Holding 111) */}
      {capabilities.can_scan_qr && selectedOutlet && (
        <WhatsAppQrDialog
          open={qrDialogOpen}
          onOpenChange={setQrDialogOpen}
          kodeOutlet={selectedOutlet}
          nameOutlet={activeOutletObj?.name_outlet || selectedOutlet}
          onConnected={handleQrConnected}
          isHolding={isHolding}
        />
      )}

      {/* Disconnect Confirmation Dialog */}
      <Dialog open={disconnectConfirmOpen} onOpenChange={setDisconnectConfirmOpen}>
        <DialogContent className="max-w-md bg-[#F8F5F1] dark:bg-[#22221B] border-[#D2C0A7] dark:border-[#38382E]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
              <Building2 className="h-5 w-5" />
              Putuskan Koneksi WhatsApp?
            </DialogTitle>
            <DialogDescription>
              Anda akan mengeluarkan perangkat WhatsApp untuk {isHolding ? 'unit' : 'cabang'}{' '}
              <strong>
                [{selectedOutlet}] {activeOutletObj?.name_outlet}
              </strong>
              . Untuk menghubungkan kembali nanti,{' '}
              {isHolding
                ? 'admin Holding (Role 5, 8, 13, 18, atau 20)'
                : 'Resepsionis Cabang (Role 19)'}{' '}
              wajib melakukan Scan QR ulang.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDisconnectConfirmOpen(false)}
              disabled={disconnecting}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleDisconnect()}
              disabled={disconnecting}
            >
              {disconnecting ? (
                <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
              ) : (
                <PowerOff className="h-4 w-4 mr-1.5" />
              )}
              Ya, Putuskan Koneksi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Image Lightbox Modal */}
      <Dialog open={Boolean(zoomImageUrl)} onOpenChange={(o) => !o && setZoomImageUrl(null)}>
        <DialogContent className="max-w-3xl bg-[#191914] border-[#38382E] p-2">
          <DialogHeader className="sr-only">
            <DialogTitle>Pratinjau Gambar WhatsApp</DialogTitle>
            <DialogDescription>Gambar lampiran percakapan WhatsApp</DialogDescription>
          </DialogHeader>
          {zoomImageUrl && (
            <img
              src={zoomImageUrl}
              alt="Pratinjau Gambar"
              className="max-h-[82vh] w-full object-contain rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* 1-Click Booking Modal (Role 19 ONLY) */}
      {capabilities.can_create_booking && selectedOutlet && (
        <BookingFormDialog
          open={bookingDialogOpen}
          onOpenChange={setBookingDialogOpen}
          kodeOutlet={selectedOutlet}
          nameOutlet={activeOutletObj?.name_outlet || selectedOutlet}
          defaultDate={getLocalTodayKey()}
          editingBooking={null}
          initialContact={bookingInitialContact}
          autoSendWaOnCreate
          outletWaConnected={activeOutletObj?.status === 'CONNECTED'}
          waChatId={selectedChatId}
          onSaved={() => {
            void queryClient.invalidateQueries({ queryKey: ['pos-bookings'] })
            void queryClient.invalidateQueries({ queryKey: ['pos-therapist-flow'] })
            if (selectedChatId) {
              void queryClient.invalidateQueries({
                queryKey: ['crm-wa-messages', selectedChatId],
              })
            }
            void queryClient.invalidateQueries({ queryKey: ['crm-wa-chats'] })
          }}
        />
      )}
    </DashboardLayout>
  )
}

export default WhatsAppOutletPage

import { useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Calendar,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Loader2,
  MessageSquare,
  Phone,
  Search,
  Users,
  XCircle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { supabase } from '@/lib/supabase'
import {
  posBookingService,
  type PosBookingRequestRecord,
} from '@/services/posBookingService'
import { CrmChatBox, type ChatRoom } from '@/pages/crm/CrmChatBox'
import { BookingNotificationStatusBar } from './BookingNotificationStatusBar'
import {
  ApproveBookingRequestDialog,
  formatRequestWellnessSummary,
  RejectBookingRequestDialog,
  REQUEST_STATUS_BADGE_CLASSES,
  REQUEST_STATUS_LABELS,
} from './ApproveBookingRequestDialog'

interface BookingPreConfirmPanelProps {
  kodeOutlet: string | null
  canManage: boolean
  onApprovedSuccess?: () => void
}

export function BookingPreConfirmPanel({
  kodeOutlet,
  canManage,
  onApprovedSuccess,
}: BookingPreConfirmPanelProps) {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<string>('ACTIVE')
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null)
  const [linkedChatRoom, setLinkedChatRoom] = useState<ChatRoom | null>(null)
  const [loadingRoom, setLoadingRoom] = useState(false)

  const [approveTarget, setApproveTarget] = useState<PosBookingRequestRecord | null>(null)
  const [rejectTarget, setRejectTarget] = useState<PosBookingRequestRecord | null>(null)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput.trim()), 300)
    return () => clearTimeout(t)
  }, [searchInput])

  const requestsQuery = useQuery({
    queryKey: ['pos-booking-requests', kodeOutlet, statusFilter, debouncedSearch],
    queryFn: () =>
      posBookingService.getBookingRequests({
        kodeOutlet,
        status: statusFilter,
        search: debouncedSearch,
      }),
    enabled: Boolean(kodeOutlet),
    refetchInterval: 45000,
    refetchIntervalInBackground: false,
  })

  // Realtime sync on web_booking_requests & web_chat_rooms
  useEffect(() => {
    if (!kodeOutlet) return
    const channel = supabase
      .channel(`whms_booking_requests_${kodeOutlet}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'web_booking_requests',
          filter: `kode_outlet=eq.${kodeOutlet}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey: ['pos-booking-requests'] })
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'web_chat_rooms',
          filter: `kode_outlet=eq.${kodeOutlet}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey: ['pos-booking-requests'] })
        }
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [kodeOutlet, queryClient])

  const requests = requestsQuery.data?.requests || []
  const summary = requestsQuery.data?.summary
  const serverCanManage = canManage && Boolean(requestsQuery.data?.can_manage_request)

  // Auto-select first request
  useEffect(() => {
    if (requests.length === 0) {
      setSelectedRequestId(null)
      return
    }
    if (!selectedRequestId || !requests.some((r) => r.id === selectedRequestId)) {
      setSelectedRequestId(requests[0].id)
    }
  }, [requests, selectedRequestId])

  const selectedRequest = useMemo(
    () => requests.find((r) => r.id === selectedRequestId) || null,
    [requests, selectedRequestId]
  )

  // Load linked ChatRoom row for CrmChatBox
  useEffect(() => {
    const roomId = selectedRequest?.chat_room_id
    if (!roomId) {
      setLinkedChatRoom(null)
      return
    }
    let active = true
    setLoadingRoom(true)
    const loadRoom = async () => {
      try {
        const { data } = await supabase
          .from('web_chat_rooms')
          .select('*')
          .eq('id', roomId)
          .maybeSingle()
        if (active) {
          setLinkedChatRoom((data as ChatRoom) || null)
        }
      } finally {
        if (active) setLoadingRoom(false)
      }
    }
    void loadRoom()

    return () => {
      active = false
    }
  }, [selectedRequest?.chat_room_id])

  const wellnessText = formatRequestWellnessSummary(selectedRequest?.wellness_snapshot)
  const canProcessSelected =
    serverCanManage &&
    Boolean(selectedRequest) &&
    (selectedRequest?.status === 'PENDING_CONFIRMATION' ||
      selectedRequest?.status === 'IN_DISCUSSION')

  return (
    <div className="space-y-4">
      {/* KPI & Filter Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="border-zen-border bg-card">
          <CardContent className="p-3.5">
            <p className="text-[11px] text-muted-foreground">Aktif (Perlu Tindak Lanjut)</p>
            <p className="text-xl font-bold text-amber-700 dark:text-amber-300">
              {summary?.active_count ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="border-zen-border bg-card">
          <CardContent className="p-3.5">
            <p className="text-[11px] text-muted-foreground">Menunggu Resepsionis</p>
            <p className="text-xl font-bold text-zen-charcoal">{summary?.pending_count ?? 0}</p>
          </CardContent>
        </Card>
        <Card className="border-zen-border bg-card">
          <CardContent className="p-3.5">
            <p className="text-[11px] text-muted-foreground">Dalam Diskusi</p>
            <p className="text-xl font-bold text-sky-700 dark:text-sky-300">
              {summary?.discussion_count ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="border-zen-border bg-card">
          <CardContent className="p-3.5">
            <p className="text-[11px] text-muted-foreground">Disetujui & Diposting</p>
            <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300">
              {summary?.approved_count ?? 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Master-Detail Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Request Queue */}
        <Card className="lg:col-span-5 border-zen-border bg-card overflow-hidden">
          <div className="p-3.5 border-b border-zen-border space-y-2.5">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
              <Input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari no. request, nama, WA, member..."
                className="h-9 pl-8 text-xs"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE" className="text-xs">
                  Aktif (Menunggu & Diskusi)
                </SelectItem>
                <SelectItem value="PENDING_CONFIRMATION" className="text-xs">
                  Menunggu Resepsionis
                </SelectItem>
                <SelectItem value="IN_DISCUSSION" className="text-xs">
                  Dalam Diskusi
                </SelectItem>
                <SelectItem value="APPROVED" className="text-xs">
                  Disetujui & Diposting
                </SelectItem>
                <SelectItem value="REJECTED" className="text-xs">
                  Ditolak
                </SelectItem>
                <SelectItem value="CANCELLED_BY_MEMBER" className="text-xs">
                  Dibatalkan Member
                </SelectItem>
                <SelectItem value="ALL" className="text-xs">
                  Semua Status
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="max-h-[620px] overflow-y-auto divide-y divide-zen-border/60">
            {requestsQuery.isLoading ? (
              <div className="p-8 text-center text-xs text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-zen-matcha" />
                Memuat permintaan booking online...
              </div>
            ) : requests.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted-foreground space-y-1">
                <MessageSquare className="h-7 w-7 mx-auto opacity-40" />
                <p className="font-medium">Belum ada permintaan booking online</p>
                <p>Permintaan dari Zen Members App akan tampil di sini untuk dikonfirmasi.</p>
              </div>
            ) : (
              requests.map((req) => {
                const isSelected = req.id === selectedRequestId
                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => setSelectedRequestId(req.id)}
                    className={`w-full text-left p-3.5 transition-colors space-y-1.5 ${
                      isSelected
                        ? 'bg-zen-matcha/10 border-l-4 border-l-zen-matcha'
                        : 'hover:bg-muted/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <code className="text-[11px] font-mono font-bold text-zen-moss">
                          {req.request_number}
                        </code>
                        {req.chat_unread_by_outlet && (
                          <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0" />
                        )}
                      </div>
                      <Badge className={`text-[10px] border ${REQUEST_STATUS_BADGE_CLASSES[req.status]}`}>
                        {REQUEST_STATUS_LABELS[req.status]}
                      </Badge>
                    </div>

                    <p className="text-sm font-semibold text-zen-charcoal truncate">
                      {req.contact_name}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-zen-matcha" />
                        {req.requested_date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-zen-matcha" />
                        {req.requested_time} WIB
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3 text-zen-matcha" />
                        {req.guest_count} Tamu
                      </span>
                    </div>

                    {req.posted_booking_number && (
                      <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 font-semibold">
                        → {req.posted_booking_number}
                      </p>
                    )}
                  </button>
                )
              })
            )}
          </div>
        </Card>

        {/* Right: Request Details + Live Reception Chat */}
        <div className="lg:col-span-7 space-y-4">
          {!selectedRequest ? (
            <Card className="border-zen-border bg-card">
              <CardContent className="p-10 text-center text-xs text-muted-foreground">
                Pilih salah satu permintaan booking online dari daftar di sebelah kiri untuk melihat rincian dan berdiskusi dengan member.
              </CardContent>
            </Card>
          ) : (
            <>
              <Card className="border-zen-border bg-card">
                <CardContent className="p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="text-xs font-mono font-bold text-zen-moss bg-zen-matcha/15 px-2 py-0.5 rounded">
                          {selectedRequest.request_number}
                        </code>
                        <Badge
                          className={`text-[11px] border ${
                            REQUEST_STATUS_BADGE_CLASSES[selectedRequest.status]
                          }`}
                        >
                          {REQUEST_STATUS_LABELS[selectedRequest.status]}
                        </Badge>
                        {selectedRequest.member_code && (
                          <Badge variant="outline" className="text-[10px]">
                            {selectedRequest.member_code}
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-zen-charcoal mt-1">
                        {selectedRequest.contact_name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mt-0.5">
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Phone className="h-3.5 w-3.5 text-zen-matcha" />
                          {selectedRequest.contact_phone_wa}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-zen-matcha" />
                          {selectedRequest.requested_date} • {selectedRequest.requested_time} WIB
                        </span>
                      </div>
                    </div>

                    {canProcessSelected && (
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setRejectTarget(selectedRequest)}
                          className="h-9 text-xs border-rose-300 text-rose-700 hover:bg-rose-50 dark:text-rose-300"
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1.5" />
                          Tolak
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setApproveTarget(selectedRequest)}
                          className="h-9 text-xs bg-zen-matcha hover:bg-zen-moss text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                          Setujui & Posting ke POS Booking
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Guest list chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRequest.guests_payload.map((g, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg border border-zen-border bg-muted/40 text-xs"
                      >
                        {i + 1}. <strong>{g.guest_name}</strong> ({g.service_type}
                        {g.guest_gender ? ` • ${g.guest_gender}` : ''}
                        {g.preferred_therapist_gender && g.preferred_therapist_gender !== 'any'
                          ? ` • Pref: ${g.preferred_therapist_gender}`
                          : ''}
                        )
                      </span>
                    ))}
                  </div>

                  {wellnessText && (
                    <div className="rounded-lg border border-zen-matcha/30 bg-zen-matcha/10 px-3 py-2 flex items-start gap-2 text-xs">
                      <HeartHandshake className="h-4 w-4 text-zen-moss shrink-0 mt-0.5" />
                      <span>
                        <strong>Wellness Member:</strong> {wellnessText}
                      </span>
                    </div>
                  )}

                  {selectedRequest.notes && (
                    <p className="text-xs text-muted-foreground bg-muted/40 rounded-lg px-3 py-2">
                      <strong>Catatan Member:</strong> {selectedRequest.notes}
                    </p>
                  )}

                  {selectedRequest.status === 'APPROVED' && selectedRequest.posted_booking_number && (
                    <div className="rounded-lg border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-200 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span>Booking resmi telah diposting ke POS Booking:</span>
                        <code className="font-mono font-bold">
                          {selectedRequest.posted_booking_number}
                        </code>
                      </div>
                      {selectedRequest.posted_booking_id && (
                        <BookingNotificationStatusBar
                          bookingId={selectedRequest.posted_booking_id}
                          waStatus={selectedRequest.notif_wa_status ?? null}
                          waError={selectedRequest.notif_wa_error ?? null}
                          emailStatus={selectedRequest.notif_email_status ?? null}
                          emailError={selectedRequest.notif_email_error ?? null}
                          canResend={serverCanManage}
                          onResent={() => {
                            void queryClient.invalidateQueries({
                              queryKey: ['pos-booking-requests'],
                            })
                            void queryClient.invalidateQueries({
                              queryKey: ['pos-bookings'],
                            })
                          }}
                        />
                      )}
                    </div>
                  )}

                  {selectedRequest.status === 'REJECTED' && selectedRequest.rejection_reason && (
                    <div className="rounded-lg border border-rose-300 bg-rose-50 dark:bg-rose-950/30 px-3 py-2 text-xs text-rose-800 dark:text-rose-200">
                      <strong>Alasan Penolakan:</strong> {selectedRequest.rejection_reason}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Embedded Realtime Chat */}
              {loadingRoom ? (
                <Card className="border-zen-border bg-card">
                  <CardContent className="p-8 text-center text-xs text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-zen-matcha" />
                    Memuat ruang percakapan...
                  </CardContent>
                </Card>
              ) : linkedChatRoom ? (
                <CrmChatBox
                  key={linkedChatRoom.id}
                  room={linkedChatRoom}
                  staffRoleType="OUTLET_STAFF"
                  heightClassName="h-[460px]"
                  onRoomUpdated={() => {
                    void queryClient.invalidateQueries({ queryKey: ['pos-booking-requests'] })
                  }}
                />
              ) : null}
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      <ApproveBookingRequestDialog
        request={approveTarget}
        open={Boolean(approveTarget)}
        onOpenChange={(open) => {
          if (!open) setApproveTarget(null)
        }}
        onApproved={() => {
          onApprovedSuccess?.()
        }}
      />

      <RejectBookingRequestDialog
        request={rejectTarget}
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null)
        }}
      />
    </div>
  )
}

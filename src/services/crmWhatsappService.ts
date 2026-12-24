import { supabase } from '@/lib/supabase'
import type { PosBookingWellnessNotes } from '@/services/posBookingService'

export type CrmWaSessionStatus =
  | 'DISCONNECTED'
  | 'QR_REQUIRED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'RECONNECTING'
  | 'ERROR'

export interface CrmWaSessionOverview {
  kode_outlet: string
  name_outlet: string
  city: string | null
  alamat: string | null
  no_telp: string | null
  no_wa: string | null
  location: unknown
  status: CrmWaSessionStatus
  wa_jid: string | null
  wa_phone: string | null
  wa_push_name: string | null
  last_connected_at: string | null
  last_disconnected_at: string | null
  last_heartbeat_at: string | null
  last_error: string | null
  connected_by_name: string | null
  disconnected_by_name: string | null
  unread_total: number
  chat_count: number
}

export interface CrmWaCapabilities {
  can_reply: boolean
  can_scan_qr: boolean
  can_disconnect: boolean
  can_create_booking: boolean
}

export interface CrmWaOverviewResponse {
  user_role: number
  is_multi_outlet: boolean
  locked_outlet: string | null
  capabilities: CrmWaCapabilities
  outlets: CrmWaSessionOverview[]
}

export type CrmWaChatFilter = 'ALL' | 'UNREAD' | 'MEMBER'

export interface CrmWaChatItem {
  id: string
  kode_outlet: string
  remote_jid: string
  remote_lid: string | null
  phone_number: string | null
  contact_name: string | null
  member_id: string | null
  member_code: string | null
  member_name: string | null
  member_email: string | null
  member_verified: boolean
  member_tier_level: string | null
  member_loyalty_points: number | null
  member_wellness_notes: PosBookingWellnessNotes | null
  last_message_preview: string | null
  last_message_type: string
  last_message_from_me: boolean
  last_message_at: string
  unread_count: number
  is_archived: boolean
}

export interface CrmWaMessage {
  id: string
  chat_id: string
  kode_outlet: string
  wa_message_id: string
  direction: 'INBOUND' | 'OUTBOUND'
  from_me: boolean
  message_type: 'text' | 'image' | 'document' | 'audio' | 'video' | 'sticker' | 'location' | 'other'
  body: string | null
  media_path: string | null
  media_mime: string | null
  media_filename: string | null
  media_size: number | null
  quoted_wa_message_id: string | null
  quoted_preview: string | null
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED' | 'RECEIVED'
  sent_by_source: 'CUSTOMER' | 'WHM' | 'PHONE' | 'SYSTEM'
  sent_by_user_id: string | null
  sent_by_name: string | null
  sent_by_role: number | null
  message_timestamp: string
  created_at: string
}

export interface CrmWaSessionQr {
  kode_outlet: string
  qr_code: string
  expires_at: string | null
  updated_at: string
}

const MAX_MEDIA_BYTES = 5 * 1024 * 1024
const ALLOWED_OUTGOING_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
])

const signedUrlCache = new Map<string, { url: string; expiresAt: number }>()

async function extractInvokeError(error: unknown, fallback: string): Promise<string> {
  if (!error) return fallback
  const errObj = error as { message?: string; context?: Response }
  if (errObj.context && typeof errObj.context.json === 'function') {
    try {
      const cloned = errObj.context.clone()
      const payload = (await cloned.json()) as { error?: string; message?: string }
      if (payload?.error) return payload.error
      if (payload?.message) return payload.message
    } catch {
      // ignore json parse failure
    }
  }
  if (error instanceof Error && error.message) return error.message
  if (typeof errObj?.message === 'string' && errObj.message) return errObj.message
  return fallback
}

async function invokeWaProxy<T = Record<string, unknown>>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('crm-wa-proxy', {
    body,
  })
  if (error) {
    throw new Error(await extractInvokeError(error, 'Gagal menghubungi WhatsApp Bridge.'))
  }
  if (data && typeof data === 'object' && 'error' in data && (data as { error?: string }).error) {
    throw new Error(String((data as { error: string }).error))
  }
  return data as T
}

async function compressImageIfNeeded(file: File): Promise<{ blob: Blob; mime: string; filename: string }> {
  const isCompressible = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp'
  if (!isCompressible || file.size <= 1.2 * 1024 * 1024) {
    return { blob: file, mime: file.type || 'application/octet-stream', filename: file.name }
  }

  return new Promise((resolve) => {
    const img = new Image()
    const objUrl = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(objUrl)
      const maxDim = 1600
      let { width, height } = img
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width)
          width = maxDim
        } else {
          width = Math.round((width * maxDim) / height)
          height = maxDim
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve({ blob: file, mime: file.type, filename: file.name })
        return
      }
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve({ blob: file, mime: file.type, filename: file.name })
            return
          }
          const baseName = file.name.replace(/\.[^.]+$/, '')
          resolve({ blob, mime: 'image/jpeg', filename: `${baseName}.jpg` })
        },
        'image/jpeg',
        0.84
      )
    }
    img.onerror = () => {
      URL.revokeObjectURL(objUrl)
      resolve({ blob: file, mime: file.type, filename: file.name })
    }
    img.src = objUrl
  })
}

export const crmWhatsappService = {
  async getOverview(): Promise<CrmWaOverviewResponse> {
    const { data, error } = await supabase.rpc('get_crm_wa_overview')
    if (error) {
      throw new Error(error.message || 'Gagal memuat ringkasan WhatsApp Outlet.')
    }
    return data as CrmWaOverviewResponse
  },

  async getHoldingOverview(): Promise<CrmWaOverviewResponse> {
    const { data, error } = await supabase.rpc('get_crm_wa_holding_overview')
    if (error) {
      throw new Error(error.message || 'Gagal memuat ringkasan WhatsApp Holding.')
    }
    return data as CrmWaOverviewResponse
  },

  async getChats(
    kodeOutlet: string,
    search = '',
    filter: CrmWaChatFilter = 'ALL',
    limit = 100,
    offset = 0
  ): Promise<CrmWaChatItem[]> {
    const { data, error } = await supabase.rpc('get_crm_wa_chats', {
      p_kode_outlet: kodeOutlet,
      p_search: search.trim() || null,
      p_filter: filter,
      p_limit: limit,
      p_offset: offset,
    })
    if (error) {
      throw new Error(error.message || 'Gagal memuat daftar chat WhatsApp.')
    }
    return (Array.isArray(data) ? data : []) as CrmWaChatItem[]
  },

  async getMessages(chatId: string, limit = 150): Promise<CrmWaMessage[]> {
    const { data, error } = await supabase
      .from('crm_wa_messages')
      .select('*')
      .eq('chat_id', chatId)
      .order('message_timestamp', { ascending: false })
      .limit(limit)

    if (error) {
      throw new Error(error.message || 'Gagal memuat isi percakapan WhatsApp.')
    }
    return ((data || []) as CrmWaMessage[]).reverse()
  },

  async markChatRead(chatId: string): Promise<boolean> {
    const { data, error } = await supabase.rpc('mark_crm_wa_chat_read', {
      p_chat_id: chatId,
    })
    if (error) {
      throw new Error(error.message || 'Gagal menandai pesan sudah dibaca.')
    }
    return Boolean(data)
  },

  async getSessionQr(kodeOutlet: string): Promise<CrmWaSessionQr | null> {
    const { data, error } = await supabase
      .from('crm_wa_session_qr')
      .select('kode_outlet, qr_code, expires_at, updated_at')
      .eq('kode_outlet', kodeOutlet)
      .maybeSingle()

    if (error) {
      throw new Error(error.message || 'Gagal mengambil kode QR WhatsApp.')
    }
    return (data as CrmWaSessionQr | null) || null
  },

  async getSignedMediaUrl(mediaPath: string): Promise<string> {
    const cached = signedUrlCache.get(mediaPath)
    if (cached && cached.expiresAt > Date.now() + 15_000) {
      return cached.url
    }

    const { data, error } = await supabase.storage
      .from('crm-wa-media')
      .createSignedUrl(mediaPath, 300)

    if (error || !data?.signedUrl) {
      throw new Error(error?.message || 'Gagal membuat tautan media privat.')
    }

    signedUrlCache.set(mediaPath, {
      url: data.signedUrl,
      expiresAt: Date.now() + 240_000,
    })
    return data.signedUrl
  },

  async uploadOutgoingMedia(
    kodeOutlet: string,
    chatId: string,
    file: File
  ): Promise<{ mediaPath: string; mediaMime: string; mediaFilename: string }> {
    const rawMime = file.type || 'application/octet-stream'
    if (!ALLOWED_OUTGOING_MIMES.has(rawMime)) {
      throw new Error(
        'Format file tidak didukung. Gunakan gambar (JPG/PNG/WebP/GIF) atau dokumen (PDF/Word/Excel/TXT).'
      )
    }

    const prepared = await compressImageIfNeeded(file)
    if (prepared.blob.size > MAX_MEDIA_BYTES) {
      throw new Error('Ukuran file maksimal 5 MB.')
    }

    const safeName = prepared.filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-100) || 'lampiran'
    const now = new Date()
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    const mediaPath = `${kodeOutlet}/outbound/${ym}/${chatId}/${Date.now()}_${safeName}`

    const { error } = await supabase.storage.from('crm-wa-media').upload(mediaPath, prepared.blob, {
      contentType: prepared.mime,
      upsert: false,
    })

    if (error) {
      throw new Error(error.message || 'Gagal mengunggah lampiran ke storage.')
    }

    return {
      mediaPath,
      mediaMime: prepared.mime,
      mediaFilename: safeName,
    }
  },

  async connectSession(kodeOutlet: string, force = false) {
    return invokeWaProxy<{
      kode_outlet: string
      status: CrmWaSessionStatus
      already_active?: boolean
      message?: string
    }>({
      action: 'connect',
      kode_outlet: kodeOutlet,
      force,
    })
  },

  async disconnectSession(kodeOutlet: string) {
    return invokeWaProxy<{ kode_outlet: string; status: CrmWaSessionStatus }>({
      action: 'disconnect',
      kode_outlet: kodeOutlet,
    })
  },

  async refreshSessionStatus(kodeOutlet: string) {
    return invokeWaProxy<{ kode_outlet: string; status: CrmWaSessionStatus; live_connected?: boolean }>({
      action: 'status',
      kode_outlet: kodeOutlet,
    })
  },

  async sendTextMessage(kodeOutlet: string, chatId: string, text: string) {
    return invokeWaProxy<{ ok: boolean; wa_message_id: string; timestamp: string }>({
      action: 'send_text',
      kode_outlet: kodeOutlet,
      chat_id: chatId,
      text,
    })
  },

  async sendMediaMessage(params: {
    kodeOutlet: string
    chatId: string
    mediaPath: string
    mediaMime: string
    mediaFilename: string
    caption?: string
  }) {
    return invokeWaProxy<{ ok: boolean; wa_message_id: string; timestamp: string }>({
      action: 'send_media',
      kode_outlet: params.kodeOutlet,
      chat_id: params.chatId,
      media_path: params.mediaPath,
      media_mime: params.mediaMime,
      media_filename: params.mediaFilename,
      caption: params.caption || '',
    })
  },
}

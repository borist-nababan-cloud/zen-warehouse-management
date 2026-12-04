import { useEffect, useRef, useState } from 'react'
import { Loader2, Search, UserCheck, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  posBookingService,
  type PosBookingServiceType,
  type PosBookingTherapistOption,
} from '@/services/posBookingService'

interface SelectedTherapistValue {
  kodekaryawan: string | null
  idkaryawan: string | null
  namakaryawan: string | null
}

interface TherapistFastSearchProps {
  kodeOutlet: string
  serviceType: PosBookingServiceType
  value: SelectedTherapistValue
  onChange: (next: SelectedTherapistValue) => void
  disabled?: boolean
}

/**
 * Pencarian cepat terapis aktif berdasarkan `idkaryawan` atau `namakaryawan` (ILIKE '%xxx%')
 * sesuai jenis layanan (RF -> TR, BM -> TB) tanpa memeriksa absensi harian.
 * Dirender inline di dalam dialog agar tidak terblokir focus-trap modal.
 */
export function TherapistFastSearch({
  kodeOutlet,
  serviceType,
  value,
  onChange,
  disabled = false,
}: TherapistFastSearchProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [options, setOptions] = useState<PosBookingTherapistOption[]>([])
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const reqIdRef = useRef(0)

  const expectedDept = serviceType === 'RF' ? 'TR' : 'TB'

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  useEffect(() => {
    if (!open || disabled || !kodeOutlet) return

    const reqId = ++reqIdRef.current
    const timer = setTimeout(async () => {
      setLoading(true)
      setErrorMsg(null)
      try {
        const res = await posBookingService.searchTherapists(kodeOutlet, serviceType, query)
        if (reqId === reqIdRef.current) {
          setOptions(res)
        }
      } catch (err) {
        if (reqId === reqIdRef.current) {
          setOptions([])
          setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat daftar terapis.')
        }
      } finally {
        if (reqId === reqIdRef.current) {
          setLoading(false)
        }
      }
    }, 200)

    return () => clearTimeout(timer)
  }, [open, disabled, kodeOutlet, serviceType, query])

  const handleSelect = (opt: PosBookingTherapistOption) => {
    onChange({
      kodekaryawan: opt.kodekaryawan,
      idkaryawan: opt.idkaryawan,
      namakaryawan: opt.namakaryawan,
    })
    setQuery('')
    setOpen(false)
  }

  const handleClear = () => {
    onChange({
      kodekaryawan: null,
      idkaryawan: null,
      namakaryawan: null,
    })
    setQuery('')
    setOpen(false)
  }

  if (value.kodekaryawan) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-lg border border-zen-matcha/50 bg-zen-matcha/10 px-3 py-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <UserCheck className="h-4 w-4 text-zen-moss shrink-0" />
          <div className="min-w-0">
            <p className="font-semibold text-zen-charcoal truncate">
              {value.namakaryawan || value.kodekaryawan}
            </p>
            <p className="text-[11px] text-zen-charcoal/70">
              ID: {value.idkaryawan || '-'} • Dept {expectedDept}
            </p>
          </div>
        </div>
        {!disabled && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="h-7 px-2 text-xs text-zen-charcoal/70 hover:text-red-600 shrink-0"
            title="Kosongkan untuk Assign Nanti"
          >
            <X className="h-3.5 w-3.5 mr-1" />
            Assign Nanti
          </Button>
        )}
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <Input
          type="text"
          disabled={disabled}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              if (open && !loading && options.length === 1) {
                handleSelect(options[0])
              }
            } else if (e.key === 'Escape') {
              e.preventDefault()
              setOpen(false)
            }
          }}
          placeholder={`Cari ID / Nama Terapis (${expectedDept}) atau kosongkan...`}
          className="pl-8 pr-8 h-9 text-xs bg-background"
        />
        {loading && (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-zen-moss absolute right-2.5 top-1/2 -translate-y-1/2" />
        )}
      </div>

      {open && !disabled && (
        <div
          className="mt-1 w-full rounded-lg border border-zen-border bg-popover text-popover-foreground shadow-lg max-h-52 overflow-y-auto z-50"
          onMouseDown={(e) => e.preventDefault()}
        >
          <button
            type="button"
            onClick={handleClear}
            className="w-full text-left px-3 py-2 text-xs border-b border-zen-border/60 hover:bg-muted/60 text-muted-foreground flex items-center justify-between"
          >
            <span>Biarkan kosong (Assign Terapis Nanti)</span>
            <span className="text-[10px] uppercase tracking-wider">Opsional</span>
          </button>

          {loading && options.length === 0 ? (
            <div className="px-3 py-3 text-xs text-muted-foreground flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Mencari terapis {expectedDept}...</span>
            </div>
          ) : errorMsg ? (
            <div className="px-3 py-2.5 text-xs text-red-600">{errorMsg}</div>
          ) : options.length === 0 ? (
            <div className="px-3 py-3 text-xs text-muted-foreground">
              Tidak ada terapis aktif ({expectedDept}) yang cocok.
            </div>
          ) : (
            options.map((opt) => (
              <button
                key={opt.kodekaryawan}
                type="button"
                onClick={() => handleSelect(opt)}
                className="w-full text-left px-3 py-2 text-xs hover:bg-zen-matcha/10 transition-colors flex items-center justify-between gap-2 border-b border-zen-border/30 last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="font-medium text-foreground truncate">{opt.namakaryawan}</p>
                  <p className="text-[11px] text-muted-foreground">
                    ID: <span className="font-mono">{opt.idkaryawan || '-'}</span> •{' '}
                    <span className="font-mono">{opt.kodekaryawan}</span>
                  </p>
                </div>
                <span className="px-1.5 py-0.5 rounded bg-zen-sand/30 text-[10px] font-semibold text-zen-charcoal shrink-0">
                  {opt.departemen}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}

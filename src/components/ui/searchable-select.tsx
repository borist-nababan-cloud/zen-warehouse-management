import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronsUpDown, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface Option {
    value: string
    label: string
    subLabel?: string
}

interface SearchableSelectProps {
    options: Option[]
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    searchPlaceholder?: string
    emptyMessage?: string
    disabled?: boolean
    disablePortal?: boolean
    className?: string
}

export function SearchableSelect({
    options,
    value,
    onChange,
    placeholder = "Select...",
    searchPlaceholder = "Cari...",
    emptyMessage = "Data tidak ditemukan.",
    disabled = false,
    disablePortal,
    className
}: SearchableSelectProps) {
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState('')
    const [position, setPosition] = useState({ top: 0, left: 0, width: 0 })
    const [renderInline, setRenderInline] = useState(false)
    const [openUpward, setOpenUpward] = useState(false)

    // Refs
    const triggerRef = useRef<HTMLButtonElement>(null)
    const dropdownRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    const computeOpenUpward = () => {
        if (!triggerRef.current) return false
        const rect = triggerRef.current.getBoundingClientRect()
        const spaceBelow = window.innerHeight - rect.bottom
        return spaceBelow < 260 && rect.top > 260
    }

    // Calculate fixed viewport position (avoids drifting on window scroll)
    const updatePosition = () => {
        if (!triggerRef.current) return
        const rect = triggerRef.current.getBoundingClientRect()
        // If trigger scrolled off screen completely, close dropdown
        if (rect.bottom < 0 || rect.top > window.innerHeight) {
            setOpen(false)
            return
        }

        const spaceBelow = window.innerHeight - rect.bottom
        const showAbove = spaceBelow < 280 && rect.top > 280

        setPosition({
            top: showAbove ? Math.max(8, rect.top - 265) : rect.bottom + 4,
            left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
            width: rect.width
        })
    }

    const handleToggle = () => {
        if (disabled) return
        if (open) {
            setOpen(false)
            setSearch('')
            return
        }

        const inline =
            disablePortal === true
                ? true
                : disablePortal === false
                  ? false
                  : Boolean(triggerRef.current?.closest('[role="dialog"]'))

        setRenderInline(inline)
        setOpenUpward(computeOpenUpward())
        setOpen(true)
    }

    // Manage listeners for click outside, focus, scroll tracking, and resize
    useEffect(() => {
        if (!open) return

        const rafId = window.requestAnimationFrame(() => {
            inputRef.current?.focus()
        })

        const handleClickOutside = (event: MouseEvent) => {
            if (triggerRef.current?.contains(event.target as Node)) {
                return
            }
            if (dropdownRef.current?.contains(event.target as Node)) {
                return
            }
            setOpen(false)
            setSearch('')
        }

        document.addEventListener("mousedown", handleClickOutside)

        if (!renderInline) {
            updatePosition()

            const handleScroll = (event: Event) => {
                // Ignore scrolling inside the dropdown itself so users can scroll options
                if (dropdownRef.current?.contains(event.target as Node)) {
                    return
                }
                updatePosition()
            }

            const handleResize = () => {
                updatePosition()
            }

            window.addEventListener("scroll", handleScroll, true)
            window.addEventListener("resize", handleResize)

            return () => {
                window.cancelAnimationFrame(rafId)
                document.removeEventListener("mousedown", handleClickOutside)
                window.removeEventListener("scroll", handleScroll, true)
                window.removeEventListener("resize", handleResize)
            }
        }

        const handleInlineResize = () => {
            setOpenUpward(computeOpenUpward())
        }

        window.addEventListener("resize", handleInlineResize)

        return () => {
            window.cancelAnimationFrame(rafId)
            document.removeEventListener("mousedown", handleClickOutside)
            window.removeEventListener("resize", handleInlineResize)
        }
    }, [open, renderInline])

    const filteredOptions = options.filter((option) => {
        if (!search.trim()) return true
        const terms = search.toLowerCase().trim().split(/\s+/)
        const target = `${option.label} ${option.subLabel || ''}`.toLowerCase()
        return terms.every(term => target.includes(term))
    })

    const selectedOption = options.find((option) => option.value === value)

    const dropdownPanel = (
        <div
            ref={dropdownRef}
            style={
                renderInline
                    ? undefined
                    : {
                          top: position.top,
                          left: position.left,
                          width: position.width,
                          zIndex: 9999
                      }
            }
            onKeyDown={(e) => {
                if (e.key === 'Escape') {
                    e.stopPropagation()
                    setOpen(false)
                    setSearch('')
                }
            }}
            className={
                renderInline
                    ? cn(
                          "absolute left-0 right-0 w-full max-w-full z-50 overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-lg pointer-events-auto animate-in fade-in-0 zoom-in-95",
                          openUpward ? "bottom-full mb-1" : "top-full mt-1"
                      )
                    : "fixed overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md pointer-events-auto animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
            }
        >
            <div className="flex items-center border-b px-3">
                <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                <input
                    ref={inputRef}
                    className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder={searchPlaceholder}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    autoFocus
                />
            </div>
            <div className="max-h-[220px] overflow-y-auto overscroll-contain p-1">
                {filteredOptions.length === 0 ? (
                    <div className="py-6 text-center text-sm text-muted-foreground">
                        {emptyMessage}
                    </div>
                ) : (
                    filteredOptions.map((option) => (
                        <div
                            key={option.value}
                            className={cn(
                                "relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground cursor-pointer",
                                value === option.value && "bg-accent text-accent-foreground"
                            )}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                                onChange(option.value)
                                setOpen(false)
                                setSearch('')
                            }}
                        >
                            <Check
                                className={cn(
                                    "mr-2 h-4 w-4 shrink-0",
                                    value === option.value ? "opacity-100" : "opacity-0"
                                )}
                            />
                            <div className="flex flex-col min-w-0">
                                <span className="truncate">{option.label}</span>
                                {option.subLabel && (
                                    <span className="text-xs text-muted-foreground truncate">{option.subLabel}</span>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )

    return (
        <div className={cn("relative w-full min-w-0 max-w-full", className)}>
            <Button
                ref={triggerRef}
                type="button"
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="w-full max-w-full min-w-0 overflow-hidden justify-between bg-background px-3 font-normal"
                onClick={handleToggle}
                disabled={disabled}
            >
                {selectedOption ? (
                    <span className="block min-w-0 flex-1 truncate text-left">
                        {selectedOption.label}
                        {selectedOption.subLabel && <span className="ml-2 text-muted-foreground text-xs">({selectedOption.subLabel})</span>}
                    </span>
                ) : (
                    <span className="block min-w-0 flex-1 truncate text-left text-muted-foreground">{placeholder}</span>
                )}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>

            {open && (renderInline ? dropdownPanel : createPortal(dropdownPanel, document.body))}
        </div>
    )
}

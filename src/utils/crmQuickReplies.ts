export interface CrmQuickReplyItem {
  label: string
  text: string
}

export interface CrmOutletContext {
  name_outlet?: string | null
  alamat?: string | null
  city?: string | null
  location?: unknown
}

export function extractOutletMapsLink(location: unknown): string {
  if (!location) return ''
  let parsed: unknown = location
  if (typeof location === 'string') {
    try {
      parsed = JSON.parse(location)
    } catch {
      return ''
    }
  }
  if (!parsed || typeof parsed !== 'object') return ''

  const loc = parsed as { maps_url?: unknown; lat?: unknown; lng?: unknown }
  if (typeof loc.maps_url === 'string' && loc.maps_url.trim().length > 0) {
    return loc.maps_url.trim()
  }
  if (
    typeof loc.lat === 'number' &&
    Number.isFinite(loc.lat) &&
    typeof loc.lng === 'number' &&
    Number.isFinite(loc.lng)
  ) {
    return `https://maps.google.com/?q=${loc.lat},${loc.lng}`
  }
  return ''
}

export function buildZenSopQuickReplies(
  outlet?: CrmOutletContext | null
): CrmQuickReplyItem[] {
  const branchName = outlet?.name_outlet?.trim() || 'Zen Family Spa'
  const branchAddress = [outlet?.alamat, outlet?.city].filter(Boolean).join(', ')
  const mapsUrl = extractOutletMapsLink(outlet?.location)

  return [
    {
      label: 'Salam Pembuka Zen',
      text: `Halo Kak, selamat datang di ${branchName}. Ada yang bisa kami bantu untuk informasi perawatan atau reservasi hari ini?`,
    },
    {
      label: 'Alamat & Lokasi Cabang',
      text: `Lokasi ${branchName}: ${branchAddress || 'sesuai cabang terkait'}${mapsUrl ? `\nGoogle Maps: ${mapsUrl}` : ''}`,
    },
    {
      label: 'Jam Operasional',
      text: `${branchName} buka setiap hari pukul 10.00 - 22.00 WIB/WITA. Silakan informasikan jam kedatangan dan jumlah tamu bila ingin kami bantu jadwalkan.`,
    },
    {
      label: 'Konfirmasi Format Reservasi',
      text: [
        `Apabila ingin membuat appointment di ${branchName}, silakan isi data berikut:`,
        '',
        'Tanggal Kedatangan :',
        'Jam Kedatangan :',
        'Nama :',
        'Treatment (Foot/Body) :',
        'Jumlah Customer :',
        'Gender Tamu :',
        'Gender Terapis :',
        '',
        'Mohon menunggu, kami akan cek ketersediaan slotnya terlebih dahulu😊🙏',
      ].join('\n'),
    },
    {
      label: 'GC Sales',
      text: [
        'Halo Kak,',
        `Gift Certificate (GC) / Gift Voucher dapat dibeli secara langsung di cabang ${branchName} atau melalui chat WhatsApp.`,
        '',
        '- Tersedia Body & Foot Treatment durasi 90 menit',
        '- Voucher fisik Body Massage dan Reflexy',
        '- Buy 1 GC (normal price)',
        '- Buy 6 GC get 1 free',
        '- Buy 10 GC get 2 free',
        '- Masa berlaku voucher adalah 120 hari setelah pembelian',
        '- Khusus GC ZEN Bandung dapat digunakan di seluruh cabang ZEN Family Spa & Reflexology di Kota Bandung.',
        '',
        'Note:',
        '1. GC akan diberikan setelah pembayaran terkonfirmasi',
        '2. Pembelian voucher fisik melalui ojek online, diorder oleh customer.',
      ].join('\n'),
    },
    {
      label: 'Cancel Booking',
      text: 'Dikarenakan tidak ada konfirmasi dan sudah melewati batas toleransi keterlambatan, untuk reservasinya kami cancel ya Kak🙏',
    },
    {
      label: 'Body Treatment Info',
      text: [
        '1. Hot Stone Massage, perpaduan massage tradisional dengan menggunakan batu panas. Durasinya 120 menit.',
        '2. The Royal Touch, durasinya 100 menit, pijatannya lebih ke otot untuk melancarkan peredaran darah. Pijatannya terus menyambung dan tidak terputus.',
        '3. Back Release Massage, durasinya 75 menit, pijatannya fokus di area belakang (dari kepala hingga kaki). Tekniknya perpaduan antara Secluded Royal dan Thai Massage sehingga ada sedikit stretching-nya juga.',
        '4. Secluded Massage, durasinya 60 menit dan 90 menit. Massage tradisional lebih ke pressure point, cocok untuk yang sedang capek dan pegal.',
        '5. Thai Massage, durasinya 90 menit, pijatannya lebih ke ditarik-tarik untuk peregangan otot, tanpa menggunakan oil.',
        '6. Relaxing Sport Massage, durasi 90 menit, cocok untuk yang suka olahraga atau melakukan aktivitas berat. Teknik pijatannya lebih ke titik otot dalam, tekanannya lebih strong, dan bisa melenturkan otot sebelum atau sesudah olahraga.',
      ].join('\n'),
    },
    {
      label: 'Foot Treatment Info',
      text: [
        '1. Foot Yoga Reflexology, lebih ke reflexy kering tidak menggunakan lotion, lebih banyak stretching dan penekanan.',
        '2. Reflexy Therapy, menggunakan stik kayu 5 sampai 7 menit, lebih fokus di area telapak kaki dan titik akupunktur. Durasi 60 menit pijatan full di kaki, dan 90 menit pijatan kaki, punggung, tangan, dan kepala.',
        '3. Indulgence Foot Relaxing, lebih rileks, pijatannya menggunakan tangan. Durasi 60 menit kaki dan punggung, untuk 90 menit kaki, punggung, tangan, dan kepala.',
        '4. Foot and Shoulder, durasi 100 menit pijatan kaki, punggung, tangan, dan kepala. Untuk punggungnya lebih lama dipijat menggunakan oil yang dihangatkan. Tamu berganti pakaian menggunakan kimono dan kemben untuk perempuan.',
        '5. Hot Stone Reflexy, durasi 90 menit dan 120 menit pijatan kaki, punggung, tangan, dan kepala. Tekniknya dikombinasikan refleksi menggunakan batu panas dan oil hangat. Tamu berganti pakaian menggunakan kimono dan kemben untuk perempuan.',
      ].join('\n'),
    },
  ]
}

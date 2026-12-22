/**
 * Format label metode pembayaran untuk tampilan level cabang (WHMS POS Dashboard).
 * Selaras dengan fungsi PostgreSQL public.format_pos_payment_label(..., 'OUTLET').
 *
 * Contoh:
 *  - ('DEBET', 'MAND#9000')       -> 'DEBIT MAND#9000'
 *  - ('CREDIT CARD', 'BCA#056')   -> 'CREDIT BCA#056'
 *  - ('QRIS MANDIRI', 'MAND#9000')-> 'QRIS MAND#9000'
 *  - ('QRIS HO BCA', 'QRIS#HOBCA')-> 'QRIS#HOBCA'
 */
export function formatPosOutletPaymentLabel(
  payment?: string | null,
  bank?: string | null
): string {
  let pay = (payment || '').trim().toUpperCase();
  let bnk = (bank || '').trim().toUpperCase();

  if (pay === '(NONE)' || pay === '-') pay = '';
  if (bnk === '(NONE)' || bnk === '-') bnk = '';

  if (!pay && !bnk) return 'NON-TUNAI';

  if (pay === 'DEBET' || pay === 'DEBIT') {
    return bnk ? `DEBIT ${bnk}` : 'DEBIT';
  }
  if (pay === 'CREDIT' || pay === 'CREDIT CARD' || pay === 'KREDIT') {
    return bnk ? `CREDIT ${bnk}` : 'CREDIT';
  }
  if (pay.startsWith('QRIS')) {
    if (bnk === 'QRIS#HOBCA' || pay === 'QRIS HO BCA') {
      return bnk || 'QRIS#HOBCA';
    }
    return bnk ? `QRIS ${bnk}` : pay;
  }
  if (bnk) {
    if (!pay) return bnk;
    if (pay.includes(bnk)) return pay;
    return `${pay} ${bnk}`;
  }
  return pay;
}

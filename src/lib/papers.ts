export type ExpiryLevel = 'missing' | 'expired' | 'soon' | 'ok';

/** Papers due within this many days are flagged. */
export const EXPIRY_WARNING_DAYS = 30;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October'];

export function expiryStatus(dateISO?: string, today = new Date()) {
  if (!dateISO) return { level: 'missing' as ExpiryLevel, daysLeft: null };
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const [y, m, d] = dateISO.split('-').map(Number);
  const daysLeft = Math.round((new Date(y, m - 1, d).getTime() - start.getTime()) / 86400000);
  const level: ExpiryLevel = daysLeft < 0 ? 'expired' : daysLeft <= EXPIRY_WARNING_DAYS ? 'soon' : 'ok';
  return { level, daysLeft };
}

/** LTO renewal month follows the last digit of the plate: 1 = January … 9 = September, 0 = October. */
export function ltoRenewalMonth(plateNumber?: string) {
  const digits = plateNumber?.replace(/\D/g, '');
  if (!digits) return null;
  const last = Number(digits[digits.length - 1]);
  return MONTHS[last === 0 ? 9 : last - 1];
}

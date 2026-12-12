import { expiryStatus } from './papers';
import { getItemStatus, todayISO } from './maintenance';
import { MaintenanceItem, Motorcycle, UserProfile } from '@/types';

const ENABLED_KEY = 'motolog_reminders';
const LAST_SENT_KEY = 'motolog_reminders_last';

export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window;

export const remindersEnabled = () =>
  notificationsSupported() && Notification.permission === 'granted' && localStorage.getItem(ENABLED_KEY) === 'on';

export async function setRemindersEnabled(on: boolean) {
  if (!on) {
    localStorage.setItem(ENABLED_KEY, 'off');
    return false;
  }
  const permission = await Notification.requestPermission();
  localStorage.setItem(ENABLED_KEY, permission === 'granted' ? 'on' : 'off');
  return permission === 'granted';
}

/**
 * Shows at most one reminder per day, when the app is opened. There is no push server,
 * so reminders appear on open rather than at an exact time.
 */
export async function sendDailyReminder(motorcycle: Motorcycle, items: MaintenanceItem[], profile: UserProfile) {
  if (!remindersEnabled() || localStorage.getItem(LAST_SENT_KEY) === todayISO()) return;

  const lines: string[] = [];
  for (const item of items) {
    const { level, remainingKm } = getItemStatus(item, motorcycle.currentOdo);
    if (level === 'overdue') lines.push(`${item.name}: overdue by ${Math.abs(remainingKm).toLocaleString()} km`);
    else if (level === 'soon') lines.push(`${item.name}: due in ${remainingKm.toLocaleString()} km`);
  }
  const papers: [string, string | undefined][] = [
    ['OR/CR registration', motorcycle.registrationExpiry],
    ['Insurance', motorcycle.insuranceExpiry],
    ["Driver's license", profile.licenseExpiry],
  ];
  for (const [label, date] of papers) {
    const { level, daysLeft } = expiryStatus(date);
    if (level === 'expired') lines.push(`${label}: expired`);
    else if (level === 'soon') lines.push(`${label}: expires in ${daysLeft} days`);
  }
  if (lines.length === 0) return;

  localStorage.setItem(LAST_SENT_KEY, todayISO());
  const title = `MotoLog · ${motorcycle.name}`;
  const options = { body: lines.slice(0, 4).join('\n'), icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: 'motolog-daily' };
  // Mobile browsers only allow notifications through the service worker
  const registration = await navigator.serviceWorker?.getRegistration();
  if (registration) await registration.showNotification(title, options);
  else new Notification(title, options);
}

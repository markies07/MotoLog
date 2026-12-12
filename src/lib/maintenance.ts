import { MaintenanceCategory, MaintenanceItem } from '@/types';

export const CATEGORY_OPTIONS: { value: MaintenanceCategory; label: string }[] = [
  { value: 'engine_oil', label: 'Engine Oil' },
  { value: 'gear_oil', label: 'Gear Oil' },
  { value: 'spark_plug', label: 'Spark Plug' },
  { value: 'air_filter', label: 'Air Filter' },
  { value: 'brake_pads', label: 'Brake Pads' },
  { value: 'coolant', label: 'Coolant' },
  { value: 'tires', label: 'Tires' },
  { value: 'other', label: 'Other / CVT' },
];

export const ALTERNATE_FREQUENCIES = [2, 3, 4];

/** Items within this distance of their target ODO trigger the reminder banner. */
export const REMINDER_THRESHOLD_KM = 500;
/** Items within this distance of their target ODO are shown as "Due Soon". */
export const DUE_SOON_THRESHOLD_KM = 200;

export type AlternateDoneStatus = 'yes' | 'no';
export type DueLevel = 'overdue' | 'soon' | 'ok';

export const todayISO = () => new Date().toISOString().split('T')[0];

export function deriveAlternateSchedule(
  parent: MaintenanceItem,
  frequency: number,
  doneStatus: AlternateDoneStatus,
) {
  const intervalKm = parent.intervalKm * frequency;
  if (doneStatus === 'yes') {
    // Done on the last base cycle, so the next one is a full alternate interval away
    return { intervalKm, lastDoneOdo: parent.lastDoneOdo, nextScheduledOdo: parent.lastDoneOdo + intervalKm };
  }
  return { intervalKm, lastDoneOdo: parent.nextScheduledOdo - intervalKm, nextScheduledOdo: parent.nextScheduledOdo };
}

export function getItemStatus(item: MaintenanceItem, currentOdo: number) {
  const remainingKm = item.nextScheduledOdo - currentOdo;
  const percentUsed = Math.max(0, Math.min(100, ((currentOdo - item.lastDoneOdo) / item.intervalKm) * 100));
  const level: DueLevel =
    remainingKm <= 0 ? 'overdue' : remainingKm <= DUE_SOON_THRESHOLD_KM ? 'soon' : 'ok';
  return { remainingKm, percentUsed, level };
}

export function sortByNextDue(items: MaintenanceItem[]) {
  return [...items].sort((a, b) => a.nextScheduledOdo - b.nextScheduledOdo);
}

export function alternateLabel(item: MaintenanceItem, items: MaintenanceItem[]) {
  if (!item.alternateParentId) return '';
  const parent = items.find(i => i.id === item.alternateParentId);
  return parent ? ` · alt w/ ${parent.name}` : '';
}

export function formatPeso(amount: number) {
  return `₱${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

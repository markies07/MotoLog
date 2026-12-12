import { AlertTriangle, FileWarning } from 'lucide-react';
import { REMINDER_THRESHOLD_KM } from '@/lib/maintenance';
import { MaintenanceItem, Motorcycle } from '@/types';

export function DbErrorBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div className="mb-4 p-4 rounded-xl border flex items-center justify-between gap-4 animate-in"
         style={{ background: 'var(--danger-bg)', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
      <div className="flex items-center gap-3">
        <AlertTriangle className="w-5 h-5 shrink-0" />
        <div>
          <p className="font-bold text-sm">Firestore Permission Error</p>
          <p className="text-xs mt-0.5">{message}</p>
        </div>
      </div>
      <button
        onClick={onDismiss}
        className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[var(--danger)] hover:bg-[var(--danger-bg)] transition-colors cursor-pointer"
      >
        Dismiss
      </button>
    </div>
  );
}

export function PapersBanner({ onOpen }: { onOpen: () => void }) {
  return (
    <button onClick={onOpen}
            className="mb-4 w-full p-3 rounded-xl border flex items-center gap-2.5 text-left text-xs font-semibold cursor-pointer animate-in"
            style={{ background: 'var(--warning-bg)', borderColor: 'var(--warning)', color: 'var(--warning)' }}>
      <FileWarning className="w-4 h-4 shrink-0" />
      <span className="flex-1">May papeles na expired o malapit nang mag-expire (registration, insurance o license).</span>
      <span className="underline shrink-0">Tingnan</span>
    </button>
  );
}

export function ReminderBanner({ motorcycle, items, onLogNow }: {
  motorcycle: Motorcycle;
  items: MaintenanceItem[];
  onLogNow: (item: MaintenanceItem) => void;
}) {
  const urgentItems = items
    .map(item => ({ item, diff: item.nextScheduledOdo - motorcycle.currentOdo }))
    .filter(({ diff }) => diff <= REMINDER_THRESHOLD_KM)
    .sort((a, b) => a.diff - b.diff);
  if (urgentItems.length === 0) return null;

  const { item, diff } = urgentItems[0];
  const isOverdue = diff <= 0;
  const tone = isOverdue ? 'var(--danger)' : 'var(--warning)';

  return (
    <div className="mb-4 p-4 rounded-xl border flex items-center gap-3 animate-in"
         style={{ background: isOverdue ? 'var(--danger-bg)' : 'var(--warning-bg)', borderColor: tone, color: tone }}>
      <AlertTriangle className="w-5 h-5 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm">
          {isOverdue ? '⚠️ Overdue Maintenance' : '🔔 Upcoming Maintenance'}
        </p>
        <p className="text-xs mt-0.5">
          <strong>{item.name}</strong>
          {isOverdue
            ? ` is overdue by ${Math.abs(diff).toLocaleString()} km (was due at ${item.nextScheduledOdo.toLocaleString()} km)`
            : ` is due in ${diff.toLocaleString()} km (at ${item.nextScheduledOdo.toLocaleString()} km)`}
          {urgentItems.length > 1 && ` · +${urgentItems.length - 1} more`}
        </p>
      </div>
      <button
        onClick={() => onLogNow(item)}
        className="text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer shrink-0"
        style={{ borderColor: tone, background: 'var(--surface)' }}
      >
        Log Now
      </button>
    </div>
  );
}

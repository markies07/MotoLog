import { CheckCircle2, ClipboardCheck, Pencil, Settings, Trash2, Wrench } from 'lucide-react';
import { alternateLabel, DueLevel, getItemStatus, sortByNextDue } from '@/lib/maintenance';
import { MaintenanceItem } from '@/types';
import CategoryIcon from '../CategoryIcon';

const STATUS_STYLE: Record<DueLevel, { color: string; bg: string; bar: string }> = {
  overdue: { color: 'var(--danger)',  bg: 'var(--danger-bg)',  bar: '#dc2626' },
  soon:    { color: 'var(--warning)', bg: 'var(--warning-bg)', bar: '#d97706' },
  ok:      { color: 'var(--success)', bg: 'var(--success-bg)', bar: '#059669' },
};

const BADGE_PREFIX: Record<DueLevel, string> = {
  overdue: 'Overdue · ',
  soon: 'Due Soon · ',
  ok: '',
};

export default function MaintenanceSchedule({ items, currentOdo, onOpenSettings, onOpenChecklist, onEdit, onDelete, onLog }: {
  items: MaintenanceItem[];
  currentOdo: number;
  onOpenSettings: () => void;
  onOpenChecklist: () => void;
  onEdit: (item: MaintenanceItem) => void;
  onDelete: (itemId: string) => void;
  onLog: (item: MaintenanceItem) => void;
}) {
  return (
    <div className="md:col-span-2 space-y-5">
      <div className="flex justify-between items-center">
        <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Wrench className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          Maintenance Schedule
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenChecklist}
            className="h-8 px-3 flex items-center gap-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
            <ClipboardCheck className="w-3.5 h-3.5" /> Pre-ride check
          </button>
          <button
            onClick={onOpenSettings}
            className="h-8 w-8 flex items-center justify-center rounded-xl border transition-all cursor-pointer"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
            title="Manage maintenance items">
            <Settings className="w-[15px] h-[15px]" />
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="card p-12 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          No maintenance tasks yet. Tap the <strong>⚙ settings</strong> icon to set up your schedules.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sortByNextDue(items).map(item => (
            <MaintenanceCard
              key={item.id}
              item={item}
              altLabel={alternateLabel(item, items)}
              currentOdo={currentOdo}
              onEdit={() => onEdit(item)}
              onDelete={() => onDelete(item.id)}
              onLog={() => onLog(item)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function MaintenanceCard({ item, altLabel, currentOdo, onEdit, onDelete, onLog }: {
  item: MaintenanceItem;
  altLabel: string;
  currentOdo: number;
  onEdit: () => void;
  onDelete: () => void;
  onLog: () => void;
}) {
  const { remainingKm, percentUsed, level } = getItemStatus(item, currentOdo);
  const style = STATUS_STYLE[level];
  const remainingText = remainingKm <= 0
    ? `Overdue by ${Math.abs(remainingKm).toLocaleString()} km`
    : `${remainingKm.toLocaleString()} km remaining`;

  return (
    <div className="card p-5 flex flex-col justify-between group animate-in">
      <div>
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg" style={{ background: 'var(--surface-secondary)' }}>
              <CategoryIcon category={item.category} />
            </div>
            <div>
              <h4 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{item.name}</h4>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Every {item.intervalKm.toLocaleString()} km{altLabel}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all">
            <button onClick={onEdit} title="Edit Task"
                    className="p-1.5 rounded-lg transition-all hover:bg-[var(--accent-light)] cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}>
              <Pencil className="w-3.5 h-3.5 hover:text-[var(--accent)]" />
            </button>
            <button onClick={onDelete} title="Delete Task"
                    className="p-1.5 rounded-lg transition-all hover:bg-[var(--danger-bg)] cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}>
              <Trash2 className="w-3.5 h-3.5 hover:text-[var(--danger)]" />
            </button>
          </div>
        </div>

        <div className="mb-3">
          <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold"
                style={{ color: style.color, background: style.bg }}>
            {BADGE_PREFIX[level]}Target: {item.nextScheduledOdo.toLocaleString()} km
          </span>
        </div>
      </div>

      <div>
        <div className="flex justify-between text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
          <span>{remainingText}</span>
          <span>Last: {item.lastDoneOdo.toLocaleString()} km</span>
        </div>
        <div className="w-full h-1.5 rounded-full mb-3" style={{ background: 'var(--border)' }}>
          <div className="h-full rounded-full transition-all duration-500"
               style={{ width: `${percentUsed}%`, background: style.bar }} />
        </div>
        <button
          onClick={onLog}
          className="w-full py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-light)] cursor-pointer"
          style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--surface-secondary)' }}>
          <CheckCircle2 className="w-3.5 h-3.5" /> Log Completion
        </button>
      </div>
    </div>
  );
}

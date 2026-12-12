import { useState } from 'react';
import { Pencil, Plus, Trash2, Wrench } from 'lucide-react';
import { NewMaintenanceItem } from '@/hooks/useGarage';
import { alternateLabel, deriveAlternateSchedule, todayISO } from '@/lib/maintenance';
import { MaintenanceCategory, MaintenanceItem } from '@/types';
import CategoryIcon from '../CategoryIcon';
import Modal from '../ui/Modal';
import { CategorySelect, inputCls } from '../ui/Field';
import AlternateCycleFields, { initialAlternateState } from './AlternateCycleFields';

export default function ScheduleSettingsModal({ items, onClose, onEdit, onDelete, onAdd }: {
  items: MaintenanceItem[];
  onClose: () => void;
  onEdit: (item: MaintenanceItem) => void;
  onDelete: (itemId: string) => void;
  onAdd: (data: NewMaintenanceItem) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<MaintenanceCategory>('engine_oil');
  const [intervalKm, setIntervalKm] = useState('');
  const [lastDone, setLastDone] = useState('');
  const [nextScheduled, setNextScheduled] = useState('');
  const [alternate, setAlternate] = useState(initialAlternateState());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    if (alternate.enabled && alternate.parentId) {
      const parent = items.find(i => i.id === alternate.parentId);
      if (!parent) return;
      await onAdd({
        name,
        category,
        ...deriveAlternateSchedule(parent, alternate.frequency, alternate.doneStatus),
        lastDoneDate: parent.lastDoneDate || '',
        alternateParentId: alternate.parentId,
        alternateFrequency: alternate.frequency,
      });
    } else {
      if (!intervalKm || !nextScheduled) return;
      await onAdd({
        name,
        category,
        intervalKm: parseInt(intervalKm, 10),
        lastDoneOdo: lastDone ? parseInt(lastDone, 10) : 0,
        nextScheduledOdo: parseInt(nextScheduled, 10),
        lastDoneDate: lastDone ? todayISO() : '',
      });
    }
    onClose();
  };

  return (
    <Modal title="Maintenance Settings" icon={Wrench} onClose={onClose}
           footer={
             <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center py-2.5 cursor-pointer">Done</button>
           }>
      <div className="space-y-4">
        {items.length === 0 ? (
          <p className="text-xs text-center py-3" style={{ color: 'var(--text-muted)' }}>
            No tasks yet. Add one below.
          </p>
        ) : (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
              Current Tasks
            </p>
            {items.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-xl border"
                   style={{ borderColor: 'var(--border)', background: 'var(--surface-secondary)' }}>
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg" style={{ background: 'var(--surface)' }}>
                    <CategoryIcon category={item.category} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{item.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      Every {item.intervalKm.toLocaleString()} km{alternateLabel(item, items)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => onEdit(item)} title="Edit task"
                          className="p-1.5 rounded-lg transition-all hover:bg-[var(--accent-light)] cursor-pointer text-[var(--text-muted)] hover:text-[var(--accent)]">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => onDelete(item.id)} title="Delete task"
                          className="p-1.5 rounded-lg transition-all hover:bg-[var(--danger-bg)] cursor-pointer text-[var(--text-muted)] hover:text-[var(--danger)]">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
            Add New Task
          </p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input type="text" required className={inputCls} placeholder="Task name (e.g. Gear Oil)"
                   value={name} onChange={e => setName(e.target.value)} />

            <div className="grid grid-cols-2 gap-3">
              <CategorySelect value={category} onChange={setCategory} />
              {alternate.enabled ? (
                <div className={inputCls + ' flex items-center text-xs opacity-60 cursor-not-allowed'}>
                  Auto-calculated
                </div>
              ) : (
                <input type="number" required className={inputCls} placeholder="Interval (km)"
                       value={intervalKm} onChange={e => setIntervalKm(e.target.value)} />
              )}
            </div>

            {items.length > 0 && (
              <AlternateCycleFields candidates={items} value={alternate} onChange={setAlternate} />
            )}

            {!alternate.enabled && (
              <div className="grid grid-cols-2 gap-3">
                <input type="number" className={inputCls} placeholder="Last done ODO"
                       value={lastDone} onChange={e => setLastDone(e.target.value)} />
                <input type="number" required className={inputCls} placeholder="Next scheduled ODO"
                       value={nextScheduled} onChange={e => setNextScheduled(e.target.value)} />
              </div>
            )}

            <button type="submit" className="btn-primary w-full justify-center py-2.5 cursor-pointer">
              <Plus className="w-4 h-4" /> Add Task
            </button>
          </form>
        </div>
      </div>
    </Modal>
  );
}

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { deriveAlternateSchedule } from '@/lib/maintenance';
import { MaintenanceCategory, MaintenanceItem } from '@/types';
import Modal, { ModalActions } from '../ui/Modal';
import { CategorySelect, Field, inputCls } from '../ui/Field';
import AlternateCycleFields, { initialAlternateState } from './AlternateCycleFields';

export default function EditItemModal({ item, items, onClose, onSave }: {
  item: MaintenanceItem;
  items: MaintenanceItem[];
  onClose: () => void;
  onSave: (item: MaintenanceItem) => Promise<void>;
}) {
  const candidates = items.filter(i => i.id !== item.id);
  const [name, setName] = useState(item.name);
  const [category, setCategory] = useState<MaintenanceCategory>(item.category);
  const [intervalKm, setIntervalKm] = useState(item.intervalKm.toString());
  const [lastDone, setLastDone] = useState(item.lastDoneOdo ? item.lastDoneOdo.toString() : '');
  const [nextScheduled, setNextScheduled] = useState(item.nextScheduledOdo.toString());
  const [alternate, setAlternate] = useState(initialAlternateState(
    item.alternateParentId || candidates[0]?.id || '',
    item.alternateFrequency || 2,
    !!item.alternateParentId,
  ));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    let schedule = {
      intervalKm: parseInt(intervalKm, 10) || item.intervalKm,
      nextScheduledOdo: parseInt(nextScheduled, 10) || item.nextScheduledOdo,
      lastDoneOdo: lastDone ? parseInt(lastDone, 10) : item.lastDoneOdo,
    };
    if (alternate.enabled && alternate.parentId) {
      const parent = items.find(i => i.id === alternate.parentId);
      if (parent) schedule = deriveAlternateSchedule(parent, alternate.frequency, alternate.doneStatus);
    }

    await onSave({
      ...item,
      name,
      category,
      ...schedule,
      alternateParentId: alternate.enabled ? alternate.parentId : undefined,
      alternateFrequency: alternate.enabled ? alternate.frequency : undefined,
    });
    onClose();
  };

  return (
    <Modal title="Edit Maintenance Task" icon={Pencil} onClose={onClose}
           footer={<ModalActions formId="edit-item-form" submitLabel="Save Changes" onCancel={onClose} />}>
      <form id="edit-item-form" onSubmit={handleSubmit} className="space-y-4">
        <Field label="Task Name">
          <input type="text" required className={inputCls} placeholder="e.g. Engine Oil Change"
                 value={name} onChange={e => setName(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Category">
            <CategorySelect value={category} onChange={setCategory} />
          </Field>
          <Field label="Interval (km)">
            <input
              type="number"
              required
              disabled={alternate.enabled}
              className={inputCls + (alternate.enabled ? ' opacity-60 cursor-not-allowed' : '')}
              placeholder="e.g. 1500"
              value={intervalKm}
              onChange={e => setIntervalKm(e.target.value)}
            />
          </Field>
        </div>

        {candidates.length > 0 && (
          <AlternateCycleFields candidates={candidates} value={alternate} onChange={setAlternate} />
        )}

        {!alternate.enabled && (
          <div className="grid grid-cols-2 gap-4">
            <Field label="Last Done ODO (km)">
              <input type="number" className={inputCls} placeholder="0 if never"
                     value={lastDone} onChange={e => setLastDone(e.target.value)} />
            </Field>
            <Field label="Next Scheduled ODO (km)">
              <input type="number" required className={inputCls} placeholder="e.g. 2500"
                     value={nextScheduled} onChange={e => setNextScheduled(e.target.value)} />
            </Field>
          </div>
        )}
      </form>
    </Modal>
  );
}

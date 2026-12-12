import { useState } from 'react';
import { Info, Wrench } from 'lucide-react';
import { LogEntry } from '@/hooks/useGarage';
import { todayISO } from '@/lib/maintenance';
import { MaintenanceItem } from '@/types';
import ReceiptScanButton from '../ai/ReceiptScanButton';
import Modal, { ModalActions } from '../ui/Modal';
import { Field, inputCls } from '../ui/Field';

export default function LogMaintenanceModal({ item, currentOdo, onClose, onSave }: {
  item: MaintenanceItem;
  currentOdo: number;
  onClose: () => void;
  onSave: (entry: LogEntry, forceAlign: boolean) => Promise<void>;
}) {
  const [odo, setOdo] = useState(currentOdo.toString());
  const [date, setDate] = useState(todayISO());
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');
  const [forceAlign, setForceAlign] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const odoDone = parseInt(odo, 10);
    if (isNaN(odoDone)) return;
    await onSave({
      odoDone,
      dateDone: date || todayISO(),
      cost: cost ? parseFloat(cost) : 0,
      notes: notes || undefined,
    }, forceAlign);
    onClose();
  };

  const scheduleOptions = [
    {
      value: false,
      title: 'Maintain Original Cycle (Recommended)',
      desc: `Next due: ${(item.nextScheduledOdo + item.intervalKm).toLocaleString()} km — prevents drift.`,
      color: 'var(--accent)',
      bg: 'var(--accent-light)',
    },
    {
      value: true,
      title: 'Reset Cycle from This Service',
      desc: `Next due: ${(parseInt(odo || '0', 10) + item.intervalKm).toLocaleString()} km — restarts cycle now.`,
      color: 'var(--warning)',
      bg: 'var(--warning-bg)',
    },
  ];

  return (
    <Modal title="Log Maintenance" icon={Wrench} onClose={onClose}
           footer={<ModalActions formId="log-form" submitLabel="Save Log" onCancel={onClose} />}>
      <form id="log-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 rounded-xl flex gap-2.5 text-sm border"
             style={{ background: 'var(--accent-light)', borderColor: 'var(--accent-border)', color: 'var(--accent)' }}>
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">{item.name}</p>
            <p className="text-xs mt-0.5">
              Scheduled at <strong>{item.nextScheduledOdo.toLocaleString()} km</strong>
            </p>
          </div>
        </div>

        <ReceiptScanButton onResult={r => {
          if (r.date) setDate(r.date);
          if (r.total) setCost(r.total.toString());
          if (r.description) setNotes(r.description);
        }} />

        <div className="grid grid-cols-2 gap-4">
          <Field label="ODO at Service (km)">
            <input type="number" required className={inputCls} value={odo}
                   onChange={e => setOdo(e.target.value)} />
          </Field>
          <Field label="Service Date">
            <input type="date" required className={inputCls} value={date}
                   onChange={e => setDate(e.target.value)} />
          </Field>
        </div>

        <Field label="Cost (₱)">
          <input type="number" step="0.01" className={inputCls} placeholder="e.g. 350.00"
                 value={cost} onChange={e => setCost(e.target.value)} />
        </Field>

        <Field label="Notes (Optional)">
          <textarea rows={2} className={inputCls}
                    placeholder="e.g. Shell Advance T5, oil filter replaced."
                    value={notes} onChange={e => setNotes(e.target.value)} />
        </Field>

        {/* Drift prevention */}
        <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-secondary)' }}>
            Schedule Mode
          </p>
          <div className="space-y-2">
            {scheduleOptions.map(opt => {
              const selected = forceAlign === opt.value;
              return (
                <label key={String(opt.value)}
                       className="flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all"
                       style={{
                         borderColor: selected ? opt.color : 'var(--border)',
                         background: selected ? opt.bg : 'var(--surface-secondary)',
                       }}>
                  <input type="radio" name="schedule-mode" className="mt-0.5"
                         checked={selected} onChange={() => setForceAlign(opt.value)} />
                  <div>
                    <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{opt.title}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{opt.desc}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </form>
    </Modal>
  );
}

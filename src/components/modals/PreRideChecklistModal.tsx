import { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardCheck } from 'lucide-react';
import { todayISO } from '@/lib/maintenance';
import Modal from '../ui/Modal';

// Based on the T-CLOCS pre-ride inspection
const CHECKS = [
  { id: 'tires', title: 'Tires', detail: 'Correct pressure, no cuts or nails, enough tread left.' },
  { id: 'brakes', title: 'Brakes', detail: 'Front and rear brakes bite; levers are firm, not spongy.' },
  { id: 'controls', title: 'Controls', detail: 'Throttle snaps back, clutch and cables work smoothly, mirrors are clear.' },
  { id: 'lights', title: 'Lights & horn', detail: 'Headlight, brake light, turn signals and horn all work.' },
  { id: 'oil', title: 'Oil & fluids', detail: 'Engine oil is topped up; no oil, coolant or fuel leaks.' },
  { id: 'chassis', title: 'Chain & chassis', detail: 'Chain slack is right and lubed; no loose bolts.' },
  { id: 'stand', title: 'Stand', detail: 'Side stand and center stand spring back properly.' },
];

export default function PreRideChecklistModal({ motorcycleId, onClose }: { motorcycleId: string; onClose: () => void }) {
  const key = `motolog_preride_${motorcycleId}_${todayISO()}`;
  const [checked, setChecked] = useState<string[]>([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem(key) ?? '[]') as string[];
    Promise.resolve().then(() => setChecked(stored));
  }, [key]);

  const toggle = (id: string) => {
    const next = checked.includes(id) ? checked.filter(c => c !== id) : [...checked, id];
    setChecked(next);
    localStorage.setItem(key, JSON.stringify(next));
  };

  const done = checked.length === CHECKS.length;

  return (
    <Modal title="Pre-ride Check" icon={ClipboardCheck} onClose={onClose}
           footer={<button type="button" onClick={onClose} className="btn-primary flex-1 justify-center py-2.5 cursor-pointer">Done</button>}>
      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
        A one-minute check before you ride. Your progress is saved for today.
      </p>
      <div className="space-y-2">
        {CHECKS.map(c => {
          const on = checked.includes(c.id);
          return (
            <label key={c.id} className="flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all"
                   style={{ borderColor: on ? 'var(--success)' : 'var(--border)', background: on ? 'var(--success-bg)' : 'var(--surface-secondary)' }}>
              <input type="checkbox" className="mt-0.5" checked={on} onChange={() => toggle(c.id)} />
              <span>
                <span className="block text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{c.title}</span>
                <span className="block text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{c.detail}</span>
              </span>
            </label>
          );
        })}
      </div>
      <p className="text-xs font-semibold flex items-center gap-1.5" style={{ color: done ? 'var(--success)' : 'var(--text-muted)' }}>
        {done && <CheckCircle2 className="w-4 h-4" />}
        {done ? 'Ready to ride! Ride safe.' : `${checked.length} of ${CHECKS.length} checked`}
      </p>
    </Modal>
  );
}

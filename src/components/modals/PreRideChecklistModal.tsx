import { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardCheck } from 'lucide-react';
import { todayISO } from '@/lib/maintenance';
import Modal from '../ui/Modal';

// Based on the T-CLOCS pre-ride inspection
const CHECKS = [
  { id: 'tires', title: 'Gulong (Tires)', detail: 'Tamang hangin, walang laslas o pako, may sapat pang tread.' },
  { id: 'brakes', title: 'Preno (Brakes)', detail: 'Kumakapit ang harap at likod na preno; hindi malambot ang lever.' },
  { id: 'controls', title: 'Controls', detail: 'Maayos ang throttle (bumabalik), clutch at cables; malinaw ang salamin.' },
  { id: 'lights', title: 'Ilaw at busina (Lights)', detail: 'Headlight, brake light, signal lights at busina gumagana.' },
  { id: 'oil', title: 'Langis at fluids (Oil)', detail: 'Sapat ang engine oil, walang tagas ng langis, coolant o gasolina.' },
  { id: 'chassis', title: 'Kadena / Chassis', detail: 'Tama ang lawlaw at may grasa ang kadena; walang lumuluwag na turnilyo.' },
  { id: 'stand', title: 'Stand', detail: 'Bumabalik nang maayos ang side stand at center stand.' },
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
        Isang minutong check bago bumiyahe. Naka-save ang progress mo para sa araw na ito.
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
        {done ? 'Ready to ride! Ingat sa biyahe.' : `${checked.length} of ${CHECKS.length} checked`}
      </p>
    </Modal>
  );
}

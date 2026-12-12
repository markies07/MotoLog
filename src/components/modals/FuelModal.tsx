import { useState } from 'react';
import { Fuel } from 'lucide-react';
import { FuelEntry } from '@/hooks/useGarage';
import { formatPeso, todayISO } from '@/lib/maintenance';
import ReceiptScanButton from '../ai/ReceiptScanButton';
import Modal, { ModalActions } from '../ui/Modal';
import { Field, inputCls } from '../ui/Field';

export default function FuelModal({ currentOdo, lastPricePerLiter, onClose, onSave }: {
  currentOdo: number;
  lastPricePerLiter?: number;
  onClose: () => void;
  onSave: (entry: FuelEntry) => Promise<void>;
}) {
  const [date, setDate] = useState(todayISO());
  const [odo, setOdo] = useState(currentOdo.toString());
  // Riders usually pay a peso amount ("₱200 worth of gas"), so liters are derived from amount ÷ price
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState(lastPricePerLiter ? lastPricePerLiter.toString() : '');
  const [fullTank, setFullTank] = useState(true);
  const [station, setStation] = useState('');

  const total = parseFloat(amount);
  const pricePerLiter = parseFloat(price);
  const liters = total > 0 && pricePerLiter > 0 ? total / pricePerLiter : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const odoValue = parseInt(odo, 10);
    if (!liters || isNaN(odoValue)) return;
    await onSave({
      date: date || todayISO(),
      odo: odoValue,
      liters: Math.round(liters * 100) / 100,
      pricePerLiter,
      totalCost: total,
      fullTank,
      station: station.trim() || undefined,
    });
    onClose();
  };

  return (
    <Modal title="Log Fuel Fill-up" icon={Fuel} onClose={onClose}
           footer={<ModalActions formId="fuel-form" submitLabel="Save" onCancel={onClose} />}>
      <form id="fuel-form" onSubmit={handleSubmit} className="space-y-4">
        <ReceiptScanButton onResult={r => {
          if (r.date) setDate(r.date);
          if (r.total) setAmount(r.total.toString());
          if (r.pricePerLiter) setPrice(r.pricePerLiter.toString());
          else if (r.total && r.liters) setPrice((r.total / r.liters).toFixed(2));
        }} />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Amount (₱)">
            <input type="number" step="0.01" min="0" required className={inputCls} placeholder="e.g. 200"
                   value={amount} onChange={e => setAmount(e.target.value)} />
          </Field>
          <Field label="Price per liter (₱)">
            <input type="number" step="0.01" min="0" required className={inputCls} placeholder="e.g. 62.50"
                   value={price} onChange={e => setPrice(e.target.value)} />
          </Field>
        </div>
        <p className="text-xs -mt-2" style={{ color: 'var(--text-muted)' }}>
          {liters > 0 ? `≈ ${liters.toFixed(2)} liters for ${formatPeso(total)}` : 'Liters are computed from amount ÷ price.'}
        </p>
        <div className="grid grid-cols-2 gap-4">
          <Field label="ODO (km)">
            <input type="number" required className={inputCls} value={odo} onChange={e => setOdo(e.target.value)} />
          </Field>
          <Field label="Date">
            <input type="date" required className={inputCls} value={date} onChange={e => setDate(e.target.value)} />
          </Field>
        </div>
        <Field label="Station (optional)">
          <input type="text" className={inputCls} placeholder="e.g. Petron, Shell, Caltex"
                 value={station} onChange={e => setStation(e.target.value)} />
        </Field>
        <label className="flex items-start gap-3 p-3 rounded-xl border cursor-pointer"
               style={{ borderColor: fullTank ? 'var(--accent)' : 'var(--border)', background: 'var(--surface-secondary)' }}>
          <input type="checkbox" className="mt-0.5" checked={fullTank} onChange={e => setFullTank(e.target.checked)} />
          <span>
            <span className="block text-xs font-bold" style={{ color: 'var(--text-primary)' }}>Full tank</span>
            <span className="block text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Did you fill the tank? This is needed to compute km/L (full-to-full).
            </span>
          </span>
        </label>
      </form>
    </Modal>
  );
}

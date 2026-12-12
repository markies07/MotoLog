import { useState } from 'react';
import { Gauge } from 'lucide-react';
import { Motorcycle } from '@/types';
import Modal, { ModalActions } from '../ui/Modal';
import { Field, inputCls } from '../ui/Field';

export default function OdometerModal({ motorcycle, onClose, onSave }: {
  motorcycle: Motorcycle;
  onClose: () => void;
  onSave: (odo: number) => Promise<void>;
}) {
  const [newOdo, setNewOdo] = useState(motorcycle.currentOdo.toString());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const odoValue = parseInt(newOdo, 10);
    if (isNaN(odoValue) || odoValue < motorcycle.currentOdo) {
      alert(`Odometer cannot be less than current reading (${motorcycle.currentOdo} km).`);
      return;
    }
    await onSave(odoValue);
    onClose();
  };

  return (
    <Modal title="Update Odometer" icon={Gauge} onClose={onClose}
           footer={<ModalActions formId="odo-form" submitLabel="Save" onCancel={onClose} />}>
      <form id="odo-form" onSubmit={handleSubmit} className="space-y-4">
        <Field label="New Odometer Reading (km)">
          <input type="number" required className={inputCls}
                 placeholder={`Current: ${motorcycle.currentOdo} km`}
                 value={newOdo} min={motorcycle.currentOdo}
                 onChange={e => setNewOdo(e.target.value)} />
          <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
            Must be ≥ current odometer: {motorcycle.currentOdo.toLocaleString()} km
          </p>
        </Field>
      </form>
    </Modal>
  );
}

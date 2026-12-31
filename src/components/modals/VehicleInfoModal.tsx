import { useState } from 'react';
import { Info } from 'lucide-react';
import { formatPeso } from '@/lib/maintenance';
import { BodyType, Motorcycle, MotorcycleDetails } from '@/types';
import { DEFAULT_BIKE_COLOR } from '../moto3d/Motorcycle3D';
import Modal, { ModalActions } from '../ui/Modal';
import { Field, inputCls } from '../ui/Field';
import MotorcycleLookFields from './MotorcycleLookFields';

export default function VehicleInfoModal({ motorcycle, maintenanceTotal, fuelTotal, logCount, onClose, onSave }: {
  motorcycle: Motorcycle;
  maintenanceTotal: number;
  fuelTotal: number;
  logCount: number;
  onClose: () => void;
  onSave: (details: MotorcycleDetails) => Promise<void>;
}) {
  const [name, setName] = useState(motorcycle.name);
  const [make, setMake] = useState(motorcycle.make);
  const [model, setModel] = useState(motorcycle.model);
  const [year, setYear] = useState(motorcycle.year.toString());
  const [bodyType, setBodyType] = useState<BodyType>(motorcycle.bodyType ?? 'scooter');
  const [color, setColor] = useState(motorcycle.color ?? DEFAULT_BIKE_COLOR);

  const stats: [string, string][] = [
    ['Current ODO', `${motorcycle.currentOdo.toLocaleString()} km`],
    ['Maintenance spent', formatPeso(maintenanceTotal)],
    ['Fuel spent', formatPeso(fuelTotal)],
    ['Service logs', `${logCount} entries`],
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      name: name.trim() || motorcycle.name,
      make: make.trim() || motorcycle.make,
      model: model.trim() || motorcycle.model,
      year: parseInt(year, 10) || motorcycle.year,
      bodyType,
      color,
    });
    onClose();
  };

  return (
    <Modal title="Vehicle Info" icon={Info} onClose={onClose}
           footer={<ModalActions formId="vehicle-form" submitLabel="Save Changes" onCancel={onClose} />}>
      <div className="grid grid-cols-2 gap-2">
        {stats.map(([label, value]) => (
          <div key={label} className="p-3 rounded-xl" style={{ background: 'var(--surface-secondary)' }}>
            <p className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--text-muted)' }}>{label}</p>
            <p className="text-sm font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>{value}</p>
          </div>
        ))}
      </div>
      <form id="vehicle-form" onSubmit={handleSubmit} className="space-y-4 pt-2">
        <Field label="Nickname">
          <input type="text" required className={inputCls} value={name} onChange={e => setName(e.target.value)} />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Make">
            <input type="text" required className={inputCls} value={make} onChange={e => setMake(e.target.value)} />
          </Field>
          <Field label="Model">
            <input type="text" required className={inputCls} value={model} onChange={e => setModel(e.target.value)} />
          </Field>
          <Field label="Year">
            <input type="number" required className={inputCls} value={year} onChange={e => setYear(e.target.value)} />
          </Field>
        </div>
        <MotorcycleLookFields model={model} bodyType={bodyType} color={color} onBodyTypeChange={setBodyType} onColorChange={setColor} />
      </form>
    </Modal>
  );
}

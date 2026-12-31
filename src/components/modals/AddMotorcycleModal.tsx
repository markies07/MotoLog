import { useState } from 'react';
import { Bike } from 'lucide-react';
import { NewMotorcycle } from '@/hooks/useGarage';
import { readImageAsDataUrl } from '@/lib/image';
import { initialScheduleFor, POPULAR_MODELS, presetKey, ScheduleTemplate, suggestedSchedule } from '@/lib/presets';
import { BodyType } from '@/types';
import Modal, { ModalActions } from '../ui/Modal';
import { Field, inputCls } from '../ui/Field';
import MotorcycleLookFields, { BIKE_COLORS, colorAfterModelChange } from './MotorcycleLookFields';

const OTHER = 'other';

export default function AddMotorcycleModal({ onClose, onSave }: {
  onClose: () => void;
  onSave: (data: NewMotorcycle, schedule: ScheduleTemplate[]) => Promise<void>;
}) {
  const [presetId, setPresetId] = useState('');
  const [name, setName] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [odo, setOdo] = useState('');
  const [bodyType, setBodyType] = useState<BodyType>('scooter');
  const [liquidCooled, setLiquidCooled] = useState(true);
  const [color, setColor] = useState(BIKE_COLORS[0].hex);
  const [useSchedule, setUseSchedule] = useState(true);
  const [image, setImage] = useState<string | null>(null);

  const schedule = suggestedSchedule(bodyType, liquidCooled);
  const odoValue = parseInt(odo, 10) || 0;

  const changeModel = (value: string) => {
    setModel(value);
    setColor(colorAfterModelChange(color, model, value));
  };

  const choosePreset = (id: string) => {
    setPresetId(id);
    const preset = POPULAR_MODELS.find(p => presetKey(p) === id);
    if (!preset) return;
    setMake(preset.make);
    changeModel(preset.model);
    setBodyType(preset.bodyType);
    setLiquidCooled(preset.liquidCooled);
    if (!name) setName(`My ${preset.model}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !make || !model || !odo) return;
    await onSave({
      name,
      make,
      model,
      year: parseInt(year, 10) || new Date().getFullYear(),
      currentOdo: odoValue,
      imageUrl: image ?? undefined,
      bodyType,
      color,
    }, useSchedule ? schedule : []);
    onClose();
  };

  const makes = Array.from(new Set(POPULAR_MODELS.map(p => p.make)));

  return (
    <Modal title="Add Motorcycle" icon={Bike} onClose={onClose}
           footer={<ModalActions formId="motor-form" submitLabel="Add Motorcycle" onCancel={onClose} />}>
      <form id="motor-form" onSubmit={handleSubmit} className="space-y-4">
        <Field label="Popular model">
          <select className={inputCls} value={presetId} onChange={e => choosePreset(e.target.value)}>
            <option value="" disabled>Choose a model…</option>
            {makes.map(m => (
              <optgroup key={m} label={m}>
                {POPULAR_MODELS.filter(p => p.make === m).map(p => (
                  <option key={presetKey(p)} value={presetKey(p)}>{presetKey(p)}</option>
                ))}
              </optgroup>
            ))}
            <option value={OTHER}>Other / not listed</option>
          </select>
        </Field>

        {presetId && (
          <>
            <Field label="Nickname">
              <input type="text" required className={inputCls} placeholder="e.g. My Daily Rider"
                     value={name} onChange={e => setName(e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Brand / Make">
                <input type="text" required className={inputCls} placeholder="e.g. Honda"
                       value={make} onChange={e => setMake(e.target.value)} />
              </Field>
              <Field label="Model">
                <input type="text" required className={inputCls} placeholder="e.g. Click 125"
                       value={model} onChange={e => changeModel(e.target.value)} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Year">
                <input type="number" required className={inputCls} placeholder="e.g. 2024"
                       value={year} onChange={e => setYear(e.target.value)} />
              </Field>
              <Field label="Current ODO (km)">
                <input type="number" required min="0" className={inputCls} placeholder="e.g. 2150"
                       value={odo} onChange={e => setOdo(e.target.value)} />
              </Field>
            </div>

            <MotorcycleLookFields model={model} bodyType={bodyType} color={color} onBodyTypeChange={setBodyType} onColorChange={setColor} />

            {presetId === OTHER && (
              <label className="flex items-center gap-2.5 text-xs cursor-pointer" style={{ color: 'var(--text-primary)' }}>
                <input type="checkbox" checked={liquidCooled} onChange={e => setLiquidCooled(e.target.checked)} />
                Liquid-cooled (may radiator / coolant)
              </label>
            )}

            <div className="rounded-xl border p-3 space-y-2"
                 style={{ borderColor: useSchedule ? 'var(--accent)' : 'var(--border)', background: 'var(--surface-secondary)' }}>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={useSchedule} onChange={e => setUseSchedule(e.target.checked)} />
                <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Use the suggested maintenance schedule
                </span>
              </label>
              {useSchedule && (
                <>
                  <ul className="text-xs space-y-1 pl-6" style={{ color: 'var(--text-secondary)' }}>
                    {schedule.map(t => (
                      <li key={t.name} className="flex justify-between gap-2">
                        <span>{t.name}{t.alternateWith ? ' (every 2nd oil change)' : ''}</span>
                        <span style={{ color: 'var(--text-muted)' }}>
                          every {t.intervalKm.toLocaleString()} km
                          {odo ? ` · next ${initialScheduleFor(t.intervalKm, odoValue).nextScheduledOdo.toLocaleString()}` : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] pl-6" style={{ color: 'var(--text-muted)' }}>
                    Typical intervals for the Philippines. Your owner&apos;s manual comes first. You can edit them anytime.
                  </p>
                </>
              )}
            </div>

            <Field label="Photo (optional)">
              <div className="flex items-center gap-3">
                {image && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={image} alt="preview" className="h-14 w-20 object-cover rounded-lg" />
                )}
                <label htmlFor="new-motor-img" className="text-xs font-semibold cursor-pointer px-3 py-2 rounded-lg border"
                       style={{ color: 'var(--accent)', borderColor: 'var(--accent)', background: 'var(--accent-light)' }}>
                  {image ? 'Change photo' : 'Upload photo'}
                </label>
                {image && (
                  <button type="button" onClick={() => setImage(null)} className="text-xs cursor-pointer" style={{ color: 'var(--danger)' }}>
                    Remove
                  </button>
                )}
              </div>
              <input id="new-motor-img" type="file" accept="image/*" className="hidden"
                     onChange={async (e) => {
                       const file = e.target.files?.[0];
                       if (file) setImage(await readImageAsDataUrl(file));
                     }} />
            </Field>
          </>
        )}
      </form>
    </Modal>
  );
}

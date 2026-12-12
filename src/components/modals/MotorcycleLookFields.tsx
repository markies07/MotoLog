import { BODY_TYPE_LABELS } from '@/lib/presets';
import { BodyType } from '@/types';
import { Field, inputCls } from '../ui/Field';

export const BIKE_COLORS = [
  { hex: '#c81e1e', name: 'Red' },
  { hex: '#1f2937', name: 'Black' },
  { hex: '#e5e7eb', name: 'White' },
  { hex: '#2563eb', name: 'Blue' },
  { hex: '#6b7280', name: 'Gray' },
  { hex: '#f59e0b', name: 'Yellow' },
  { hex: '#059669', name: 'Green' },
  { hex: '#7c3aed', name: 'Purple' },
];

/** Body type and color: what the 3D model is drawn from. */
export default function MotorcycleLookFields({ bodyType, color, onBodyTypeChange, onColorChange }: {
  bodyType: BodyType;
  color: string;
  onBodyTypeChange: (value: BodyType) => void;
  onColorChange: (value: string) => void;
}) {
  return (
    <>
      <Field label="Body type (for the 3D model)">
        <select className={inputCls} value={bodyType} onChange={e => onBodyTypeChange(e.target.value as BodyType)}>
          {(Object.keys(BODY_TYPE_LABELS) as BodyType[]).map(t => (
            <option key={t} value={t}>{BODY_TYPE_LABELS[t]}</option>
          ))}
        </select>
      </Field>
      <Field label="Color">
        <div className="flex flex-wrap items-center gap-2">
          {BIKE_COLORS.map(c => (
            <button key={c.hex} type="button" title={c.name} aria-label={c.name} onClick={() => onColorChange(c.hex)}
                    className="w-8 h-8 rounded-full border-2 cursor-pointer transition-transform"
                    style={{
                      background: c.hex,
                      borderColor: color.toLowerCase() === c.hex ? 'var(--accent)' : 'var(--border)',
                      transform: color.toLowerCase() === c.hex ? 'scale(1.12)' : undefined,
                    }} />
          ))}
          <label className="relative w-8 h-8 rounded-full border-2 border-dashed cursor-pointer overflow-hidden flex items-center justify-center text-xs"
                 title="Custom color" style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}>
            +
            <input type="color" value={color} onChange={e => onColorChange(e.target.value)}
                   className="absolute inset-0 opacity-0 cursor-pointer" aria-label="Custom color" />
          </label>
        </div>
      </Field>
    </>
  );
}

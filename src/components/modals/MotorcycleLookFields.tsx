import { BODY_TYPE_LABELS } from '@/lib/presets';
import { BodyType } from '@/types';
import { realBike } from '../moto3d/real/bikes';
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

/** The colors to pick from: the maker's own where the 3D model has them, else the general ones. */
const colorsFor = (model: string) => {
  const colors = realBike(model)?.colors;
  return colors?.length ? colors : BIKE_COLORS;
};

/** The color to show after a change of model: a color that only belongs to the previous model makes way for the first one of the new model. */
export const colorAfterModelChange = (color: string, from: string, to: string) => {
  const has = (model: string) => colorsFor(model).some(c => c.hex === color.toLowerCase());
  return colorsFor(from) !== colorsFor(to) && has(from) && !has(to) ? colorsFor(to)[0].hex : color;
};

/** Body type and color: what the 3D model is drawn from. */
export default function MotorcycleLookFields({ model, bodyType, color, onBodyTypeChange, onColorChange }: {
  model: string;
  bodyType: BodyType;
  color: string;
  onBodyTypeChange: (value: BodyType) => void;
  onColorChange: (value: string) => void;
}) {
  const colors = colorsFor(model), chosen = colors.find(c => c.hex === color.toLowerCase());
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
          {colors.map(c => (
            <button key={c.hex} type="button" title={c.name} aria-label={c.name} aria-pressed={c === chosen} onClick={() => onColorChange(c.hex)}
                    className="w-8 h-8 rounded-full border-2 cursor-pointer transition-transform"
                    style={{
                      background: c.hex,
                      borderColor: c === chosen ? 'var(--accent)' : 'var(--border)',
                      transform: c === chosen ? 'scale(1.12)' : undefined,
                    }} />
          ))}
          <label className="relative w-8 h-8 rounded-full border-2 border-dashed cursor-pointer overflow-hidden flex items-center justify-center text-xs"
                 title="Custom color" style={{ borderColor: 'var(--border-strong)', color: 'var(--text-muted)' }}>
            +
            <input type="color" value={color} onChange={e => onColorChange(e.target.value)}
                   className="absolute inset-0 opacity-0 cursor-pointer" aria-label="Custom color" />
          </label>
        </div>
        <p className="text-[11px] mt-1.5" style={{ color: 'var(--text-muted)' }}>{chosen?.name ?? 'Custom color'}</p>
      </Field>
    </>
  );
}

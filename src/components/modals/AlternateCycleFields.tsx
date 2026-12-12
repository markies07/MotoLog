import { ALTERNATE_FREQUENCIES, AlternateDoneStatus } from '@/lib/maintenance';
import { MaintenanceItem } from '@/types';
import { inputCls } from '../ui/Field';

export type AlternateState = {
  enabled: boolean;
  parentId: string;
  frequency: number;
  doneStatus: AlternateDoneStatus;
};

export const initialAlternateState = (parentId = '', frequency = 2, enabled = false): AlternateState => ({
  enabled, parentId, frequency, doneStatus: 'no',
});

const ORDINALS: Record<number, string> = { 2: '2nd', 3: '3rd', 4: '4th' };

/** "Alternate with another task" toggle plus its base-task / frequency / status pickers. */
export default function AlternateCycleFields({ candidates, value, onChange }: {
  candidates: MaintenanceItem[];
  value: AlternateState;
  onChange: (value: AlternateState) => void;
}) {
  const set = (patch: Partial<AlternateState>) => onChange({ ...value, ...patch });
  const labelCls = 'block text-[10px] font-bold uppercase tracking-wider mb-1';

  const statusButton = (status: AlternateDoneStatus, title: string, hint: string) => (
    <button
      type="button"
      onClick={() => set({ doneStatus: status })}
      className={`p-2 rounded-lg border text-left cursor-pointer transition-all ${
        value.doneStatus === status ? 'border-[var(--accent)] bg-[var(--accent-light)] font-semibold' : 'border-[var(--border)] bg-[var(--surface)]'
      }`}
    >
      <div className="font-semibold text-[var(--text-primary)]">{title}</div>
      <div className="text-[10px] text-[var(--text-muted)]">{hint}</div>
    </button>
  );

  return (
    <div className="rounded-xl border p-3 space-y-2"
         style={{ borderColor: value.enabled ? 'var(--accent)' : 'var(--border)', background: 'var(--surface-secondary)' }}>
      <label className="flex items-center gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={value.enabled}
          onChange={e => set({
            enabled: e.target.checked,
            parentId: value.parentId || candidates[0]?.id || '',
          })}
          className="rounded"
        />
        <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          Alternate with another task
        </span>
      </label>
      <p className="text-xs pl-5" style={{ color: 'var(--text-muted)' }}>
        e.g. Change gear oil every 2nd engine oil cycle
      </p>

      {value.enabled && (
        <div className="space-y-2 pt-1">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelCls} style={{ color: 'var(--text-secondary)' }}>Base Task</label>
              <select className={inputCls + ' text-xs'} value={value.parentId}
                      onChange={e => set({ parentId: e.target.value })}>
                {candidates.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls} style={{ color: 'var(--text-secondary)' }}>Every N-th Cycle</label>
              <select className={inputCls + ' text-xs'} value={value.frequency}
                      onChange={e => set({ frequency: parseInt(e.target.value, 10) })}>
                {ALTERNATE_FREQUENCIES.map(n => <option key={n} value={n}>Every {ORDINALS[n]} cycle</option>)}
              </select>
            </div>
          </div>

          <div className="pt-2 border-t mt-2" style={{ borderColor: 'var(--border)' }}>
            <label className={labelCls + ' mb-1.5'} style={{ color: 'var(--text-secondary)' }}>
              Status for upcoming base cycle
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {statusButton('no', 'Due Next Cycle', 'Change on next cycle')}
              {statusButton('yes', 'Already Done', `Skip next, due in ${value.frequency} cycles`)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

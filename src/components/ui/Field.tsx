import React from 'react';
import { CATEGORY_OPTIONS } from '@/lib/maintenance';
import { MaintenanceCategory } from '@/types';

export const inputCls = "w-full rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none border-[1.5px] transition-all"
  + " bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-primary)]"
  + " focus:border-[var(--accent)] placeholder:text-[var(--text-muted)]";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
             style={{ color: 'var(--text-secondary)' }}>
        {label}
      </label>
      {children}
    </div>
  );
}

export function CategorySelect({ value, onChange }: {
  value: MaintenanceCategory;
  onChange: (value: MaintenanceCategory) => void;
}) {
  return (
    <select className={inputCls} value={value} onChange={e => onChange(e.target.value as MaintenanceCategory)}>
      {CATEGORY_OPTIONS.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  );
}

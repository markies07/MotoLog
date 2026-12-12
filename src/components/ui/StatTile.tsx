export default function StatTile({ icon: Icon, label, value, unit, tone }: {
  icon: React.ElementType;
  label: string;
  value: string;
  unit?: string;
  tone?: string;
}) {
  return (
    <div className="card p-4">
      <div className="flex justify-between items-center mb-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{label}</p>
        <Icon className="w-3.5 h-3.5" style={{ color: tone ?? 'var(--accent)' }} />
      </div>
      <p className="text-xl font-black tracking-tight" style={{ color: 'var(--text-primary)' }}>
        {value}
        {unit && <span className="text-xs font-semibold ml-1" style={{ color: 'var(--text-muted)' }}>{unit}</span>}
      </p>
    </div>
  );
}

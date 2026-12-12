import { Fuel, Gauge, Plus, Trash2, Wallet } from 'lucide-react';
import { fuelSummary } from '@/lib/fuel';
import { formatPeso } from '@/lib/maintenance';
import { FuelLog } from '@/types';
import StatTile from '../ui/StatTile';

export default function FuelTab({ fuelLogs, onAdd, onDelete }: {
  fuelLogs: FuelLog[];
  onAdd: () => void;
  onDelete: (logId: string) => void;
}) {
  const summary = fuelSummary(fuelLogs);
  const newestFirst = [...fuelLogs].sort((a, b) => b.odo - a.odo || b.createdAt - a.createdAt);
  const fmtKmL = (v: number | null) => (v === null ? '—' : v.toFixed(1));

  return (
    <div className="space-y-5 animate-in">
      <div className="flex justify-between items-center">
        <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Fuel className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Fuel Log
        </h2>
        <button onClick={onAdd} className="btn-primary py-2 text-xs cursor-pointer">
          <Plus className="w-4 h-4" /> Log Fill-up
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatTile icon={Gauge} label="Average" value={fmtKmL(summary.averageKmPerLiter)} unit="km/L" />
        <StatTile icon={Gauge} label="Last full tank" value={fmtKmL(summary.lastKmPerLiter)} unit="km/L" />
        <StatTile icon={Wallet} label="Total spent" value={formatPeso(summary.totalSpent)} />
        <StatTile icon={Fuel} label="Total fuel" value={summary.totalLiters.toFixed(1)} unit="L" />
      </div>

      {summary.averageKmPerLiter === null && fuelLogs.length > 0 && (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Mag-log ng dalawang full-tank fill-up para makita ang km/L mo.
        </p>
      )}

      <div className="card p-5">
        {newestFirst.length === 0 ? (
          <div className="py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            Wala pang fuel log. I-tap ang <strong>Log Fill-up</strong> pagkatapos magpa-gas.
          </div>
        ) : (
          <ul className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {newestFirst.map(log => {
              const efficiency = summary.efficiencyByLogId.get(log.id);
              return (
                <li key={log.id} className="flex items-center gap-3 py-3 group" style={{ borderColor: 'var(--border)' }}>
                  <div className="p-2 rounded-lg shrink-0" style={{ background: 'var(--surface-secondary)' }}>
                    <Fuel className="w-4 h-4" style={{ color: 'var(--series-2)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {formatPeso(log.totalCost)} · {log.liters.toFixed(2)} L
                      {!log.fullTank && <span className="ml-2 text-[10px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>partial</span>}
                    </p>
                    <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                      {log.date} · {log.odo.toLocaleString()} km · ₱{log.pricePerLiter.toFixed(2)}/L{log.station ? ` · ${log.station}` : ''}
                    </p>
                  </div>
                  {efficiency !== undefined && (
                    <span className="text-xs font-bold px-2 py-1 rounded-lg shrink-0"
                          style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>
                      {efficiency.toFixed(1)} km/L
                    </span>
                  )}
                  <button onClick={() => onDelete(log.id)} title="Delete fill-up"
                          className="opacity-100 sm:opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-all hover:bg-[var(--danger-bg)] cursor-pointer"
                          style={{ color: 'var(--text-muted)' }}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

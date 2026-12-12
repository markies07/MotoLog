import { useState } from 'react';
import { CalendarDays, Gauge, PiggyBank, Wallet } from 'lucide-react';
import { CATEGORY_OPTIONS, formatPeso } from '@/lib/maintenance';
import { FuelLog, MaintenanceLog } from '@/types';
import StatTile from '../ui/StatTile';

const MONTHS_SHOWN = 6;

type MonthBucket = { key: string; label: string; maintenance: number; fuel: number };

function lastMonths(count: number, now = new Date()): MonthBucket[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);
    return {
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleString('en', { month: 'short' }),
      maintenance: 0,
      fuel: 0,
    };
  });
}

/** Rounds up to 1, 2 or 5 × 10ⁿ so gridlines land on readable values. */
function niceMax(value: number) {
  if (value <= 0) return 100;
  const exp = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 5, 10].find(m => m * exp >= value) ?? 10) * exp;
}

const peso0 = (n: number) => `₱${Math.round(n).toLocaleString()}`;

export default function ExpensesTab({ logs, fuelLogs, currentOdo }: {
  logs: MaintenanceLog[];
  fuelLogs: FuelLog[];
  currentOdo: number;
}) {
  const [hovered, setHovered] = useState<number | null>(null);

  const months = lastMonths(MONTHS_SHOWN);
  const byKey = new Map(months.map(m => [m.key, m]));
  logs.forEach(l => { const m = byKey.get(l.dateDone?.slice(0, 7)); if (m) m.maintenance += l.cost || 0; });
  fuelLogs.forEach(f => { const m = byKey.get(f.date?.slice(0, 7)); if (m) m.fuel += f.totalCost || 0; });

  const maintenanceTotal = logs.reduce((s, l) => s + (l.cost || 0), 0);
  const fuelTotal = fuelLogs.reduce((s, f) => s + (f.totalCost || 0), 0);
  const grandTotal = maintenanceTotal + fuelTotal;
  const thisMonth = months[months.length - 1];

  const odoReadings = [...logs.map(l => l.odoDone), ...fuelLogs.map(f => f.odo)].filter(n => n > 0);
  const distance = odoReadings.length > 0 ? currentOdo - Math.min(...odoReadings) : 0;
  const costPerKm = distance > 0 ? grandTotal / distance : null;

  const scaleMax = niceMax(Math.max(...months.map(m => m.maintenance + m.fuel)));
  const gridlines = [scaleMax, scaleMax / 2, 0];

  const byCategory = CATEGORY_OPTIONS
    .map(c => ({ ...c, total: logs.filter(l => l.category === c.value).reduce((s, l) => s + (l.cost || 0), 0) }))
    .filter(c => c.total > 0)
    .sort((a, b) => b.total - a.total);
  const categoryMax = byCategory[0]?.total ?? 0;

  return (
    <div className="space-y-5 animate-in">
      <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
        <PiggyBank className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Expenses
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatTile icon={CalendarDays} label="This month" value={peso0(thisMonth.maintenance + thisMonth.fuel)} />
        <StatTile icon={Wallet} label="All-time" value={peso0(grandTotal)} />
        <StatTile icon={Gauge} label="Cost per km" value={costPerKm === null ? '—' : `₱${costPerKm.toFixed(2)}`} />
        <StatTile icon={PiggyBank} label="Maintenance share"
                  value={grandTotal > 0 ? `${Math.round((maintenanceTotal / grandTotal) * 100)}%` : '—'} />
      </div>

      <div className="card p-5">
        <div className="flex flex-wrap justify-between items-baseline gap-2 mb-4">
          <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Monthly spending</h3>
          <div className="flex gap-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--series-1)' }} />Maintenance</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: 'var(--series-2)' }} />Fuel</span>
          </div>
        </div>

        <div className="relative flex gap-2" style={{ height: 200 }}>
          {/* Y axis labels + recessive gridlines */}
          <div className="flex flex-col justify-between text-[10px] text-right shrink-0 w-12 -mt-1.5 -mb-1.5" style={{ color: 'var(--text-muted)' }}>
            {gridlines.map(v => <span key={v}>{peso0(v)}</span>)}
          </div>
          <div className="relative flex-1">
            {gridlines.map((v, i) => (
              <div key={v} className="absolute inset-x-0 border-t" style={{ top: `${(i / 2) * 100}%`, borderColor: 'var(--border)' }} />
            ))}
            <div className="absolute inset-0 flex items-end gap-2 sm:gap-4">
              {months.map((m, i) => {
                const total = m.maintenance + m.fuel;
                return (
                  <div key={m.key} className="relative flex-1 h-full flex flex-col justify-end items-center cursor-default"
                       onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}
                       onClick={() => setHovered(h => (h === i ? null : i))}>
                    <div className="w-full max-w-10 flex flex-col justify-end gap-[2px]" style={{ height: `${(total / scaleMax) * 100}%` }}>
                      {m.fuel > 0 && (
                        <div style={{ flexGrow: m.fuel, background: 'var(--series-2)', borderRadius: '4px 4px 0 0', minHeight: 2 }} />
                      )}
                      {m.maintenance > 0 && (
                        <div style={{ flexGrow: m.maintenance, background: 'var(--series-1)', borderRadius: m.fuel > 0 ? 0 : '4px 4px 0 0', minHeight: 2 }} />
                      )}
                    </div>
                    {hovered === i && (
                      <div className={`absolute z-10 top-0 px-3 py-2 rounded-lg text-xs whitespace-nowrap card pointer-events-none ${
                             i < months.length / 2 ? 'left-0' : 'right-0'
                           }`}>
                        <p className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{m.label}</p>
                        <p className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                          <span className="w-2 h-2 rounded-sm" style={{ background: 'var(--series-1)' }} />Maintenance {peso0(m.maintenance)}
                        </p>
                        <p className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                          <span className="w-2 h-2 rounded-sm" style={{ background: 'var(--series-2)' }} />Fuel {peso0(m.fuel)}
                        </p>
                        <p className="font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>Total {peso0(total)}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="flex gap-2 mt-2">
          <div className="w-12 shrink-0" />
          <div className="flex-1 flex gap-2 sm:gap-4">
            {months.map(m => (
              <span key={m.key} className="flex-1 text-center text-[11px]" style={{ color: 'var(--text-muted)' }}>{m.label}</span>
            ))}
          </div>
        </div>

        {/* Table view of the same numbers */}
        <div className="overflow-x-auto mt-5">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b text-left" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                <th className="py-2 font-semibold">Month</th>
                <th className="py-2 font-semibold text-right">Maintenance</th>
                <th className="py-2 font-semibold text-right">Fuel</th>
                <th className="py-2 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody style={{ color: 'var(--text-secondary)' }}>
              {[...months].reverse().map(m => (
                <tr key={m.key} className="border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
                  <td className="py-2">{m.label} {m.key.slice(0, 4)}</td>
                  <td className="py-2 text-right">{peso0(m.maintenance)}</td>
                  <td className="py-2 text-right">{peso0(m.fuel)}</td>
                  <td className="py-2 text-right font-semibold" style={{ color: 'var(--text-primary)' }}>{peso0(m.maintenance + m.fuel)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Maintenance by category (all-time)</h3>
        {byCategory.length === 0 ? (
          <p className="text-xs py-4 text-center" style={{ color: 'var(--text-muted)' }}>Wala pang naitalang gastos sa maintenance.</p>
        ) : (
          <div className="space-y-3">
            {byCategory.map(c => (
              <div key={c.value}>
                <div className="flex justify-between text-xs mb-1">
                  <span style={{ color: 'var(--text-secondary)' }}>{c.label}</span>
                  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{formatPeso(c.total)}</span>
                </div>
                <div className="h-2 rounded-full" style={{ background: 'var(--border)' }}>
                  <div className="h-full rounded-full" style={{ width: `${(c.total / categoryMax) * 100}%`, background: 'var(--series-1)' }} />
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs mt-4" style={{ color: 'var(--text-muted)' }}>
          Fuel all-time: <strong style={{ color: 'var(--text-secondary)' }}>{formatPeso(fuelTotal)}</strong>
        </p>
      </div>
    </div>
  );
}

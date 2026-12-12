import { useState } from 'react';
import { ArrowLeft, History } from 'lucide-react';
import { formatPeso } from '@/lib/maintenance';
import { MaintenanceLog, Motorcycle } from '@/types';
import { inputCls } from '../ui/Field';
import { ExportButton, HistoryRows } from './HistoryTable';

const ALL = '';

/** Every maintenance entry on one page, opened from "View all" in the history card. */
export default function HistoryPage({ motorcycle, logs, onBack, onDelete, onExport }: {
  motorcycle: Motorcycle;
  logs: MaintenanceLog[];
  onBack: () => void;
  onDelete: (logId: string) => void;
  onExport: () => void;
}) {
  const [itemFilter, setItemFilter] = useState(ALL);
  const itemNames = Array.from(new Set(logs.map(l => l.itemName))).sort();
  const shown = itemFilter === ALL ? logs : logs.filter(l => l.itemName === itemFilter);
  const total = shown.reduce((sum, l) => sum + (l.cost || 0), 0);

  return (
    <div className="space-y-5 animate-in">
      <button onClick={onBack}
              className="flex items-center gap-1.5 text-sm font-semibold cursor-pointer px-2 py-1 -ml-2 rounded-lg hover-surface"
              style={{ color: 'var(--text-secondary)' }}>
        <ArrowLeft className="w-4 h-4" /> Back to maintenance
      </button>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <History className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              Maintenance History
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              {motorcycle.name} · {shown.length} {shown.length === 1 ? 'entry' : 'entries'} ·{' '}
              <span className="font-semibold" style={{ color: 'var(--success)' }}>{formatPeso(total)}</span> total
            </p>
          </div>
          <div className="flex items-center gap-2">
            {itemNames.length > 1 && (
              <select className={inputCls + ' py-1.5 text-xs w-auto'} value={itemFilter}
                      onChange={e => setItemFilter(e.target.value)} aria-label="Filter by service">
                <option value={ALL}>All services</option>
                {itemNames.map(name => <option key={name} value={name}>{name}</option>)}
              </select>
            )}
            {logs.length > 0 && <ExportButton onExport={onExport} />}
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            No services logged yet.
          </div>
        ) : (
          <HistoryRows logs={shown} onDelete={onDelete} />
        )}
      </div>
    </div>
  );
}

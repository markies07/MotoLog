import { Calendar, FileDown, History, Trash2 } from 'lucide-react';
import { formatPeso } from '@/lib/maintenance';
import { MaintenanceLog } from '@/types';

export default function HistoryTable({ logs, onDelete, onExport }: {
  logs: MaintenanceLog[];
  onDelete: (logId: string) => void;
  onExport: () => void;
}) {
  return (
    <div className="md:col-span-3">
      <div className="card p-6 animate-in">
        <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="font-bold text-base flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <History className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            Maintenance History
          </h3>
          {logs.length > 0 && (
            <button onClick={onExport} title="Save the service history as a PDF"
                    className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border cursor-pointer hover-surface"
                    style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
              <FileDown className="w-3.5 h-3.5" /> Export PDF
            </button>
          )}
        </div>
        {logs.length === 0 ? (
          <div className="py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            No services logged yet. Log your first maintenance above.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="text-xs font-semibold uppercase tracking-wider border-b"
                    style={{ color: 'var(--text-muted)', borderColor: 'var(--border)' }}>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 px-4">Item</th>
                  <th className="pb-3 px-4">ODO Done</th>
                  <th className="pb-3 px-4">Cost</th>
                  <th className="pb-3 px-4">Notes</th>
                  <th className="pb-3 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log.id} className="border-b group transition-colors hover:bg-[var(--hover)]"
                      style={{ borderColor: 'var(--border)' }}>
                    <td className="py-3.5 pr-4 whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> {log.dateDone}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {log.itemName}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold border"
                            style={{ background: 'var(--accent-light)', color: 'var(--accent)', borderColor: 'var(--accent-border)' }}>
                        {log.odoDone.toLocaleString()} km
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold whitespace-nowrap" style={{ color: 'var(--success)' }}>
                      {formatPeso(log.cost ?? 0)}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs truncate" style={{ color: 'var(--text-muted)' }} title={log.notes}>
                      {log.notes || '—'}
                    </td>
                    <td className="py-3.5 pl-4 text-right">
                      {/* Always visible on touch screens, where there is no hover */}
                      <button onClick={() => onDelete(log.id)} title="Delete entry"
                              className="opacity-100 sm:opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-all hover:bg-[var(--danger-bg)] cursor-pointer"
                              style={{ color: 'var(--text-muted)' }}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

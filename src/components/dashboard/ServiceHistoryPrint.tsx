import { formatPeso, getItemStatus, sortByNextDue } from '@/lib/maintenance';
import { MaintenanceItem, MaintenanceLog, Motorcycle } from '@/types';

/**
 * Plain black-on-white service record, only visible when printing.
 * "Save as PDF" in the print dialog turns it into a shareable file, e.g. for a buyer when selling the bike.
 */
export default function ServiceHistoryPrint({ motorcycle, items, logs }: {
  motorcycle: Motorcycle;
  items: MaintenanceItem[];
  logs: MaintenanceLog[];
}) {
  const total = logs.reduce((s, l) => s + (l.cost || 0), 0);
  const cell = { border: '1px solid #ccc', padding: '6px 8px', textAlign: 'left' as const, fontSize: 12 };

  return (
    <div className="print-only" style={{ color: '#000', background: '#fff', fontFamily: 'sans-serif', padding: 24 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800 }}>Service History</h1>
      <p style={{ fontSize: 14, marginTop: 4 }}>
        {motorcycle.year} {motorcycle.make} {motorcycle.model} · &ldquo;{motorcycle.name}&rdquo;
        {motorcycle.plateNumber ? ` · Plate ${motorcycle.plateNumber}` : ''}
      </p>
      <p style={{ fontSize: 12, marginTop: 2, color: '#444' }}>
        Odometer {motorcycle.currentOdo.toLocaleString()} km · {logs.length} service entries · Total {formatPeso(total)} ·
        Generated {new Date().toLocaleDateString()} with MotoLog
      </p>

      <h2 style={{ fontSize: 15, fontWeight: 700, marginTop: 20, marginBottom: 6 }}>Maintenance schedule</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>{['Task', 'Interval', 'Last done', 'Next due', 'Status'].map(h => <th key={h} style={cell}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {sortByNextDue(items).map(item => {
            const { remainingKm, level } = getItemStatus(item, motorcycle.currentOdo);
            return (
              <tr key={item.id}>
                <td style={cell}>{item.name}</td>
                <td style={cell}>{item.intervalKm.toLocaleString()} km</td>
                <td style={cell}>{item.lastDoneOdo.toLocaleString()} km</td>
                <td style={cell}>{item.nextScheduledOdo.toLocaleString()} km</td>
                <td style={cell}>{level === 'overdue' ? `Overdue by ${Math.abs(remainingKm).toLocaleString()} km` : `In ${remainingKm.toLocaleString()} km`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2 style={{ fontSize: 15, fontWeight: 700, marginTop: 20, marginBottom: 6 }}>Service log</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>{['Date', 'Service', 'ODO', 'Cost', 'Notes'].map(h => <th key={h} style={cell}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {[...logs].sort((a, b) => b.odoDone - a.odoDone).map(log => (
            <tr key={log.id}>
              <td style={cell}>{log.dateDone}</td>
              <td style={cell}>{log.itemName}</td>
              <td style={cell}>{log.odoDone.toLocaleString()} km</td>
              <td style={cell}>{formatPeso(log.cost ?? 0)}</td>
              <td style={cell}>{log.notes || ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, FileText, IdCard, ShieldCheck } from 'lucide-react';
import { expiryStatus, ExpiryLevel, ltoRenewalMonth } from '@/lib/papers';
import { Motorcycle, MotorcycleDetails, UserProfile } from '@/types';
import { Field, inputCls } from '../ui/Field';

const LEVEL_STYLE: Record<ExpiryLevel, { color: string; bg: string; icon: React.ElementType }> = {
  missing: { color: 'var(--text-muted)', bg: 'var(--surface-secondary)', icon: Clock },
  expired: { color: 'var(--danger)', bg: 'var(--danger-bg)', icon: AlertTriangle },
  soon: { color: 'var(--warning)', bg: 'var(--warning-bg)', icon: Clock },
  ok: { color: 'var(--success)', bg: 'var(--success-bg)', icon: CheckCircle2 },
};

function statusText(dateISO?: string) {
  const { level, daysLeft } = expiryStatus(dateISO);
  if (level === 'missing' || daysLeft === null) return 'Not set';
  if (level === 'expired') return `Expired ${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? '' : 's'} ago`;
  if (daysLeft === 0) return 'Expires today';
  return `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`;
}

function PaperCard({ icon: Icon, title, hint, value, onSave }: {
  icon: React.ElementType;
  title: string;
  hint?: string;
  value?: string;
  onSave: (date: string) => Promise<void>;
}) {
  const [date, setDate] = useState(value ?? '');
  const [saving, setSaving] = useState(false);
  const { level } = expiryStatus(value);
  const style = LEVEL_STYLE[level];
  const StatusIcon = style.icon;

  return (
    <div className="card p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg" style={{ background: 'var(--surface-secondary)' }}>
            <Icon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          </div>
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</p>
        </div>
        <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold shrink-0"
              style={{ color: style.color, background: style.bg }}>
          <StatusIcon className="w-3.5 h-3.5" /> {statusText(value)}
        </span>
      </div>
      {hint && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{hint}</p>}
      <form className="flex gap-2" onSubmit={async e => {
        e.preventDefault();
        setSaving(true);
        try { await onSave(date); } finally { setSaving(false); }
      }}>
        <input type="date" className={inputCls} value={date} onChange={e => setDate(e.target.value)} aria-label={`${title} expiry date`} />
        <button type="submit" disabled={saving || date === (value ?? '')}
                className="btn-primary px-4 text-xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0">
          {saving ? 'Saving…' : 'Save'}
        </button>
      </form>
    </div>
  );
}

export default function PapersTab({ motorcycle, profile, onUpdateMotorcycle, onSaveProfile }: {
  motorcycle: Motorcycle;
  profile: UserProfile;
  onUpdateMotorcycle: (details: MotorcycleDetails) => Promise<void>;
  onSaveProfile: (profile: UserProfile) => Promise<void>;
}) {
  const [plate, setPlate] = useState(motorcycle.plateNumber ?? '');
  const renewalMonth = ltoRenewalMonth(motorcycle.plateNumber);

  return (
    <div className="space-y-5 animate-in">
      <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
        <FileText className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Papers & Renewals
      </h2>

      <div className="card p-5">
        <form className="flex items-end gap-2" onSubmit={async e => {
          e.preventDefault();
          await onUpdateMotorcycle({ plateNumber: plate.trim().toUpperCase() });
        }}>
          <div className="flex-1">
            <Field label="Plate number">
              <input type="text" className={inputCls + ' uppercase'} placeholder="e.g. 123 ABC"
                     value={plate} onChange={e => setPlate(e.target.value)} />
            </Field>
          </div>
          <button type="submit" disabled={plate.trim().toUpperCase() === (motorcycle.plateNumber ?? '')}
                  className="btn-primary px-4 py-2.5 text-xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">Save</button>
        </form>
        {renewalMonth && (
          <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
            Batay sa huling digit ng plaka, ang LTO renewal month mo ay <strong style={{ color: 'var(--text-secondary)' }}>{renewalMonth}</strong>.
            I-confirm pa rin sa OR/CR mo.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <PaperCard key={`reg-${motorcycle.id}`} icon={FileText} title="OR/CR Registration" value={motorcycle.registrationExpiry}
                   hint="Expiry ng registration (LTO)."
                   onSave={date => onUpdateMotorcycle({ registrationExpiry: date })} />
        <PaperCard key={`ins-${motorcycle.id}`} icon={ShieldCheck} title="Insurance (CTPL)" value={motorcycle.insuranceExpiry}
                   hint="Kailangan ang valid CTPL para makapag-renew ng registration."
                   onSave={date => onUpdateMotorcycle({ insuranceExpiry: date })} />
        <PaperCard icon={IdCard} title="Driver's License" value={profile.licenseExpiry}
                   hint="Para sa iyo, hindi lang sa motor na ito."
                   onSave={date => onSaveProfile({ ...profile, licenseExpiry: date })} />
      </div>
    </div>
  );
}

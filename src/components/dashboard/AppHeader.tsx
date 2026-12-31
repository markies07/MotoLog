import { useEffect, useState } from 'react';
import { Bell, BellOff, Check, ChevronDown, LogOut, Monitor, Moon, Plus, Sun, Trash2, User } from 'lucide-react';
import { AppUser } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { notificationsSupported, remindersEnabled, setRemindersEnabled } from '@/lib/notifications';
import { ThemePreference } from '@/lib/theme';
import { Motorcycle } from '@/types';
import { MotorcycleMark } from '../MotorcycleLogo';

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: React.ElementType }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'Auto', icon: Monitor },
];

export default function AppHeader({ user, motorcycles, activeMotorcycle, onSelectMotorcycle, onAddMotorcycle, onDeleteMotorcycle, onSignOut, onRemindersEnabled }: {
  user: AppUser;
  motorcycles: Motorcycle[];
  activeMotorcycle: Motorcycle | null;
  onSelectMotorcycle: (motorcycle: Motorcycle) => void;
  onAddMotorcycle: () => void;
  onDeleteMotorcycle: (motorcycle: Motorcycle) => void;
  onSignOut: () => void;
  onRemindersEnabled: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { preference, choose } = useTheme();
  const [reminders, setReminders] = useState(false);

  useEffect(() => {
    const enabled = remindersEnabled();
    Promise.resolve().then(() => setReminders(enabled));
  }, []);

  const toggleReminders = async () => {
    const on = await setRemindersEnabled(!reminders);
    setReminders(on);
    if (on) onRemindersEnabled();
    else if (!reminders) alert('Notifications are blocked. Allow them for this site in your browser settings.');
  };

  return (
    <header className="flex items-center justify-between gap-4 mb-6 w-full" style={{ minHeight: 56 }}>
      <div className="flex items-center gap-3 shrink-0">
        <MotorcycleMark />
        <div>
          <h1 className="text-xl font-extrabold tracking-tight leading-tight" style={{ color: 'var(--text-primary)' }}>MotoLog</h1>
          <p className="text-xs leading-tight hidden sm:block" style={{ color: 'var(--text-muted)' }}>Maintenance Tracker</p>
        </div>
      </div>

      {activeMotorcycle && (
        <div className="hidden md:flex flex-col items-center text-center">
          <p className="text-sm font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>{activeMotorcycle.name}</p>
          <p className="text-xs leading-tight" style={{ color: 'var(--text-muted)' }}>{activeMotorcycle.make} {activeMotorcycle.model} · {activeMotorcycle.year}</p>
        </div>
      )}

      <div className="relative shrink-0">
        <button
          onClick={() => setMenuOpen(v => !v)}
          className="flex items-center gap-2 px-2.5 h-9 rounded-xl border transition-all text-xs font-medium cursor-pointer"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}>
          {user.photoURL
            ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={user.photoURL} alt="" className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
            )
            : <User className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />}
          <span className="hidden sm:block max-w-[120px] truncate text-xs font-semibold">{user.displayName ?? user.email}</span>
          <ChevronDown className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
        </button>

        {menuOpen && <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} aria-hidden="true" />}
        {menuOpen && (
          <div className="absolute right-0 mt-2 w-64 card py-1 z-40 overflow-hidden"
               style={{ boxShadow: '0 12px 36px rgba(0,0,0,0.15)' }}>
            <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                {user.displayName ?? 'User'}
              </p>
              <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
            </div>

            <div className="py-2 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="px-4 pb-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                My Motorcycles
              </div>
              {motorcycles.map(m => {
                const isActive = activeMotorcycle?.id === m.id;
                return (
                  <div key={m.id} className={`flex items-stretch text-xs transition-colors hover:bg-[var(--hover)] ${
                    isActive ? 'font-bold text-[var(--accent)] bg-[var(--accent-light)]' : 'text-[var(--text-primary)]'
                  }`}>
                    <button
                      onClick={() => { onSelectMotorcycle(m); setMenuOpen(false); }}
                      className="flex-1 min-w-0 text-left pl-4 py-2 flex items-center justify-between cursor-pointer"
                    >
                      <span className="truncate">{m.name}</span>
                      {isActive && <Check className="w-3.5 h-3.5 shrink-0 ml-2" />}
                    </button>
                    <button
                      onClick={() => { onDeleteMotorcycle(m); setMenuOpen(false); }}
                      aria-label={`Delete ${m.name}`}
                      title="Delete motorcycle"
                      className="w-11 min-h-10 shrink-0 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-bg)] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
              <button
                onClick={() => { onAddMotorcycle(); setMenuOpen(false); }}
                className="w-full text-left px-4 py-2 text-xs flex items-center gap-1.5 text-[var(--accent)] font-semibold hover:bg-[var(--accent-light)] transition-colors cursor-pointer mt-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Motorcycle
              </button>
            </div>

            <div className="px-4 py-3 border-b space-y-3" style={{ borderColor: 'var(--border)' }}>
              <div className="flex gap-1 p-0.5 rounded-lg" style={{ background: 'var(--surface-secondary)' }}>
                {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                  <button key={value} onClick={() => choose(value)}
                          className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-semibold cursor-pointer"
                          style={{
                            background: preference === value ? 'var(--surface)' : 'transparent',
                            color: preference === value ? 'var(--text-primary)' : 'var(--text-muted)',
                          }}>
                    <Icon className="w-3 h-3" /> {label}
                  </button>
                ))}
              </div>
              {notificationsSupported() && (
                <button onClick={toggleReminders}
                        className="w-full flex items-center justify-between text-xs font-semibold cursor-pointer"
                        style={{ color: 'var(--text-primary)' }}>
                  <span className="flex items-center gap-2">
                    {reminders ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                    Maintenance reminders
                  </span>
                  <span className="relative w-8 h-[18px] rounded-full transition-colors"
                        style={{ background: reminders ? 'var(--accent)' : 'var(--border-strong)' }}>
                    <span className="absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-all"
                          style={{ left: reminders ? 16 : 2 }} />
                  </span>
                </button>
              )}
            </div>

            <button
              onClick={() => { onSignOut(); setMenuOpen(false); }}
              className="w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center gap-2 transition-colors hover:bg-[var(--danger-bg)] cursor-pointer"
              style={{ color: 'var(--danger)' }}>
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

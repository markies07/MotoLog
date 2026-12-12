import { Bot, FileText, Fuel, PiggyBank, Wrench } from 'lucide-react';

export type TabId = 'maintenance' | 'fuel' | 'expenses' | 'papers' | 'ai';

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  { id: 'fuel', label: 'Fuel', icon: Fuel },
  { id: 'expenses', label: 'Expenses', icon: PiggyBank },
  { id: 'papers', label: 'Papers', icon: FileText },
  { id: 'ai', label: 'AI Mekaniko', icon: Bot },
];

type Props = {
  active: TabId;
  onChange: (tab: TabId) => void;
  /** Tabs that need attention get a dot, e.g. papers about to expire. */
  alerts?: Partial<Record<TabId, boolean>>;
};

function AlertDot() {
  return <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full" style={{ background: 'var(--danger)' }} />;
}

/** Segmented tab bar shown above the content on tablets and desktops. */
export function TopTabs({ active, onChange, alerts = {} }: Props) {
  return (
    <nav className="hidden md:flex gap-1 p-1 mb-6 rounded-2xl border w-fit no-print"
         style={{ background: 'var(--surface)', borderColor: 'var(--border)' }} aria-label="Sections">
      {TABS.map(({ id, label, icon: Icon }) => {
        const selected = id === active;
        return (
          <button key={id} onClick={() => onChange(id)} aria-current={selected ? 'page' : undefined}
                  className="relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer"
                  style={{
                    background: selected ? 'var(--accent-light)' : 'transparent',
                    color: selected ? 'var(--accent)' : 'var(--text-secondary)',
                  }}>
            <span className="relative"><Icon className="w-4 h-4" />{alerts[id] && <AlertDot />}</span>
            {label}
          </button>
        );
      })}
    </nav>
  );
}

/** Fixed thumb-reachable navigation on phones. */
export function BottomNav({ active, onChange, alerts = {} }: Props) {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t backdrop-blur no-print"
         style={{ background: 'var(--nav-bg)', borderColor: 'var(--border)', paddingBottom: 'env(safe-area-inset-bottom)' }}
         aria-label="Sections">
      <div className="grid grid-cols-5">
        {TABS.map(({ id, label, icon: Icon }) => {
          const selected = id === active;
          return (
            <button key={id} onClick={() => onChange(id)} aria-current={selected ? 'page' : undefined}
                    className="flex flex-col items-center gap-1 pt-2.5 pb-2 text-[10px] font-semibold cursor-pointer"
                    style={{ color: selected ? 'var(--accent)' : 'var(--text-muted)' }}>
              <span className="relative px-4 py-1 rounded-full transition-all"
                    style={{ background: selected ? 'var(--accent-light)' : 'transparent' }}>
                <Icon className="w-5 h-5" />
                {alerts[id] && <AlertDot />}
              </span>
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

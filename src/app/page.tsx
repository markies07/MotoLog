'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Bike, Gauge, Plus, Trash2, History, Calendar,
  CheckCircle2, Droplet, Sparkles, Wrench, RefreshCw,
  Info, LogOut, User, ChevronDown, AlertTriangle, Check, Pencil
} from 'lucide-react';
import { isFirebaseConfigured, localDb, firebaseDb } from '../lib/db';
import { Motorcycle, MaintenanceItem, MaintenanceLog, MaintenanceCategory } from '../types';

// ─── Firebase Auth (only loaded when Firebase is configured) ───────────────
type FirebaseUser = { uid: string; displayName: string | null; email: string | null; photoURL: string | null };

const hasConfig = isFirebaseConfigured();

function MotorcycleLogo() {
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <style>{`
        @keyframes moto-float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-6px); }
        }
        @keyframes wheel-spin {
          from { transform-box: fill-box; transform-origin: center; transform: rotate(0deg); }
          to   { transform-box: fill-box; transform-origin: center; transform: rotate(360deg); }
        }
        @keyframes moto-glow {
          0%, 100% { filter: drop-shadow(0 0 6px rgba(80,80,80,0.5)) drop-shadow(0 4px 12px rgba(0,0,0,0.4)); }
          50%       { filter: drop-shadow(0 0 14px rgba(120,120,120,0.7)) drop-shadow(0 6px 18px rgba(0,0,0,0.5)); }
        }
        .moto-body { animation: moto-float 3s ease-in-out infinite, moto-glow 3s ease-in-out infinite; }
        .moto-wheel-r { animation: wheel-spin 1.2s linear infinite; }
        .moto-wheel-f { animation: wheel-spin 1.2s linear infinite; }
      `}</style>
      <svg
        className="moto-body"
        width="110"
        height="72"
        viewBox="0 0 110 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* ── Shadow ── */}
        <ellipse cx="55" cy="68" rx="36" ry="4" fill="rgba(0,0,0,0.18)" />

        {/* ── Rear wheel ── */}
        <g className="moto-wheel-r">
          <circle cx="21" cy="50" r="16" stroke="#1a1a1a" strokeWidth="5" fill="#111" />
          <circle cx="21" cy="50" r="10" stroke="#2a2a2a" strokeWidth="1.5" fill="none" />
          <circle cx="21" cy="50" r="3.5" fill="#333" />
          <line x1="21" y1="34" x2="21" y2="40" stroke="#333" strokeWidth="1.5" />
          <line x1="21" y1="60" x2="21" y2="66" stroke="#333" strokeWidth="1.5" />
          <line x1="5"  y1="50" x2="11" y2="50" stroke="#333" strokeWidth="1.5" />
          <line x1="31" y1="50" x2="37" y2="50" stroke="#333" strokeWidth="1.5" />
          <line x1="9"  y1="38" x2="13" y2="43" stroke="#333" strokeWidth="1.5" />
          <line x1="29" y1="57" x2="33" y2="62" stroke="#333" strokeWidth="1.5" />
          <line x1="33" y1="38" x2="29" y2="43" stroke="#333" strokeWidth="1.5" />
          <line x1="9"  y1="57" x2="13" y2="62" stroke="#333" strokeWidth="1.5" />
        </g>

        {/* ── Front wheel ── */}
        <g className="moto-wheel-f">
          <circle cx="88" cy="50" r="16" stroke="#1a1a1a" strokeWidth="5" fill="#111" />
          <circle cx="88" cy="50" r="10" stroke="#2a2a2a" strokeWidth="1.5" fill="none" />
          <circle cx="88" cy="50" r="3.5" fill="#333" />
          <line x1="88" y1="34" x2="88" y2="40" stroke="#333" strokeWidth="1.5" />
          <line x1="88" y1="60" x2="88" y2="66" stroke="#333" strokeWidth="1.5" />
          <line x1="72" y1="50" x2="78" y2="50" stroke="#333" strokeWidth="1.5" />
          <line x1="98" y1="50" x2="104" y2="50" stroke="#333" strokeWidth="1.5" />
          <line x1="76" y1="38" x2="80" y2="43" stroke="#333" strokeWidth="1.5" />
          <line x1="96" y1="57" x2="100" y2="62" stroke="#333" strokeWidth="1.5" />
          <line x1="100" y1="38" x2="96" y2="43" stroke="#333" strokeWidth="1.5" />
          <line x1="76" y1="57" x2="80" y2="62" stroke="#333" strokeWidth="1.5" />
        </g>

        {/* ── Main frame ── */}
        <path d="M35 50 L42 30 L60 26 L76 34 L88 50" stroke="#222" strokeWidth="4" strokeLinejoin="round" fill="none" />

        {/* ── Engine block ── */}
        <rect x="42" y="36" width="26" height="16" rx="3" fill="#1c1c1c" stroke="#333" strokeWidth="1" />
        <rect x="46" y="39" width="8"  height="6"  rx="1" fill="#2a2a2a" />
        <rect x="56" y="39" width="8"  height="6"  rx="1" fill="#2a2a2a" />

        {/* ── Fuel tank ── */}
        <path d="M44 26 Q55 18 68 24 L72 34 L42 34 Z" fill="#111" stroke="#2d2d2d" strokeWidth="1.2" />
        {/* tank highlight */}
        <path d="M48 24 Q56 19 66 23" stroke="#444" strokeWidth="1" strokeLinecap="round" fill="none" />

        {/* ── Fairing / body panel ── */}
        <path d="M60 26 L76 34 L80 44 L72 50 L52 50 L42 34 Z" fill="#181818" stroke="#2a2a2a" strokeWidth="1" />
        {/* accent stripe */}
        <path d="M62 28 L75 36 L78 44" stroke="#444" strokeWidth="1" strokeLinecap="round" fill="none" />

        {/* ── Seat ── */}
        <path d="M42 30 Q50 24 60 26" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M42 30 Q50 26 60 27" stroke="#3a3a3a" strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* ── Front fork ── */}
        <line x1="76" y1="34" x2="84" y2="50" stroke="#222" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="79" y1="38" x2="86" y2="50" stroke="#333" strokeWidth="2" strokeLinecap="round" />

        {/* ── Handlebars ── */}
        <path d="M73 28 L78 22 L84 22" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="84" cy="22" r="2.5" fill="#333" />

        {/* ── Exhaust pipe ── */}
        <path d="M42 44 Q30 46 25 50" stroke="#2a2a2a" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M42 44 Q30 47 25 51" stroke="#444" strokeWidth="1.5" strokeLinecap="round" fill="none" />

        {/* ── Headlight ── */}
        <ellipse cx="90" cy="34" rx="5" ry="4" fill="#222" stroke="#444" strokeWidth="1" />
        <ellipse cx="90" cy="34" rx="3" ry="2.5" fill="#e8e8e8" opacity="0.9" />

        {/* ── Tail light ── */}
        <rect x="34" y="29" width="6" height="4" rx="1" fill="#1a1a1a" stroke="#333" strokeWidth="0.8" />
        <rect x="35" y="30" width="4" height="2" rx="0.5" fill="#cc2222" opacity="0.8" />
      </svg>
    </div>
  );
}

function useAuth() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    if (!hasConfig) {
      setUser({ uid: 'demo-user', displayName: 'Demo User', email: null, photoURL: null });
      setAuthLoading(false);
      return;
    }

    let unsubscribe: (() => void) | undefined;
    (async () => {
      const { auth } = await import('../lib/firebase');
      const { onAuthStateChanged } = await import('firebase/auth');
      if (!auth) { setAuthLoading(false); return; }
      unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        setUser(firebaseUser as FirebaseUser | null);
        setAuthLoading(false);
      });
    })();
    return () => { if (unsubscribe) unsubscribe(); };
  }, []);

  const signInWithGoogle = async () => {
    const { auth } = await import('../lib/firebase');
    const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const signOut = async () => {
    const { auth } = await import('../lib/firebase');
    const { signOut: firebaseSignOut } = await import('firebase/auth');
    if (!auth) return;
    await firebaseSignOut(auth);
  };

  return { user, authLoading, signInWithGoogle, signOut };
}

// ─── Login Screen ─────────────────────────────────────────────────────────
function LoginScreen({ onSignIn, loading }: { onSignIn: () => void; loading: boolean }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4"
         style={{ background: 'var(--background)' }}>
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4"><MotorcycleLogo /></div>
          <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            MotoLog
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Motorcycle Maintenance Tracker
          </p>
        </div>

        {/* Card */}
        <div className="card p-8 space-y-6">
          <div className="space-y-1 text-center">
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Welcome back</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Sign in to access your maintenance dashboard
            </p>
          </div>

          <button
            onClick={onSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl font-semibold text-sm border transition-all cursor-pointer"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" style={{ color: 'var(--accent)' }} />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            {loading ? 'Signing in…' : 'Continue with Google'}
          </button>

          <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
            Your data is synced securely via Firebase.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Category Icons ────────────────────────────────────────────────────────
function CategoryIcon({ category }: { category: MaintenanceCategory }) {
  const map: Record<MaintenanceCategory, React.ReactNode> = {
    engine_oil: <Droplet className="w-4 h-4" style={{ color: '#2563eb' }} />,
    gear_oil:   <Droplet className="w-4 h-4" style={{ color: '#7c3aed' }} />,
    spark_plug: <Sparkles className="w-4 h-4" style={{ color: '#d97706' }} />,
    air_filter: <RefreshCw className="w-4 h-4" style={{ color: '#059669' }} />,
    brake_pads: <Wrench className="w-4 h-4" style={{ color: '#dc2626' }} />,
    coolant:    <Droplet className="w-4 h-4" style={{ color: '#0891b2' }} />,
    tires:      <Wrench className="w-4 h-4" style={{ color: '#64748b' }} />,
    other:      <Wrench className="w-4 h-4" style={{ color: '#64748b' }} />,
  };
  return map[category] ?? <Wrench className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />;
}

// ─── Input helper ──────────────────────────────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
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

const inputCls = "w-full rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none border-[1.5px] transition-all"
  + " bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-primary)]"
  + " focus:border-[var(--accent)] placeholder:text-[var(--text-muted)]";

// ─── Modal Wrapper ─────────────────────────────────────────────────────────
function Modal({ title, icon: Icon, onClose, children, footer }: {
  title: string;
  icon: React.ElementType;
  onClose: () => void;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="card w-full max-w-md overflow-hidden animate-in" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="font-bold text-base flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Icon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            {title}
          </h3>
          <button onClick={onClose} className="text-lg leading-none transition-colors cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}>✕</button>
        </div>
        {/* Body */}
        <div className="px-6 py-5 space-y-4">{children}</div>
        {/* Footer */}
        <div className="px-6 py-4 flex gap-3 border-t" style={{ borderColor: 'var(--border)', background: 'var(--surface-secondary)' }}>
          {footer}
        </div>
      </div>
    </div>
  );
}

function compressImage(file: File, maxWidth = 800, maxHeight = 600, quality = 0.75): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─── MAIN DASHBOARD ────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user, authLoading, signInWithGoogle, signOut } = useAuth();
  const [signInLoading, setSignInLoading] = useState(false);

  // Runtime database fallback if Firebase has rules/permission issues
  const [forceLocalMode, setForceLocalMode] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const activeDb = (hasConfig && !forceLocalMode) ? firebaseDb : localDb;

  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [activeMotorcycle, setActiveMotorcycle] = useState<Motorcycle | null>(null);
  const [maintenanceItems, setMaintenanceItems] = useState<MaintenanceItem[]>([]);
  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Modal states
  const [showOdoModal, setShowOdoModal] = useState(false);
  const [newOdo, setNewOdo] = useState('');

  const [showLogModal, setShowLogModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MaintenanceItem | null>(null);
  const [logOdo, setLogOdo] = useState('');
  const [logDate, setLogDate] = useState('');
  const [logCost, setLogCost] = useState('');
  const [logNotes, setLogNotes] = useState('');
  const [forceAlign, setForceAlign] = useState(false);

  const [showAddMotorModal, setShowAddMotorModal] = useState(false);
  const [newMotorName, setNewMotorName] = useState('');
  const [newMotorMake, setNewMotorMake] = useState('Honda');
  const [newMotorModel, setNewMotorModel] = useState('');
  const [newMotorYear, setNewMotorYear] = useState('');
  const [newMotorOdo, setNewMotorOdo] = useState('');

  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<MaintenanceCategory>('engine_oil');
  const [newItemInterval, setNewItemInterval] = useState('');
  const [newItemLastDone, setNewItemLastDone] = useState('');
  const [newItemNextScheduled, setNewItemNextScheduled] = useState('');
  // Alternating cycle state
  const [newItemAlternate, setNewItemAlternate] = useState(false);
  const [newItemParentId, setNewItemParentId] = useState('');
  const [newItemAlternateFreq, setNewItemAlternateFreq] = useState(2);
  const [newItemAlternateDoneStatus, setNewItemAlternateDoneStatus] = useState<'yes' | 'no'>('no');

  // Edit item modal state
  const [showEditItemModal, setShowEditItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MaintenanceItem | null>(null);
  const [editItemName, setEditItemName] = useState('');
  const [editItemCategory, setEditItemCategory] = useState<MaintenanceCategory>('engine_oil');
  const [editItemInterval, setEditItemInterval] = useState('');
  const [editItemLastDone, setEditItemLastDone] = useState('');
  const [editItemNextScheduled, setEditItemNextScheduled] = useState('');
  const [editItemAlternate, setEditItemAlternate] = useState(false);
  const [editItemParentId, setEditItemParentId] = useState('');
  const [editItemAlternateFreq, setEditItemAlternateFreq] = useState(2);
  const [editItemAlternateDoneStatus, setEditItemAlternateDoneStatus] = useState<'yes' | 'no'>('no');

  // New modals
  const [showVehicleInfoModal, setShowVehicleInfoModal] = useState(false);
  const [showScheduleSettings, setShowScheduleSettings] = useState(false);

  // Image upload
  const [newMotorImage, setNewMotorImage] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setNewMotorImage(compressed);
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => setNewMotorImage(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  // Load data helper
  const loadData = useCallback(async (userId: string) => {
    try {
      const list = await activeDb.getMotorcycles(userId);
      setMotorcycles(list);
      if (list.length > 0) {
        const active = list[0];
        setActiveMotorcycle(active);
        const items = await activeDb.getMaintenanceItems(active.id);
        setMaintenanceItems(items);
        const historyLogs = await activeDb.getMaintenanceLogs(active.id);
        setLogs(historyLogs);
      } else {
        setActiveMotorcycle(null);
        setMaintenanceItems([]);
        setLogs([]);
      }
    } catch (err: unknown) {
      console.error('Error loading database data:', err);
      const error = err as { code?: string; message?: string };
      // Fallback if rules deny access or database is unconfigured/denied
      if (
        error.code === 'permission-denied' ||
        error.message?.toLowerCase().includes('permission') ||
        error.message?.toLowerCase().includes('insufficient')
      ) {
        setDbError('Cloud database permission denied. Synced features are disabled, falling back to local storage.');
        setForceLocalMode(true);
      }
    } finally {
      setLoading(false);
    }
  }, [activeDb]);

  // Load data on user change or db toggle
  useEffect(() => {
    if (!user) return;
    let active = true;

    // Avoid calling setLoading synchronously inside effect callback
    Promise.resolve().then(() => {
      if (active) setLoading(true);
    });

    const timer = setTimeout(() => {
      if (active) {
        loadData(user.uid);
      }
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [user, loadData]);

  // Handlers
  const handleSelectMotorcycle = async (motorcycle: Motorcycle) => {
    setActiveMotorcycle(motorcycle);
    setLoading(true);
    try {
      const items = await activeDb.getMaintenanceItems(motorcycle.id);
      setMaintenanceItems(items);
      const historyLogs = await activeDb.getMaintenanceLogs(motorcycle.id);
      setLogs(historyLogs);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOdometer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMotorcycle || !newOdo) return;
    const odoValue = parseInt(newOdo, 10);
    if (isNaN(odoValue) || odoValue < activeMotorcycle.currentOdo) {
      alert(`Odometer cannot be less than current reading (${activeMotorcycle.currentOdo} km).`);
      return;
    }
    await activeDb.updateMotorcycleOdo(activeMotorcycle.id, odoValue);
    const updated = { ...activeMotorcycle, currentOdo: odoValue };
    setActiveMotorcycle(updated);
    setMotorcycles(prev => prev.map(m => m.id === activeMotorcycle.id ? updated : m));
    setShowOdoModal(false);
    setNewOdo('');
  };

  const handleLogMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMotorcycle || !selectedItem || !logOdo) return;
    const odoDone = parseInt(logOdo, 10);
    if (isNaN(odoDone)) return;
    const result = await activeDb.logMaintenance({
      motorcycleId: activeMotorcycle.id,
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      category: selectedItem.category,
      odoDone,
      dateDone: logDate || new Date().toISOString().split('T')[0],
      cost: logCost ? parseFloat(logCost) : 0,
      notes: logNotes || undefined,
    }, forceAlign);
    setLogs(prev => [result.log, ...prev]);
    setMaintenanceItems(prev => prev.map(i => i.id === selectedItem.id ? result.item : i));
    if (odoDone > activeMotorcycle.currentOdo) {
      const updatedMotor = { ...activeMotorcycle, currentOdo: odoDone };
      setActiveMotorcycle(updatedMotor);
      setMotorcycles(prev => prev.map(m => m.id === activeMotorcycle.id ? updatedMotor : m));
    }
    setShowLogModal(false);
    setSelectedItem(null);
    setLogOdo(''); setLogCost(''); setLogNotes(''); setForceAlign(false);
  };

  const handleAddMotorcycle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newMotorName || !newMotorModel || !newMotorOdo) return;
    const newMotor = await activeDb.createMotorcycle(user.uid, {
      name: newMotorName,
      make: newMotorMake,
      model: newMotorModel,
      year: parseInt(newMotorYear, 10) || new Date().getFullYear(),
      currentOdo: parseInt(newMotorOdo, 10) || 0,
      imageUrl: newMotorImage ?? undefined,
    });
    setMotorcycles(prev => [...prev, newMotor]);
    setActiveMotorcycle(newMotor);
    setMaintenanceItems([]); setLogs([]);
    setShowAddMotorModal(false);
    setNewMotorName(''); setNewMotorModel(''); setNewMotorOdo(''); setNewMotorYear(''); setNewMotorImage(null);
  };

  const handleAddMaintenanceItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMotorcycle || !newItemName) return;

    if (newItemAlternate && newItemParentId) {
      // Alternating task: derive interval and next scheduled from the parent
      const parent = maintenanceItems.find(i => i.id === newItemParentId);
      if (!parent) return;
      const derivedInterval = parent.intervalKm * newItemAlternateFreq;
      let derivedNext: number;
      let lastDoneOdo: number;

      if (newItemAlternateDoneStatus === 'yes') {
        // Done on last base cycle -> due in Frequency cycles
        lastDoneOdo = parent.lastDoneOdo;
        derivedNext = parent.lastDoneOdo + derivedInterval;
      } else {
        // Not done yet / due on upcoming base cycle
        derivedNext = parent.nextScheduledOdo;
        lastDoneOdo = derivedNext - derivedInterval;
      }

      const newItem = await activeDb.createMaintenanceItem({
        motorcycleId: activeMotorcycle.id,
        name: newItemName,
        category: newItemCategory,
        intervalKm: derivedInterval,
        lastDoneOdo,
        nextScheduledOdo: derivedNext,
        lastDoneDate: parent.lastDoneDate || '',
        alternateParentId: newItemParentId,
        alternateFrequency: newItemAlternateFreq,
      });
      setMaintenanceItems(prev => [...prev, newItem]);
    } else {
      if (!newItemInterval || !newItemNextScheduled) return;
      const newItem = await activeDb.createMaintenanceItem({
        motorcycleId: activeMotorcycle.id,
        name: newItemName,
        category: newItemCategory,
        intervalKm: parseInt(newItemInterval, 10),
        lastDoneOdo: newItemLastDone ? parseInt(newItemLastDone, 10) : 0,
        nextScheduledOdo: parseInt(newItemNextScheduled, 10),
        lastDoneDate: newItemLastDone ? new Date().toISOString().split('T')[0] : '',
      });
      setMaintenanceItems(prev => [...prev, newItem]);
    }

    setShowAddItemModal(false);
    setShowScheduleSettings(false);
    setNewItemName('');
    setNewItemInterval('');
    setNewItemLastDone('');
    setNewItemNextScheduled('');
    setNewItemAlternate(false);
    setNewItemParentId('');
    setNewItemAlternateFreq(2);
    setNewItemAlternateDoneStatus('no');
  };

  const handleOpenEditModal = (item: MaintenanceItem) => {
    setEditingItem(item);
    setEditItemName(item.name);
    setEditItemCategory(item.category);
    setEditItemInterval(item.intervalKm.toString());
    setEditItemLastDone(item.lastDoneOdo ? item.lastDoneOdo.toString() : '');
    setEditItemNextScheduled(item.nextScheduledOdo.toString());
    setEditItemAlternate(!!item.alternateParentId);
    setEditItemParentId(item.alternateParentId || (maintenanceItems.find(i => i.id !== item.id)?.id || ''));
    setEditItemAlternateFreq(item.alternateFrequency || 2);
    setEditItemAlternateDoneStatus('no');
    setShowEditItemModal(true);
  };

  const handleUpdateMaintenanceItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editItemName) return;

    let intervalKm = parseInt(editItemInterval, 10) || editingItem.intervalKm;
    let nextScheduledOdo = parseInt(editItemNextScheduled, 10) || editingItem.nextScheduledOdo;
    let lastDoneOdo = editItemLastDone ? parseInt(editItemLastDone, 10) : editingItem.lastDoneOdo;
    let alternateParentId: string | undefined = editItemAlternate ? editItemParentId : undefined;
    let alternateFrequency: number | undefined = editItemAlternate ? editItemAlternateFreq : undefined;

    if (editItemAlternate && editItemParentId) {
      const parent = maintenanceItems.find(i => i.id === editItemParentId);
      if (parent) {
        intervalKm = parent.intervalKm * editItemAlternateFreq;
        if (editItemAlternateDoneStatus === 'yes') {
          lastDoneOdo = parent.lastDoneOdo;
          nextScheduledOdo = parent.lastDoneOdo + intervalKm;
        } else {
          nextScheduledOdo = parent.nextScheduledOdo;
          lastDoneOdo = nextScheduledOdo - intervalKm;
        }
      }
    }

    const updatedItem: MaintenanceItem = {
      ...editingItem,
      name: editItemName,
      category: editItemCategory,
      intervalKm,
      lastDoneOdo,
      nextScheduledOdo,
      alternateParentId,
      alternateFrequency,
    };

    await activeDb.updateMaintenanceItem(updatedItem);
    setMaintenanceItems(prev => prev.map(i => i.id === updatedItem.id ? updatedItem : i));
    setShowEditItemModal(false);
    setEditingItem(null);
  };

  const handleDeleteLog = async (logId: string) => {
    if (!activeMotorcycle) return;
    if (!confirm('Delete this maintenance entry?')) return;
    await activeDb.deleteMaintenanceLog(logId, activeMotorcycle.id);
    setLogs(prev => prev.filter(l => l.id !== logId));
    const items = await activeDb.getMaintenanceItems(activeMotorcycle.id);
    setMaintenanceItems(items);
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Delete this maintenance item and all its logs?')) return;
    await activeDb.deleteMaintenanceItem(itemId);
    setMaintenanceItems(prev => prev.filter(i => i.id !== itemId));
    setLogs(prev => prev.filter(l => l.itemId !== itemId));
  };

  const totalCost = logs.reduce((sum, log) => sum + (log.cost || 0), 0);

  // ─── Auth loading screen ────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--background)' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
          <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Loading…</p>
        </div>
      </div>
    );
  }

  // ─── Not signed in ──────────────────────────────────────────────────────
  if (!user) {
    return (
      <LoginScreen
        onSignIn={async () => {
          setSignInLoading(true);
          try { await signInWithGoogle(); } finally { setSignInLoading(false); }
        }}
        loading={signInLoading}
      />
    );
  }

  // ─── MAIN APP ───────────────────────────────────────────────────────────
  return (
    <div className="max-w-6xl mx-auto px-3 py-4 sm:px-6 md:px-8 md:py-8" style={{ overflowX: 'hidden' }}>

      {/* ── ERROR NOTIFICATION BANNER ── */}
      {dbError && (
        <div className="mb-4 p-4 rounded-xl border flex items-center justify-between gap-4 animate-in"
             style={{ background: 'var(--danger-bg)', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <div>
              <p className="font-bold text-sm">Firestore Permission Error</p>
              <p className="text-xs mt-0.5">{dbError}</p>
            </div>
          </div>
          <button
            onClick={() => setDbError(null)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-red-300 hover:bg-red-50 transition-colors cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ── UPCOMING MAINTENANCE REMINDER BANNER ── */}
      {activeMotorcycle && (() => {
        const urgentItems = maintenanceItems
          .map(item => ({ item, diff: item.nextScheduledOdo - activeMotorcycle.currentOdo }))
          .filter(({ diff }) => diff <= 500)
          .sort((a, b) => a.diff - b.diff);
        if (urgentItems.length === 0) return null;
        const { item, diff } = urgentItems[0];
        const isOverdue = diff <= 0;
        return (
          <div
            className="mb-4 p-4 rounded-xl border flex items-center gap-3 animate-in"
            style={{
              background: isOverdue ? 'var(--danger-bg)' : 'var(--warning-bg)',
              borderColor: isOverdue ? 'var(--danger)' : 'var(--warning)',
              color: isOverdue ? 'var(--danger)' : 'var(--warning)',
            }}
          >
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm">
                {isOverdue ? '⚠️ Overdue Maintenance' : '🔔 Upcoming Maintenance'}
              </p>
              <p className="text-xs mt-0.5">
                <strong>{item.name}</strong>
                {isOverdue
                  ? ` is overdue by ${Math.abs(diff).toLocaleString()} km (was due at ${item.nextScheduledOdo.toLocaleString()} km)`
                  : ` is due in ${diff.toLocaleString()} km (at ${item.nextScheduledOdo.toLocaleString()} km)`}
                {urgentItems.length > 1 && ` · +${urgentItems.length - 1} more`}
              </p>
            </div>
            <button
              onClick={() => {
                setSelectedItem(item);
                setLogOdo(activeMotorcycle.currentOdo.toString());
                setLogDate(new Date().toISOString().split('T')[0]);
                setShowLogModal(true);
              }}
              className="text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer shrink-0"
              style={{
                borderColor: isOverdue ? 'var(--danger)' : 'var(--warning)',
                background: 'rgba(255,255,255,0.5)',
              }}
            >
              Log Now
            </button>
          </div>
        );
      })()}

      {/* ── HEADER ── */}
      <header className="flex items-center justify-between gap-4 mb-6 w-full" style={{ minHeight: 56 }}>
        {/* Left: Logo + app name */}
        <div className="flex items-center gap-3 shrink-0">
          <svg width="36" height="24" viewBox="0 0 110 72" fill="none" xmlns="http://www.w3.org/2000/svg"
               style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}>
            <circle cx="21" cy="50" r="16" stroke="#1a1a1a" strokeWidth="5" fill="#111" />
            <circle cx="21" cy="50" r="3.5" fill="#333" />
            <circle cx="88" cy="50" r="16" stroke="#1a1a1a" strokeWidth="5" fill="#111" />
            <circle cx="88" cy="50" r="3.5" fill="#333" />
            <path d="M35 50 L42 30 L60 26 L76 34 L88 50" stroke="#222" strokeWidth="4" strokeLinejoin="round" fill="none" />
            <rect x="42" y="36" width="26" height="16" rx="3" fill="#1c1c1c" stroke="#333" strokeWidth="1" />
            <path d="M44 26 Q55 18 68 24 L72 34 L42 34 Z" fill="#111" stroke="#2d2d2d" strokeWidth="1.2" />
            <path d="M60 26 L76 34 L80 44 L72 50 L52 50 L42 34 Z" fill="#181818" stroke="#2a2a2a" strokeWidth="1" />
            <path d="M42 30 Q50 24 60 26" stroke="#1a1a1a" strokeWidth="5" strokeLinecap="round" fill="none" />
            <line x1="76" y1="34" x2="84" y2="50" stroke="#222" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M73 28 L78 22 L84 22" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx="90" cy="34" rx="5" ry="4" fill="#222" stroke="#444" strokeWidth="1" />
            <ellipse cx="90" cy="34" rx="3" ry="2.5" fill="#e8e8e8" opacity="0.9" />
            <rect x="35" y="30" width="4" height="2" rx="0.5" fill="#cc2222" opacity="0.8" />
          </svg>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight leading-tight" style={{ color: 'var(--text-primary)' }}>MotoLog</h1>
            <p className="text-xs leading-tight hidden sm:block" style={{ color: 'var(--text-muted)' }}>Maintenance Tracker</p>
          </div>
        </div>

        {/* Center: Active motorcycle name + model */}
        {activeMotorcycle && (
          <div className="hidden md:flex flex-col items-center text-center">
            <p className="text-sm font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>{activeMotorcycle.name}</p>
            <p className="text-xs leading-tight" style={{ color: 'var(--text-muted)' }}>{activeMotorcycle.make} {activeMotorcycle.model} · {activeMotorcycle.year}</p>
          </div>
        )}

        {/* Right: User menu */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(v => !v)}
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
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-60 card py-1 z-40 overflow-hidden"
                   style={{ boxShadow: '0 12px 36px rgba(0,0,0,0.15)' }}>
                <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                  <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                    {user.displayName ?? 'User'}
                  </p>
                  <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
                </div>

                {/* Motorcycles section */}
                <div className="py-2 border-b" style={{ borderColor: 'var(--border)' }}>
                  <div className="px-4 pb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    <span>My Motorcycles</span>
                  </div>
                  {motorcycles.map(m => {
                    const isActive = activeMotorcycle?.id === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => {
                          handleSelectMotorcycle(m);
                          setShowUserMenu(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between transition-colors hover:bg-slate-100 cursor-pointer ${
                          isActive ? 'font-bold text-blue-600 bg-blue-50/60' : 'text-slate-700'
                        }`}
                      >
                        <span className="truncate">{m.name}</span>
                        {isActive && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 ml-2" />}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => {
                      setShowAddMotorModal(true);
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs flex items-center gap-1.5 text-blue-600 font-semibold hover:bg-blue-50 transition-colors cursor-pointer mt-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Motorcycle
                  </button>
                </div>

                <button
                  onClick={() => { signOut(); setShowUserMenu(false); }}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center gap-2 transition-colors hover:bg-red-50 cursor-pointer"
                  style={{ color: '#dc2626' }}>
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── CONTENT ── */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 h-48 rounded-2xl" style={{ background: 'var(--border)' }} />
          <div className="md:col-span-2 h-48 rounded-2xl" style={{ background: 'var(--border)' }} />
          <div className="md:col-span-3 h-80 rounded-2xl" style={{ background: 'var(--border)' }} />
        </div>
      ) : activeMotorcycle ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* ── LEFT PANEL ── */}
          <div className="space-y-4 md:col-span-1">

            {/* Motorcycle Image Card */}
            <div className="card overflow-hidden animate-in" style={{ aspectRatio: '16/9', minHeight: 160, position: 'relative' }}>
              {activeMotorcycle.imageUrl ? (
                <img
                  src={activeMotorcycle.imageUrl}
                  alt={activeMotorcycle.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2"
                     style={{ background: 'var(--surface-secondary)' }}>
                  <svg width="48" height="32" viewBox="0 0 110 72" fill="none" opacity="0.35">
                    <circle cx="21" cy="50" r="16" stroke="#555" strokeWidth="5" fill="#222" />
                    <circle cx="88" cy="50" r="16" stroke="#555" strokeWidth="5" fill="#222" />
                    <path d="M35 50 L42 30 L60 26 L76 34 L88 50" stroke="#444" strokeWidth="4" fill="none" />
                    <rect x="42" y="36" width="26" height="16" rx="3" fill="#333" />
                    <path d="M44 26 Q55 18 68 24 L72 34 L42 34 Z" fill="#2a2a2a" />
                    <path d="M60 26 L76 34 L80 44 L72 50 L52 50 L42 34 Z" fill="#2e2e2e" />
                  </svg>
                  <label
                    htmlFor="moto-img-upload"
                    className="text-xs font-semibold cursor-pointer px-3 py-1.5 rounded-lg border transition-all"
                    style={{ color: 'var(--accent)', borderColor: 'var(--accent)', background: 'var(--accent-light)' }}
                  >
                    + Upload Photo
                  </label>
                  <input
                    id="moto-img-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file || !activeMotorcycle) return;
                      try {
                        const url = await compressImage(file);
                        await activeDb.updateMotorcycleImage(activeMotorcycle.id, url);
                        const updated = { ...activeMotorcycle, imageUrl: url };
                        setActiveMotorcycle(updated);
                        setMotorcycles(prev => prev.map(m => m.id === activeMotorcycle.id ? updated : m));
                      } catch (err) {
                        console.error('Failed to upload image:', err);
                      }
                    }}
                  />
                </div>
              )}
              {activeMotorcycle.imageUrl && (
                <label
                  htmlFor="moto-img-upload-replace"
                  className="absolute bottom-2 right-2 text-xs cursor-pointer px-2 py-1 rounded-lg"
                  style={{ background: 'rgba(0,0,0,0.55)', color: '#fff' }}
                >
                  Change Photo
                  <input
                    id="moto-img-upload-replace"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file || !activeMotorcycle) return;
                      try {
                        const url = await compressImage(file);
                        await activeDb.updateMotorcycleImage(activeMotorcycle.id, url);
                        const updated = { ...activeMotorcycle, imageUrl: url };
                        setActiveMotorcycle(updated);
                        setMotorcycles(prev => prev.map(m => m.id === activeMotorcycle.id ? updated : m));
                      } catch (err) {
                        console.error('Failed to update image:', err);
                      }
                    }}
                  />
                </label>
              )}
            </div>

            {/* Motorcycle name under image */}
            <div className="px-1">
              <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{activeMotorcycle.name}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{activeMotorcycle.make} {activeMotorcycle.model} · {activeMotorcycle.year}</p>
            </div>

            {/* Odometer card */}
            <div className="card p-5 animate-in">
              <div className="flex justify-between items-center mb-1">
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Odometer</p>
                <Gauge className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              </div>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl font-black tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  {activeMotorcycle.currentOdo.toLocaleString()}
                </span>
                <span className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>km</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => { setNewOdo(activeMotorcycle.currentOdo.toString()); setShowOdoModal(true); }}
                  className="btn-primary flex-1 justify-center py-2 text-xs cursor-pointer">
                  <RefreshCw className="w-3.5 h-3.5" /> Update ODO
                </button>
                <button
                  onClick={() => setShowVehicleInfoModal(true)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all"
                  style={{ background: 'var(--surface-secondary)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                  title="Vehicle Info">
                  <Info className="w-3.5 h-3.5" /> Info
                </button>
              </div>
            </div>
          </div>

          {/* ── MAINTENANCE GRID ── */}
          <div className="md:col-span-2 space-y-5">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Wrench className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                Maintenance Schedule
              </h2>
              <button
                onClick={() => setShowScheduleSettings(true)}
                className="h-8 w-8 flex items-center justify-center rounded-xl border transition-all cursor-pointer"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                title="Manage maintenance items">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3"/>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                </svg>
              </button>
            </div>

            {maintenanceItems.length === 0 ? (
              <div className="card p-12 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                No maintenance tasks yet. Tap the <strong>⚙ settings</strong> icon to set up your schedules.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[...maintenanceItems]
                  .sort((a, b) => (a.nextScheduledOdo - activeMotorcycle.currentOdo) - (b.nextScheduledOdo - activeMotorcycle.currentOdo))
                  .map(item => {
                  const diff = item.nextScheduledOdo - activeMotorcycle.currentOdo;
                  const percentUsed = Math.max(0, Math.min(100,
                    ((activeMotorcycle.currentOdo - item.lastDoneOdo) / item.intervalKm) * 100
                  ));
                  const badgeText =
                    diff <= 0   ? `Overdue · Target: ${item.nextScheduledOdo.toLocaleString()} km`
                  : diff <= 200 ? `Due Soon · Target: ${item.nextScheduledOdo.toLocaleString()} km`
                  :               `Target: ${item.nextScheduledOdo.toLocaleString()} km`;

                  const remainingText =
                    diff <= 0   ? `Overdue by ${Math.abs(diff).toLocaleString()} km`
                  :               `${diff.toLocaleString()} km remaining`;

                  const status =
                    diff <= 0   ? { badgeText, remainingText, color: 'var(--danger)',  bg: 'var(--danger-bg)',  bar: '#dc2626' }
                  : diff <= 200 ? { badgeText, remainingText, color: 'var(--warning)', bg: 'var(--warning-bg)', bar: '#d97706' }
                  :               { badgeText, remainingText, color: 'var(--success)', bg: 'var(--success-bg)', bar: '#059669' };

                  return (
                    <div key={item.id} className="card p-5 flex flex-col justify-between group animate-in">
                      <div>
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-lg" style={{ background: 'var(--surface-secondary)' }}>
                              <CategoryIcon category={item.category} />
                            </div>
                            <div>
                              <h4 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                                {item.name}
                              </h4>
                              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                                Every {item.intervalKm.toLocaleString()} km
                                {item.alternateParentId && (() => {
                                  const parent = maintenanceItems.find(i => i.id === item.alternateParentId);
                                  return parent ? ` · alt w/ ${parent.name}` : '';
                                })()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all">
                            <button onClick={() => handleOpenEditModal(item)} title="Edit Task"
                                    className="p-1.5 rounded-lg transition-all hover:bg-blue-50 cursor-pointer"
                                    style={{ color: 'var(--text-muted)' }}>
                              <Pencil className="w-3.5 h-3.5 hover:text-blue-600" />
                            </button>
                            <button onClick={() => handleDeleteItem(item.id)} title="Delete Task"
                                    className="p-1.5 rounded-lg transition-all hover:bg-red-50 cursor-pointer"
                                    style={{ color: 'var(--text-muted)' }}>
                              <Trash2 className="w-3.5 h-3.5 hover:text-red-600" />
                            </button>
                          </div>
                        </div>

                        {/* Status badge: Highlighted Target ODO */}
                        <div className="mb-3">
                          <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold"
                                style={{ color: status.color, background: status.bg }}>
                            {status.badgeText}
                          </span>
                        </div>
                      </div>

                      {/* Progress */}
                      <div>
                        <div className="flex justify-between text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                          <span>{status.remainingText}</span>
                          <span>Last: {item.lastDoneOdo.toLocaleString()} km</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full mb-3" style={{ background: 'var(--border)' }}>
                          <div className="h-full rounded-full transition-all duration-500"
                               style={{ width: `${percentUsed}%`, background: status.bar }} />
                        </div>

                        <button
                          onClick={() => {
                            setSelectedItem(item);
                            setLogOdo(activeMotorcycle.currentOdo.toString());
                            setLogDate(new Date().toISOString().split('T')[0]);
                            setShowLogModal(true);
                          }}
                          className="w-full py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                          style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--surface-secondary)' }}>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Log Completion
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── HISTORY LOG ── */}
          <div className="md:col-span-3">
            <div className="card p-6 animate-in">
              <h3 className="font-bold text-base mb-5 flex items-center gap-2 pb-4 border-b"
                  style={{ color: 'var(--text-primary)', borderColor: 'var(--border)' }}>
                <History className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                Maintenance History
              </h3>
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
                        <tr key={log.id}
                            className="border-b group transition-colors hover:bg-blue-50/40"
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
                                  style={{ background: 'var(--accent-light)', color: 'var(--accent)', borderColor: '#bfdbfe' }}>
                              {log.odoDone.toLocaleString()} km
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-semibold whitespace-nowrap" style={{ color: 'var(--success)' }}>
                            ₱{(log.cost ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-3.5 px-4 max-w-xs truncate" style={{ color: 'var(--text-muted)' }}
                              title={log.notes}>
                            {log.notes || '—'}
                          </td>
                          <td className="py-3.5 pl-4 text-right">
                            <button onClick={() => handleDeleteLog(log.id)}
                                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-all hover:bg-red-50 cursor-pointer"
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

        </div>
      ) : (
        /* ── NO MOTORCYCLE ── */
        <div className="card max-w-sm mx-auto p-12 text-center space-y-5 animate-in">
          <div className="flex justify-center mb-2">
            <MotorcycleLogo />
          </div>
          <div>
            <h2 className="text-xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
              Welcome to MotoLog
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Add your first motorcycle to start tracking maintenance cycles.
            </p>
          </div>
          <button onClick={() => setShowAddMotorModal(true)} className="btn-primary w-full justify-center py-3 cursor-pointer">
            <Plus className="w-5 h-5" /> Add Your First Motorcycle
          </button>
        </div>
      )}

      {/* ═══════════════════════════════════════
          MODALS
      ═══════════════════════════════════════ */}

      {/* 1. Update Odometer */}
      {showOdoModal && activeMotorcycle && (
        <Modal title="Update Odometer" icon={Gauge} onClose={() => setShowOdoModal(false)}
               footer={<>
                 <button type="button" onClick={() => setShowOdoModal(false)} className="btn-secondary flex-1 justify-center py-2.5 cursor-pointer">Cancel</button>
                 <button form="odo-form" type="submit" className="btn-primary flex-1 justify-center py-2.5 cursor-pointer">Save</button>
               </>}>
          <form id="odo-form" onSubmit={handleUpdateOdometer} className="space-y-4">
            <Field label="New Odometer Reading (km)">
              <input type="number" required className={inputCls}
                     placeholder={`Current: ${activeMotorcycle.currentOdo} km`}
                     value={newOdo} min={activeMotorcycle.currentOdo}
                     onChange={e => setNewOdo(e.target.value)} />
              <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
                Must be ≥ current odometer: {activeMotorcycle.currentOdo.toLocaleString()} km
              </p>
            </Field>
          </form>
        </Modal>
      )}

      {/* 2. Log Maintenance */}
      {showLogModal && selectedItem && activeMotorcycle && (
        <Modal title="Log Maintenance" icon={Wrench}
               onClose={() => { setShowLogModal(false); setSelectedItem(null); }}
               footer={<>
                 <button type="button" onClick={() => { setShowLogModal(false); setSelectedItem(null); }}
                         className="btn-secondary flex-1 justify-center py-2.5 cursor-pointer">Cancel</button>
                 <button form="log-form" type="submit" className="btn-primary flex-1 justify-center py-2.5 cursor-pointer">Save Log</button>
               </>}>
          <form id="log-form" onSubmit={handleLogMaintenance} className="space-y-4">
            {/* Info banner */}
            <div className="p-3 rounded-xl flex gap-2.5 text-sm border"
                 style={{ background: 'var(--accent-light)', borderColor: '#bfdbfe', color: 'var(--accent)' }}>
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">{selectedItem.name}</p>
                <p className="text-xs mt-0.5">
                  Scheduled at <strong>{selectedItem.nextScheduledOdo.toLocaleString()} km</strong>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Field label="ODO at Service (km)">
                <input type="number" required className={inputCls} value={logOdo}
                       onChange={e => setLogOdo(e.target.value)} />
              </Field>
              <Field label="Service Date">
                <input type="date" required className={inputCls} value={logDate}
                       onChange={e => setLogDate(e.target.value)} />
              </Field>
            </div>

            <Field label="Cost (₱)">
              <input type="number" step="0.01" className={inputCls} placeholder="e.g. 350.00"
                     value={logCost} onChange={e => setLogCost(e.target.value)} />
            </Field>

            <Field label="Notes (Optional)">
              <textarea rows={2} className={inputCls}
                        placeholder="e.g. Shell Advance T5, oil filter replaced."
                        value={logNotes} onChange={e => setLogNotes(e.target.value)} />
            </Field>

            {/* Drift prevention */}
            <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-secondary)' }}>
                Schedule Mode
              </p>
              <div className="space-y-2">
                {[
                  {
                    value: false,
                    title: 'Maintain Original Cycle (Recommended)',
                    desc: `Next due: ${(selectedItem.nextScheduledOdo + selectedItem.intervalKm).toLocaleString()} km — prevents drift.`,
                    color: 'var(--accent)',
                  },
                  {
                    value: true,
                    title: 'Reset Cycle from This Service',
                    desc: `Next due: ${(parseInt(logOdo || '0', 10) + selectedItem.intervalKm).toLocaleString()} km — restarts cycle now.`,
                    color: 'var(--warning)',
                  },
                ].map(opt => (
                  <label key={String(opt.value)}
                         className="flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all"
                         style={{
                           borderColor: forceAlign === opt.value ? opt.color : 'var(--border)',
                           background: forceAlign === opt.value ? (opt.value ? 'var(--warning-bg)' : 'var(--accent-light)') : 'var(--surface-secondary)',
                         }}>
                    <input type="radio" name="schedule-mode" className="mt-0.5"
                           checked={forceAlign === opt.value}
                           onChange={() => setForceAlign(opt.value)} />
                    <div>
                      <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{opt.title}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* 3. Add Motorcycle */}
      {showAddMotorModal && (
        <Modal title="Add Motorcycle" icon={Bike} onClose={() => setShowAddMotorModal(false)}
               footer={<>
                 <button type="button" onClick={() => setShowAddMotorModal(false)} className="btn-secondary flex-1 justify-center py-2.5 cursor-pointer">Cancel</button>
                 <button form="motor-form" type="submit" className="btn-primary flex-1 justify-center py-2.5 cursor-pointer">Add Motorcycle</button>
               </>}>
          <form id="motor-form" onSubmit={handleAddMotorcycle} className="space-y-4">
            {/* Photo upload */}
            <Field label="Motorcycle Photo (optional)">
              <label
                htmlFor="new-motor-img"
                className="flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed cursor-pointer transition-all overflow-hidden"
                style={{
                  borderColor: newMotorImage ? 'var(--accent)' : 'var(--border)',
                  background: 'var(--surface-secondary)',
                  minHeight: newMotorImage ? 'auto' : 96,
                }}
              >
                {newMotorImage ? (
                  <img src={newMotorImage} alt="preview" className="w-full max-h-48 object-cover rounded-xl" />
                ) : (
                  <div className="flex flex-col items-center gap-1 py-4">
                    <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--text-muted)' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                    </svg>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Tap to upload photo</span>
                  </div>
                )}
              </label>
              <input
                id="new-motor-img"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
              {newMotorImage && (
                <button
                  type="button"
                  onClick={() => setNewMotorImage(null)}
                  className="mt-1 text-xs cursor-pointer"
                  style={{ color: 'var(--danger)' }}
                >
                  Remove photo
                </button>
              )}
            </Field>
            <Field label="Nickname">
              <input type="text" required className={inputCls} placeholder="e.g. My Daily Rider"
                     value={newMotorName} onChange={e => setNewMotorName(e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Brand / Make">
                <select className={inputCls} value={newMotorMake} onChange={e => setNewMotorMake(e.target.value)}>
                  {['Honda','Yamaha','Suzuki','Kawasaki','Kymco','Vespa','Other'].map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </Field>
              <Field label="Model">
                <input type="text" required className={inputCls} placeholder="e.g. Click 125i"
                       value={newMotorModel} onChange={e => setNewMotorModel(e.target.value)} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Year">
                <input type="number" required className={inputCls} placeholder="e.g. 2024"
                       value={newMotorYear} onChange={e => setNewMotorYear(e.target.value)} />
              </Field>
              <Field label="Initial ODO (km)">
                <input type="number" required className={inputCls} placeholder="e.g. 2150"
                       value={newMotorOdo} onChange={e => setNewMotorOdo(e.target.value)} />
              </Field>
            </div>
          </form>
        </Modal>
      )}

      {/* 4. Add Maintenance Item */}
      {showAddItemModal && activeMotorcycle && (
        <Modal title="Add Maintenance Task" icon={Wrench} onClose={() => setShowAddItemModal(false)}
               footer={<>
                 <button type="button" onClick={() => setShowAddItemModal(false)} className="btn-secondary flex-1 justify-center py-2.5 cursor-pointer">Cancel</button>
                 <button form="item-form" type="submit" className="btn-primary flex-1 justify-center py-2.5 cursor-pointer">Create Task</button>
               </>}>
          <form id="item-form" onSubmit={handleAddMaintenanceItem} className="space-y-4">
            <Field label="Task Name">
              <input type="text" required className={inputCls} placeholder="e.g. Engine Oil Change"
                     value={newItemName} onChange={e => setNewItemName(e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Category">
                <select className={inputCls} value={newItemCategory}
                        onChange={e => setNewItemCategory(e.target.value as MaintenanceCategory)}>
                  <option value="engine_oil">Engine Oil</option>
                  <option value="gear_oil">Gear Oil</option>
                  <option value="spark_plug">Spark Plug</option>
                  <option value="air_filter">Air Filter</option>
                  <option value="brake_pads">Brake Pads</option>
                  <option value="coolant">Coolant</option>
                  <option value="tires">Tires</option>
                  <option value="other">Other / CVT</option>
                </select>
              </Field>
              <Field label="Interval (km)">
                <input type="number" required className={inputCls} placeholder="e.g. 1500"
                       value={newItemInterval} onChange={e => setNewItemInterval(e.target.value)} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Last Done ODO (km)">
                <input type="number" className={inputCls} placeholder="0 if never"
                       value={newItemLastDone} onChange={e => setNewItemLastDone(e.target.value)} />
              </Field>
              <Field label="Next Scheduled ODO (km)">
                <input type="number" required className={inputCls} placeholder="e.g. 2500"
                       value={newItemNextScheduled} onChange={e => setNewItemNextScheduled(e.target.value)} />
              </Field>
            </div>
          </form>
        </Modal>
      )}

      {/* 5. Vehicle Info Modal */}
      {showVehicleInfoModal && activeMotorcycle && (
        <Modal title="Vehicle Info" icon={Info} onClose={() => setShowVehicleInfoModal(false)}
               footer={
                 <button type="button" onClick={() => setShowVehicleInfoModal(false)}
                         className="btn-primary flex-1 justify-center py-2.5 cursor-pointer">Close</button>
               }>
          <div className="space-y-1">
            {[
              ['Nickname', activeMotorcycle.name],
              ['Make', activeMotorcycle.make],
              ['Model', activeMotorcycle.model],
              ['Year', activeMotorcycle.year.toString()],
              ['Current ODO', `${activeMotorcycle.currentOdo.toLocaleString()} km`],
              ['Total Spent', `₱${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
              ['Service Logs', `${logs.length} entries`],
            ].map(([label, value]) => (
              <div key={label}
                   className="flex justify-between items-center py-3 border-b last:border-0 text-sm"
                   style={{ borderColor: 'var(--border)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                <span className="font-semibold"
                      style={{ color: label === 'Total Spent' ? 'var(--success)' : 'var(--text-primary)' }}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* 6. Schedule Settings Modal */}
      {showScheduleSettings && activeMotorcycle && (
        <Modal title="Maintenance Settings" icon={Wrench} onClose={() => setShowScheduleSettings(false)}
               footer={
                 <button type="button" onClick={() => setShowScheduleSettings(false)}
                         className="btn-secondary flex-1 justify-center py-2.5 cursor-pointer">Done</button>
               }>
          <div className="space-y-4">
            {maintenanceItems.length === 0 ? (
              <p className="text-xs text-center py-3" style={{ color: 'var(--text-muted)' }}>
                No tasks yet. Add one below.
              </p>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                  Current Tasks
                </p>
                {maintenanceItems.map(item => (
                  <div key={item.id}
                       className="flex items-center justify-between p-3 rounded-xl border"
                       style={{ borderColor: 'var(--border)', background: 'var(--surface-secondary)' }}>
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-lg" style={{ background: 'var(--surface)' }}>
                        <CategoryIcon category={item.category} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{item.name}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          Every {item.intervalKm.toLocaleString()} km
                          {item.alternateParentId && (() => {
                            const parent = maintenanceItems.find(i => i.id === item.alternateParentId);
                            return parent ? ` · alt w/ ${parent.name}` : '';
                          })()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setShowScheduleSettings(false);
                          handleOpenEditModal(item);
                        }}
                        className="p-1.5 rounded-lg transition-all hover:bg-blue-50 cursor-pointer text-slate-400 hover:text-blue-600"
                        title="Edit task">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1.5 rounded-lg transition-all hover:bg-red-50 cursor-pointer text-slate-400 hover:text-red-600"
                        title="Delete task">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
                Add New Task
              </p>
              <form onSubmit={handleAddMaintenanceItem} className="space-y-3">
                <input type="text" required className={inputCls} placeholder="Task name (e.g. Gear Oil)"
                       value={newItemName} onChange={e => setNewItemName(e.target.value)} />

                <div className="grid grid-cols-2 gap-3">
                  <select className={inputCls} value={newItemCategory}
                          onChange={e => setNewItemCategory(e.target.value as MaintenanceCategory)}>
                    <option value="engine_oil">Engine Oil</option>
                    <option value="gear_oil">Gear Oil</option>
                    <option value="spark_plug">Spark Plug</option>
                    <option value="air_filter">Air Filter</option>
                    <option value="brake_pads">Brake Pads</option>
                    <option value="coolant">Coolant</option>
                    <option value="tires">Tires</option>
                    <option value="other">Other / CVT</option>
                  </select>
                  {!newItemAlternate && (
                    <input type="number" required className={inputCls} placeholder="Interval (km)"
                           value={newItemInterval} onChange={e => setNewItemInterval(e.target.value)} />
                  )}
                  {newItemAlternate && (
                    <div className={inputCls + " flex items-center text-xs opacity-60 cursor-not-allowed"}>
                      Auto-calculated
                    </div>
                  )}
                </div>

                {/* Alternating cycle option */}
                {maintenanceItems.length > 0 && (
                  <div className="rounded-xl border p-3 space-y-2"
                       style={{ borderColor: newItemAlternate ? 'var(--accent)' : 'var(--border)', background: 'var(--surface-secondary)' }}>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newItemAlternate}
                        onChange={e => {
                          setNewItemAlternate(e.target.checked);
                          if (e.target.checked && maintenanceItems.length > 0 && !newItemParentId) {
                            setNewItemParentId(maintenanceItems[0].id);
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                        Alternate with another task
                      </span>
                    </label>
                    <p className="text-xs pl-5" style={{ color: 'var(--text-muted)' }}>
                      e.g. Change gear oil every 2nd engine oil cycle
                    </p>

                    {newItemAlternate && (
                      <div className="space-y-2 pt-1">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Base Task</label>
                            <select
                              className={inputCls + " text-xs"}
                              value={newItemParentId}
                              onChange={e => setNewItemParentId(e.target.value)}
                            >
                              {maintenanceItems.map(item => (
                                <option key={item.id} value={item.id}>{item.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Every N-th Cycle</label>
                            <select
                              className={inputCls + " text-xs"}
                              value={newItemAlternateFreq}
                              onChange={e => setNewItemAlternateFreq(parseInt(e.target.value, 10))}
                            >
                              <option value={2}>Every 2nd cycle</option>
                              <option value={3}>Every 3rd cycle</option>
                              <option value={4}>Every 4th cycle</option>
                            </select>
                          </div>
                        </div>

                        <div className="pt-2 border-t mt-2" style={{ borderColor: 'var(--border)' }}>
                          <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                            Status for upcoming base cycle
                          </label>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => setNewItemAlternateDoneStatus('no')}
                              className={`p-2 rounded-lg border text-left cursor-pointer transition-all ${
                                newItemAlternateDoneStatus === 'no' ? 'border-blue-600 bg-blue-50/70 font-semibold' : 'border-gray-200 bg-white'
                              }`}
                            >
                              <div className="font-semibold text-slate-800">Due Next Cycle</div>
                              <div className="text-[10px] text-slate-500">Change on next cycle</div>
                            </button>
                            <button
                              type="button"
                              onClick={() => setNewItemAlternateDoneStatus('yes')}
                              className={`p-2 rounded-lg border text-left cursor-pointer transition-all ${
                                newItemAlternateDoneStatus === 'yes' ? 'border-blue-600 bg-blue-50/70 font-semibold' : 'border-gray-200 bg-white'
                              }`}
                            >
                              <div className="font-semibold text-slate-800">Already Done</div>
                              <div className="text-[10px] text-slate-500">Skip next, due in 2 cycles</div>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {!newItemAlternate && (
                  <div className="grid grid-cols-2 gap-3">
                    <input type="number" className={inputCls} placeholder="Last done ODO"
                           value={newItemLastDone} onChange={e => setNewItemLastDone(e.target.value)} />
                    <input type="number" required className={inputCls} placeholder="Next scheduled ODO"
                           value={newItemNextScheduled} onChange={e => setNewItemNextScheduled(e.target.value)} />
                  </div>
                )}

                <button type="submit" className="btn-primary w-full justify-center py-2.5 cursor-pointer">
                  <Plus className="w-4 h-4" /> Add Task
                </button>
              </form>
            </div>
          </div>
        </Modal>
      )}

      {/* 7. Edit Maintenance Item Modal */}
      {showEditItemModal && editingItem && activeMotorcycle && (
        <Modal title="Edit Maintenance Task" icon={Pencil} onClose={() => setShowEditItemModal(false)}
               footer={<>
                 <button type="button" onClick={() => setShowEditItemModal(false)} className="btn-secondary flex-1 justify-center py-2.5 cursor-pointer">Cancel</button>
                 <button form="edit-item-form" type="submit" className="btn-primary flex-1 justify-center py-2.5 cursor-pointer">Save Changes</button>
               </>}>
          <form id="edit-item-form" onSubmit={handleUpdateMaintenanceItem} className="space-y-4">
            <Field label="Task Name">
              <input type="text" required className={inputCls} placeholder="e.g. Engine Oil Change"
                     value={editItemName} onChange={e => setEditItemName(e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Category">
                <select className={inputCls} value={editItemCategory}
                        onChange={e => setEditItemCategory(e.target.value as MaintenanceCategory)}>
                  <option value="engine_oil">Engine Oil</option>
                  <option value="gear_oil">Gear Oil</option>
                  <option value="spark_plug">Spark Plug</option>
                  <option value="air_filter">Air Filter</option>
                  <option value="brake_pads">Brake Pads</option>
                  <option value="coolant">Coolant</option>
                  <option value="tires">Tires</option>
                  <option value="other">Other / CVT</option>
                </select>
              </Field>
              <Field label="Interval (km)">
                <input
                  type="number"
                  required
                  disabled={editItemAlternate}
                  className={inputCls + (editItemAlternate ? ' opacity-60 cursor-not-allowed' : '')}
                  placeholder="e.g. 1500"
                  value={editItemInterval}
                  onChange={e => setEditItemInterval(e.target.value)}
                />
              </Field>
            </div>

            {/* Alternating cycle option */}
            {maintenanceItems.filter(i => i.id !== editingItem.id).length > 0 && (
              <div className="rounded-xl border p-3 space-y-2"
                   style={{ borderColor: editItemAlternate ? 'var(--accent)' : 'var(--border)', background: 'var(--surface-secondary)' }}>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editItemAlternate}
                    onChange={e => {
                      setEditItemAlternate(e.target.checked);
                      if (e.target.checked && !editItemParentId) {
                        const firstOther = maintenanceItems.find(i => i.id !== editingItem.id);
                        if (firstOther) setEditItemParentId(firstOther.id);
                      }
                    }}
                    className="rounded"
                  />
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Alternate with another task
                  </span>
                </label>

                {editItemAlternate && (
                  <div className="space-y-3 pt-1">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Base Task</label>
                        <select
                          className={inputCls + " text-xs"}
                          value={editItemParentId}
                          onChange={e => setEditItemParentId(e.target.value)}
                        >
                          {maintenanceItems.filter(i => i.id !== editingItem.id).map(item => (
                            <option key={item.id} value={item.id}>{item.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>Every N-th Cycle</label>
                        <select
                          className={inputCls + " text-xs"}
                          value={editItemAlternateFreq}
                          onChange={e => setEditItemAlternateFreq(parseInt(e.target.value, 10))}
                        >
                          <option value={2}>Every 2nd cycle</option>
                          <option value={3}>Every 3rd cycle</option>
                          <option value={4}>Every 4th cycle</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                      <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                        Status for upcoming base cycle
                      </label>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setEditItemAlternateDoneStatus('no')}
                          className={`p-2 rounded-lg border text-left cursor-pointer transition-all ${
                            editItemAlternateDoneStatus === 'no' ? 'border-blue-600 bg-blue-50/70 font-semibold' : 'border-gray-200 bg-white'
                          }`}
                        >
                          <div className="font-semibold text-slate-800">Due Next Cycle</div>
                          <div className="text-[10px] text-slate-500">Change on next cycle</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditItemAlternateDoneStatus('yes')}
                          className={`p-2 rounded-lg border text-left cursor-pointer transition-all ${
                            editItemAlternateDoneStatus === 'yes' ? 'border-blue-600 bg-blue-50/70 font-semibold' : 'border-gray-200 bg-white'
                          }`}
                        >
                          <div className="font-semibold text-slate-800">Already Done</div>
                          <div className="text-[10px] text-slate-500">Skip next, due in 2 cycles</div>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {!editItemAlternate && (
              <div className="grid grid-cols-2 gap-4">
                <Field label="Last Done ODO (km)">
                  <input type="number" className={inputCls} placeholder="0 if never"
                         value={editItemLastDone} onChange={e => setEditItemLastDone(e.target.value)} />
                </Field>
                <Field label="Next Scheduled ODO (km)">
                  <input type="number" required className={inputCls} placeholder="e.g. 2500"
                         value={editItemNextScheduled} onChange={e => setEditItemNextScheduled(e.target.value)} />
                </Field>
              </div>
            )}
          </form>
        </Modal>
      )}

    </div>
  );
}

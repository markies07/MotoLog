import { useState } from 'react';
import { Gauge, Info, RefreshCw } from 'lucide-react';
import { Motorcycle } from '@/types';
import Motorcycle3D, { DEFAULT_BIKE_COLOR } from '../moto3d/Motorcycle3D';
import { MotorcyclePlaceholder } from '../MotorcycleLogo';

export default function MotorcyclePanel({ motorcycle, onPhotoSelected, onUpdateOdometer, onShowInfo }: {
  motorcycle: Motorcycle;
  onPhotoSelected: (file: File) => void;
  onUpdateOdometer: () => void;
  onShowInfo: () => void;
}) {
  const [view, setView] = useState<'3d' | 'photo'>('3d');
  const photoInput = (
    <input
      id="moto-img-upload"
      type="file"
      accept="image/*"
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) onPhotoSelected(file);
        e.target.value = '';
      }}
    />
  );

  const toggleCls = (active: boolean) =>
    `px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-all ${active ? 'shadow-sm' : ''}`;
  const toggleStyle = (active: boolean) => ({
    background: active ? 'var(--surface)' : 'transparent',
    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
  });

  return (
    <div className="space-y-4 md:col-span-1">
      <div className="card overflow-hidden animate-in" style={{ aspectRatio: '16/10', minHeight: 180, position: 'relative' }}>
        <div className="absolute top-2 left-2 z-10 flex gap-0.5 p-0.5 rounded-lg" style={{ background: 'var(--border)' }}>
          <button onClick={() => setView('3d')} className={toggleCls(view === '3d')} style={toggleStyle(view === '3d')}>3D</button>
          <button onClick={() => setView('photo')} className={toggleCls(view === 'photo')} style={toggleStyle(view === 'photo')}>Photo</button>
        </div>
        {view === '3d' ? (
          <div className="w-full h-full" style={{ background: 'radial-gradient(ellipse at 50% 80%, var(--surface) 0%, var(--surface-secondary) 75%)' }}>
            <Motorcycle3D model={motorcycle.model} bodyType={motorcycle.bodyType ?? 'scooter'} color={motorcycle.color ?? DEFAULT_BIKE_COLOR} />
          </div>
        ) : motorcycle.imageUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={motorcycle.imageUrl} alt={motorcycle.name} className="w-full h-full object-cover" />
            <label
              htmlFor="moto-img-upload"
              className="absolute bottom-2 right-2 text-xs cursor-pointer px-2 py-1 rounded-lg"
              style={{ background: 'rgba(0,0,0,0.55)', color: '#fff' }}
            >
              Change Photo
            </label>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2"
               style={{ background: 'var(--surface-secondary)' }}>
            <MotorcyclePlaceholder />
            <label
              htmlFor="moto-img-upload"
              className="text-xs font-semibold cursor-pointer px-3 py-1.5 rounded-lg border transition-all"
              style={{ color: 'var(--accent)', borderColor: 'var(--accent)', background: 'var(--accent-light)' }}
            >
              + Upload Photo
            </label>
          </div>
        )}
        {photoInput}
      </div>

      <div className="px-1">
        <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{motorcycle.name}</p>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{motorcycle.make} {motorcycle.model} · {motorcycle.year}</p>
      </div>

      <div className="card p-5 animate-in">
        <div className="flex justify-between items-center mb-1">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Odometer</p>
          <Gauge className="w-4 h-4" style={{ color: 'var(--accent)' }} />
        </div>
        <div className="flex items-baseline gap-1 mb-4">
          <span className="text-4xl font-black tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {motorcycle.currentOdo.toLocaleString()}
          </span>
          <span className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>km</span>
        </div>
        <div className="flex gap-2">
          <button onClick={onUpdateOdometer} className="btn-primary flex-1 justify-center py-2 text-xs cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" /> Update ODO
          </button>
          <button
            onClick={onShowInfo}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all"
            style={{ background: 'var(--surface-secondary)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
            title="Vehicle Info">
            <Info className="w-3.5 h-3.5" /> Info
          </button>
        </div>
      </div>
    </div>
  );
}

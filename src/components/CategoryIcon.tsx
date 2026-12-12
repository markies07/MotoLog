import React from 'react';
import { Droplet, RefreshCw, Sparkles, Wrench } from 'lucide-react';
import { MaintenanceCategory } from '@/types';

const ICONS: Record<MaintenanceCategory, React.ReactNode> = {
  engine_oil: <Droplet className="w-4 h-4" style={{ color: '#2563eb' }} />,
  gear_oil:   <Droplet className="w-4 h-4" style={{ color: '#7c3aed' }} />,
  spark_plug: <Sparkles className="w-4 h-4" style={{ color: '#d97706' }} />,
  air_filter: <RefreshCw className="w-4 h-4" style={{ color: '#059669' }} />,
  brake_pads: <Wrench className="w-4 h-4" style={{ color: '#dc2626' }} />,
  coolant:    <Droplet className="w-4 h-4" style={{ color: '#0891b2' }} />,
  tires:      <Wrench className="w-4 h-4" style={{ color: '#64748b' }} />,
  other:      <Wrench className="w-4 h-4" style={{ color: '#64748b' }} />,
};

export default function CategoryIcon({ category }: { category: MaintenanceCategory }) {
  return ICONS[category] ?? <Wrench className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />;
}

export interface Motorcycle {
  id: string;
  name: string;
  make: string;
  model: string;
  year: number;
  currentOdo: number;
  createdAt: number;
  imageUrl?: string;
}

export type MaintenanceCategory = 'engine_oil' | 'gear_oil' | 'spark_plug' | 'air_filter' | 'brake_pads' | 'coolant' | 'tires' | 'other';

export interface MaintenanceItem {
  id: string;
  motorcycleId: string;
  name: string;
  category: MaintenanceCategory;
  intervalKm: number;
  lastDoneOdo: number;
  nextScheduledOdo: number;
  lastDoneDate: string; // YYYY-MM-DD
  notes?: string;
  alternateParentId?: string; // ID of the parent task this alternates with
  alternateFrequency?: number; // e.g. 2 for every 2nd cycle of parent task
}

export interface MaintenanceLog {
  id: string;
  motorcycleId: string;
  itemId: string;
  itemName: string;
  category: MaintenanceCategory;
  odoDone: number;
  dateDone: string; // YYYY-MM-DD
  cost: number;
  notes?: string;
  createdAt: number;
}

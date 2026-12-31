import { useCallback, useEffect, useState } from 'react';
import { firebaseDb, isFirebaseConfigured, localDb, NewFuelLog } from '@/lib/db';
import { initialScheduleFor, ScheduleTemplate } from '@/lib/presets';
import { FuelLog, Motorcycle, MotorcycleDetails, MaintenanceItem, MaintenanceLog, UserProfile } from '@/types';

const hasConfig = isFirebaseConfigured();

export type NewMotorcycle = Omit<Motorcycle, 'id' | 'createdAt'>;
export type NewMaintenanceItem = Omit<MaintenanceItem, 'id' | 'motorcycleId'>;
export type LogEntry = { odoDone: number; dateDone: string; cost: number; notes?: string };
export type FuelEntry = Omit<NewFuelLog, 'motorcycleId'>;

export function useGarage(userId: string | null) {
  // Runtime fallback to local storage if Firestore rules deny access
  const [forceLocalMode, setForceLocalMode] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const db = (hasConfig && !forceLocalMode) ? firebaseDb : localDb;

  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [activeMotorcycle, setActiveMotorcycle] = useState<Motorcycle | null>(null);
  const [maintenanceItems, setMaintenanceItems] = useState<MaintenanceItem[]>([]);
  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>([]);
  const [profile, setProfile] = useState<UserProfile>({});
  const [loading, setLoading] = useState(true);

  const loadMotorcycleData = useCallback(async (motorcycleId: string) => {
    const [items, historyLogs, fuel] = await Promise.all([
      db.getMaintenanceItems(motorcycleId),
      db.getMaintenanceLogs(motorcycleId),
      db.getFuelLogs(motorcycleId),
    ]);
    setMaintenanceItems(items);
    setLogs(historyLogs);
    setFuelLogs(fuel);
  }, [db]);

  const loadData = useCallback(async (uid: string) => {
    try {
      const [list, userProfile] = await Promise.all([db.getMotorcycles(uid), db.getProfile(uid)]);
      setMotorcycles(list);
      setProfile(userProfile);
      if (list.length > 0) {
        setActiveMotorcycle(list[0]);
        await loadMotorcycleData(list[0].id);
      } else {
        setActiveMotorcycle(null);
        setMaintenanceItems([]);
        setLogs([]);
        setFuelLogs([]);
      }
    } catch (err: unknown) {
      console.error('Error loading database data:', err);
      const error = err as { code?: string; message?: string };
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
  }, [db, loadMotorcycleData]);

  useEffect(() => {
    if (!userId) return;
    let active = true;

    // Avoid calling setLoading synchronously inside the effect body
    Promise.resolve().then(() => {
      if (active) setLoading(true);
    });
    const timer = setTimeout(() => {
      if (active) loadData(userId);
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [userId, loadData]);

  const replaceMotorcycle = (updated: Motorcycle) => {
    setActiveMotorcycle(updated);
    setMotorcycles(prev => prev.map(m => m.id === updated.id ? updated : m));
  };

  const raiseOdo = (odo: number) => {
    if (activeMotorcycle && odo > activeMotorcycle.currentOdo) {
      replaceMotorcycle({ ...activeMotorcycle, currentOdo: odo });
    }
  };

  const selectMotorcycle = async (motorcycle: Motorcycle) => {
    setActiveMotorcycle(motorcycle);
    setLoading(true);
    try {
      await loadMotorcycleData(motorcycle.id);
    } finally {
      setLoading(false);
    }
  };

  const updateOdometer = async (currentOdo: number) => {
    if (!activeMotorcycle) return;
    await db.updateMotorcycleOdo(activeMotorcycle.id, currentOdo);
    replaceMotorcycle({ ...activeMotorcycle, currentOdo });
  };

  const updateMotorcycleImage = async (imageUrl: string) => {
    if (!activeMotorcycle) return;
    await db.updateMotorcycleImage(activeMotorcycle.id, imageUrl);
    replaceMotorcycle({ ...activeMotorcycle, imageUrl });
  };

  const updateMotorcycleDetails = async (details: MotorcycleDetails) => {
    if (!activeMotorcycle) return;
    await db.updateMotorcycle(activeMotorcycle.id, details);
    replaceMotorcycle({ ...activeMotorcycle, ...details });
  };

  const addMotorcycle = async (data: NewMotorcycle, schedule: ScheduleTemplate[] = []) => {
    if (!userId) return;
    const created = await db.createMotorcycle(userId, data);
    const createdItems: MaintenanceItem[] = [];
    // Sequential so alternating tasks can reference the id of the task they follow
    for (const template of schedule) {
      const parent = template.alternateWith ? createdItems[template.alternateWith.index] : undefined;
      createdItems.push(await db.createMaintenanceItem({
        motorcycleId: created.id,
        name: template.name,
        category: template.category,
        intervalKm: template.intervalKm,
        ...initialScheduleFor(template.intervalKm, data.currentOdo),
        lastDoneDate: '',
        alternateParentId: parent?.id,
        alternateFrequency: parent ? template.alternateWith?.frequency : undefined,
      }));
    }
    setMotorcycles(prev => [...prev, created]);
    setActiveMotorcycle(created);
    setMaintenanceItems(createdItems);
    setLogs([]);
    setFuelLogs([]);
  };

  const deleteMotorcycle = async (motorcycleId: string) => {
    await db.deleteMotorcycle(motorcycleId);
    // What only this device keeps about it: AI chat and today's checklist
    Object.keys(localStorage).filter(key => key.includes(motorcycleId)).forEach(key => localStorage.removeItem(key));
    const remaining = motorcycles.filter(m => m.id !== motorcycleId);
    setMotorcycles(remaining);
    if (activeMotorcycle?.id !== motorcycleId) return;
    if (remaining.length > 0) {
      // It is gone by now, so trouble with loading the next one is not a failed delete
      await selectMotorcycle(remaining[0]).catch(err => console.error('Error loading motorcycle:', err));
    } else {
      setActiveMotorcycle(null);
      setMaintenanceItems([]);
      setLogs([]);
      setFuelLogs([]);
    }
  };

  const logMaintenance = async (item: MaintenanceItem, entry: LogEntry, forceAlign: boolean) => {
    if (!activeMotorcycle) return;
    const result = await db.logMaintenance({
      motorcycleId: activeMotorcycle.id,
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      ...entry,
    }, forceAlign);
    setLogs(prev => [result.log, ...prev]);
    setMaintenanceItems(prev => prev.map(i => i.id === item.id ? result.item : i));
    raiseOdo(entry.odoDone);
  };

  const addMaintenanceItem = async (data: NewMaintenanceItem) => {
    if (!activeMotorcycle) return;
    const created = await db.createMaintenanceItem({ ...data, motorcycleId: activeMotorcycle.id });
    setMaintenanceItems(prev => [...prev, created]);
  };

  const updateMaintenanceItem = async (item: MaintenanceItem) => {
    await db.updateMaintenanceItem(item);
    setMaintenanceItems(prev => prev.map(i => i.id === item.id ? item : i));
  };

  const deleteMaintenanceItem = async (itemId: string) => {
    await db.deleteMaintenanceItem(itemId);
    setMaintenanceItems(prev => prev.filter(i => i.id !== itemId));
    setLogs(prev => prev.filter(l => l.itemId !== itemId));
  };

  const deleteLog = async (logId: string) => {
    if (!activeMotorcycle) return;
    await db.deleteMaintenanceLog(logId, activeMotorcycle.id);
    setLogs(prev => prev.filter(l => l.id !== logId));
    setMaintenanceItems(await db.getMaintenanceItems(activeMotorcycle.id));
  };

  const addFuelLog = async (entry: FuelEntry) => {
    if (!activeMotorcycle) return;
    const created = await db.addFuelLog({ ...entry, motorcycleId: activeMotorcycle.id });
    setFuelLogs(prev => [...prev, created]);
    raiseOdo(entry.odo);
  };

  const deleteFuelLog = async (logId: string) => {
    await db.deleteFuelLog(logId);
    setFuelLogs(prev => prev.filter(f => f.id !== logId));
  };

  const saveProfile = async (updated: UserProfile) => {
    if (!userId) return;
    await db.saveProfile(userId, updated);
    setProfile(updated);
  };

  return {
    motorcycles,
    activeMotorcycle,
    maintenanceItems,
    logs,
    fuelLogs,
    profile,
    loading,
    dbError,
    dismissDbError: () => setDbError(null),
    selectMotorcycle,
    updateOdometer,
    updateMotorcycleImage,
    updateMotorcycleDetails,
    addMotorcycle,
    deleteMotorcycle,
    logMaintenance,
    addMaintenanceItem,
    updateMaintenanceItem,
    deleteMaintenanceItem,
    deleteLog,
    addFuelLog,
    deleteFuelLog,
    saveProfile,
  };
}

export type Garage = ReturnType<typeof useGarage>;

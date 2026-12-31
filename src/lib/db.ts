import { Motorcycle, MotorcycleDetails, MaintenanceItem, MaintenanceLog, MaintenanceCategory, FuelLog, UserProfile } from '../types';

export type NewFuelLog = Omit<FuelLog, 'id' | 'createdAt'>;

// Helper to check if Firebase is configured
export const isFirebaseConfigured = () => {
  return (
    !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    !!process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
    !!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  );
};

// Interface for DB operations
export interface DbService {
  isDemoMode: boolean;
  getMotorcycles(userId: string): Promise<Motorcycle[]>;
  createMotorcycle(userId: string, data: Omit<Motorcycle, 'id' | 'createdAt'>): Promise<Motorcycle>;
  updateMotorcycleOdo(motorcycleId: string, currentOdo: number): Promise<void>;
  updateMotorcycleImage(motorcycleId: string, imageUrl: string): Promise<void>;
  updateMotorcycle(motorcycleId: string, details: MotorcycleDetails): Promise<void>;
  /** Deletes the motorcycle with its schedule, service history and fuel logs. */
  deleteMotorcycle(motorcycleId: string): Promise<void>;
  getFuelLogs(motorcycleId: string): Promise<FuelLog[]>;
  addFuelLog(data: NewFuelLog): Promise<FuelLog>;
  deleteFuelLog(logId: string): Promise<void>;
  getProfile(userId: string): Promise<UserProfile>;
  saveProfile(userId: string, profile: UserProfile): Promise<void>;
  getMaintenanceItems(motorcycleId: string): Promise<MaintenanceItem[]>;
  createMaintenanceItem(data: Omit<MaintenanceItem, 'id'>): Promise<MaintenanceItem>;
  updateMaintenanceItem(item: MaintenanceItem): Promise<void>;
  deleteMaintenanceItem(itemId: string): Promise<void>;
  getMaintenanceLogs(motorcycleId: string): Promise<MaintenanceLog[]>;
  logMaintenance(
    logData: Omit<MaintenanceLog, 'id' | 'createdAt'>,
    forceAlign: boolean
  ): Promise<{ log: MaintenanceLog; item: MaintenanceItem }>;
  deleteMaintenanceLog(logId: string, motorcycleId: string): Promise<void>;
  initializeDemoData(userId: string): Promise<void>;
}

// ==========================================
// LOCAL STORAGE PROVIDER (DEMO MODE)
// ==========================================

const LOCAL_STORAGE_KEYS = {
  MOTORCYCLES: 'motolog_motorcycles',
  ITEMS: 'motolog_items',
  LOGS: 'motolog_logs',
  FUEL: 'motolog_fuel',
  PROFILE: 'motolog_profile',
};

class LocalStorageDbService implements DbService {
  isDemoMode = true;

  private getLocalStorageItem<T>(key: string, defaultValue: T): T {
    if (typeof window === 'undefined') return defaultValue;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  }

  private setLocalStorageItem<T>(key: string, value: T): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(value));
    }
  }

  async getMotorcycles(userId: string): Promise<Motorcycle[]> {
    const list = this.getLocalStorageItem<Motorcycle[] | null>(LOCAL_STORAGE_KEYS.MOTORCYCLES, null);
    if (list) return list;
    // Auto-populate demo data on the first visit, but not after the last motorcycle was deleted
    await this.initializeDemoData(userId);
    return this.getLocalStorageItem<Motorcycle[]>(LOCAL_STORAGE_KEYS.MOTORCYCLES, []);
  }

  async createMotorcycle(userId: string, data: Omit<Motorcycle, 'id' | 'createdAt'>): Promise<Motorcycle> {
    const list = this.getLocalStorageItem<Motorcycle[]>(LOCAL_STORAGE_KEYS.MOTORCYCLES, []);
    const newMotor: Motorcycle = {
      ...data,
      id: 'mock-motor-' + Date.now(),
      createdAt: Date.now(),
    };
    list.push(newMotor);
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.MOTORCYCLES, list);
    return newMotor;
  }

  async updateMotorcycleOdo(motorcycleId: string, currentOdo: number): Promise<void> {
    const list = this.getLocalStorageItem<Motorcycle[]>(LOCAL_STORAGE_KEYS.MOTORCYCLES, []);
    const idx = list.findIndex(m => m.id === motorcycleId);
    if (idx !== -1) {
      list[idx].currentOdo = currentOdo;
      this.setLocalStorageItem(LOCAL_STORAGE_KEYS.MOTORCYCLES, list);
    }
  }

  async updateMotorcycleImage(motorcycleId: string, imageUrl: string): Promise<void> {
    const list = this.getLocalStorageItem<Motorcycle[]>(LOCAL_STORAGE_KEYS.MOTORCYCLES, []);
    const idx = list.findIndex(m => m.id === motorcycleId);
    if (idx !== -1) {
      list[idx].imageUrl = imageUrl;
      this.setLocalStorageItem(LOCAL_STORAGE_KEYS.MOTORCYCLES, list);
    }
  }

  async updateMotorcycle(motorcycleId: string, details: MotorcycleDetails): Promise<void> {
    const list = this.getLocalStorageItem<Motorcycle[]>(LOCAL_STORAGE_KEYS.MOTORCYCLES, []);
    const idx = list.findIndex(m => m.id === motorcycleId);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...details };
      this.setLocalStorageItem(LOCAL_STORAGE_KEYS.MOTORCYCLES, list);
    }
  }

  async deleteMotorcycle(motorcycleId: string): Promise<void> {
    for (const key of [LOCAL_STORAGE_KEYS.ITEMS, LOCAL_STORAGE_KEYS.LOGS, LOCAL_STORAGE_KEYS.FUEL]) {
      const records = this.getLocalStorageItem<{ motorcycleId: string }[]>(key, []);
      this.setLocalStorageItem(key, records.filter(r => r.motorcycleId !== motorcycleId));
    }
    const list = this.getLocalStorageItem<Motorcycle[]>(LOCAL_STORAGE_KEYS.MOTORCYCLES, []);
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.MOTORCYCLES, list.filter(m => m.id !== motorcycleId));
  }

  async getFuelLogs(motorcycleId: string): Promise<FuelLog[]> {
    return this.getLocalStorageItem<FuelLog[]>(LOCAL_STORAGE_KEYS.FUEL, [])
      .filter(f => f.motorcycleId === motorcycleId);
  }

  async addFuelLog(data: NewFuelLog): Promise<FuelLog> {
    const list = this.getLocalStorageItem<FuelLog[]>(LOCAL_STORAGE_KEYS.FUEL, []);
    const log: FuelLog = { ...data, id: 'mock-fuel-' + Date.now(), createdAt: Date.now() };
    list.push(log);
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.FUEL, list);
    await this.raiseOdo(data.motorcycleId, data.odo);
    return log;
  }

  async deleteFuelLog(logId: string): Promise<void> {
    const list = this.getLocalStorageItem<FuelLog[]>(LOCAL_STORAGE_KEYS.FUEL, []);
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.FUEL, list.filter(f => f.id !== logId));
  }

  async getProfile(_userId: string): Promise<UserProfile> {
    return this.getLocalStorageItem<UserProfile>(LOCAL_STORAGE_KEYS.PROFILE, {});
  }

  async saveProfile(_userId: string, profile: UserProfile): Promise<void> {
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.PROFILE, profile);
  }

  private async raiseOdo(motorcycleId: string, odo: number) {
    const motors = this.getLocalStorageItem<Motorcycle[]>(LOCAL_STORAGE_KEYS.MOTORCYCLES, []);
    const idx = motors.findIndex(m => m.id === motorcycleId);
    if (idx !== -1 && odo > motors[idx].currentOdo) {
      motors[idx].currentOdo = odo;
      this.setLocalStorageItem(LOCAL_STORAGE_KEYS.MOTORCYCLES, motors);
    }
  }

  async getMaintenanceItems(motorcycleId: string): Promise<MaintenanceItem[]> {
    const list = this.getLocalStorageItem<MaintenanceItem[]>(LOCAL_STORAGE_KEYS.ITEMS, []);
    return list.filter(item => item.motorcycleId === motorcycleId);
  }

  async createMaintenanceItem(data: Omit<MaintenanceItem, 'id'>): Promise<MaintenanceItem> {
    const list = this.getLocalStorageItem<MaintenanceItem[]>(LOCAL_STORAGE_KEYS.ITEMS, []);
    const newItem: MaintenanceItem = {
      ...data,
      id: 'mock-item-' + Date.now(),
    };
    list.push(newItem);
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.ITEMS, list);
    return newItem;
  }

  async updateMaintenanceItem(item: MaintenanceItem): Promise<void> {
    const list = this.getLocalStorageItem<MaintenanceItem[]>(LOCAL_STORAGE_KEYS.ITEMS, []);
    const idx = list.findIndex(i => i.id === item.id);
    if (idx !== -1) {
      list[idx] = item;
      this.setLocalStorageItem(LOCAL_STORAGE_KEYS.ITEMS, list);
    }
  }

  async deleteMaintenanceItem(itemId: string): Promise<void> {
    const list = this.getLocalStorageItem<MaintenanceItem[]>(LOCAL_STORAGE_KEYS.ITEMS, []);
    const filtered = list.filter(i => i.id !== itemId);
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.ITEMS, filtered);

    // Also clean up logs for this item
    const logs = this.getLocalStorageItem<MaintenanceLog[]>(LOCAL_STORAGE_KEYS.LOGS, []);
    const filteredLogs = logs.filter(l => l.itemId !== itemId);
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.LOGS, filteredLogs);
  }

  async getMaintenanceLogs(motorcycleId: string): Promise<MaintenanceLog[]> {
    const list = this.getLocalStorageItem<MaintenanceLog[]>(LOCAL_STORAGE_KEYS.LOGS, []);
    return list
      .filter(log => log.motorcycleId === motorcycleId)
      .sort((a, b) => b.createdAt - a.createdAt); // Newest first
  }

  async logMaintenance(
    logData: Omit<MaintenanceLog, 'id' | 'createdAt'>,
    forceAlign: boolean
  ): Promise<{ log: MaintenanceLog; item: MaintenanceItem }> {
    const logs = this.getLocalStorageItem<MaintenanceLog[]>(LOCAL_STORAGE_KEYS.LOGS, []);
    const items = this.getLocalStorageItem<MaintenanceItem[]>(LOCAL_STORAGE_KEYS.ITEMS, []);

    const newLog: MaintenanceLog = {
      ...logData,
      id: 'mock-log-' + Date.now(),
      createdAt: Date.now(),
    };
    logs.push(newLog);
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.LOGS, logs);

    const itemIdx = items.findIndex(i => i.id === logData.itemId);
    if (itemIdx === -1) {
      throw new Error('Maintenance item not found.');
    }

    const item = items[itemIdx];
    
    // Cycle Drift Calculation Logic
    // If forceAlign is true: Next Scheduled = Actual Odometer done + Interval
    // If forceAlign is false (Default): Next Scheduled = Previous Scheduled Odometer + Interval
    const baseOdo = forceAlign ? logData.odoDone : item.nextScheduledOdo;
    const nextScheduledOdo = baseOdo + item.intervalKm;

    const updatedItem: MaintenanceItem = {
      ...item,
      lastDoneOdo: logData.odoDone,
      nextScheduledOdo: nextScheduledOdo,
      lastDoneDate: logData.dateDone,
    };

    items[itemIdx] = updatedItem;
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.ITEMS, items);

    // Update motorcycle current odometer if the logged odo is higher
    const motors = this.getLocalStorageItem<Motorcycle[]>(LOCAL_STORAGE_KEYS.MOTORCYCLES, []);
    const motorIdx = motors.findIndex(m => m.id === logData.motorcycleId);
    if (motorIdx !== -1 && logData.odoDone > motors[motorIdx].currentOdo) {
      motors[motorIdx].currentOdo = logData.odoDone;
      this.setLocalStorageItem(LOCAL_STORAGE_KEYS.MOTORCYCLES, motors);
    }

    return { log: newLog, item: updatedItem };
  }

  async deleteMaintenanceLog(logId: string, _motorcycleId: string): Promise<void> {
    const logs = this.getLocalStorageItem<MaintenanceLog[]>(LOCAL_STORAGE_KEYS.LOGS, []);
    const logIdx = logs.findIndex(l => l.id === logId);
    if (logIdx === -1) return;

    const logToDelete = logs[logIdx];
    const filteredLogs = logs.filter(l => l.id !== logId);
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.LOGS, filteredLogs);

    // Revert the maintenance item status if needed
    // In a production app, we would re-evaluate the nextScheduledOdo based on the remaining logs
    // For simplicity, we just delete the log. In local storage mode, we will recalculate from the previous logs
    const items = this.getLocalStorageItem<MaintenanceItem[]>(LOCAL_STORAGE_KEYS.ITEMS, []);
    const itemIdx = items.findIndex(i => i.id === logToDelete.itemId);
    if (itemIdx !== -1) {
      const item = items[itemIdx];
      const itemLogs = filteredLogs.filter(l => l.itemId === item.id).sort((a, b) => b.odoDone - a.odoDone);
      
      if (itemLogs.length > 0) {
        const lastLog = itemLogs[0];
        // Guess previous scheduled ODO by subtracting interval
        items[itemIdx] = {
          ...item,
          lastDoneOdo: lastLog.odoDone,
          nextScheduledOdo: item.nextScheduledOdo - item.intervalKm, // Simple step back
          lastDoneDate: lastLog.dateDone,
        };
      } else {
        items[itemIdx] = {
          ...item,
          lastDoneOdo: 0,
          nextScheduledOdo: item.intervalKm,
          lastDoneDate: '',
        };
      }
      this.setLocalStorageItem(LOCAL_STORAGE_KEYS.ITEMS, items);
    }
  }

  async initializeDemoData(_userId: string): Promise<void> {
    const demoMotor: Motorcycle = {
      id: 'demo-motorcycle-id',
      name: 'Honda Click 125i',
      make: 'Honda',
      model: 'Click 125i V3',
      year: 2024,
      currentOdo: 2150,
      createdAt: Date.now(),
      bodyType: 'scooter',
      color: '#c81e1e',
      plateNumber: '123 ABC',
    };

    const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString().split('T')[0];
    const demoFuel: FuelLog[] = [
      { odo: 1450, liters: 3.5, days: 40 },
      { odo: 1640, liters: 3.6, days: 30 },
      { odo: 1835, liters: 3.7, days: 20 },
      { odo: 2020, liters: 3.6, days: 10 },
    ].map((f, i) => ({
      id: `demo-fuel-${i}`,
      motorcycleId: demoMotor.id,
      date: daysAgo(f.days),
      odo: f.odo,
      liters: f.liters,
      pricePerLiter: 62,
      totalCost: Math.round(f.liters * 62),
      fullTank: true,
      createdAt: Date.now() - f.days * 86400000,
    }));
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.FUEL, demoFuel);

    const demoItems: MaintenanceItem[] = [
      {
        id: 'item-engine-oil',
        motorcycleId: demoMotor.id,
        name: 'Engine Oil (Shell Advance)',
        category: 'engine_oil',
        intervalKm: 1500,
        lastDoneOdo: 1000,
        nextScheduledOdo: 2500,
        lastDoneDate: '2026-06-01',
      },
      {
        id: 'item-gear-oil',
        motorcycleId: demoMotor.id,
        name: 'Gear Oil (Honda Genuine)',
        category: 'gear_oil',
        intervalKm: 4500,
        lastDoneOdo: 1000,
        nextScheduledOdo: 5500,
        lastDoneDate: '2026-06-01',
      },
      {
        id: 'item-spark-plug',
        motorcycleId: demoMotor.id,
        name: 'Spark Plug (NGK)',
        category: 'spark_plug',
        intervalKm: 8000,
        lastDoneOdo: 0,
        nextScheduledOdo: 8000,
        lastDoneDate: '',
      },
      {
        id: 'item-air-filter',
        motorcycleId: demoMotor.id,
        name: 'Air Filter Element',
        category: 'air_filter',
        intervalKm: 12000,
        lastDoneOdo: 0,
        nextScheduledOdo: 12000,
        lastDoneDate: '',
      },
      {
        id: 'item-cvt-cleaning',
        motorcycleId: demoMotor.id,
        name: 'CVT Cleaning & Regrease',
        category: 'other',
        intervalKm: 5000,
        lastDoneOdo: 1000,
        nextScheduledOdo: 6000,
        lastDoneDate: '2026-06-01',
      }
    ];

    const demoLogs: MaintenanceLog[] = [
      {
        id: 'log-1',
        motorcycleId: demoMotor.id,
        itemId: 'item-engine-oil',
        itemName: 'Engine Oil (Shell Advance)',
        category: 'engine_oil',
        odoDone: 1000,
        dateDone: '2026-06-01',
        cost: 350,
        notes: 'First change oil at 1,000km check-in.',
        createdAt: Date.now() - 3600000 * 24 * 30, // 30 days ago
      },
      {
        id: 'log-2',
        motorcycleId: demoMotor.id,
        itemId: 'item-gear-oil',
        itemName: 'Gear Oil (Honda Genuine)',
        category: 'gear_oil',
        odoDone: 1000,
        dateDone: '2026-06-01',
        cost: 120,
        notes: 'Replaced transmission/gear oil.',
        createdAt: Date.now() - 3600000 * 24 * 30,
      },
      {
        id: 'log-3',
        motorcycleId: demoMotor.id,
        itemId: 'item-cvt-cleaning',
        itemName: 'CVT Cleaning & Regrease',
        category: 'other',
        odoDone: 1000,
        dateDone: '2026-06-01',
        cost: 250,
        notes: 'Standard CVT maintenance.',
        createdAt: Date.now() - 3600000 * 24 * 30,
      }
    ];

    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.MOTORCYCLES, [demoMotor]);
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.ITEMS, demoItems);
    this.setLocalStorageItem(LOCAL_STORAGE_KEYS.LOGS, demoLogs);
  }
}

// ==========================================
// FIREBASE FIRESTORE PROVIDER
// ==========================================

// Helper to remove undefined fields before sending payload to Firestore
function removeUndefinedFields<T extends object>(obj: T): T {
  const cleaned: Record<string, unknown> = {};
  Object.keys(obj).forEach((key) => {
    const value = (obj as Record<string, unknown>)[key];
    if (value !== undefined) {
      cleaned[key] = value;
    }
  });
  return cleaned as T;
}

// We will dynamically import Firebase modules on client side to avoid compilation or environment issues.
class FirebaseDbService implements DbService {
  isDemoMode = false;

  private firestore?: Promise<import('firebase/firestore').Firestore>;

  private getFirestore() {
    this.firestore ??= (async () => {
      const { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } = await import('firebase/firestore');
      const { app } = await import('./firebase');
      // Persistent cache: instant reloads and offline reads; writes sync when back online.
      return initializeFirestore(app as import('firebase/app').FirebaseApp, {
        localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
      });
    })();
    return this.firestore;
  }

  async getMotorcycles(userId: string): Promise<Motorcycle[]> {
    const db = await this.getFirestore();
    const { collection, query, where, getDocs } = await import('firebase/firestore');
    const q = query(collection(db, 'motorcycles'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const result: Motorcycle[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      result.push({
        id: doc.id,
        name: data.name,
        make: data.make,
        model: data.model,
        year: data.year,
        currentOdo: data.currentOdo,
        createdAt: data.createdAt,
        imageUrl: data.imageUrl ?? undefined,
        bodyType: data.bodyType ?? undefined,
        color: data.color ?? undefined,
        plateNumber: data.plateNumber ?? undefined,
        registrationExpiry: data.registrationExpiry ?? undefined,
        insuranceExpiry: data.insuranceExpiry ?? undefined,
      });
    });
    return result;
  }

  async createMotorcycle(userId: string, data: Omit<Motorcycle, 'id' | 'createdAt'>): Promise<Motorcycle> {
    const db = await this.getFirestore();
    const { collection, addDoc } = await import('firebase/firestore');
    const motorcycleData = removeUndefinedFields({
      ...data,
      userId,
      createdAt: Date.now(),
    });
    const docRef = await addDoc(collection(db, 'motorcycles'), motorcycleData);
    return {
      ...data,
      id: docRef.id,
      createdAt: motorcycleData.createdAt,
    };
  }

  async updateMotorcycleOdo(motorcycleId: string, currentOdo: number): Promise<void> {
    const db = await this.getFirestore();
    const { doc, updateDoc } = await import('firebase/firestore');
    const motorRef = doc(db, 'motorcycles', motorcycleId);
    await updateDoc(motorRef, { currentOdo });
  }

  async updateMotorcycleImage(motorcycleId: string, imageUrl: string): Promise<void> {
    const db = await this.getFirestore();
    const { doc, updateDoc } = await import('firebase/firestore');
    const motorRef = doc(db, 'motorcycles', motorcycleId);
    await updateDoc(motorRef, { imageUrl });
  }

  async updateMotorcycle(motorcycleId: string, details: MotorcycleDetails): Promise<void> {
    const db = await this.getFirestore();
    const { doc, updateDoc } = await import('firebase/firestore');
    await updateDoc(doc(db, 'motorcycles', motorcycleId), removeUndefinedFields(details));
  }

  async deleteMotorcycle(motorcycleId: string): Promise<void> {
    const db = await this.getFirestore();
    const { collection, doc, getDocsFromServer, query, where, writeBatch } = await import('firebase/firestore');
    // Straight from the server: the offline cache may not know every record, and the rest would be left behind
    const records = (await Promise.all(['maintenance_items', 'maintenance_logs', 'fuel_logs'].map(name =>
      getDocsFromServer(query(collection(db, name), where('motorcycleId', '==', motorcycleId))),
    ))).flatMap(snap => snap.docs.map(d => d.ref));
    // The motorcycle goes last: the security rules look up the owner of its records there. A batch holds 500 writes at most.
    const refs = [...records, doc(db, 'motorcycles', motorcycleId)];
    for (let i = 0; i < refs.length; i += 400) {
      const batch = writeBatch(db);
      refs.slice(i, i + 400).forEach(ref => batch.delete(ref));
      await batch.commit();
    }
  }

  async getFuelLogs(motorcycleId: string): Promise<FuelLog[]> {
    const db = await this.getFirestore();
    const { collection, query, where, getDocs } = await import('firebase/firestore');
    const snap = await getDocs(query(collection(db, 'fuel_logs'), where('motorcycleId', '==', motorcycleId)));
    return snap.docs.map(d => ({ ...(d.data() as Omit<FuelLog, 'id'>), id: d.id }));
  }

  async addFuelLog(data: NewFuelLog): Promise<FuelLog> {
    const db = await this.getFirestore();
    const { collection, doc, getDoc, writeBatch } = await import('firebase/firestore');
    const logData = removeUndefinedFields({ ...data, createdAt: Date.now() });
    const batch = writeBatch(db);
    const logRef = doc(collection(db, 'fuel_logs'));
    batch.set(logRef, logData);
    const motorRef = doc(db, 'motorcycles', data.motorcycleId);
    const motorSnap = await getDoc(motorRef);
    if (motorSnap.exists() && data.odo > motorSnap.data().currentOdo) {
      batch.update(motorRef, { currentOdo: data.odo });
    }
    await batch.commit();
    return { ...logData, id: logRef.id };
  }

  async deleteFuelLog(logId: string): Promise<void> {
    const db = await this.getFirestore();
    const { doc, deleteDoc } = await import('firebase/firestore');
    await deleteDoc(doc(db, 'fuel_logs', logId));
  }

  async getProfile(userId: string): Promise<UserProfile> {
    const db = await this.getFirestore();
    const { doc, getDoc } = await import('firebase/firestore');
    const snap = await getDoc(doc(db, 'profiles', userId));
    return snap.exists() ? (snap.data() as UserProfile) : {};
  }

  async saveProfile(userId: string, profile: UserProfile): Promise<void> {
    const db = await this.getFirestore();
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(db, 'profiles', userId), removeUndefinedFields(profile), { merge: true });
  }

  async getMaintenanceItems(motorcycleId: string): Promise<MaintenanceItem[]> {
    const db = await this.getFirestore();
    const { collection, query, where, getDocs } = await import('firebase/firestore');
    const q = query(collection(db, 'maintenance_items'), where('motorcycleId', '==', motorcycleId));
    const querySnapshot = await getDocs(q);
    const result: MaintenanceItem[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      result.push({
        id: doc.id,
        motorcycleId: data.motorcycleId,
        name: data.name,
        category: data.category,
        intervalKm: data.intervalKm,
        lastDoneOdo: data.lastDoneOdo,
        nextScheduledOdo: data.nextScheduledOdo,
        lastDoneDate: data.lastDoneDate,
        notes: data.notes,
        alternateParentId: data.alternateParentId,
        alternateFrequency: data.alternateFrequency,
      });
    });
    return result;
  }

  async createMaintenanceItem(data: Omit<MaintenanceItem, 'id'>): Promise<MaintenanceItem> {
    const db = await this.getFirestore();
    const { collection, addDoc } = await import('firebase/firestore');
    const cleanedData = removeUndefinedFields(data);
    const docRef = await addDoc(collection(db, 'maintenance_items'), cleanedData);
    return {
      ...data,
      id: docRef.id,
    };
  }

  async updateMaintenanceItem(item: MaintenanceItem): Promise<void> {
    const db = await this.getFirestore();
    const { doc, updateDoc } = await import('firebase/firestore');
    const { id, ...data } = item;
    const cleanedData = removeUndefinedFields(data);
    const itemRef = doc(db, 'maintenance_items', id);
    await updateDoc(itemRef, cleanedData);
  }

  async deleteMaintenanceItem(itemId: string): Promise<void> {
    const db = await this.getFirestore();
    const { doc, getDoc, deleteDoc, collection, query, where, getDocs, writeBatch } = await import('firebase/firestore');

    const itemRef = doc(db, 'maintenance_items', itemId);
    const itemSnap = await getDoc(itemRef);
    if (!itemSnap.exists()) return;
    const { motorcycleId } = itemSnap.data();
    await deleteDoc(itemRef);

    // Filtering by motorcycleId too lets owner-scoped security rules verify this query
    const q = query(
      collection(db, 'maintenance_logs'),
      where('motorcycleId', '==', motorcycleId),
      where('itemId', '==', itemId),
    );
    const querySnapshot = await getDocs(q);
    const batch = writeBatch(db);
    querySnapshot.forEach((d) => {
      batch.delete(d.ref);
    });
    await batch.commit();
  }

  async getMaintenanceLogs(motorcycleId: string): Promise<MaintenanceLog[]> {
    const db = await this.getFirestore();
    const { collection, query, where, getDocs } = await import('firebase/firestore');
    const q = query(
      collection(db, 'maintenance_logs'),
      where('motorcycleId', '==', motorcycleId)
    );
    const querySnapshot = await getDocs(q);
    const result: MaintenanceLog[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      result.push({
        id: doc.id,
        motorcycleId: data.motorcycleId,
        itemId: data.itemId,
        itemName: data.itemName,
        category: data.category,
        odoDone: data.odoDone,
        dateDone: data.dateDone,
        cost: data.cost,
        notes: data.notes,
        createdAt: data.createdAt,
      });
    });
    // Sort in memory by createdAt descending to avoid composite index error
    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return result;
  }

  async logMaintenance(
    logData: Omit<MaintenanceLog, 'id' | 'createdAt'>,
    forceAlign: boolean
  ): Promise<{ log: MaintenanceLog; item: MaintenanceItem }> {
    const db = await this.getFirestore();
    const { collection, doc, getDoc, writeBatch } = await import('firebase/firestore');

    const itemRef = doc(db, 'maintenance_items', logData.itemId);
    const itemSnap = await getDoc(itemRef);
    if (!itemSnap.exists()) {
      throw new Error('Maintenance item not found in Firestore.');
    }
    const itemData = itemSnap.data();

    // Calculate next scheduled ODO
    const baseOdo = forceAlign ? logData.odoDone : itemData.nextScheduledOdo;
    const nextScheduledOdo = baseOdo + itemData.intervalKm;

    const newLogData = removeUndefinedFields({
      ...logData,
      createdAt: Date.now(),
    });

    const batch = writeBatch(db);
    
    // 1. Add maintenance log
    const logCollectionRef = collection(db, 'maintenance_logs');
    const logDocRef = doc(logCollectionRef);
    batch.set(logDocRef, newLogData);

    // 2. Update maintenance item status
    batch.update(itemRef, {
      lastDoneOdo: logData.odoDone,
      nextScheduledOdo: nextScheduledOdo,
      lastDoneDate: logData.dateDone,
    });

    // 3. Update motorcycle current odometer if higher
    const motorRef = doc(db, 'motorcycles', logData.motorcycleId);
    const motorSnap = await getDoc(motorRef);
    if (motorSnap.exists() && logData.odoDone > motorSnap.data().currentOdo) {
      batch.update(motorRef, { currentOdo: logData.odoDone });
    }

    await batch.commit();

    return {
      log: {
        ...newLogData,
        id: logDocRef.id,
      },
      item: {
        id: itemSnap.id,
        motorcycleId: itemData.motorcycleId,
        name: itemData.name,
        category: itemData.category,
        intervalKm: itemData.intervalKm,
        lastDoneOdo: logData.odoDone,
        nextScheduledOdo: nextScheduledOdo,
        lastDoneDate: logData.dateDone,
        notes: itemData.notes,
        alternateParentId: itemData.alternateParentId,
        alternateFrequency: itemData.alternateFrequency,
      },
    };
  }

  async deleteMaintenanceLog(logId: string, _motorcycleId: string): Promise<void> {
    const db = await this.getFirestore();
    const { doc, getDoc, deleteDoc, collection, query, where, getDocs, updateDoc } = await import('firebase/firestore');

    const logRef = doc(db, 'maintenance_logs', logId);
    const logSnap = await getDoc(logRef);
    if (!logSnap.exists()) return;

    const logData = logSnap.data();
    await deleteDoc(logRef);

    // Recalculate maintenance item's lastDoneOdo and nextScheduledOdo based on remaining logs
    const itemRef = doc(db, 'maintenance_items', logData.itemId);
    const itemSnap = await getDoc(itemRef);
    if (itemSnap.exists()) {
      const itemData = itemSnap.data();
      const q = query(
        collection(db, 'maintenance_logs'),
        where('motorcycleId', '==', logData.motorcycleId),
        where('itemId', '==', logData.itemId),
      );
      const remaining = (await getDocs(q)).docs.map(d => d.data()).sort((a, b) => b.odoDone - a.odoDone);
      if (remaining.length > 0) {
        const lastLog = remaining[0];
        await updateDoc(itemRef, {
          lastDoneOdo: lastLog.odoDone,
          nextScheduledOdo: itemData.nextScheduledOdo - itemData.intervalKm, // Step back
          lastDoneDate: lastLog.dateDone,
        });
      } else {
        await updateDoc(itemRef, {
          lastDoneOdo: 0,
          nextScheduledOdo: itemData.intervalKm,
          lastDoneDate: '',
        });
      }
    }
  }

  async initializeDemoData(userId: string): Promise<void> {
    // Demo data for Firestore is populated when testing or requested,
    // but in Firebase mode, users typically start fresh or import.
    // For convenience, we can write a function to seed Firestore with the same demo data.
    const db = await this.getFirestore();
    const { collection, addDoc, writeBatch, doc } = await import('firebase/firestore');
    
    const motorRef = await addDoc(collection(db, 'motorcycles'), {
      name: 'Honda Click 125i',
      make: 'Honda',
      model: 'Click 125i V3',
      year: 2024,
      currentOdo: 2150,
      userId,
      createdAt: Date.now(),
    });

    const motorId = motorRef.id;

    const items = [
      {
        motorcycleId: motorId,
        name: 'Engine Oil (Shell Advance)',
        category: 'engine_oil' as MaintenanceCategory,
        intervalKm: 1500,
        lastDoneOdo: 1000,
        nextScheduledOdo: 2500,
        lastDoneDate: '2026-06-01',
      },
      {
        motorcycleId: motorId,
        name: 'Gear Oil (Honda Genuine)',
        category: 'gear_oil' as MaintenanceCategory,
        intervalKm: 4500,
        lastDoneOdo: 1000,
        nextScheduledOdo: 5500,
        lastDoneDate: '2026-06-01',
      },
      {
        motorcycleId: motorId,
        name: 'Spark Plug (NGK)',
        category: 'spark_plug' as MaintenanceCategory,
        intervalKm: 8000,
        lastDoneOdo: 0,
        nextScheduledOdo: 8000,
        lastDoneDate: '',
      },
      {
        motorcycleId: motorId,
        name: 'Air Filter Element',
        category: 'air_filter' as MaintenanceCategory,
        intervalKm: 12000,
        lastDoneOdo: 0,
        nextScheduledOdo: 12000,
        lastDoneDate: '',
      },
      {
        motorcycleId: motorId,
        name: 'CVT Cleaning & Regrease',
        category: 'other' as MaintenanceCategory,
        intervalKm: 5000,
        lastDoneOdo: 1000,
        nextScheduledOdo: 6000,
        lastDoneDate: '2026-06-01',
      }
    ];

    const batch = writeBatch(db);

    for (const item of items) {
      const itemRef = doc(collection(db, 'maintenance_items'));
      batch.set(itemRef, item);

      // Seed a log for each item that has been done
      if (item.lastDoneOdo > 0) {
        const logRef = doc(collection(db, 'maintenance_logs'));
        batch.set(logRef, {
          motorcycleId: motorId,
          itemId: itemRef.id,
          itemName: item.name,
          category: item.category,
          odoDone: item.lastDoneOdo,
          dateDone: item.lastDoneDate,
          cost: item.category === 'engine_oil' ? 350 : item.category === 'gear_oil' ? 120 : 250,
          notes: 'Initial setup history log.',
          createdAt: Date.now() - 3600000 * 24 * 30,
        });
      }
    }

    await batch.commit();
  }
}

// Instantiate the database service dynamically
const getDbService = (): DbService => {
  if (isFirebaseConfigured()) {
    return new FirebaseDbService();
  }
  return new LocalStorageDbService();
};

export const db = getDbService();
export const localDb = new LocalStorageDbService();
export const firebaseDb = new FirebaseDbService();


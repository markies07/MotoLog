import { Motorcycle, MaintenanceItem, MaintenanceLog, MaintenanceCategory } from '../types';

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
    let list = this.getLocalStorageItem<Motorcycle[]>(LOCAL_STORAGE_KEYS.MOTORCYCLES, []);
    if (list.length === 0) {
      // Auto-populate demo data if empty
      await this.initializeDemoData(userId);
      list = this.getLocalStorageItem<Motorcycle[]>(LOCAL_STORAGE_KEYS.MOTORCYCLES, []);
    }
    return list;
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
    };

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
function removeUndefinedFields<T extends Record<string, any>>(obj: T): T {
  const cleaned: Record<string, any> = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== undefined) {
      cleaned[key] = obj[key];
    }
  });
  return cleaned as T;
}

// We will dynamically import Firebase modules on client side to avoid compilation or environment issues.
class FirebaseDbService implements DbService {
  isDemoMode = false;

  private async getFirestore() {
    const { getFirestore } = await import('firebase/firestore');
    const { app } = await import('./firebase');
    // FirebaseDbService is only instantiated when Firebase IS configured,
    // so app is always a real FirebaseApp at this point.
    return getFirestore(app as import('firebase/app').FirebaseApp);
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
        imageUrl: data.imageUrl ?? undefined,  // ← was missing — caused images to vanish on refresh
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
    const { doc, deleteDoc, collection, query, where, getDocs, writeBatch } = await import('firebase/firestore');
    
    // Delete the item itself
    await deleteDoc(doc(db, 'maintenance_items', itemId));

    // Delete associated logs using a batch
    const q = query(collection(db, 'maintenance_logs'), where('itemId', '==', itemId));
    const querySnapshot = await getDocs(q);
    const batch = writeBatch(db);
    querySnapshot.forEach((d) => {
      batch.delete(d.ref);
    });
    await batch.commit();
  }

  async getMaintenanceLogs(motorcycleId: string): Promise<MaintenanceLog[]> {
    const db = await this.getFirestore();
    const { collection, query, where, orderBy, getDocs } = await import('firebase/firestore');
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
    const { doc, getDoc, deleteDoc, collection, query, where, orderBy, getDocs, limit, updateDoc } = await import('firebase/firestore');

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
        where('itemId', '==', logData.itemId),
        orderBy('odoDone', 'desc'),
        limit(1)
      );
      const logQueryResult = await getDocs(q);
      if (!logQueryResult.empty) {
        const lastLog = logQueryResult.docs[0].data();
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


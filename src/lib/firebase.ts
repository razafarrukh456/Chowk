// Mock Firebase implementation using LocalStorage
import { UserProfile } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

// Mock Auth
class MockAuth {
  private currentUserCache: { uid: string; email: string; emailVerified: boolean; isAnonymous: boolean } | null = null;
  private listeners: ((user: any) => void)[] = [];

  constructor() {
    const saved = localStorage.getItem('constructhub_auth');
    if (saved) {
      this.currentUserCache = JSON.parse(saved);
    }
  }

  get currentUser() {
    return this.currentUserCache;
  }

  onAuthStateChanged(callback: (user: any) => void) {
    this.listeners.push(callback);
    callback(this.currentUserCache);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  async signInWithPopup() {
    // Mock login session
    const user = {
      uid: 'user_dev_' + Math.random().toString(36).substr(2, 9),
      email: 'builder@constructhub.com',
      emailVerified: true,
      isAnonymous: false
    };
    this.currentUserCache = user;
    localStorage.setItem('constructhub_auth', JSON.stringify(user));
    this.notify();
    return { user };
  }

  async signOut() {
    this.currentUserCache = null;
    localStorage.removeItem('constructhub_auth');
    this.notify();
  }

  private notify() {
    this.listeners.forEach(l => l(this.currentUserCache));
  }
}

export const auth = new MockAuth();

export const where = (field: string, op: string, value: any) => ({ type: 'where', field, op, value });
export const orderBy = (field: string, direction?: string) => ({ type: 'orderBy', field, direction });
export const limit = (n: number) => ({ type: 'limit', n });
export const serverTimestamp = () => Date.now();

// Mock Firestore
class MockDb {
  private data: Record<string, any> = {};
  private listeners: Record<string, (() => void)[]> = {};

  constructor() {
    const saved = localStorage.getItem('constructhub_db');
    if (saved) {
      this.data = JSON.parse(saved);
    } else {
      this.seed();
    }
  }

  private seed() {
    const workers = [
      {
        id: 'worker_1',
        name: 'Arslan Ahmed',
        email: 'arslan@example.com',
        role: 'worker',
        skills: ['Master Mason', 'Renovation'],
        hourlyRate: 55,
        rating: 4.9,
        reviewCount: 124,
        isOnline: true,
        photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
        updatedAt: Date.now()
      },
      {
        id: 'worker_2',
        name: 'Sara Khan',
        email: 'sara@example.com',
        role: 'worker',
        skills: ['Electrical Engineer', 'Wiring'],
        hourlyRate: 65,
        rating: 5.0,
        reviewCount: 89,
        isOnline: true,
        photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
        updatedAt: Date.now()
      },
      {
        id: 'worker_3',
        name: 'M. Ali',
        email: 'ali@example.com',
        role: 'worker',
        skills: ['Plumbing Specialist', 'Gas Fitting'],
        hourlyRate: 45,
        rating: 4.7,
        reviewCount: 56,
        isOnline: false,
        photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop',
        updatedAt: Date.now()
      }
    ];

    workers.forEach(w => {
      this.data[`users/${w.id}`] = w;
    });
    this.persist();
  }

  private persist() {
    localStorage.setItem('constructhub_db', JSON.stringify(this.data));
  }

  private getPath(pathOrCol: any, id?: string, ...rest: string[]): string {
    if (typeof pathOrCol === 'string') {
      const parts = [pathOrCol, id, ...rest].filter(Boolean);
      return parts.join('/');
    }
    return pathOrCol.path;
  }

  doc(col: string, id: string, ...rest: string[]) {
    const path = this.getPath(col, id, ...rest);
    return { collection: col, id, path, type: 'doc' as const };
  }

  collection(path: string, ...rest: string[]) {
    const fullPath = this.getPath(path, ...rest);
    return { path: fullPath, type: 'collection' as const };
  }

  query(collectionRef: { path: string }, ...constraints: any[]) {
    return { ...collectionRef, constraints, type: 'query' as const };
  }

  onSnapshot(ref: any, callback: (snapshot: any) => void) {
    const isQueryOrCollection = ref.type === 'query' || ref.type === 'collection';
    const path = ref.path || `${ref.collection}/${ref.id}`;
    
    const listener = () => {
      if (isQueryOrCollection) {
        const results = Object.keys(this.data)
          .filter(key => key.startsWith(path + '/'))
          .map(key => ({ ...this.data[key], id: key.split('/')[1] }));
        
        let filtered = results;
        if (ref.constraints) {
          ref.constraints.forEach((c: any) => {
            if (c.type === 'where') {
              filtered = filtered.filter(item => {
                if (c.op === '==') return item[c.field] === c.value;
                if (c.op === 'array-contains') return Array.isArray(item[c.field]) && item[c.field].includes(c.value);
                return true;
              });
            }
          });
        }

        callback({
          docs: filtered.map(d => ({
            data: () => d,
            id: d.id,
            exists: () => true
          }))
        });
      } else {
        const docData = this.data[path];
        callback({
          exists: () => !!docData,
          data: () => docData,
          id: ref.id
        });
      }
    };

    if (!this.listeners[path]) this.listeners[path] = [];
    this.listeners[path].push(listener);

    listener(); // Initial call
    return () => {
      this.listeners[path] = this.listeners[path].filter(l => l !== listener);
    };
  }

  async setDoc(docRef: any, data: any) {
    const path = docRef.path;
    this.data[path] = { ...this.data[path], ...data };
    this.persist();
    this.notify(path);
    const collectionPath = path.split('/')[0];
    this.notify(collectionPath);
  }

  async addDoc(collectionRef: { path: string }, data: any) {
    const id = Math.random().toString(36).substr(2, 9);
    const path = `${collectionRef.path}/${id}`;
    this.data[path] = { ...data, id };
    this.persist();
    this.notify(path);
    this.notify(collectionRef.path);
    return { id };
  }

  async getDocs(queryRef: any) {
    return new Promise<any>((resolve) => {
       const unsubscribe = this.onSnapshot(queryRef, (snapshot) => {
         unsubscribe();
         resolve(snapshot);
       });
    });
  }

  async getDoc(docRef: any) {
     return new Promise<any>((resolve) => {
       const unsubscribe = this.onSnapshot(docRef, (snapshot) => {
         unsubscribe();
         resolve(snapshot);
       });
    });
  }

  private notify(path: string) {
    if (this.listeners[path]) {
      this.listeners[path].forEach(l => l());
    }
  }
}

export const db = new MockDb();

// Proxy exports to match Firebase SDK usage
export const collection = (path: string, ...rest: string[]) => db.collection(path, ...rest);
export const doc = (pathOrDb: any, pathOrId?: string, ...rest: string[]) => {
  if (typeof pathOrDb === 'string' && pathOrId) return db.doc(pathOrDb, pathOrId, ...rest);
  if (pathOrId) return db.doc(pathOrId, rest[0] || '', ...rest.slice(1)); // simplified
  return db.doc(pathOrDb.collection || '', pathOrDb.id || '');
};
export const query = (ref: any, ...constraints: any[]) => db.query(ref, ...constraints);
export const onSnapshot = (ref: any, callback: any, errorCallback?: any) => db.onSnapshot(ref, callback);
export const getDocs = (ref: any) => db.getDocs(ref);
export const getDoc = (ref: any) => db.getDoc(ref);
export const setDoc = (ref: any, data: any) => db.setDoc(ref, data);
export const addDoc = (ref: any, data: any) => db.addDoc(ref, data);

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  console.error(`Mock DB Error [${operationType}] at ${path}:`, error);
}

export async function testConnection() {
  console.log("Mock connection active");
}

/**
 * TEMPORARY browser database (IndexedDB) used while the app is frontend-only. Holds records
 * that are too large or too numerous for localStorage, such as properties and their photos.
 * Feature API modules are the only callers; they switch to the backend later.
 */

const DB_NAME = 'property-desk';
const DB_VERSION = 1;

export type StoreName = 'properties' | 'propertyImages' | 'meta';

let databasePromise: Promise<IDBDatabase> | null = null;

const openDatabase = (): Promise<IDBDatabase> => {
  databasePromise ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('properties')) {
        db.createObjectStore('properties', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('propertyImages')) {
        db.createObjectStore('propertyImages', { keyPath: 'id' }).createIndex(
          'propertyId',
          'propertyId',
        );
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
    };
    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      databasePromise = null;
      reject(request.error ?? new Error('The local database could not be opened.'));
    };
  });
  return databasePromise;
};

const toPromise = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      reject(request.error ?? new Error('A local database request failed.'));
    };
  });

export const localDb = {
  getAll: async <T>(store: StoreName): Promise<T[]> => {
    const db = await openDatabase();
    return toPromise(db.transaction(store).objectStore(store).getAll() as IDBRequest<T[]>);
  },

  get: async <T>(store: StoreName, key: string): Promise<T | undefined> => {
    const db = await openDatabase();
    return toPromise(
      db.transaction(store).objectStore(store).get(key) as IDBRequest<T | undefined>,
    );
  },

  getAllByIndex: async <T>(store: StoreName, index: string, value: string): Promise<T[]> => {
    const db = await openDatabase();
    return toPromise(
      db.transaction(store).objectStore(store).index(index).getAll(value) as IDBRequest<T[]>,
    );
  },

  /**
   * Runs writes across one or more stores atomically: either every change commits or none
   * does. Resolves once the transaction has committed.
   */
  write: async (stores: StoreName[], work: (transaction: IDBTransaction) => void) => {
    const db = await openDatabase();
    return new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(stores, 'readwrite');
      transaction.oncomplete = () => {
        resolve();
      };
      transaction.onerror = () => {
        reject(transaction.error ?? new Error('Saving to the local database failed.'));
      };
      transaction.onabort = () => {
        reject(transaction.error ?? new Error('Saving to the local database was cancelled.'));
      };
      work(transaction);
    });
  },
};

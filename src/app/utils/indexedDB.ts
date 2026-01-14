const DB_NAME = 'nps_app_db';
const STORE_NAME = 'conversations';
const DB_VERSION = 1;

export const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => reject('IndexedDB error: ' + (event.target as IDBOpenDBRequest).error);

    request.onsuccess = (event) => resolve((event.target as IDBOpenDBRequest).result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
};

export const getSavedMessages = async <T>(): Promise<T | null> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get('saved_messages');

      request.onerror = () => reject('Error fetching messages');
      request.onsuccess = () => resolve(request.result as T);
    });
  } catch (error) {
    console.error('Failed to get saved messages from IndexedDB', error);
    return null;
  }
};

export const setSavedMessages = async <T>(messages: T): Promise<boolean> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(messages, 'saved_messages');

      request.onerror = () => {
        console.error('Error saving messages to IndexedDB');
        resolve(false);
      };
      request.onsuccess = () => resolve(true);
    });
  } catch (error) {
    console.error('Failed to save messages to IndexedDB', error);
    return false;
  }
};

const DB_NAME = 'open-movie-maker-studio'
const DB_VERSION = 2

export type StoreName = 'projects' | 'scenes' | 'shots' | 'assets' | 'renderSettings' | 'cutManifests'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'))
    request.onsuccess = () => resolve(request.result)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('projects')) {
        db.createObjectStore('projects', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('scenes')) {
        const scenes = db.createObjectStore('scenes', { keyPath: 'id' })
        scenes.createIndex('byProject', 'projectId', { unique: false })
      }
      if (!db.objectStoreNames.contains('shots')) {
        const shots = db.createObjectStore('shots', { keyPath: 'id' })
        shots.createIndex('byProject', 'projectId', { unique: false })
        shots.createIndex('byScene', 'sceneId', { unique: false })
      }
      if (!db.objectStoreNames.contains('assets')) {
        const assets = db.createObjectStore('assets', { keyPath: 'id' })
        assets.createIndex('byProject', 'projectId', { unique: false })
      }
      if (!db.objectStoreNames.contains('renderSettings')) {
        db.createObjectStore('renderSettings', { keyPath: 'projectId' })
      }
      if (!db.objectStoreNames.contains('cutManifests')) {
        db.createObjectStore('cutManifests', { keyPath: 'projectId' })
      }
    }
  })
}

export async function putRecord<T>(store: StoreName, value: T): Promise<void> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite')
    tx.oncomplete = () => {
      db.close()
      resolve()
    }
    tx.onerror = () => {
      db.close()
      reject(tx.error ?? new Error('IndexedDB write failed'))
    }
    tx.objectStore(store).put(value)
  })
}

export async function deleteRecord(store: StoreName, key: IDBValidKey): Promise<void> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite')
    tx.oncomplete = () => {
      db.close()
      resolve()
    }
    tx.onerror = () => {
      db.close()
      reject(tx.error ?? new Error('IndexedDB delete failed'))
    }
    tx.objectStore(store).delete(key)
  })
}

export async function getAllFromStore<T>(store: StoreName): Promise<T[]> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly')
    const req = tx.objectStore(store).getAll()
    req.onsuccess = () => {
      db.close()
      resolve(req.result as T[])
    }
    req.onerror = () => {
      db.close()
      reject(req.error ?? new Error('IndexedDB read failed'))
    }
  })
}

export async function getByIndex<T>(
  store: 'scenes' | 'shots' | 'assets',
  indexName: string,
  key: IDBValidKey,
): Promise<T[]> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly')
    const idx = tx.objectStore(store).index(indexName)
    const req = idx.getAll(key)
    req.onsuccess = () => {
      db.close()
      resolve(req.result as T[])
    }
    req.onerror = () => {
      db.close()
      reject(req.error ?? new Error('IndexedDB index read failed'))
    }
  })
}

export async function getRecord<T>(store: StoreName, key: IDBValidKey): Promise<T | undefined> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly')
    const req = tx.objectStore(store).get(key)
    req.onsuccess = () => {
      db.close()
      resolve(req.result as T | undefined)
    }
    req.onerror = () => {
      db.close()
      reject(req.error ?? new Error('IndexedDB get failed'))
    }
  })
}
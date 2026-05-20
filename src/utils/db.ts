import { Task, TaskStatus } from '../types';

const DB_NAME = 'SecureLocalKanbanDB';
const DB_VERSION = 1;

export function initDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(new Error('Failed to open database. Check browser permissions.'));
    };

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      // Tasks Store
      if (!db.objectStoreNames.contains('tasks')) {
        db.createObjectStore('tasks', { keyPath: 'id' });
      }

      // Settings Store
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
    };
  });
}

// Low-level read from Settings store
export async function getSetting<T>(key: string): Promise<T | null> {
  const db = await initDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('settings', 'readonly');
    const store = transaction.objectStore('settings');
    const request = store.get(key);

    request.onsuccess = () => {
      if (request.result) {
        resolve(request.result.value as T);
      } else {
        resolve(null);
      }
    };

    request.onerror = () => {
      reject(new Error(`Failed to read setting: ${key}`));
    };
  });
}

// Low-level write to Settings store
export async function setSetting<T>(key: string, value: T): Promise<void> {
  const db = await initDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('settings', 'readwrite');
    const store = transaction.objectStore('settings');
    const request = store.put({ key, value });

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(new Error(`Failed to write setting: ${key}`));
    };
  });
}

// --- PASSWORD UTILITIES (SHA-256 with Web Crypto API) ---

// Generate a random salt
export function generateSalt(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

// Securely hash password using SHA-256 + salt
export async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + salt);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Initialize password if not set
export async function isPasswordSet(): Promise<boolean> {
  const hash = await getSetting<string>('passwordHash');
  return hash !== null;
}

export async function setBoardPassword(password: string): Promise<void> {
  const salt = generateSalt();
  const hash = await hashPassword(password, salt);
  await setSetting<string>('passwordSalt', salt);
  await setSetting<string>('passwordHash', hash);
}

export async function verifyPassword(password: string): Promise<boolean> {
  const storedHash = await getSetting<string>('passwordHash');
  const storedSalt = await getSetting<string>('passwordSalt');
  
  if (!storedHash || !storedSalt) {
    return false;
  }
  
  const computedHash = await hashPassword(password, storedSalt);
  return computedHash === storedHash;
}

// --- TASK CRUD OPERATIONS ---

export async function getAllTasks(): Promise<Task[]> {
  const db = await initDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('tasks', 'readonly');
    const store = transaction.objectStore('tasks');
    const request = store.getAll();

    request.onsuccess = () => {
      // Sort tasks by custom criteria or created date for deterministic loaded UI
      const tasks = request.result as Task[];
      tasks.sort((a, b) => b.createdAt - a.createdAt);
      resolve(tasks);
    };

    request.onerror = () => {
      reject(new Error('Failed to fetch tasks from IndexedDB.'));
    };
  });
}

export async function saveTask(task: Task): Promise<void> {
  const db = await initDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('tasks', 'readwrite');
    const store = transaction.objectStore('tasks');
    const request = store.put(task);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(new Error('Failed to save task. Storage might be full.'));
    };
  });
}

export async function deleteTask(id: string): Promise<void> {
  const db = await initDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('tasks', 'readwrite');
    const store = transaction.objectStore('tasks');
    const request = store.delete(id);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(new Error('Failed to delete task.'));
    };
  });
}

// Wipe all tasks from the board while keeping password settings
export async function clearAllTasks(): Promise<void> {
  const db = await initDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('tasks', 'readwrite');
    const store = transaction.objectStore('tasks');
    const request = store.clear();

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(new Error('Failed to clear board tasks.'));
    };
  });
}

// Complete Factory Reset: deletes db, resets everything including password
export async function factoryResetDatabase(): Promise<void> {
  const db = await initDb();
  db.close();
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DB_NAME);
    request.onsuccess = () => {
      resolve();
    };
    request.onerror = () => {
      reject(new Error('Failed to complete factory reset. Close other tabs of this app.'));
    };
  });
}

// Export database storage safely as a JSON object string
export async function exportDatabaseToJson(): Promise<string> {
  const tasks = await getAllTasks();
  const boardName = await getSetting<string>('boardName') || 'Secure Business Kanban';
  const dataToExport = {
    version: DB_VERSION,
    boardName,
    exportedAt: Date.now(),
    tasks,
  };
  return JSON.stringify(dataToExport);
}

// Import external JSON safely
export async function importDatabaseFromJson(jsonContent: string): Promise<void> {
  try {
    const parsed = JSON.parse(jsonContent);
    if (!parsed || !Array.isArray(parsed.tasks)) {
      throw new Error('Invalid file structure. Make sure "tasks" is an array.');
    }

    // Save board name if present
    if (parsed.boardName) {
      await setSetting<string>('boardName', parsed.boardName);
    }

    // Merge or overwrite tasks
    for (const rawTask of parsed.tasks) {
      if (!rawTask.id || !rawTask.title || !rawTask.status) {
        continue; // Skip malformed rows
      }
      
      const validatedTask: Task = {
        id: String(rawTask.id),
        title: String(rawTask.title),
        description: String(rawTask.description || ''),
        assignee: String(rawTask.assignee || 'Unassigned'),
        status: (['backlog', 'in_progress', 'review', 'done'].includes(rawTask.status) ? rawTask.status : 'backlog') as TaskStatus,
        priority: (['low', 'medium', 'high'].includes(rawTask.priority) ? rawTask.priority : 'medium'),
        dueDate: String(rawTask.dueDate || ''),
        createdAt: Number(rawTask.createdAt || Date.now()),
        updatedAt: Number(rawTask.updatedAt || Date.now()),
        attachments: Array.isArray(rawTask.attachments) ? rawTask.attachments : [],
      };
      
      await saveTask(validatedTask);
    }
  } catch (err: any) {
    throw new Error(`Import failed: ${err.message || 'Malformed JSON content.'}`);
  }
}

// Storage estimate reporting
export interface StorageEstimateInfo {
  used: number; // in bytes
  quota: number; // in bytes
  percent: number;
}

export async function getStorageEstimate(): Promise<StorageEstimateInfo | null> {
  if (navigator.storage && navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      const used = estimate.usage || 0;
      const quota = estimate.quota || 1;
      return {
        used,
        quota,
        percent: Math.round((used / quota) * 100),
      };
    } catch {
      return null;
    }
  }
  return null;
}

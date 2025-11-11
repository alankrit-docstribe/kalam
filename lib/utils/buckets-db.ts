// Lightweight IndexedDB helper for caching workflow buckets
// Stores a single key 'workflow_buckets' with the fetched array and timestamp

export type WorkflowBucket = {
  id: string;
  workflow_type: "OPD" | "IPD" | "CANCER" | "opd" | "ipd" | "cancer_workflow";
  name: string;
  bucket_code?: string;
  bucket_name?: string;
  display_order?: number;
  config?: Record<string, unknown>;
  is_visible?: boolean;
  is_active?: boolean;
};

type KVRecord<T> = { key: string; value: T; savedAt: number };

const DB_NAME = "kalaam-cache";
const DB_VERSION = 1;
const STORE = "kv";
const KEY = "workflow_buckets";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      return reject(new Error("IndexedDB not available"));
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Failed to open DB"));
  });
}

export async function getBucketsFromDB(): Promise<WorkflowBucket[] | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const store = tx.objectStore(STORE);
      const getReq = store.get(KEY);
      getReq.onsuccess = () => {
        const rec = getReq.result as KVRecord<WorkflowBucket[]> | undefined;
        resolve(rec?.value ?? null);
      };
      getReq.onerror = () =>
        reject(getReq.error || new Error("Failed to read buckets"));
    });
  } catch (e) {
    console.warn("Buckets DB read failed:", e);
    return null;
  }
}

export async function saveBucketsToDB(
  buckets: WorkflowBucket[]
): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      const putReq = store.put({
        key: KEY,
        value: buckets,
        savedAt: Date.now(),
      } as KVRecord<WorkflowBucket[]>);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () =>
        reject(putReq.error || new Error("Failed to write buckets"));
    });
  } catch (e) {
    console.warn("Buckets DB write failed:", e);
  }
}

/**
 * Clears workflow buckets from IndexedDB cache
 * This should be called on logout to ensure fresh data on next login
 */
export async function clearBucketsFromDB(): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      const deleteReq = store.delete(KEY);
      deleteReq.onsuccess = () => {
        // console.log("Buckets cleared from IndexedDB");
        resolve();
      };
      deleteReq.onerror = () =>
        reject(deleteReq.error || new Error("Failed to clear buckets"));
    });
  } catch (e) {
    console.warn("Buckets DB clear failed:", e);
  }
}

/**
 * Refreshes workflow buckets from the API and updates IndexedDB cache
 * This should be called on every login to ensure fresh data
 */
export async function refreshBucketsFromAPI(): Promise<WorkflowBucket[] | null> {
  try {
    // Use fetch directly to avoid circular dependencies with apiClient
    const response = await fetch("/api/workflow/buckets", {
      headers: { accept: "application/json" },
      credentials: "include",
    });

    if (!response.ok) {
      console.warn("Failed to fetch buckets from API:", response.statusText);
      return null;
    }

    const buckets = await response.json() as WorkflowBucket[];

    // Save to IndexedDB for offline access
    await saveBucketsToDB(buckets);

    // console.log("Buckets refreshed from API and saved to IndexedDB");
    return buckets;
  } catch (error) {
    console.warn("Failed to refresh buckets from API:", error);
    return null;
  }
}

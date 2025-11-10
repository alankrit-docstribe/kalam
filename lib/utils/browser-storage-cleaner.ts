/**
 * Clears browser storage, caches, and client-accessible cookies.
 * Should only run on the client (logout path, etc.).
 */
export async function clearBrowserFootprint(): Promise<void> {
  if (typeof window === "undefined") {
    return;
  }

  clearLocalAndSessionStorage();
  clearDocumentCookies();

  const asyncTasks: Promise<unknown>[] = [];

  if ("caches" in window) {
    asyncTasks.push(clearCacheStorage());
  }

  await Promise.allSettled(asyncTasks);
}

function clearLocalAndSessionStorage() {
  try {
    window.localStorage.clear();
  } catch (error) {
    console.warn("Failed to clear localStorage:", error);
  }

  try {
    window.sessionStorage.clear();
  } catch (error) {
    console.warn("Failed to clear sessionStorage:", error);
  }
}

function clearDocumentCookies() {
  if (typeof document === "undefined") {
    return;
  }

  try {
    const cookies = document.cookie?.split(";") ?? [];
    cookies
      .map((cookie) => cookie.split("=")[0]?.trim())
      .filter(Boolean)
      .forEach((name) => {
        document.cookie = `${name}=; expires=${new Date(0).toUTCString()}; path=/`;
      });
  } catch (error) {
    console.warn("Failed to clear client-accessible cookies:", error);
  }
}

async function clearCacheStorage() {
  try {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)));
  } catch (error) {
    console.warn("Failed to clear Cache Storage:", error);
  }
}

import type { AppConfig, Workflow } from "@/lib/types/auth.types";

const CACHE_KEY = "app_config";
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export const workflowCache = {
  /**
   * Get cached workflows and config
   */
  get(): AppConfig | null {
    if (typeof window === "undefined") return null;

    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (!cached) return null;

      const config: AppConfig = JSON.parse(cached);

      // Check if cache is expired
      if (Date.now() - config.cachedAt > CACHE_DURATION) {
        this.clear();
        return null;
      }

      return config;
    } catch (error) {
      console.error("Error reading workflow cache:", error);
      return null;
    }
  },

  /**
   * Set workflows and config in cache
   */
  set(config: Omit<AppConfig, "cachedAt">): void {
    if (typeof window === "undefined") return;

    try {
      const cacheData: AppConfig = {
        ...config,
        cachedAt: Date.now(),
      };

      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
    } catch (error) {
      console.error("Error setting workflow cache:", error);
    }
  },

  /**
   * Clear the cache
   */
  clear(): void {
    if (typeof window === "undefined") return;

    try {
      localStorage.removeItem(CACHE_KEY);
    } catch (error) {
      console.error("Error clearing workflow cache:", error);
    }
  },

  /**
   * Get only workflows from cache
   */
  getWorkflows(): Workflow[] | null {
    const config = this.get();
    return config?.workflows || null;
  },

  /**
   * Check if cache is valid
   */
  isValid(): boolean {
    const config = this.get();
    if (!config) return false;

    return Date.now() - config.cachedAt < CACHE_DURATION;
  },

  /**
   * Get cache age in hours
   */
  getCacheAge(): number | null {
    const config = this.get();
    if (!config) return null;

    const ageInMs = Date.now() - config.cachedAt;
    return ageInMs / (60 * 60 * 1000); // Convert to hours
  },
};

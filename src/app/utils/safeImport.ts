/**
 * Safe import utility for handling module loading errors
 * Prevents React reconciler conflicts with Three.js libraries
 */

export async function safeImport<T>(
  importFn: () => Promise<T>,
  fallback?: T
): Promise<T | null> {
  try {
    return await importFn();
  } catch (error) {
    console.error('Safe import failed:', error);
    return fallback || null;
  }
}

/**
 * Checks if the environment supports Three.js / WebGL rendering
 */
export function canLoadThreeJS(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (!('requestAnimationFrame' in window)) return false;
    // Basic WebGL check
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!gl;
  } catch {
    return false;
  }
}

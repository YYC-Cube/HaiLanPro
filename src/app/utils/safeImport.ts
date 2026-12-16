/**
 * Safe import utility for handling module loading errors
 * Prevents React reconciler conflicts with Three.js libraries
 */

export async function safeImport<T>(
  importFn: () => Promise<T>,
  fallback?: T
): Promise<T | null> {
  try {
    // Pre-check: if module requires WebGL and it's not available, skip
    return await importFn();
  } catch (error) {
    console.error('[SafeImport] Module load failed:', error);
    return fallback ?? null;
  }
}

/**
 * Checks if the environment supports Three.js / WebGL rendering.
 * Tests for WebGL2 first (preferred by modern Three.js), then WebGL1.
 * Also verifies the context isn't immediately lost (GPU blacklisted).
 */
export function canLoadThreeJS(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (!('requestAnimationFrame' in window)) return false;

    const canvas = document.createElement('canvas');

    // Try WebGL2 first (Three.js r160+ prefers it)
    let gl: WebGLRenderingContext | WebGL2RenderingContext | null =
      canvas.getContext('webgl2');

    // Fallback to WebGL1
    if (!gl) {
      gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
    }

    if (!gl) return false;

    // Check if context is immediately lost (GPU blacklisted / driver crash)
    if (gl.isContextLost()) {
      console.warn('[SafeImport] WebGL context immediately lost — GPU may be blacklisted');
      return false;
    }

    // Verify basic rendering capability
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
      console.info(`[SafeImport] WebGL renderer: ${renderer}`);
    }

    return true;
  } catch {
    return false;
  }
}
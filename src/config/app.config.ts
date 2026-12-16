// HaiLan - Global Application Configuration
// Manages Supabase connection, environment variables, and feature flags
import { projectId, publicAnonKey } from '../../utils/supabase/info';

// Safe hostname getter (avoids crash if window is undefined)
const getHostname = () => {
  try {
    return typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  } catch {
    return 'localhost';
  }
};

export const AppConfig = {
  // --- Backend Connection ---
  api: {
    // Supabase Edge Function URL
    baseUrl: `https://${projectId}.supabase.co/functions/v1/make-server`,

    // Supabase Anon Key
    anonKey: publicAnonKey,

    // Timeout (ms)
    timeout: 15000,

    // Enable real API connection
    // true: attempt backend connection
    // false: use frontend mock data (demo / offline mode)
    useRealBackend: true,
  },

  // --- Security ---
  security: {
    webAuthn: {
      rpName: "HaiLan Private Health",
      get rpId() { return getHostname(); },
      timeout: 60000,
    },
    // Auto-lock timeout (seconds)
    autoLockTimeout: 300,
  },

  // --- Privacy ---
  privacy: {
    storagePrefix: "hailan_secure_",
    defaultRetentionDays: 30,
  },

  // --- Version ---
  version: "1.2.0-beta",
};

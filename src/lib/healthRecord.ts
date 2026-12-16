/**
 * Health Record Types & Offline Cache Service
 * 
 * Provides shared type definitions and Cache API integration for offline access.
 * The actual encryption and persistence logic lives in:
 *   - /src/lib/crypto.ts (AES-256-GCM encryption)
 *   - /src/services/medicalVault.service.ts (Supabase + localStorage persistence)
 */

// ─── Legacy Interface (kept for backward compatibility) ────────────────────────

export interface HealthRecord {
  id: string;
  title: string;
  date: string;
  type: string;
  content?: string;
  securityLevel: "High" | "Maximum";
  isEncrypted: boolean;
  /** SHA-256 fingerprint for integrity verification */
  hash?: string;
  createdAt?: string;
}

// ─── Offline Caching ───────────────────────────────────────────────────────────

const CACHE_NAME = 'hailan-health-records-v2';

export const HealthRecordService = {
  /**
   * Prefetch health records and store them in the Cache API for offline access.
   * Note: only metadata is cached; encrypted payloads are never written to Cache API.
   */
  async prefetchRecords(records: HealthRecord[]) {
    if (!('caches' in window)) return;

    try {
      const cache = await caches.open(CACHE_NAME);
      
      for (const record of records) {
        const url = `/api/health-records/${record.id}`;
        // Cache only non-sensitive metadata for offline list display
        const metadataResponse = new Response(JSON.stringify({
          id: record.id,
          title: record.title,
          date: record.date,
          type: record.type,
          securityLevel: record.securityLevel,
          isEncrypted: true,
          // content is explicitly omitted — never cached unencrypted
          timestamp: Date.now(),
        }), {
          headers: { 'Content-Type': 'application/json' },
        });
        
        await cache.put(url, metadataResponse);
      }
      
      console.log(`[HealthRecord] Prefetched ${records.length} metadata entries to offline cache.`);
    } catch (error) {
      console.error('[HealthRecord] Prefetch failed:', error);
    }
  },

  /**
   * Retrieve a record's metadata from cache (content must be decrypted separately).
   */
  async getRecord(id: string): Promise<HealthRecord | null> {
    const url = `/api/health-records/${id}`;
    
    if ('caches' in window) {
      const cache = await caches.open(CACHE_NAME);
      const cachedResponse = await cache.match(url);
      if (cachedResponse) {
        console.log(`[HealthRecord] Serving ${id} metadata from offline cache.`);
        return await cachedResponse.json();
      }
    }
    
    return null;
  },
};

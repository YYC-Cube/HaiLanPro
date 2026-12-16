/**
 * Medical Vault Service
 * 
 * Manages encrypted medical records with Supabase persistence + localStorage fallback.
 * 
 * Supabase Table Schema (run this SQL in your Supabase SQL Editor):
 * ───────────────────────────────────────────────────────────────────
 * CREATE TABLE IF NOT EXISTS medical_records (
 *   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *   user_id TEXT NOT NULL DEFAULT 'anonymous',
 *   encrypted_payload TEXT NOT NULL,
 *   iv TEXT NOT NULL,
 *   salt TEXT NOT NULL,
 *   record_type TEXT NOT NULL DEFAULT 'Lab Result',
 *   security_level TEXT NOT NULL DEFAULT 'High',
 *   created_at TIMESTAMPTZ DEFAULT NOW(),
 *   updated_at TIMESTAMPTZ DEFAULT NOW()
 * );
 * 
 * -- Enable RLS
 * ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
 * 
 * -- Allow anonymous read/write for demo (tighten for production)
 * CREATE POLICY "Allow all for demo" ON medical_records
 *   FOR ALL USING (true) WITH CHECK (true);
 * ───────────────────────────────────────────────────────────────────
 */

import { supabase } from '@/lib/supabase';
import {
  encryptWithKey,
  decryptWithKey,
  deriveKey,
  generateSalt,
  sha256Hex,
  type EncryptedPayload,
} from '@/lib/crypto';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface MedicalRecordPlaintext {
  title: string;
  date: string;
  type: string;
  securityLevel: 'High' | 'Maximum';
  content: string;
}

export interface DecryptedVaultRecord {
  id: string;
  title: string;
  date: string;
  type: string;
  securityLevel: 'High' | 'Maximum';
  content: string;
  isEncrypted: boolean;
  hash: string;
  createdAt: string;
}

interface SupabaseRow {
  id: string;
  user_id: string;
  encrypted_payload: string;
  iv: string;
  salt: string;
  record_type: string;
  security_level: string;
  created_at: string;
  updated_at: string;
}

// ─── Local Storage Fallback Keys ───────────────────────────────────────────────

const LS_KEY_RECORDS = 'hailan_vault_records';
const LS_KEY_SALT = 'hailan_vault_salt';
const LS_KEY_VERIFY = 'hailan_vault_verify_payload';
const LS_KEY_MIGRATION_ATTEMPTED = 'hailan_vault_migration_attempted';

// ─── Passphrase Verification Sentinel ──────────────────────────────────────────
// We store a known-plaintext encrypted with the passphrase so we can verify
// the passphrase on subsequent unlocks without storing it.

const VERIFICATION_PLAINTEXT = 'HAILAN_VAULT_OK';

// ─── Service ───────────────────────────────────────────────────────────────────

export const MedicalVaultService = {
  /**
   * Attempt to run the Supabase migration via edge function.
   * Idempotent — only runs once per session unless forced.
   */
  async ensureMigration(): Promise<{ migrated: boolean; message: string }> {
    // Skip if already attempted this session
    if (localStorage.getItem(LS_KEY_MIGRATION_ATTEMPTED)) {
      return { migrated: true, message: 'Migration already attempted this session' };
    }

    try {
      // First check if the table already exists by trying a simple select
      const { error: checkError } = await supabase
        .from('medical_records')
        .select('id')
        .limit(1);

      if (!checkError) {
        localStorage.setItem(LS_KEY_MIGRATION_ATTEMPTED, 'true');
        return { migrated: true, message: 'Table already exists' };
      }

      // Table doesn't exist — try the edge function migration
      console.info('[MedicalVault] Table not found, attempting auto-migration...');
      const projectUrl = supabase['supabaseUrl'] || `https://zihumpfgqedzassbwkzm.supabase.co`;
      const response = await fetch(`${projectUrl}/functions/v1/make-server/db/migrate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const result = await response.json();

      localStorage.setItem(LS_KEY_MIGRATION_ATTEMPTED, 'true');

      if (result.success) {
        console.info('[MedicalVault] Auto-migration successful:', result.message);
        return { migrated: true, message: result.message };
      } else {
        console.warn('[MedicalVault] Auto-migration failed:', result.error);
        if (result.sql) {
          console.info('[MedicalVault] Run this SQL manually in the Supabase SQL Editor:\n', result.sql);
        }
        return { migrated: false, message: result.error || 'Migration failed' };
      }
    } catch (e) {
      localStorage.setItem(LS_KEY_MIGRATION_ATTEMPTED, 'true');
      console.warn('[MedicalVault] Migration attempt failed (will use localStorage fallback):', e);
      return { migrated: false, message: 'Migration network error' };
    }
  },

  /**
   * Check whether the vault has been initialized (i.e., a passphrase has been set).
   */
  isVaultInitialized(): boolean {
    return !!localStorage.getItem(LS_KEY_VERIFY);
  },

  /**
   * Initialize the vault with a new passphrase. Creates a verification sentinel.
   * Returns the derived CryptoKey and the vault salt.
   */
  async initializeVault(passphrase: string): Promise<{ key: CryptoKey; salt: Uint8Array }> {
    const salt = generateSalt();
    const key = await deriveKey(passphrase, salt);

    // Create sentinel payload
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoder = new TextEncoder();
    const cipherBuffer = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoder.encode(VERIFICATION_PLAINTEXT)
    );

    const sentinel: EncryptedPayload = {
      ciphertext: arrayBufferToBase64(cipherBuffer),
      iv: arrayBufferToBase64(iv.buffer),
      salt: arrayBufferToBase64(salt.buffer),
    };

    localStorage.setItem(LS_KEY_VERIFY, JSON.stringify(sentinel));
    localStorage.setItem(LS_KEY_SALT, arrayBufferToBase64(salt.buffer));

    // Also seed initial demo records if vault is empty
    await this._seedInitialRecords(key, salt);

    return { key, salt };
  },

  /**
   * Unlock an existing vault by verifying the passphrase against the sentinel.
   * Returns the derived CryptoKey + salt if correct, or throws on wrong passphrase.
   */
  async unlockVault(passphrase: string): Promise<{ key: CryptoKey; salt: Uint8Array }> {
    const sentinelJson = localStorage.getItem(LS_KEY_VERIFY);
    if (!sentinelJson) {
      throw new Error('Vault not initialized');
    }

    const sentinel: EncryptedPayload = JSON.parse(sentinelJson);
    const salt = new Uint8Array(base64ToArrayBuffer(sentinel.salt));
    const key = await deriveKey(passphrase, salt);

    // Try to decrypt the sentinel
    try {
      const iv = new Uint8Array(base64ToArrayBuffer(sentinel.iv));
      const cipherBuffer = base64ToArrayBuffer(sentinel.ciphertext);
      const plainBuffer = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        cipherBuffer
      );
      const text = new TextDecoder().decode(plainBuffer);
      if (text !== VERIFICATION_PLAINTEXT) {
        throw new Error('Verification mismatch');
      }
    } catch {
      throw new Error('WRONG_PASSPHRASE');
    }

    return { key, salt };
  },

  /**
   * Fetch all records, decrypt them, and return as plaintext.
   * Tries Supabase first, falls back to localStorage.
   */
  async fetchAllRecords(
    key: CryptoKey,
    salt: Uint8Array
  ): Promise<DecryptedVaultRecord[]> {
    // Try Supabase first
    try {
      const { data, error } = await supabase
        .from('medical_records')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return await this._decryptRows(data as SupabaseRow[], key);
      }
    } catch (e) {
      console.warn('[MedicalVault] Supabase fetch failed, using localStorage fallback:', e);
    }

    // Fallback: localStorage
    return this._fetchFromLocalStorage(key);
  },

  /**
   * Add a new encrypted record. Persists to Supabase and localStorage.
   */
  async addRecord(
    record: MedicalRecordPlaintext,
    key: CryptoKey,
    salt: Uint8Array
  ): Promise<DecryptedVaultRecord> {
    const plaintext = JSON.stringify(record);
    const encrypted = await encryptWithKey(plaintext, key, salt);
    const hash = await sha256Hex(plaintext);
    const id = crypto.randomUUID ? crypto.randomUUID() : `rec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date().toISOString();

    // Try Supabase
    try {
      const { error } = await supabase.from('medical_records').insert({
        id,
        user_id: 'anonymous',
        encrypted_payload: encrypted.ciphertext,
        iv: encrypted.iv,
        salt: encrypted.salt,
        record_type: record.type,
        security_level: record.securityLevel,
        created_at: now,
        updated_at: now,
      });
      if (error) throw error;
    } catch (e) {
      console.warn('[MedicalVault] Supabase insert failed, using localStorage only:', e);
    }

    // Always store in localStorage as backup
    this._addToLocalStorage({
      id,
      encrypted_payload: encrypted.ciphertext,
      iv: encrypted.iv,
      salt: encrypted.salt,
      record_type: record.type,
      security_level: record.securityLevel,
      created_at: now,
    });

    return {
      id,
      title: record.title,
      date: record.date,
      type: record.type,
      securityLevel: record.securityLevel,
      content: record.content,
      isEncrypted: true,
      hash: `${hash.slice(0, 8)}...${hash.slice(-4)}`,
      createdAt: now,
    };
  },

  /**
   * Delete a record from both Supabase and localStorage.
   */
  async deleteRecord(id: string): Promise<void> {
    try {
      await supabase.from('medical_records').delete().eq('id', id);
    } catch (e) {
      console.warn('[MedicalVault] Supabase delete failed:', e);
    }
    this._removeFromLocalStorage(id);
  },

  // ─── Private helpers ───────────────────────────────────────────────────────

  async _decryptRows(rows: SupabaseRow[], key: CryptoKey): Promise<DecryptedVaultRecord[]> {
    const results: DecryptedVaultRecord[] = [];

    for (const row of rows) {
      try {
        const payload: EncryptedPayload = {
          ciphertext: row.encrypted_payload,
          iv: row.iv,
          salt: row.salt,
        };
        const plaintext = await decryptWithKey(payload, key);
        const parsed: MedicalRecordPlaintext = JSON.parse(plaintext);
        const hash = await sha256Hex(plaintext);

        results.push({
          id: row.id,
          title: parsed.title,
          date: parsed.date,
          type: parsed.type,
          securityLevel: parsed.securityLevel as 'High' | 'Maximum',
          content: parsed.content,
          isEncrypted: true,
          hash: `${hash.slice(0, 8)}...${hash.slice(-4)}`,
          createdAt: row.created_at,
        });
      } catch (e) {
        console.error(`[MedicalVault] Failed to decrypt record ${row.id}:`, e);
        // Skip corrupted records
      }
    }

    return results;
  },

  async _fetchFromLocalStorage(key: CryptoKey): Promise<DecryptedVaultRecord[]> {
    const raw = localStorage.getItem(LS_KEY_RECORDS);
    if (!raw) return [];

    try {
      const rows: any[] = JSON.parse(raw);
      return await this._decryptRows(rows, key);
    } catch {
      return [];
    }
  },

  _addToLocalStorage(record: any) {
    const raw = localStorage.getItem(LS_KEY_RECORDS);
    const records: any[] = raw ? JSON.parse(raw) : [];
    records.unshift(record);
    localStorage.setItem(LS_KEY_RECORDS, JSON.stringify(records));
  },

  _removeFromLocalStorage(id: string) {
    const raw = localStorage.getItem(LS_KEY_RECORDS);
    if (!raw) return;
    const records: any[] = JSON.parse(raw);
    localStorage.setItem(
      LS_KEY_RECORDS,
      JSON.stringify(records.filter((r) => r.id !== id))
    );
  },

  /**
   * Seed initial demo records on first vault initialization.
   */
  async _seedInitialRecords(key: CryptoKey, salt: Uint8Array) {
    const demoRecords: MedicalRecordPlaintext[] = [
      {
        title: '年度深度体检报告',
        date: '2026-01-15',
        type: 'Clinical Note',
        securityLevel: 'Maximum',
        content: `【海蓝高端医疗中心 - 年度深度体检报告】

检测编号: 2026-XJ-9281
样本采集: 2026-01-15 09:30
检测机构: 海蓝高端医疗中心
主治医师: Dr. Sarah Jen

临床发现：
受检者各项生命体征平稳。心血管系统功能分析显示左心室射血分数正常 (65%)。
血液生化指标中，高密度脂蛋白 (HDL) 略有升高，建议保持当前运动习惯。
神经系统扫描未发现异常信号灶。

建议：
• 建议每 6 个月���行一次例行复查
• 继续保持低钠饮食
• 补充维生素 D3（每日 2000 IU）`,
      },
      {
        title: '心血管功能分析 (AI)',
        date: '2026-01-10',
        type: 'Lab Result',
        securityLevel: 'High',
        content: `【AI 辅助心血管功能深度分析报告】

分析引擎: HaiLan MedAI v3.2
数据源: 72小时动态心电监测 + 血液生化
分析置信度: 97.3%

关键指标：
• 静息心率: 62 bpm (正常)
• HRV (心率变异性): 48ms RMSSD (良好)
• QTc 间期: 412ms (正常)
• 左室射血分数: 65% (正常)
• NT-proBNP: 45 pg/mL (正常)

AI 风险评估：
• 10年心血管事件风险: 2.1% (极低)
• 房颤风险评分: 0.8/10 (极低)

建议：维持当前运动方案，每周 150 分钟中等强度有氧运动。`,
      },
      {
        title: '神经系统扫描映射',
        date: '2025-12-28',
        type: 'Imaging',
        securityLevel: 'Maximum',
        content: `【高分辨率神经系统功能映射报告】

设备: 海蓝 NeuroScan Pro (3T MRI + fNIRS)
扫描范围: 全脑结构 + 功能连接组

结构分析：
• 灰质体积: 年龄百分位 P78 (优良)
• 白质完整性 (FA 均值): 0.52 (正常)
• 海马体积: 左 3.8cm³ / 右 3.9cm³ (正常)
• 未发现异常信号灶或占位性病变

功能连接组分析：
• 默认模式网络: 连接强度正常
• 执行控制网络: 连接效率高于同龄平均 12%
• 情绪调节回路: 功能正常

认知评估：
• 工作记忆: P85
• 处理速度: P79
• 注意力持续: P82

综合评定: 神经系统健康状态优良，暂无异常发现。`,
      },
      {
        title: '基因组稳定性监测',
        date: '2025-12-05',
        type: 'Lab Result',
        securityLevel: 'Maximum',
        content: `【基因组稳定性与表观遗传学监测报告】

分析平台: HaiLan GenomicsWatch v2.0
检测内容: ctDNA 液体活检 + 端粒长度 + 甲基化时钟

液体活检 (ctDNA)：
• 循环肿瘤 DNA: 未检出 (阈值 <0.01% VAF)
• 已知致病突变: 未发现
• 染色体不稳定性: CIN 评分 0.02 (极低)

端粒健康：
• 端粒长度: 7.2 kb (年龄百分位 P72)
• 端粒酶活性: 正常范围
• 生物学年龄 vs 实际年龄: -3.2 年 (良好)

表观遗传学时钟：
• Horvath 时钟: 实际年龄 -2.8 年
• GrimAge: 低风险
• DunedinPACE 衰老速度: 0.87 (低于 1.0 为减缓衰老)

建议：基因组状态稳定，继续保持当前生活方式。6 个月后复查。`,
      },
    ];

    for (const record of demoRecords) {
      const plaintext = JSON.stringify(record);
      const encrypted = await encryptWithKey(plaintext, key, salt);
      const id = crypto.randomUUID ? crypto.randomUUID() : `rec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const now = new Date().toISOString();

      // Store in localStorage
      this._addToLocalStorage({
        id,
        encrypted_payload: encrypted.ciphertext,
        iv: encrypted.iv,
        salt: encrypted.salt,
        record_type: record.type,
        security_level: record.securityLevel,
        created_at: now,
      });

      // Try Supabase (non-blocking)
      try {
        await supabase.from('medical_records').insert({
          id,
          user_id: 'anonymous',
          encrypted_payload: encrypted.ciphertext,
          iv: encrypted.iv,
          salt: encrypted.salt,
          record_type: record.type,
          security_level: record.securityLevel,
          created_at: now,
          updated_at: now,
        });
      } catch {
        // Supabase table may not exist yet - that's OK
      }
    }
  },
};

// ─── Helpers (duplicated to avoid circular imports) ────────────────────────────

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}
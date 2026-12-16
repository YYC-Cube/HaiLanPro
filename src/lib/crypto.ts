/**
 * HaiLan E2E Encryption Library
 * 
 * Uses the Web Crypto API for real AES-256-GCM encryption with PBKDF2 key derivation.
 * All cryptographic operations run entirely in the browser — no keys ever leave the device.
 * 
 * Flow:
 *   1. User provides a master passphrase on vault unlock
 *   2. PBKDF2 derives a 256-bit AES key from the passphrase + random salt
 *   3. AES-256-GCM encrypts/decrypts each record's payload
 *   4. The CryptoKey is held in memory only; never serialized or persisted
 */

// ─── Helpers ───────────────────────────────────────────────────────────────────

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const PBKDF2_ITERATIONS = 310_000; // OWASP recommended minimum for PBKDF2-SHA256
const KEY_LENGTH = 256; // AES-256
const IV_LENGTH = 12; // 96-bit IV for AES-GCM (recommended)
const SALT_LENGTH = 16; // 128-bit salt

// ─── Key Derivation ────────────────────────────────────────────────────────────

/**
 * Generate a cryptographically random salt.
 */
export function generateSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
}

/**
 * Derive an AES-256-GCM CryptoKey from a passphrase using PBKDF2.
 */
export async function deriveKey(
  passphrase: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: KEY_LENGTH },
    false, // not extractable — key stays in Secure Enclave / CryptoKey object
    ['encrypt', 'decrypt']
  );
}

// ─── Encryption / Decryption ───────────────────────────────────────────────────

export interface EncryptedPayload {
  /** Base64-encoded ciphertext */
  ciphertext: string;
  /** Base64-encoded 96-bit IV */
  iv: string;
  /** Base64-encoded 128-bit salt used for PBKDF2 derivation */
  salt: string;
}

/**
 * Encrypt a plaintext string with AES-256-GCM.
 * 
 * @param plaintext - The data to encrypt (usually JSON-stringified record)
 * @param passphrase - The user's master passphrase
 * @returns An EncryptedPayload with base64-encoded ciphertext, IV, and salt
 */
export async function encrypt(
  plaintext: string,
  passphrase: string
): Promise<EncryptedPayload> {
  const salt = generateSalt();
  const key = await deriveKey(passphrase, salt);
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const encoder = new TextEncoder();

  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plaintext)
  );

  return {
    ciphertext: arrayBufferToBase64(cipherBuffer),
    iv: arrayBufferToBase64(iv.buffer),
    salt: arrayBufferToBase64(salt.buffer),
  };
}

/**
 * Encrypt using a pre-derived key and a known salt (for batch operations after vault unlock).
 */
export async function encryptWithKey(
  plaintext: string,
  key: CryptoKey,
  salt: Uint8Array
): Promise<EncryptedPayload> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const encoder = new TextEncoder();

  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plaintext)
  );

  return {
    ciphertext: arrayBufferToBase64(cipherBuffer),
    iv: arrayBufferToBase64(iv.buffer),
    salt: arrayBufferToBase64(salt.buffer),
  };
}

/**
 * Decrypt an AES-256-GCM ciphertext back to plaintext.
 * 
 * @param payload - The EncryptedPayload (ciphertext, IV, salt — all base64)
 * @param passphrase - The user's master passphrase
 * @returns The original plaintext string
 * @throws If decryption fails (wrong password or corrupted data)
 */
export async function decrypt(
  payload: EncryptedPayload,
  passphrase: string
): Promise<string> {
  const salt = new Uint8Array(base64ToArrayBuffer(payload.salt));
  const key = await deriveKey(passphrase, salt);
  return decryptWithKey(payload, key);
}

/**
 * Decrypt using a pre-derived CryptoKey (for batch operations).
 */
export async function decryptWithKey(
  payload: EncryptedPayload,
  key: CryptoKey
): Promise<string> {
  const iv = new Uint8Array(base64ToArrayBuffer(payload.iv));
  const cipherBuffer = base64ToArrayBuffer(payload.ciphertext);

  const plainBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    cipherBuffer
  );

  const decoder = new TextDecoder();
  return decoder.decode(plainBuffer);
}

// ─── Utility ───────────────────────────────────────────────────────────────────

/**
 * Hash a string to produce a hex fingerprint (for display / integrity checks).
 */
export async function sha256Hex(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Generate a short fingerprint for display (first 8 + last 4 chars of SHA-256).
 */
export async function shortFingerprint(input: string): Promise<string> {
  const hash = await sha256Hex(input);
  return `${hash.slice(0, 8)}...${hash.slice(-4)}`;
}

/**
 * Verify that a passphrase can successfully decrypt a test payload.
 * Used to validate the passphrase on vault unlock.
 */
export async function verifyPassphrase(
  testPayload: EncryptedPayload,
  passphrase: string
): Promise<boolean> {
  try {
    await decrypt(testPayload, passphrase);
    return true;
  } catch {
    return false;
  }
}
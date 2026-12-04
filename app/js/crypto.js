// Afterlife crypto envelope — WebCrypto only, no dependencies.
// Runs in browsers and in Node 24 (globalThis.crypto.subtle).
// NOTHING here touches the network, storage, or the DOM.

const VERIFIER_TEXT = 'afterlife-vault-v1';
const PBKDF2_ITERATIONS = 600000;

export function bufToB64(buf) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}

export function b64ToBuf(b64) {
  const s = atob(b64);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes.buffer;
}

function randomBytes(n) {
  const b = new Uint8Array(n);
  globalThis.crypto.getRandomValues(b);
  return b;
}

export async function deriveKey(passphrase, saltB64) {
  const enc = new TextEncoder();
  const base = await globalThis.crypto.subtle.importKey(
    'raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return globalThis.crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: b64ToBuf(saltB64), iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function seal(key, plaintext) {
  const iv = randomBytes(12);
  const data = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv }, key, new TextEncoder().encode(plaintext));
  return { iv: bufToB64(iv.buffer), data: bufToB64(data) };
}

async function open(key, sealed) {
  const plain = await globalThis.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(b64ToBuf(sealed.iv)) },
    key, b64ToBuf(sealed.data));
  return new TextDecoder().decode(plain);
}

// Create a brand-new vault envelope. Returns { salt, verifier, vault }.
export async function createVault(passphrase, checkInDays) {
  const salt = bufToB64(randomBytes(16).buffer);
  const key = await deriveKey(passphrase, salt);
  const doc = {
    version: 1,
    createdAt: new Date().toISOString(),
    checkInDays: Number(checkInDays) || 90,
    lastCheckIn: new Date().toISOString(),
    assets: [], contacts: [], messages: [],
  };
  return {
    salt,
    verifier: await seal(key, VERIFIER_TEXT),
    vault: await seal(key, JSON.stringify(doc)),
  };
}

// Check the passphrase against the verifier. Returns the key or throws.
export async function unlockEnvelope(envelope, passphrase) {
  const key = await deriveKey(passphrase, envelope.salt);
  const check = await open(key, envelope.verifier);
  if (check !== VERIFIER_TEXT) throw new Error('bad passphrase');
  return key;
}

export async function encryptDoc(key, doc) {
  return seal(key, JSON.stringify(doc));
}

export async function decryptDoc(key, sealed) {
  return JSON.parse(await open(key, sealed));
}

// 0-4 strength score for the passphrase meter. Client-side only.
export function passphraseScore(pw) {
  let s = 0;
  if (pw.length >= 12) s++;
  if (pw.length >= 20) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}

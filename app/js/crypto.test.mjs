// Smoke test for the crypto envelope. Run: node app/js/crypto.test.mjs
import { createVault, unlockEnvelope, encryptDoc, decryptDoc, passphraseScore } from './crypto.js';
import assert from 'node:assert/strict';

const env = await createVault('correct horse battery staple', 90);
assert.equal(typeof env.salt, 'string');
assert.equal(env.verifier.iv.length > 0, true);

// Correct passphrase unlocks; wrong one fails.
const key = await unlockEnvelope(env, 'correct horse battery staple');
await assert.rejects(() => unlockEnvelope(env, 'wrong passphrase'));

// Round-trip: encrypt a doc, decrypt it back, identical.
const doc = { version: 1, assets: [{ id: 'a1', name: 'Email' }], contacts: [], messages: [] };
const sealed = await encryptDoc(key, doc);
const back = await decryptDoc(key, sealed);
assert.deepEqual(back, doc);

// Tampered ciphertext must fail.
const tampered = { ...sealed, data: sealed.data.slice(0, -4) + 'AAAA' };
await assert.rejects(() => decryptDoc(key, tampered));

// Two encryptions of the same doc differ (fresh random IV).
const sealed2 = await encryptDoc(key, doc);
assert.notEqual(sealed.data, sealed2.data);

// Strength meter behaves.
assert.equal(passphraseScore('short'), 0);
assert.equal(passphraseScore('Correct horse battery staple!1'), 4);

console.log('crypto smoke test: 7/7 checks passed');

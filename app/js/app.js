// Afterlife UI — single-page app, no framework.
// State lives only in memory while unlocked; the key is never persisted.
import { createVault, unlockEnvelope, encryptDoc, decryptDoc, passphraseScore } from './crypto.js';
import { loadEnvelope, saveEnvelope, deleteVault } from './store.js';

const view = document.getElementById('view');
let envelope = null;   // encrypted, from IndexedDB
let key = null;        // CryptoKey, memory only
let doc = null;        // decrypted vault document, memory only
let pendingImport = null; // parsed backup envelope awaiting its passphrase

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const daysSince = (iso) => Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);

async function persist() {
  envelope = { ...envelope, vault: await encryptDoc(key, doc) };
  await saveEnvelope(envelope);
}

function go(hash) { location.hash = hash; }

function checkInState() {
  if (!doc) return { label: '', overdue: false };
  const d = daysSince(doc.lastCheckIn);
  const left = doc.checkInDays - d;
  if (left < 0) return { label: `Check-in overdue by ${-left} day${-left === 1 ? '' : 's'} — please check in.`, overdue: true };
  return { label: `${left} day${left === 1 ? '' : 's'} until your next check-in. Last check-in ${d} day${d === 1 ? '' : 's'} ago.`, overdue: false };
}

// ---------- views ----------

function welcomeView() {
  view.innerHTML = `
    <section class="hero">
      <p class="flame" aria-hidden="true">&#128293;</p>
      <h1>Afterlife</h1>
      <p class="tagline">Your digital will, sealed on your device.</p>
      <p>When you die, someone you trust needs to know about your accounts,
      subscriptions, files, and final messages. Afterlife keeps that list
      encrypted on <strong>your own device</strong> — no account, no server,
      no company holding your secrets, nothing to pay.</p>
      <ul class="promises">
        <li>Encrypted in your browser before anything is saved.</li>
        <li>Nothing is ever uploaded. The app works fully offline.</li>
        <li>Export an encrypted backup and a printable legacy letter.</li>
      </ul>
      <p class="honest">Honest limits: if you forget your passphrase, the vault
      cannot be recovered — nobody can, not even us. The legacy letter is an
      information sheet, not a legal will. And never store seed phrases or
      private keys here — record only <em>where</em> the backup is kept.</p>
      <div class="actions">
        <button class="primary" id="btn-create">Create a vault</button>
        <button id="btn-import">Import an encrypted backup</button>
      </div>
      <input type="file" id="import-file" accept=".afterlife,application/json" hidden>
    </section>
    <section class="how">
      <h2>How it works</h2>
      <ol>
        <li><strong>Write it down.</strong> Accounts, subscriptions, files, trusted people, final messages.</li>
        <li><strong>Seal it.</strong> Everything is encrypted with your passphrase on this device.</li>
        <li><strong>Hand it over.</strong> Give a trusted person the encrypted backup file and the legacy letter — and tell them the passphrase, separately.</li>
      </ol>
    </section>`;
  document.getElementById('btn-create').onclick = () => go('#/create');
  document.getElementById('btn-import').onclick = () => document.getElementById('import-file').click();
  document.getElementById('import-file').onchange = importBackup;
}

function createView() {
  view.innerHTML = `
    <section>
      <h1>Create your vault</h1>
      <p>Choose a passphrase you will remember — and tell no one except the
      person who should open this vault. <strong>There is no reset.</strong></p>
      <form id="create-form">
        <label>Passphrase (at least 12 characters)
          <input type="password" id="pw" autocomplete="new-password" minlength="12" required>
        </label>
        <div class="meter" id="meter" aria-hidden="true"><span></span></div>
        <p class="meter-label" id="meter-label"></p>
        <label>Repeat passphrase
          <input type="password" id="pw2" autocomplete="new-password" minlength="12" required>
        </label>
        <label>Remind me to check in every
          <select id="interval">
            <option value="30">30 days</option>
            <option value="90" selected>90 days</option>
            <option value="180">180 days</option>
            <option value="365">1 year</option>
          </select>
        </label>
        <p class="error" id="err" role="alert"></p>
        <div class="actions">
          <button class="primary" type="submit">Create vault</button>
          <button type="button" id="cancel">Back</button>
        </div>
      </form>
    </section>`;
  const pw = document.getElementById('pw');
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  pw.oninput = () => {
    const s = passphraseScore(pw.value);
    document.querySelector('#meter span').style.width = `${s * 25}%`;
    document.getElementById('meter-label').textContent = pw.value ? labels[s] : '';
  };
  document.getElementById('cancel').onclick = () => go('#/welcome');
  document.getElementById('create-form').onsubmit = async (e) => {
    e.preventDefault();
    const err = document.getElementById('err');
    const pw2 = document.getElementById('pw2').value;
    if (pw.value !== pw2) { err.textContent = 'The two passphrases do not match.'; return; }
    if (pw.value.length < 12) { err.textContent = 'Use at least 12 characters.'; return; }
    envelope = await createVault(pw.value, document.getElementById('interval').value);
    await saveEnvelope(envelope);
    key = await unlockEnvelope(envelope, pw.value);
    doc = await decryptDoc(key, envelope.vault);
    go('#/vault');
  };
}

function unlockView() {
  view.innerHTML = `
    <section>
      <h1>Unlock your vault</h1>
      <p>Your vault lives only on this device. Enter your passphrase.</p>
      <form id="unlock-form">
        <label>Passphrase
          <input type="password" id="pw" autocomplete="current-password" required autofocus>
        </label>
        <p class="error" id="err" role="alert"></p>
        <div class="actions">
          <button class="primary" type="submit">Unlock</button>
          <button type="button" id="forget">Delete this vault</button>
        </div>
      </form>
    </section>`;
  document.getElementById('unlock-form').onsubmit = async (e) => {
    e.preventDefault();
    try {
      key = await unlockEnvelope(envelope, document.getElementById('pw').value);
      doc = await decryptDoc(key, envelope.vault);
      go('#/vault');
    } catch {
      document.getElementById('err').textContent = 'That passphrase did not open this vault.';
    }
  };
  document.getElementById('forget').onclick = async () => {
    if (confirm('Delete this vault from this device? This cannot be undone.')) {
      await deleteVault();
      envelope = null; key = null; doc = null;
      go('#/welcome');
    }
  };
}

function sectionList(title, items, type, emptyText, rowFn) {
  return `<section class="list">
    <div class="list-head"><h2>${title} (${items.length})</h2>
    <button data-add="${type}">+ Add</button></div>
    ${items.length ? `<ul>${items.map(rowFn).join('')}</ul>` : `<p class="muted">${emptyText}</p>`}
  </section>`;
}

function vaultView() {
  const ci = checkInState();
  view.innerHTML = `
    <section class="dashboard">
      <h1>Your vault</h1>
      <p class="checkin ${ci.overdue ? 'overdue' : ''}">${esc(ci.label)}</p>
      <div class="actions">
        <button class="primary" id="btn-checkin">I&rsquo;m here — check in</button>
        <button id="btn-export">Export &amp; legacy letter</button>
        <button id="btn-lock">Lock vault</button>
      </div>
    </section>
    ${sectionList('Digital assets', doc.assets, 'asset',
      'No assets yet. Add the accounts and subscriptions someone will need to close, keep, or transfer.',
      (a) => `<li><strong>${esc(a.name)}</strong> <span class="muted">${esc(a.type || '')}</span><br>
        <span>${esc(a.action || '')}</span>
        <span class="row-actions"><button data-edit="asset:${a.id}">Edit</button>
        <button data-del="asset:${a.id}">Delete</button></span></li>`)}
    ${sectionList('Trusted people', doc.contacts, 'contact',
      'No trusted people yet. These are the people who should receive something.',
      (c) => `<li><strong>${esc(c.name)}</strong> <span class="muted">${esc(c.relation || '')}</span><br>
        <span>Receives: ${esc(c.receives || '—')}</span>
        <span class="row-actions"><button data-edit="contact:${c.id}">Edit</button>
        <button data-del="contact:${c.id}">Delete</button></span></li>`)}
    ${sectionList('Final messages', doc.messages, 'message',
      'No messages yet. Leave words for the people who matter.',
      (m) => `<li><strong>To ${esc(m.to)}</strong> — ${esc(m.title || '')}<br>
        <span>${esc((m.body || '').slice(0, 120))}${(m.body || '').length > 120 ? '…' : ''}</span>
        <span class="row-actions"><button data-edit="message:${m.id}">Edit</button>
        <button data-del="message:${m.id}">Delete</button></span></li>`)}`;
  document.getElementById('btn-checkin').onclick = async () => {
    doc.lastCheckIn = new Date().toISOString();
    await persist();
    vaultView();
  };
  document.getElementById('btn-export').onclick = () => go('#/export');
  document.getElementById('btn-lock').onclick = () => { key = null; doc = null; go('#/unlock'); };
  view.querySelectorAll('[data-add]').forEach((b) => { b.onclick = () => go(`#/form/${b.dataset.add}`); });
  view.querySelectorAll('[data-edit]').forEach((b) => { b.onclick = () => go(`#/form/${b.dataset.edit}`); });
  view.querySelectorAll('[data-del]').forEach((b) => {
    b.onclick = async () => {
      const [type, id] = b.dataset.del.split(':');
      const coll = type === 'asset' ? doc.assets : type === 'contact' ? doc.contacts : doc.messages;
      const i = coll.findIndex((x) => x.id === id);
      if (i >= 0 && confirm('Delete this entry?')) { coll.splice(i, 1); await persist(); vaultView(); }
    };
  });
}

const FORMS = {
  asset: { title: 'Digital asset', fields: [
    ['name', 'Name (e.g. Gmail, Netflix, Bank account)', 'text'],
    ['type', 'Type (e.g. email, subscription, bank, wallet location)', 'text'],
    ['holder', 'Account holder / username', 'text'],
    ['action', 'What should happen to it? (e.g. close it, transfer to Ana)', 'text'],
    ['notes', 'Notes — where is it, what does the trusted person need to know?', 'textarea'],
  ], warn: 'Never type a seed phrase, private key, or password here. Record only where the backup is kept.' },
  contact: { title: 'Trusted person', fields: [
    ['name', 'Name', 'text'],
    ['relation', 'Relation (e.g. sister, partner, friend)', 'text'],
    ['receives', 'What should they receive?', 'text'],
    ['howToReach', 'How to reach them', 'text'],
  ] },
  message: { title: 'Final message', fields: [
    ['to', 'To whom', 'text'],
    ['title', 'Title', 'text'],
    ['body', 'Your message', 'textarea'],
  ] },
};

function formView(type, id) {
  const cfg = FORMS[type];
  const coll = type === 'asset' ? doc.assets : type === 'contact' ? doc.contacts : doc.messages;
  const item = id ? coll.find((x) => x.id === id) : null;
  view.innerHTML = `
    <section>
      <h1>${item ? 'Edit' : 'Add'} ${cfg.title.toLowerCase()}</h1>
      ${cfg.warn ? `<p class="warn">${cfg.warn}</p>` : ''}
      <form id="item-form">
        ${cfg.fields.map(([f, label, kind]) => `<label>${label}
          ${kind === 'textarea'
            ? `<textarea id="f-${f}" rows="3">${esc(item?.[f] || '')}</textarea>`
            : `<input id="f-${f}" type="${kind}" value="${esc(item?.[f] || '')}" ${f === 'name' || f === 'to' ? 'required' : ''}>`}
        </label>`).join('')}
        <div class="actions">
          <button class="primary" type="submit">Save</button>
          <button type="button" id="cancel">Cancel</button>
        </div>
      </form>
    </section>`;
  document.getElementById('cancel').onclick = () => go('#/vault');
  document.getElementById('item-form').onsubmit = async (e) => {
    e.preventDefault();
    const values = { id: item?.id || uid() };
    for (const [f] of cfg.fields) values[f] = document.getElementById(`f-${f}`).value.trim();
    if (item) Object.assign(item, values);
    else coll.push(values);
    await persist();
    go('#/vault');
  };
}

function exportView() {
  view.innerHTML = `
    <section>
      <h1>Export &amp; legacy letter</h1>
      <p>The backup file is your whole vault, still encrypted. The trusted
      person needs this file <strong>and</strong> your passphrase. Keep them
      apart: file in one place, passphrase in another.</p>
      <div class="actions">
        <button class="primary" id="btn-download">Download encrypted backup (.afterlife)</button>
        <button id="btn-print">Print legacy letter</button>
        <button id="btn-back">Back to vault</button>
      </div>
      <h2>Danger zone</h2>
      <p>Delete the vault from this device. The backup file (if you made one)
      still works with your passphrase.</p>
      <button id="btn-delete">Delete vault from this device</button>
    </section>
    <section id="letter" class="letter">
      <h2>Legacy letter</h2>
      <p>This letter lists what exists and who should receive what. It contains
      <strong>no passwords and no secrets</strong> — those stay in the encrypted backup.</p>
      <p><em>To whoever reads this: the person who wrote it kept a list of their
      digital life so you would not have to guess. Please follow it gently.</em></p>
      <h3>Trusted people</h3>
      ${doc.contacts.length ? `<ul>${doc.contacts.map((c) =>
        `<li><strong>${esc(c.name)}</strong> (${esc(c.relation || '')}) — receives: ${esc(c.receives || '—')}</li>`).join('')}</ul>` : '<p>None listed.</p>'}
      <h3>Digital assets</h3>
      ${doc.assets.length ? `<ul>${doc.assets.map((a) =>
        `<li><strong>${esc(a.name)}</strong> — ${esc(a.action || 'no instruction given')}</li>`).join('')}</ul>` : '<p>None listed.</p>'}
      <h3>Final messages</h3>
      ${doc.messages.length ? `<ul>${doc.messages.map((m) =>
        `<li><strong>To ${esc(m.to)}:</strong> ${esc(m.body || '')}</li>`).join('')}</ul>` : '<p>None listed.</p>'}
      <p class="muted">Written with Afterlife. This is an information sheet, not a legal will.</p>
    </section>`;
  document.getElementById('btn-download').onclick = () => {
    const blob = new Blob([JSON.stringify(envelope)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'afterlife-backup.afterlife';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  document.getElementById('btn-print').onclick = () => window.print();
  document.getElementById('btn-back').onclick = () => go('#/vault');
  document.getElementById('btn-delete').onclick = async () => {
    if (confirm('Delete this vault from this device? This cannot be undone.')) {
      await deleteVault();
      envelope = null; key = null; doc = null;
      go('#/welcome');
    }
  };
}

async function importBackup(e) {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = ''; // allow re-selecting the same file later
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed.salt || !parsed.verifier || !parsed.vault) throw new Error('not a backup');
    pendingImport = parsed;
    importView();
  } catch {
    alert('That file could not be opened. Check the file and passphrase.');
    go('#/welcome');
  }
}

// Passphrase entry for an imported backup: an inline password field,
// never prompt() (which shows the passphrase in plaintext on screen).
function importView() {
  view.innerHTML = `
    <section>
      <h1>Import backup</h1>
      <p>Enter the passphrase for this backup file. It is never shown on screen.</p>
      <form id="import-form">
        <label>Passphrase
          <input type="password" id="pw" autocomplete="current-password" required autofocus>
        </label>
        <p class="error" id="err" role="alert"></p>
        <div class="actions">
          <button class="primary" type="submit">Import</button>
          <button type="button" id="cancel">Back</button>
        </div>
      </form>
    </section>`;
  document.getElementById('cancel').onclick = () => { pendingImport = null; go('#/welcome'); };
  document.getElementById('import-form').onsubmit = async (ev) => {
    ev.preventDefault();
    const err = document.getElementById('err');
    try {
      const parsed = pendingImport;
      if (!parsed) throw new Error('not a backup');
      const k = await unlockEnvelope(parsed, document.getElementById('pw').value);
      const d = await decryptDoc(k, parsed.vault);
      // Validate the decrypted document BEFORE overwriting anything:
      // a correctly-authenticated but malformed backup must never
      // silently replace the vault on this device.
      if (d.version !== 1 || !Array.isArray(d.assets) || !Array.isArray(d.contacts) || !Array.isArray(d.messages)) {
        throw new Error('invalid backup');
      }
      if (envelope && !confirm('This device already has a vault. Importing will replace it. Continue?')) return;
      envelope = parsed; key = k; doc = d;
      pendingImport = null;
      await saveEnvelope(envelope);
      go('#/vault');
    } catch {
      err.textContent = 'That file could not be opened. Check the file and passphrase.';
    }
  };
}

// ---------- router ----------

async function route() {
  const h = location.hash || '#/welcome';
  if (!envelope) envelope = await loadEnvelope();
  if (h === '#/welcome') { if (envelope) return go('#/unlock'); welcomeView(); }
  else if (h === '#/create') { if (envelope) return go('#/unlock'); createView(); }
  else if (h === '#/unlock') { if (!envelope) return go('#/welcome'); unlockView(); }
  else if (h === '#/vault') { if (!key) return go('#/unlock'); vaultView(); }
  else if (h === '#/export') { if (!key) return go('#/unlock'); exportView(); }
  else if (h.startsWith('#/form/')) {
    if (!key) return go('#/unlock');
    const [, , type, id] = h.split('/');
    if (!FORMS[type]) return go('#/vault');
    formView(type, id);
  } else go('#/welcome');
}

window.addEventListener('hashchange', route);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
route();

// Photos stay on this phone: they are kept in the browser's own database and never sent anywhere.
const Album = (() => {
const MAX = 60; let db = null, mem = [], opened; const open = () => opened ||= new Promise(r => { try { const q = indexedDB.open('bq3-photos',1); q.onupgradeneeded = () => q.result.createObjectStore('p',{keyPath:'t'}); q.onsuccess = () => { db = q.result; db.onversionchange = () => db.close(); r(); }; q.onerror = q.onblocked = () => r(); } catch { r(); } });
const run = (mode, f) => new Promise((ok, no) => { const t = db.transaction('p',mode), q = f(t.objectStore('p')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); });
async function list() { await open(); let l = mem; if (db) try { l = [...await run('readonly', s => s.getAll()), ...mem]; } catch {} return l.sort((a, b) => b.t-a.t); }
async function add(p) { const l = await list(); if (l.length >= MAX) return 'full'; if (db) try { await run('readwrite', s => s.put(p)); return 'kept'; } catch {} mem.push(p); return 'session'; }
async function remove(t) { mem = mem.filter(p => p.t !== t); if (db) try { await run('readwrite', s => s.delete(t)); } catch {} }
return {MAX, list, add, remove};
})();

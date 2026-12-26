// Backup route for phones that cannot reach each other directly.
// Speaks a tiny part of MQTT over secure WebSockets to free public brokers. Everything is encrypted
// with a key made from the room code, so the broker only ever sees scrambled bytes.
const Relay = (() => {
const BROKERS = () => window.BQ_RELAY || ['wss://broker.emqx.io:8084/mqtt', ['wss://public.cloud.shiftr.io:443/mqtt','public'], 'wss://broker.hivemq.com:8884/mqtt']; // [address, public login]; first one preferred
const PER_SECOND = 9; // EMQX drops everything past 10 messages a second
const enc = new TextEncoder(), dec = new TextDecoder(), rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2,'0')).join('');
async function secrets(code) {
  const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt:enc.encode('bond-quest-relay-1'), iterations:150000}, base, 384));
  return {key:await crypto.subtle.importKey('raw', bits.slice(0,32), 'AES-GCM', false, ['encrypt','decrypt']), topic:'bq1/'+Array.from(bits.slice(32), b => b.toString(16).padStart(2,'0')).join('')};
}
const str = s => { const b = enc.encode(s); return [b.length>>8, b.length&255, ...b]; };
function packet(type, head, body = new Uint8Array(0)) { let n = head.length+body.length; const len = []; do { let d = n%128; n = n>>7; if (n) d |= 128; len.push(d); } while (n); const out = new Uint8Array(1+len.length+head.length+body.length); out.set([type, ...len, ...head]); out.set(body, 1+len.length+head.length); return out; }

// one broker connection that keeps itself alive
function line(where, listen, onReady, onBytes) {
  const [url, login] = [].concat(where), sentAt = [];
  let ws, buf = new Uint8Array(0), up = false, dead = false, beat, retry;
  function dial() {
    if (dead) return; clearTimeout(retry); up = false; buf = new Uint8Array(0);
    try { ws = new WebSocket(url, 'mqtt'); } catch { return; }
    const me = ws; ws.binaryType = 'arraybuffer';
    ws.onopen = () => me.send(packet(0x10, [...str('MQTT'), 4, login ? 0xC2 : 2, 0, 40, ...str('bq'+rnd(9)), ...(login ? [...str(login), ...str(login)] : [])]));
    ws.onclose = () => { if (me !== ws) return; up = false; clearInterval(beat); if (!dead) retry = setTimeout(dial, 1500); };
    ws.onmessage = e => { if (me !== ws) return; const add = new Uint8Array(e.data), all = new Uint8Array(buf.length+add.length); all.set(buf); all.set(add, buf.length); buf = all;
      for (;;) { let len = 0, i = 1, m = 1, b; do { if (i >= buf.length || i > 4) return; b = buf[i++]; len += (b&127)*m; m *= 128; } while (b&128); if (buf.length < i+len) return;
        const kind = buf[0]>>4, p = buf.slice(i, i+len); buf = buf.slice(i+len);
        if (kind === 2) { if (p[1]) return me.close(); me.send(packet(0x82, [0,1,...str(listen),0])); clearInterval(beat); beat = setInterval(() => me.readyState === 1 && me.send(packet(0xC0, [])), 15000); }
        else if (kind === 9) { up = true; onReady(); }
        else if (kind === 3) onBytes(p.slice(2+(p[0]<<8|p[1]))); } };
  }
  dial();
  return {get up() { return up; }, spare() { const t = Date.now(); while (sentAt.length && t-sentAt[0] > 1050) sentAt.shift(); return PER_SECOND-sentAt.length; }, took() { sentAt.push(Date.now()); }, wake() { if (!dead && ws?.readyState > 1) dial(); }, send(topic, bytes) { if (up && ws.readyState === 1 && ws.bufferedAmount < 60000) ws.send(packet(0x30, str(topic), bytes)); }, end() { dead = true; clearTimeout(retry); clearInterval(beat); setTimeout(() => ws?.close(), 150); }};
}

// role 'host': answers every knock. role 'guest': knocks until the host answers.
// onLink gets an object that behaves like a PeerJS connection: open, on(), send(), close()
function join(code, role, {onReady = () => {}, onLink}) {
  const host = role === 'host', links = new Map(), sid = rnd(8); let lines = [], over = false, sec, knock, won = null;
  function link(ln, id) {
    const f = {open:[], data:[], close:[]}; const got = new Set(); let n = 0, seen = 0, queue = [], fresh = {}, last = 0, hurry = false;
    // everything waiting goes out as one bundle; only the newest state or button refresh is worth sending
    const pump = setInterval(() => flush(), 25);
    function flush() { const extra = Object.values(fresh), gap = Date.now()-last; if (!queue.length && (!extra.length || gap < (hurry ? 60 : 145)) || !ln.up) return; if (ln.spare() < (queue.length ? 1 : 2)) return; last = Date.now(); hurry = false; const d = [...queue, ...extra]; queue = []; fresh = {}; post(ln, {a:'d', s:id, n:++n, d}); }
    const l = {relay:true, open:true, via:ln.rank, last:Date.now(), on(e, fn) { f[e]?.push(fn); return l; }, emit(e, d) { f[e].slice().forEach(q => q(d)); },
      send(d, now) { if (!l.open) return; if (d.t === 'state' || d.t === 'in' && !now) { fresh[d.t] = d; if (now) hurry = true; } else { if (d.t === 'in') delete fresh.in; if (queue.length < 40) queue.push(d); } if (now || queue.length) flush(); },
      take(m) { l.last = Date.now(); if (!Array.isArray(m.d) || m.d.length > 60 || !Number.isFinite(m.n) || got.has(m.n) || m.n < seen-50) return; got.add(m.n); if (got.size > 120) got.delete(got.values().next().value);
        const late = m.n < seen; seen = Math.max(seen, m.n); m.d.forEach(d => { if (!l.open || late && d.t === 'state') return; if (late) d.late = true; l.emit('data', d); }); }, // a late press still counts, a late state does not
      close(quiet) { if (!l.open) return; if (!quiet) { if (queue.length) post(ln, {a:'d', s:id, n:++n, d:queue}); post(ln, {a:'bye', s:id}); } clearInterval(pump); l.open = false; links.delete(id); l.emit('close'); }};
    links.set(id, l); return l;
  }
  function wire(url, rank) {
    let inQ = Promise.resolve(), outQ = Promise.resolve();
    const ln = line(url, sec.topic+(host ? '/h' : '/g'), onReady, bytes => { inQ = inQ.then(async () => { try { got(ln, JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM', iv:bytes.slice(0,12)}, sec.key, bytes.slice(12))))); } catch {} }); });
    ln.rank = rank; ln.post = m => { ln.took(); const text = JSON.stringify(m, (k, v) => typeof v === 'number' && v%1 ? Math.round(v*1000)/1000 : v); outQ = outQ.then(async () => { try { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv}, sec.key, enc.encode(text))), out = new Uint8Array(12+c.length); out.set(iv); out.set(c, 12); ln.send(sec.topic+(host ? '/g' : '/h'), out); } catch {} }); };
    return ln;
  }
  const post = (ln, m) => ln.post(m);
  function got(ln, m) {
    if (over || typeof m?.s !== 'string') return;
    const id = host ? m.s : m.s === sid ? sid : null; if (!id) return; const l = links.get(id);
    if (host && m.a === 'hi') { post(ln, {a:'ok', s:id}); if (!l) { const q = link(ln, id); onLink(q); q.emit('open'); } }
    else if (!host && m.a === 'ok' && !won && (ln.rank === 0 || (ln.since ||= Date.now()) < Date.now()-2500)) { won = ln; clearInterval(knock); const q = link(ln, sid); onLink(q); q.emit('open'); lines.forEach(o => o !== ln && o.end()); lines = [ln]; }
    else if (l && m.a === 'd' && (host || ln === won)) l.take(m); else if (l && m.a === 'bye') { l.bye = true; l.close(true); }
  }
  const wake = () => { if (!document.hidden) lines.forEach(l => l.wake()); }; document.addEventListener('visibilitychange', wake);
  const watch = setInterval(() => links.forEach(l => { if (Date.now()-l.last > 9000) l.close(true); }), 1000);
  if (!crypto.subtle) return {end() { clearInterval(watch); }};
  secrets(code).then(q => { if (over) return; sec = q; lines = BROKERS().map(wire); if (!host) knock = setInterval(() => lines.forEach(l => l.up && post(l, {a:'hi', s:sid})), 900); });
  return {get up() { return lines.filter(l => l.up).length; }, end() { if (over) return; [...links.values()].forEach(l => l.close()); over = true; clearInterval(knock); clearInterval(watch); document.removeEventListener('visibilitychange', wake); const all = lines; setTimeout(() => all.forEach(l => l.end()), 250); }};
}
return {join, id:rnd, packet, brokers:BROKERS};
})();

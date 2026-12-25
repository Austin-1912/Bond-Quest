{
const $ = id => document.getElementById(id), cv = $('c'), x = cv.getContext('2d'); let L = G.levels[0];
const NAMES = ['Austin','Saili'], KEYS = ['l','r','j','run','a'], blank = () => Object.fromEntries(KEYS.map(k => [k,false]));
let mode = 'menu', me = 0, s = G.create(), conn = null, peer = null, mine = blank(), theirs = blank(), ping = 0, soloYes = 0, toast = '', toastT = 0;
const quick = [{}, {}]; // taps shorter than one frame still count
const store = { get(k) { try { return JSON.parse(localStorage.getItem('bq-'+k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('bq-'+k, JSON.stringify(v)); } catch {} } };
const goTo = (window.BQ_GO || (location.hash.match(/^#go-(.+)$/) || [])[1] || '').match(/^(solo|host|guest)-([A-Z2-9]{8})?-([0-4])$/), tellTop = m => { if (goTo) parent.postMessage(m, '*'); };
const say = t => { $('msg').textContent = t; tellTop({bq:'say', text:t}); }, send = (m, now) => conn?.open && (conn.relay ? conn.send(m, now) : conn.send(m)), tell = t => { toast = t; toastT = performance.now()+2200; };
const hosting = () => mode === 'solo' || mode === 'host' && !!conn?.open;
const best = n => store.get(n ? 'best'+n : 'best'); let pick = Math.max(0, G.levels.findIndex((l, i) => !best(i))); s = G.create(pick);

// ---------- sound (all synthesised) ----------
let ac, master, soundOn = store.get('sound') !== false;
function wake() { try { if (!ac) { ac = new (window.AudioContext || webkitAudioContext)(); master = ac.createGain(); master.gain.value = soundOn ? .5 : 0; master.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); } catch {} }
function note(f, at = 0, d = .3, v = .2, type = 'sine', to) { if (!ac || !soundOn) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime+at; o.type = type; o.frequency.setValueAtTime(f,t); if (to) o.frequency.exponentialRampToValueAtTime(to,t+d); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.012); g.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(g).connect(master); o.start(t); o.stop(t+d+.03); }
const SFX = { horn:() => { note(311,0,.55,.12,'sawtooth'); note(392,0,.55,.1,'sawtooth'); note(311,.7,.8,.12,'sawtooth'); note(392,.7,.8,.1,'sawtooth'); }, honk:() => { note(440,0,.12,.1,'square'); note(440,.17,.16,.1,'square'); }, wash:() => [0,.12,.26,.42].forEach((d,i) => note(300-i*40,d,.9,.05,'triangle',120)), melt:() => [1319,1175,988,784,659].forEach((f,i) => note(f,i*.07,.4,.09,'triangle')), crack:() => { note(1400,0,.08,.16,'square',500); note(900,.05,.14,.12,'square',200); }, jump:() => note(330,0,.16,.12,'triangle',560), land:() => note(130,0,.09,.12,'sine',70), heart:() => [880,1175,1568].forEach((f,i) => note(f,i*.06,.35,.13)), sun:() => [392,523,659,784].forEach((f,i) => note(f,i*.05,.5,.11,'triangle')), moon:() => [988,784,587,494].forEach((f,i) => note(f,i*.08,.7,.1)), rock:() => { note(90,0,.4,.4,'sawtooth',35); note(150,.05,.25,.2,'square',50); }, hold:() => [523,659,784,1047].forEach((f,i) => note(f,i*.1,.8,.13)), door:() => note(170,0,.4,.14,'triangle',260), boing:() => note(200,0,.3,.2,'sine',720), fall:() => note(420,0,.5,.13,'triangle',110), win:() => [523,659,784,1047,784,1047,1319].forEach((f,i) => note(f,i*.16,1,.16,'triangle')) };
const TUNE = [0,4,7,9,12,9,7,4,2,5,9,12,14,12,9,5]; let tick = 0; const TUNE4 = [0,1,4,5,7,5,4,1,0,4,7,8,7,5,4,1];
setInterval(() => { if (ac && soundOn && mode !== 'menu' && !document.hidden) { const f = [220,220,261.6,233.1,246.9][s.lv]*2**((s.lv === 3 ? TUNE4 : TUNE)[s.lv === 2 ? tick*5%16 : tick%16]/12); if (s.lv === 3 && s.grand) { note(92,0,.16,.2,'sine',58); if (tick%2) { note(240,.23,.07,.07,'triangle',170); note(92,.34,.12,.12,'sine',60); } } if (s.lv === 4 && s.sv > 1) { note(120,0,.05,.1,'square',70); note(105,.11,.05,.08,'square',60); } if (s.lv === 4 && tick%4 === 1) note(f*1.5,.23,.3,.035,'triangle'); if (s.lv === 2 && tick%2) note(f/2,.23,.5,.04,'triangle'); if (tick%4 !== 3 || Math.random() < .5) note(f*(tick%32 > 23 ? 2 : 1),0,1.7,.045,'triangle'); if (tick%8 === 0) { note(tick%16 ? 73.4 : 110,0,4,.09); note(tick%16 ? 146.8 : 165,0,4,.04); } tick++; } }, 460);
function sndIcon() { $('snd').setAttribute('aria-pressed', soundOn); $('snd').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/>${soundOn ? '<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : '<path d="m16 9.500 5 5m0-5-5 5"/>'}</svg>`; }
$('snd').onclick = () => { soundOn = !soundOn; store.set('sound', soundOn); wake(); if (master) master.gain.value = soundOn ? .5 : 0; sndIcon(); }; sndIcon();

// ---------- modes ----------
function go(m) {
  mode = m; tellTop({bq:'mode', mode:m}); const playing = m !== 'menu'; $('menu').hidden = playing; $('play').hidden = !playing; $('end').hidden = true; mine = blank(); theirs = blank(); quick[0] = {}; quick[1] = {}; soloYes = 0; toast = '';
  document.querySelectorAll('.key.on').forEach(b => b.classList.remove('on')); $('swap').hidden = m !== 'solo'; $('gap').hidden = m === 'solo'; resetView();
}
function solo(st, who = 0) { closeNet(); s = st || G.create(pick); pick = s.lv; picked(); me = who; wake(); go('solo'); }
$('solo').onclick = () => { solo(); try { document.documentElement.requestFullscreen?.()?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch {} };
$('home').onclick = () => { closeNet(); if (goTo) return tellTop({bq:'home'}); s = G.create(pick); me = 0; picked(); go('menu'); say(''); };
const picked = () => document.querySelectorAll('#lv button').forEach((b, i) => { b.setAttribute('aria-pressed', i === pick); b.lastElementChild.textContent = best(i) ? `Best ${best(i).h}/${G.levels[i].hearts.length} hearts` : 'New'; });
$('lv').innerHTML = G.levels.map((l, i) => `<button class="soft"><b>${i+1}. ${l.name}</b><span></span></button>`).join('');
document.querySelectorAll('#lv button').forEach((b, i) => b.onclick = () => { pick = i; picked(); if (!peer || mode === 'menu' && !conn && s.time === 0) { s = G.create(i); resetView(); } });
$('next').onclick = () => { if (mode === 'guest') return send({t:'next'}); if (s.lv < G.levels.length-1) { pick = s.lv+1; picked(); $('again').onclick(); } };
$('again').onclick = () => { if (mode === 'guest') return send({t:'again'}); s = G.create(pick); if (mode === 'solo') me = 0; $('end').hidden = true; mine.a = false; resetView(); };
function swap() { if (mode !== 'solo' || s.done) return; me = 1-me; const h = {...mine}; mine = blank(); KEYS.forEach(k => { if (k !== 'a') mine[k] = h[k]; }); s.req = null; if (s.link) s.link.leader = me; note(me ? 784 : 587,0,.2,.1); }
$('swap').onclick = swap;

// ---------- online ----------
// Two routes: a direct phone-to-phone link (fastest), and an encrypted relay for networks that block it.
// The guest uses whichever opens first; the host accepts whichever the guest says hello on.
let relay = null, timers = [], guestId = '', heard = 0, hostIn = blank(), gf = 0, frame = 0, hist = [], left = false, sure = false;
const myId = (() => { try { return sessionStorage.bqId ||= Relay.id(8); } catch { return Relay.id(8); } })();
const later = (f, ms) => timers.push(setTimeout(f, ms));
function closeNet() { timers.forEach(clearTimeout); timers = []; const p = peer, q = relay, c = conn; peer = relay = conn = null; if (c?.open) { try { c.send({t:'bye'}); } catch {} } q?.end(); setTimeout(() => p?.destroy(), c ? 200 : 0); $('copy').hidden = true; }
function lost(c) {
  if (conn !== c) return; conn = null; const was = mode; G.release(s); s.req = null; go('menu');
  if (was === 'guest') { if (left) return say('Austin left the room.'); if (sure) { start(false, 'Connection dropped. Reconnecting…', goTo?.[2]); } else say('Disconnected. Tap Join to come back.'); }
  else { $('copy').hidden = false; say(left || c.bye ? 'Saili left. She can rejoin with the same code.' : 'Saili’s connection dropped. The game is paused until she is back.'); }
}
function common(c, d) { if (d.t === 'ping') c.send({t:'pong', n:d.n}); else if (d.t === 'pong') ping = Math.round(performance.now()-d.n); else if (d.t === 'bye') { left = true; c.close(); lost(c); } else return false; return true; }
function hostWire(c) {
  c.on('data', d => {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'hello' && conn !== c) {
      if (conn?.open && guestId !== d.id) { c.send({t:'full'}); setTimeout(() => c.close(), 600); return; }
      const old = conn?.open ? conn : null; conn = c; guestId = d.id; left = false; theirs = blank(); if (old) { try { old.close(); } catch {} } if (mode !== 'host') { me = 0; wake(); go('host'); say(''); } c.send({t:'welcome'}); return;
    }
    if (conn !== c || common(c, d)) return;
    if (d.t === 'in' && d.late) KEYS.forEach(k => { if (d.i?.[k] === true && !theirs[k]) quick[1][k] = true; });
    else if (d.t === 'in') { let changed = false; KEYS.forEach(k => { const v = d.i?.[k] === true; if (v !== theirs[k]) changed = true; if (v && !theirs[k]) quick[1][k] = true; theirs[k] = v; }); if (Number.isFinite(d.f) && (changed || Math.abs(d.f-gf) > 20)) gf = d.f; }
    else if (d.t === 'act' && ['ask','yes','no','release'].includes(d.a)) G.act(s, 1, d.a);
    else if ((d.t === 'again' || d.t === 'next') && s.done) $(d.t).onclick();
  });
  c.on('close', () => lost(c));
}
function guestWire(c, code) {
  c.on('open', () => { if (conn?.open) return c.close(); conn = c; left = false; c.send({t:'hello', id:myId}); });
  c.on('data', d => {
    if (conn !== c || !d || typeof d !== 'object') return; heard = performance.now(); if (common(c, d)) return;
    if (d.t === 'full') { closeNet(); return say('That room already has two players.'); }
    if (d.t === 'state' && Array.isArray(d.s?.p) && d.s.p.length === 2 && G.levels[d.s.lv]) {
      if (mode !== 'guest') { timers.forEach(clearTimeout); timers = []; sure = true; me = 1; wake(); s = d.s; go('guest'); say(''); }
      settle(d);
    }
  });
  c.on('close', () => lost(c));
}
// Guest: play ahead of the host. Take the host's state, then replay my own button presses it has not seen yet.
function settle(d) {
  const was = s, fresh = s.done && !d.s.done || s.lv !== d.s.lv; KEYS.forEach(k => hostIn[k] = d.i?.[k] === true); s = d.s; const done = s.done;
  if (fresh) { $('end').hidden = true; resetView(); return; }
  const behind = Math.max(0, Math.min(75, Math.round(frame-(Number.isFinite(d.g) ? d.g : frame)))); if (!done) for (let k = behind; k > 0; k--) { from = pose(); G.step(s, [hostIn, hist[(frame-k+1)%128] || mine]); s.done = false; }
  if (!!was.link === !!s.link) s.p.forEach((b, n) => { const dx = was.p[n].x-b.x, dy = was.p[n].y-b.y; if (Math.abs(dx) < 140 && Math.abs(dy) < 140) { V.p[n].ox += dx; V.p[n].oy += dy; } });
  const a = wasV(was), b = wasV(s); V.off = V.off.map((o, i) => Math.abs(a[i]-b[i]) < 90 ? o+a[i]-b[i] : o);
}
const wasV = q => [q.ly, q.cx, q.bx, q.sea, q.tide, q.tilt, q.trol, q.toff, q.sc, q.sp, q.rem];
function start(host, note0, code0) {
  let code = $('code').value.trim().toUpperCase();
  if (code0) code = code0; else if (host) code = Array.from(crypto.getRandomValues(new Uint8Array(8)), n => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
  if (!/^[A-Z2-9]{8}$/.test(code)) return say('Enter the 8-character room code.');
  closeNet(); wake(); left = sure = false; me = host ? 0 : 1; s = G.create(pick); resetView(); say(note0 || (host ? 'Opening the room…' : 'Looking for Austin…'));
  const opt = window.BQ_PEER || {}, live = () => peer === p && !conn?.open; let p = null, shown = false;
  if (host) {
    const ready = () => { if (shown) return; shown = true; if (mode === 'menu') say(`Room code ${code}. Keep this page open while Saili joins.`); $('copy').hidden = false; $('copy').onclick = () => navigator.clipboard.writeText(location.href.split('#')[0]+'#'+code).then(() => say(`Link copied. Send it to Saili, then come back to this page. Room code ${code}`), () => say(`Could not copy. Send her this room code: ${code}`)); };
    relay = Relay.join(code, 'host', {onReady:ready, onLink:hostWire}); later(() => !shown && say('Could not reach the internet services. Check your connection and create the room again.'), 15000);
    if (window.Peer) { p = peer = new Peer('bondquest-'+code, opt); p.on('open', ready); p.on('connection', hostWire); }
  } else {
    const viaRelay = () => { if (!relay && !conn?.open) relay = Relay.join(code, 'guest', {onLink:c => guestWire(c, code)}); };
    if (window.Peer) { p = peer = new Peer(opt); p.on('open', () => { if (live()) guestWire(p.connect('bondquest-'+code, {reliable:true}), code); }); }
    later(viaRelay, window.Peer ? 3500 : 0); if (p) p.on('error', viaRelay);
    later(() => { if (!conn?.open && !note0) say('Direct link blocked. Trying the backup route…'); }, 5000);
    later(() => { if (mode === 'menu') say('Still looking. Ask Austin to keep the game open on his screen, and check the room code.'); }, 16000);
    later(() => { if (mode === 'menu') { closeNet(); say('Could not find the room. Ask Austin to create a new one, then use the new code.'); } }, 75000);
  }
  if (p) { p.on('disconnected', () => { if (peer === p && !p.destroyed) setTimeout(() => peer === p && !p.destroyed && p.reconnect(), 1500); }); if (host) p.on('error', () => {}); }
}
$('create').onclick = () => start(true); $('join').onclick = () => start(false);
if (/^#[A-Z2-9]{8}$/.test(location.hash)) { $('code').value = location.hash.slice(1); say('Room code filled in. Tap Join.'); }
// over the relay only about seven updates a second go out; the guest fills the gaps itself
setInterval(() => { if (mode === 'host') send({t:'state', s, i:{...mine}, g:gf}); }, 40);
setInterval(() => { if (mode === 'guest') send({t:'in', i:{...mine}, f:frame}); }, 250); setInterval(() => send({t:'ping', n:performance.now()}), 2000);

// ---------- controls ----------
const act = a => mode === 'guest' ? send({t:'act', a}) : G.act(s, me, a);
function hand() { if (s.link) return act('release'); if (s.req) return; if (!G.near(s)) return tell(`Move closer to ${NAMES[1-me]} to hold hands`); act('ask'); if (mode === 'solo' && s.req) soloYes = 22; }
$('hand').onclick = hand; $('yes').onclick = () => act('yes'); $('no').onclick = () => act('no');
function set(k, v) { if (mine[k] === v) return; mine[k] = v; if (v) quick[me][k] = true; if (mode === 'guest') send({t:'in', i:{...mine}, f:frame+1}, true); if (mode === 'host' && conn?.relay) send({t:'state', s, i:{...mine}, g:gf}, true); }
document.querySelectorAll('[data-k]').forEach(b => { const f = v => e => { e.preventDefault(); if (v) { wake(); try { b.setPointerCapture(e.pointerId); } catch {} } b.classList.toggle('on', v); set(b.dataset.k, v); }; b.onpointerdown = f(true); b.onpointerup = b.onpointercancel = b.onlostpointercapture = f(false); });
const MAP = {ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'j',ArrowUp:'j',KeyW:'j',ShiftLeft:'run',ShiftRight:'run',KeyE:'a'};
addEventListener('keydown', e => { if (mode === 'menu' || s.done || e.target.matches?.('input')) return; const k = MAP[e.code]; if (k) { e.preventDefault(); set(k, true); } else if (!e.repeat && e.code === 'KeyH') hand(); else if (!e.repeat && (e.code === 'KeyQ' || e.code === 'Tab')) { if (mode === 'solo') { e.preventDefault(); swap(); } } });
addEventListener('keyup', e => MAP[e.code] && set(MAP[e.code], false)); addEventListener('blur', () => KEYS.forEach(k => set(k, false))); addEventListener('contextmenu', e => e.preventDefault());

// ---------- view ----------
let last = 0, acc = 0; const STEP = 1000/60;
let from = null; // last step for in-between frames
const pose = () => ({f:s.time, p:s.p.map(b => [b.x, b.y]), v:[s.ly, s.cx, s.bx, s.sea, s.tide, s.tilt, s.trol, s.toff, s.sc, s.sp, s.rem]});
let V, old, parts = [], VW, VH, K, cam;
function resetView() { Art.init(s.lv); L = G.levels[s.lv]; V = {p:s.p.map((b, n) => ({...b, n, ox:0, oy:0, sq:0, sv:0, air:0, svy:0})), gateA:0, bondA:0, rockA:s.rock ? 0 : 1, awnA:s.awn ? 1 : 0, stoneA:[0,0,0], boing:{}, gy:s.p[me].y}; from = null; V.off = Array(11).fill(0); old = snap(); parts = []; cam = null; }
const snap = () => ({hs:[...s.hearts], h:s.hearts.filter(Boolean).length, rock:s.rock, link:!!s.link, moon:s.moon, locked:s.locked, power:s.power, frozen:s.frozen, frost:s.frost, fire:s.fire, wheel:s.wheel, burn:s.lamps.filter(Boolean).length, shade:s.shade.filter(Boolean).length, show:s.show, sym:s.sym, gar:s.gar.filter(Boolean).length, up:s.gar.filter(g => g === 3).length, sunT:s.sunT, moonT:s.moonT, grand:s.grand, swept:s.swept, trol:s.trol, tr:s.tr, crowd:s.crowd, umb:s.umb, join:s.join, sp:s.sp, neck:s.neck, fizz:s.fizz, ebb:s.ebb, afloat:s.afloat, awn:s.awn, down2:s.down2, bv:Math.abs(s.bv) > .3, fl:s.floes.filter(c => c >= 55).length, gate:s.gate, done:s.done, falls:s.falls, p:s.p.map(b => ({...b}))});
const spark = (px, py, n, col, sp = 3, up = 0) => { for (let i=0;i<n;i++) { const a = Math.random()*7, v = Math.random()*sp; parts.push({x:px, y:py, vx:Math.cos(a)*v, vy:Math.sin(a)*v-up, l:1, d:.012+Math.random()*.02, r:3+Math.random()*7, col, g:.03}); } };
const flies = Array.from({length:34}, (_, i) => ({x:Math.random(), y:Math.random(), z:.3+Math.random()*.7, f:Math.random()*7, c:i%4 ? '170,225,255' : '255,205,120'}));
function react() {
  const q = snap(), o = old; old = q;
  if (q.h > o.h) { SFX.heart(); q.p.forEach((b, n) => L.hearts.forEach(([hx,hy], i) => { if (s.hearts[i] && !o.hs[i]) { o.hs[i] = true; spark(hx,hy,16,'255,120,160',4,1); spark(hx,hy,8,'255,235,150',3,1); parts.push({x:hx,y:hy,vx:0,vy:-1.500,l:1,d:.022,r:1,gem:1,g:0}); } })); }
  if (o.rock && !q.rock) { const rx = L.rock.x+23, ry = L.rock.y+55; if (s.lv === 2) { SFX.boing(); SFX.sun(); } else if (s.lv) { SFX.melt(); spark(rx,ry,40,'190,235,255',5,1); } else SFX.rock(); spark(rx,ry,24,'255,170,80',5,2); if (!s.lv) for (let i=0;i<14;i++) parts.push({x:1140+Math.random()*30,y:300+Math.random()*90,vx:(Math.random()-.4)*6,vy:-Math.random()*6,l:1,d:.018,r:4+Math.random()*7,rock:1,g:.35}); }
  if (q.moon > o.moon+50) { SFX.moon(); spark(1240,372,14,'195,170,255',3,1); spark(1790,372,14,'195,170,255',3,1); }
  if (q.locked && !o.locked) { SFX.sun(); spark(L.sun,370,26,'255,195,95',4,1); } if (q.power && !o.power) { SFX.sun(); spark(L.liftSun,370,26,'255,195,95',4,1); }
  if (q.frozen > o.frozen+20) { SFX.moon(); spark(1110,s.top,26,'190,235,255',4,1); } if (o.frozen > 0 && !q.frozen) spark(1110,s.top+20,20,'190,235,255',3); if (q.frost > o.frost+20) { SFX.moon(); L.floes?.forEach(f => spark(f.x+42,f.y,9,'200,185,255',3,1)); }
  if (q.fire && !o.fire) { SFX.sun(); spark(L.fire,240,40,'255,180,80',5,2); } if (q.wheel && !o.wheel) SFX.door(); if (q.fl > o.fl) { SFX.crack(); L.floes.forEach((f, i) => s.floes[i] >= 55 && s.floes[i] < 60 && spark(f.x+42,f.y+8,16,'210,240,255',4,1)); }
  if (q.ebb > o.ebb+20) { SFX.moon(); SFX.wash(); spark(560,366,16,'195,170,255',3,1); } if (o.ebb > 150 && q.ebb <= 150) SFX.wash(); if (q.afloat && !o.afloat) { SFX.moon(); SFX.wash(); spark(3400,366,16,'195,170,255',3,1); }
  if (q.awn && !o.awn) { SFX.sun(); L.awnings.forEach(a => spark(a.x+35,a.y,14,'255,210,120',3,1)); } if (q.down2 !== o.down2) { SFX.boing(); spark(L.saw[q.down2 < 0 ? 0 : 1],398,12,'255,230,170',3,1); } if (q.bv && !o.bv && s.lv === 2) SFX.wash();
  if (s.lv === 4) {
    if (q.trol !== o.trol && tick%2 && Math.random() < .12) note(95,0,.1,.12,'sawtooth',60); if (q.trol === L.trolley.x1 && o.trol !== q.trol) SFX.land();
    if (q.tr !== o.tr) { if (q.tr === 1) { SFX.sun(); SFX.horn(); } if (q.tr === 2) SFX.door(); if (q.tr === 3) { SFX.moon(); SFX.horn(); tell('Next stop, Marine Drive!'); } if (q.tr === 5) { SFX.hold(); tell('Churchgate! Everybody out'); } }
    if (o.crowd && !q.crowd) { [1319,1319,1568].forEach((f, i) => note(f,i*.14,.5,.16)); tell('“Side please!” The crowd makes way'); }
    if (q.umb > o.umb+20) { SFX.moon(); spark(q.p[1].x+11,q.p[1].y-30,14,'195,170,255',3,1); } if (q.join > o.join+20) spark(L.joint,300,22,'195,170,255',4,1);
    if (q.sp && !o.sp) { SFX.sun(); spark(L.box+29,366,18,'255,195,95',4,1); } if (q.fizz > o.fizz+20) { SFX.fall(); spark(L.joint,250,16,'255,195,95',3); }
    if (q.neck && !o.neck) { SFX.win(); tell('The Queen’s Necklace is shining!'); }
    if (G.waveAt(s.time) === 100 && Math.abs(q.p[me].x-4200) < 500) SFX.wash(); q.p.forEach((b, n) => { if (b.lift && b.lift[0] === 'x' && !(o.p[n].ride && String(o.p[n].ride)[0] === 'x')) SFX.honk(); });
  }
  if (s.lv === 3) {
    if (q.burn > o.burn) { SFX.sun(); L.lamps.forEach(([a, b], i) => s.lamps[i] > 530 && !s.shade[i] && spark(a,b-55,16,'255,190,90',3,1)); } if (q.burn < o.burn) SFX.fall(); if (q.shade > o.shade) { SFX.moon(); L.lamps.forEach(([a, b], i) => s.shade[i] && Math.hypot(s.p[1].x+11-a,s.p[1].y+36-b) < 80 && spark(a,b-60,18,'195,170,255',3,1)); if (q.shade === 3) SFX.door(); }
    if (q.show > o.show+20) { SFX.moon(); G.tiles.forEach(a => a.real && spark(a.x+33,a.y,8,'200,185,255',3,1)); } if (q.sym > o.sym) { SFX.sun(); spark(2640,222,26,'255,214,120',4,1); if (q.sym === 3) SFX.door(); }
    if (q.gar > o.gar) { SFX.heart(); q.p.forEach(b => L.garlands.some(([a, c]) => Math.hypot(b.x+11-a,b.y+18-c) < 60) && spark(b.x+11,b.y+10,18,'255,170,60',4,1)); } if (q.up > o.up) { SFX.hold(); spark(3500,250,24,'255,180,70',4,1); if (q.up === 3) SFX.door(); }
    if (q.sunT > o.sunT+20) { SFX.sun(); spark(L.suns,370,24,'255,195,95',4,1); } if (q.moonT > o.moonT+20) { SFX.moon(); spark(L.moons,370,24,'195,170,255',4,1); }
    if (q.swept > o.swept) { SFX.fall(); tell('The shadows carried you back. Go hand in hand'); o.p.forEach((b, n) => Math.abs(b.x-q.p[n].x) > 60 && spark(b.x+11,b.y+10,24,'150,110,255',4,1)); }
    if (q.grand && !o.grand) { SFX.win(); tell('The lights are back, and so are your wedding clothes!'); spark(L.monkey,210,60,'255,214,120',8,1); q.p.forEach(b => { spark(b.x+11,b.y+16,30,'255,130,160',5,1); spark(b.x+11,b.y+16,20,'255,220,120',5,1); }); }
  }
  if (q.gate && !o.gate) SFX.door(); if (q.falls > o.falls) SFX.fall();
  if (q.link && !o.link) { SFX.hold(); const a = q.p[0], b = q.p[1]; spark((a.x+b.x)/2+11,a.y+8,18,'255,130,175',3,1.4); }
  if (q.link !== o.link) from = null; // the pair slides together through the offset below, not twice
  if (q.link !== o.link) q.p.forEach((b, n) => { V.p[n].ox += o.p[n].x-b.x+(q.link?b.vx:0); V.p[n].oy += o.p[n].y-b.y; });
  q.p.forEach((b, n) => { const u = o.p[n]; if (b.vy <= -7 && u.vy > -4) { V.p[n].sv -= .16; if (b.bn) { SFX.boing(); L.shrooms.forEach(([m]) => Math.abs(b.x+11-m) < 50 && (V.boing[m] = 1)); } else if (!q.link || n === s.link.leader) SFX.jump(); } if (b.coy > 4 && u.coy < 0 && u.vy > 4) { V.p[n].sv += .3; if (n === me || !q.link) SFX.land(); spark(b.x+11,b.y+34,5,'150,225,200',1.6,.4); } if (b.cast > 24 && u.cast < 10) spark(b.x+11+b.face*18,b.y+12,8,n?'195,170,255':'255,195,95',2.4); if (b.vx**2 > 12 && b.coy > 4 && q.link && Math.random() < .08) parts.push({x:b.x+11,y:b.y+20,vx:-b.vx*.1,vy:-.7,l:1,d:.016,r:4,heart:1,g:-.005}); });
  if (q.done && !o.done) finish();
}
function finish() { SFX.win(); tellTop({bq:'done', lv:s.lv}); const n = old.h, t = Math.round(s.time/60), was = best(s.lv); if (!was || n > was.h || n === was.h && t < was.t) store.set(s.lv ? 'best'+s.lv : 'best', {h:n, t}); picked(); $('endT').textContent = ['Home, together','Warm by the fire','One perfect sunset','Mystery solved, hand in hand','Cutting chai for two'][s.lv]; $('next').hidden = s.lv >= G.levels.length-1; const T = v => `${v/60|0}:${String(v%60).padStart(2,'0')}`;
  $('res').textContent = `${n} of ${L.hearts.length} hearts in ${T(t)}.` + (n < L.hearts.length ? ' A few are still glowing somewhere back there.' : ' You found every one.') + (was ? ` Best before this: ${was.h} hearts in ${T(was.t)}.` : ''); setTimeout(() => { if (s.done && mode !== 'menu') { $('end').hidden = false; } }, s.lv ? 4200 : 1900); }
function size() { const r = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight; cv.width = w*r; cv.height = h*r; K = Math.max(h/430, Math.min(w/470, h/430*1.2)); if (w/K < 430) K = w/430; VW = w/K; VH = h/K; K *= r; }
addEventListener('resize', size); size(); resetView();
const flakes = Array.from({length:90}, () => ({x:Math.random(), y:Math.random(), z:.35+Math.random()*.65, f:Math.random()*7})); let gust = 0;
function snow(t, f) { const c = cam.x+VW/2, blow = mode !== 'menu' && c > L.wind[0]-60 && c < L.wind[1]+60; gust += ((blow ? 1 : 0)-gust)*.04*f; x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineCap = 'round';
  for (const q of flakes) { q.y = (q.y+.0011*q.z*f*(1+gust*.6))%1; q.x = (q.x-(.0004+gust*.02)*q.z*f+1)%1; const px = ((q.x*VW*1.2-cam.x*q.z*.6)%(VW+40)+VW+40)%(VW+40)-20+Math.sin(t/900+q.f)*10*(1-gust), py = q.y*VH, z = q.z*2.3; x.globalAlpha = .35+q.z*.55; if (gust > .15) { x.lineWidth = z; x.beginPath(); x.moveTo(px,py); x.lineTo(px+gust*30*q.z,py-gust*4); x.stroke(); } else { x.beginPath(); x.arc(px,py,z,0,7); x.fill(); } } x.globalAlpha = 1; }
function motes(t) { const c = cam.x+VW/2; if (mode !== 'menu' && c > 1080 && c < 2100) return; for (const q of flies.slice(0,20)) { const fx = ((q.x*VW*1.3-cam.x*q.z*.5+t/60*q.z)%(VW+40)+VW+40)%(VW+40)-20, fy = q.y*VH+Math.sin(t/1300+q.f*2)*18; x.save(); x.translate(fx,fy); x.rotate(t/900*q.z+q.f); x.globalAlpha = .75; x.fillStyle = q.c[0] === '1' ? '#ff6fa3' : '#fff1c9'; x.beginPath(); x.ellipse(0,0,2+q.z*2.6,1+q.z*1.5,0,0,7); x.fill(); x.restore(); } x.globalAlpha = 1; }
function petals(t) { const n = s.done ? 34 : s.grand ? 20 : 0; for (const q of flies.slice(0,n)) { const px = ((q.x*VW*1.3-cam.x*q.z*.5+Math.sin(t/1200+q.f)*26)%(VW+40)+VW+40)%(VW+40)-20, py = (q.y*VH+t/26*q.z)%(VH+20)-10; x.save(); x.translate(px,py); x.rotate(t/700*q.z+q.f); x.globalAlpha = .85; x.fillStyle = ['#ff9a2e','#ff6f97','#ffd257'][q.f*3|0 ? (q.f*10|0)%3 : 0]; x.beginPath(); x.ellipse(0,0,2.4+q.z*2.8,1.2+q.z*1.6,0,0,7); x.fill(); x.restore(); } x.globalAlpha = 1; }
function draw(t, dt) {
  const f = Math.min(3, dt/16.7), guest = mode === 'guest'; react();
  let A = pose(), B = A, k = 1;
  if (from) { A = from; k = Math.min(1, acc/STEP); }
  const mix = (a, b, far) => Math.abs(b-a) > far ? b : a+(b-a)*k, now = A.v.map((v, q) => mix(v, B.v[q], 90)+V.off[q]); V.off = V.off.map(o => o*.85**f);
  s.p.forEach((b, n) => { const v = V.p[n], [ax, ay] = A.p[n], [bx, by] = B.p[n], jump = Math.abs(bx-ax) > 90 || Math.abs(by-ay) > 90, air = b.coy < 4 && !s.done ? 1 : 0; let {ox, oy, sq, sv, svy} = v; const up = v.air+(air-v.air)*(1-.8**f);
    svy += ((air ? b.vy : 0)-svy)*(1-.72**f); const goal = air ? -Math.min(.42, Math.abs(svy)*.05) : 0; for (let e = f; e > 0; e -= .5) { const h = Math.min(.5, e); sv += ((goal-sq)*.2-sv*.34)*h; sq += sv*h; }
    Object.assign(v, b, {x:jump ? bx : ax+(bx-ax)*k, y:jump ? by : ay+(by-ay)*k, n, ox:ox*(guest && n !== me && !s.link ? .88 : .82)**f, oy:oy*(guest && n !== me && !s.link ? .88 : .82)**f, sq:Math.max(-.6, Math.min(.9, sq)), sv, svy, air:up}); });
  V.rockA += ((s.rock?0:1)-V.rockA)*.035*f; if (V.rockA > .97) V.rockA = 1; V.awnA += ((s.awn?1:0)-V.awnA)*.1*f; if (s.lv === 2) L.stones.forEach((q, i) => V.stoneA[i] += ((G.lit(s,q)?1:0)-V.stoneA[i])*.2*f);
  const [ly, cx, bx, sea, tide, tilt, trol, toff, sc, sp, rem] = now, S = {...s, ly, cx, bx, sea, tide, tilt, trol, toff, sc, sp, rem, gateA:V.gateA, bondA:V.bondA, rockA:V.rockA, awnA:V.awnA, stoneA:V.stoneA, boing:V.boing, time:s.time-1+k};
  const sit = s.done && (s.lv === 1 || s.lv === 2 || s.lv === 4), seat = L.sunset || L.wall || L.fire; V.sit = sit ? Math.min(1, (V.sit || 0)+.03*f) : 0; const P = V.p.map((v, n) => sit ? {...v, x:v.x+(seat-(n ? 74 : 104)-v.x)*V.sit, air:0, sq:0, y:v.y-7*V.sit-Math.sin(V.sit*Math.PI)*12, face:1, vx:0, vy:0, coy:6, cast:0} : {...v, x:v.x+v.ox, y:v.y+v.oy}); V.gateA += ((s.gate?1:0)-V.gateA)*.14*f; V.bondA += ((s.link?1:0)-V.bondA)*.1*f; for (const k in V.boing) V.boing[k] *= .86**f;
  let tx, ty; if (mode === 'menu') { tx = 40+Math.sin(t/9000)*30; ty = 400-VH*.86; } else { const b = V.p[me], q = s.link ? (P[0].x+P[1].x)/2 : b.x; tx = q+11-VW/2+(V.look = (V.look ?? b.face)+(b.face-(V.look ?? b.face))*.05*f)*Math.min(60,VW*.08); if (b.coy > 3 || b.ride) V.gy = b.y; V.gy = Math.max(b.y-40, Math.min(b.y+84, V.gy)); ty = V.gy+20-VH*(VH > 600 ? .5 : .56) - (s.done && s.lv === 3 ? 72 : 0); }
  tx = Math.max(-60, Math.min(L.end+60-VW, tx)); if (!cam) cam = {x:tx, y:ty}; const jump = Math.abs(tx-cam.x) > 900; cam.x += (tx-cam.x)*(1-(jump?.8:.9)**f); cam.y += (ty-cam.y)*(1-.925**f);
  x.setTransform(K,0,0,K,0,0); Art.backdrop(x, VW, VH, cam.x, cam.y, t, S);
  x.save(); x.translate(-cam.x, -cam.y); Art.stage(x, S, t);
  if (mode === 'menu') { const a = {...P[0], x:cam.x+VW/2-36, y:364, coy:6, vx:0, cast:0, face:1}, b = {...P[1], x:a.x+28, y:364, coy:6, vx:0, cast:0, face:-1}; if (VH > 520 || VW > 700) { if (VW > 700) { a.x -= 270; b.x -= 270; } Art.hero(x,1,b,t,{hold:-1}); Art.hero(x,0,a,t,{hold:1}); Art.hands(x,a,b,t); } }
  else { const [a, b] = P, hold = n => s.link || V.sit > .9 ? (P[1-n].x > P[n].x ? 1 : -1) : 0, o = n => ({hold:hold(n), sit:V.sit > .9, happy:s.done || s.link && Math.floor(t/1600)%3 === 0});
    if (mode === 'solo' && !s.done) { const v = P[me]; x.fillStyle = me ? '#d9ccff' : '#ffd98a'; const my = v.y-24-Math.abs(Math.sin(t/300))*4; x.beginPath(); x.moveTo(v.x+4,my-7); x.lineTo(v.x+18,my-7); x.lineTo(v.x+11,my); x.fill(); }
    for (const n of [1-me, me]) Art.hero(x, n, P[n], t, o(n)); if (s.link || V.sit > .9) Art.hands(x,a,b,t); if (s.done && Math.random() < .3) spark((L.door || L.mandap || seat-60)+(Math.random()-.5)*(L.mandap ? 230 : 160),(s.lv === 2 || s.lv === 4 ? 290 : s.lv === 3 ? 215 : 150)+Math.random()*60,3,['255,130,175','255,200,100','190,165,255'][Math.random()*3|0],2);
    if (s.req) { const v = P[s.req.from]; Art.heart(x,v.x+11,v.y-26+Math.sin(t/150)*3,8,'#ff6f9f'); } }
  Art.front(x, S, t, P);
  parts = parts.filter(p => (p.l -= p.d*f) > 0); for (const p of parts) { p.x += p.vx*f; p.y += p.vy*f; p.vy += p.g*f; if (p.gem) { x.globalAlpha = Math.min(1,p.l*1.6); Art.heartGem(x,p.x,p.y,.86+(1-p.l)*.5); x.globalAlpha = 1; } else if (p.rock) { x.fillStyle = '#6977ad'; x.globalAlpha = Math.min(1,p.l*2); x.beginPath(); x.arc(p.x,p.y,p.r,0,7); x.fill(); x.globalAlpha = 1; } else if (p.heart) { x.globalAlpha = p.l; Art.heart(x,p.x,p.y,p.r,'#ff8db5'); x.globalAlpha = 1; } else Art.glow(x,p.x,p.y,p.r,p.col,p.l); }
  x.restore();
  if (mode !== 'menu') { P[0].me = P[me].x; Art.dark(x, P, cam, VW, VH, t, S); }
  if (s.lv === 3 && mode !== 'menu') { x.save(); x.translate(-cam.x, -cam.y); Art.over(x, S, P, t); x.restore(); }
  if (s.lv === 4) { if (mode !== 'menu' && cam.x+VW/2 > 2750) Art.rain(x, VW, VH, t*1.25, cam.x*1.6, .34); } else if (s.lv === 3) petals(t); else if (s.lv === 2) motes(t); else if (s.lv) snow(t, f); else for (const q of flies) { const fx = ((q.x*VW*1.3-cam.x*q.z*.5+Math.sin(t/2400+q.f)*22)%(VW+40)+VW+40)%(VW+40)-20, fy = q.y*VH+Math.sin(t/1700+q.f*2)*16; Art.glow(x,fx,fy,4+q.z*7,q.c,.35+.5*Math.sin(t/600+q.f)**2); }
  Art.vignette(x, VW, VH);
}
let tipOld = '', lk = '';
function hud(t) {
  if (mode === 'menu') { $('ask').hidden = true; return; }
  const put = (id, v) => { if ($(id).textContent !== v) $(id).textContent = v; };
  put('tip', mode === 'guest' && performance.now()-heard > 2500 ? 'Waiting for Austin’s phone…' : s.done ? '' : t < toastT && toast ? toast : s.time < 420 && mode === 'solo' && s.lv === 0 ? 'You control both. Swap changes who you move' : G.hint(s));
  put('num', `${old.h}/${L.hearts.length}` + (mode !== 'solo' ? `  ${ping} ms${conn?.relay ? ' relay' : ''}` : '')); put('handT', s.link ? 'Let go' : 'Hold'); $('hand').classList.toggle('dim', !s.link && !G.near(s)); $('magic').dataset.n = me; $('swap').setAttribute('aria-label', 'Swap to '+NAMES[1-me]);
  $('ask').hidden = mode === 'solo' || !s.req || s.req.from === me; if (s.req) put('who', `${NAMES[s.req.from]} wants to hold your hand.`);
}
function loop(t) {
  const dt = Math.min(100, t-last); last = t; acc += dt;
  while (acc >= STEP) { acc -= STEP; if (hosting()) { from = pose(); const i = [blank(), blank()]; i[me] = mine; if (mode === 'host') i[1] = theirs; quick.forEach((q, n) => { i[n] = {...i[n], ...q}; for (const k in q) delete q[k]; }); G.step(s, i); if (mode === 'host') gf++; if (soloYes && !--soloYes && mode === 'solo') G.act(s, 1-me, 'yes'); } else if (mode === 'guest' && performance.now()-heard < 1500) { frame++; const i = hist[frame%128] = {...mine, ...quick[1]}; quick[1] = {}; if (!s.done) { from = pose(); G.step(s, [hostIn, i]); s.done = false; } } }
  draw(t, dt); hud(t); requestAnimationFrame(loop);
}
const hot = goTo ? null : window.claude?.hot, boot = d => { picked(); if (goTo) { pick = +goTo[3]; picked(); if (goTo[1] === 'solo') solo(); else { $('code').value = goTo[2]; start(goTo[1] === 'host', '', goTo[2]); } } else if (d?.s?.p) solo({...G.create(d.s.lv || 0), ...d.s}, d.me); requestAnimationFrame(loop); };
hot?.snapshot?.(() => mode === 'solo' ? {s, me} : {}); hot?.ready ? hot.ready(boot) : boot(hot?.data);
if (window.BQ_TEST) window.BQ = {get s() { return s; }, get mode() { return mode; }, get me() { return me; }, get V() { return V; }, get relay() { return !!conn?.relay; }, get conn() { return conn; }, swap, set, hand, reset:resetView};
}

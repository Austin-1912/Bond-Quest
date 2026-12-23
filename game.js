// Pure game rules: no DOM, no network. The host runs this.
const G = (() => {
const FLOOR = 300;
const R = (x, y, w, h) => ({x, y, w, h});
const body = x => ({x, y:264, w:22, h:36, vx:0, vy:0, coy:0, buf:0, pj:false, face:1, cp:x});
const hit = (a, b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
const create = () => ({p:[body(40), body(80)], link:null, req:null, cool:0, gate:false, rock:true,
  moon:false, locked:false, done:false, time:0,
  hearts:[[180,270],[500,200],[740,230],[1100,210],[1470,240],[1750,260]].map(([x,y])=>({x,y,got:false}))});
function solids(s) {
  const a = [R(0,FLOOR,640,60), R(880,FLOOR,460,60), R(1600,FLOOR,400,60), R(1040,240,120,14), R(-20,0,20,360), R(1900,0,20,360)];
  if (!s.gate) a.push(R(380,0,18,FLOOR));
  if (s.rock) a.push(R(540,170,34,130));
  if (s.moon || s.locked) a.push(R(640,FLOOR,240,12));
  if (s.link) a.push(R(1340,FLOOR,260,12));
  return a;
}
function move(b, i, so, glide) {
  const want = ((i.r?1:0) - (i.l?1:0)) * (i.run?4.2:2.6);
  b.vx += Math.max(-.5, Math.min(.5, want - b.vx));
  if (want) b.face = Math.sign(want);
  b.buf = i.j && !b.pj ? 8 : b.buf - 1;
  if (b.buf > 0 && b.coy > 0) { b.vy = -8; b.buf = b.coy = 0; }
  if (!i.j && b.vy < -3) b.vy = -3;
  b.pj = !!i.j;
  b.vy = Math.min(9, b.vy + .4);
  if (glide && i.j && b.vy > 1.2) b.vy = 1.2;
  b.x += b.vx;
  for (const w of so) if (hit(b,w)) { b.x = b.vx > 0 ? w.x-b.w : w.x+w.w; b.vx = 0; }
  b.y += b.vy; b.coy--;
  for (const w of so) if (hit(b,w)) {
    if (b.vy > 0) { b.y = w.y-b.h; b.coy = 6; } else b.y = w.y+w.h;
    b.vy = 0;
  }
}
const near = s => Math.abs(s.p[0].x-s.p[1].x) <= 60 && Math.abs(s.p[0].y-s.p[1].y) <= 20;
function place(s) {
  const L = s.link.box;
  s.p.forEach((b,n) => Object.assign(b, {x: L.x + (n===s.link.left?0:28), y:L.y, vx:L.vx, vy:L.vy, face:L.face, coy:L.coy}));
}
function release(s) { if (!s.link) return; place(s); s.link = null; s.cool = 90; }
function act(s, n, type) {
  if (type === 'release') return release(s);
  if (type === 'ask') { if (!s.link && !s.req && s.cool <= 0 && near(s)) s.req = {from:n, t:480}; return; }
  if (!s.req || s.req.from === n) return;
  if (type === 'yes' && near(s)) {
    const [a,b] = s.p, left = a.x <= b.x ? 0 : 1, lead = s.p[s.req.from];
    const x = s.req.from === left ? lead.x : lead.x-28;
    const box = {...lead, x, w:50};
    if (!solids(s).some(w => hit(box,w))) { s.link = {leader:s.req.from, left, box}; place(s); }
  }
  if (type === 'yes' || type === 'no') { s.req = null; s.cool = 180; }
}
function step(s, inp) {
  if (s.done) return;
  s.time++; s.cool--;
  if (s.req && (--s.req.t <= 0 || !near(s))) s.req = null;
  const close = (n, x, d=45) => Math.abs(s.p[n].x+11-x) < d && s.p[n].y > 200;
  const on = x => s.p.some(b => Math.abs(b.x+11-x) < 24 && b.y+b.h >= FLOOR-1);
  s.gate = on(300) || on(470) || s.p.some(b => hit(b, R(381,0,16,FLOOR)));
  if (inp[0].a && close(0,557,60)) s.rock = false;
  if (inp[0].a && close(0,920)) s.locked = true;
  const moon = !!inp[1].a && close(1,610);
  s.moon = moon || (s.moon && s.p.some(b => hit({...b,h:b.h+2}, R(640,FLOOR,240,12))) && !!inp[1].a);
  const so = solids(s);
  if (s.link) {
    move(s.link.box, inp[s.link.leader], so, false); place(s);
  } else s.p.forEach((b,n) => move(b, inp[n], so, n===1));
  if (s.p.some(b => b.y > 400)) {
    release(s);
    for (const b of s.p) if (b.y > 400) Object.assign(b, {x:b.cp, y:200, vx:0, vy:0});
  }
  for (const b of s.p) {
    if (b.coy > 0) for (const c of [480,900,1620]) if (b.x >= c && b.x < c+60) b.cp = c;
    for (const h of s.hearts) if (!h.got && hit(b, R(h.x-10,h.y-10,20,20))) h.got = true;
  }
  s.done = s.p.every(b => b.x > 1790);
}
return {create, step, act, release};
})();
if (typeof module !== 'undefined') module.exports = G;

// Pure game rules: no drawing, no network. The host (or the solo player) runs this.
const G = (() => {
const W = 22, H = 36;
const R = (x, y, w, h, o) => ({x, y, w, h, ...o});
const FOREST = {
  name:'Moonlit forest', end:3640,
  islands: [R(0,400,420,40), R(480,350,160,30), R(700,400,600,40), R(1760,400,300,40), R(2160,240,440,40), R(3080,240,560,40)],
  spawns: [[60,400],[500,350],[730,400],[985,400],[1200,400],[1780,400],[2190,240],[3100,240]],
  gate: R(900,290,60,110), plates: [800,1060], rock: R(1130,290,46,110),
  moonBridge: R(1300,400,460,10,{one:1}), moons: [1240,1790], sun: 1860, liftSun: 1990,
  lift: R(2070,400,80,10,{one:1}), bond: R(2600,240,480,10,{one:1}), door: 3480,
  shrooms: [[330,400],[3200,240]],
  hearts: [[200,365],[330,225],[560,290],[860,335],[1015,345],[1400,345],[1530,325],[1660,345],[1920,325],[2110,165],[2380,185],[2720,190],[2960,190],[3200,75]],
};
const one = {one:1};
const HIMACHAL = {
  name:'Himachal hideaway', end:4800,
  islands: [R(0,400,620,500), R(700,400,360,500), R(1160,262,540,640), R(2360,262,640,640), R(3090,262,470,640), R(4110,262,690,640)],
  planks: [R(230,330,110,10,one), R(950,340,96,10,one), R(4230,192,100,10,one)],
  spawns: [[60,400],[720,400],[1180,262],[2380,262],[3440,262],[4130,262]],
  spring: {x:1072, w:76, hi:292, lo:440}, rock: R(1380,152,46,110),
  winch: [1530,2490], car: {y:262, w:100, x0:1704, x1:2256}, wind: [2660,3410],
  floes: [3596,3722,3848,3974].map(x => R(x,290,84,10,one)), water: [3560,4110,326],
  fire: 4550, shrooms: [],
  hearts: [[150,365],[285,290],[560,365],[660,320],[998,300],[1110,248],[1290,225],[1860,228],[2100,228],[2580,225],[2830,222],[3045,190],[3250,222],[3764,250],[3932,225],[4280,150]],
};
const GOA = {
  name:'Goa getaway', end:5400,
  islands: [R(0,400,640,500), R(640,505,440,400), R(1080,400,260,500), R(1080,-900,980,1150), R(1800,400,800,500),
    R(2600,230,220,670), R(2890,250,150,650), R(3110,300,130,600), R(3240,400,380,500), R(4700,400,700,500)],
  planks: [R(230,330,110,10,one), R(640,452,54,10,one), R(1004,452,76,10,one)],
  spawns: [[60,400],[1100,400],[1815,400],[2230,400],[2620,230],[3260,400],[4720,400]],
  shells: [560,3400], tide: {x0:640, x1:1080, hi:416, lo:514}, cave: [1080,2060], light: 185,
  stones: [1400,1535,1670].map(x => R(x,400,74,10,one)), rock: R(2150,290,56,110),
  saw: [2340,2460], bell: 2760, awnings: [R(2530,334,70,10,one), R(2530,270,70,10,one)],
  boat: {w:150, x0:3634, x1:4540}, sea: [3620,4700], sunset: 5080, shrooms: [[2965,250]],
  hearts: [[150,365],[285,290],[480,362],[790,470],[930,470],[1200,350],[1437,345],[1572,330],[1707,345],[2280,355],[2400,250],[2700,185],[2965,118],[3175,250],[3800,342],[4000,318],[4200,342],[4400,318],[4860,362]],
};
const WEDDING = {
  name:'Wedding mystery', end:5600,
  islands: [R(0,400,1180,500), R(1730,400,1830,500), R(3560,400,400,500), R(4060,400,300,500), R(4450,400,1250,500)],
  planks: [R(240,330,100,10,one), R(620,330,90,10,one), R(730,262,130,10,one), R(2130,345,60,10,one), R(2200,290,330,10,one), R(2890,262,120,10,one), R(3260,262,80,10,one)],
  spawns: [[60,400],[1110,400],[1780,400],[2660,400],[3610,400],[4070,400],[4460,400],[4770,400],[5130,400]],
  doors: [R(1060,290,44,110), R(2620,290,40,110), R(3560,290,40,110), R(5080,290,40,110)],
  lamps: [[440,400],[795,262],[950,400]], real: [0,1,1,0],
  low: [1880,1980,2080], high: [2250,2360,2470], highAt: [2,0,1], seq: [1,0,2],
  rock: R(3410,290,50,110), garlands: [[2950,232],[3300,232],[3500,372]], arch: 3520,
  ghosts: [[3800,100],[4230,70],[4640,80]], ball: 4, suns: 4840, monkey: 4920, moons: 5000, mandap: 5340, shrooms: [[2852,400]],
  hearts: [[150,365],[290,290],[665,290],[840,205],[1010,362],[1263,355],[1383,292],[1503,292],[1695,335],[2030,345],[2415,235],[2570,362],[2852,215],[3130,225],[3800,345],[4010,325],[4230,345],[4405,325],[4640,345],[5040,350],[5200,362],[5480,355]],
};
const MUMBAI = {
  name:'Mumbai meri jaan', end:5900,
  islands: [R(0,400,640,500), R(640,290,70,610), R(710,400,600,500), R(2600,400,400,500), R(3640,400,2260,500)],
  planks: [R(210,330,100,10,one), R(990,330,100,10,one), R(4720,330,90,10,one)],
  spawns: [[60,400],[720,400],[1340,400],[1870,400],[2620,400],[3660,400],[4470,400],[5090,400]],
  trolley: {x0:330, x1:570, y:346, w:70}, signal: 1230, train: [1310,2600], rack: R(1560,296,190,10,one), bell: 1715, crowd: R(1770,250,80,150),
  jolt: [1890,2480], poles: [1985,2115,2245,2375],
  road: [3000,3640], taxi: {w:104, gap:250, n:4, v:1.2, from:2880}, spray: [3960,4440],
  box: 4640, joint: 5060, last: 5460, wall: 5620, shrooms: [[4900,400]],
  hearts: [[130,365],[260,290],[675,245],[880,345],[1040,290],[1470,345],[1640,262],[2050,345],[2310,345],[2780,350],[3170,345],[3330,320],[3500,345],[3800,362],[4200,345],[4765,290],[4900,215],[5250,345],[5400,362]],
};
const LEVELS = [FOREST, HIMACHAL, GOA, WEDDING, MUMBAI];
const taxiX = (t, i) => MUMBAI.taxi.from + (t*MUMBAI.taxi.v + i*MUMBAI.taxi.gap) % (MUMBAI.taxi.gap*MUMBAI.taxi.n);
const joltAt = t => t%210, waveAt = t => t%180;                      // jolt: warning from 115, push 145-195. wave: crash from 100
const dry = (s, b) => s.umb > 0 && Math.abs(b.x-s.p[1].x) < 85;        // under Saili's umbrella
const byPole = b => MUMBAI.poles.some(x => Math.abs(b.x+b.w/2-x) < 14+b.w/2);
// four columns, a low and a high tile in each: only one of the pair is real
const tiles = WEDDING.real.flatMap((up, i) => [0,1].map(k => R(1230+i*120, k ? 340 : 400, 66, 10, {one:1, col:i, real:k === up})));
const lampsDone = s => s.shade.every(Boolean), hung = s => s.gar.every(g => g === 3);
const ghostX = (s, i) => WEDDING.ghosts[i][0] + WEDDING.ghosts[i][1]*Math.sin(s.time/62 + i*2);
const springTop = t => { const {hi, lo} = HIMACHAL.spring; return (hi+lo)/2 - (lo-hi)/2*Math.max(-1, Math.min(1, 1.5*Math.sin(t/42))); };
const body = x => ({x, y:400-H, w:W, h:H, vx:0, vy:0, coy:0, buf:0, pj:false, pa:false, bn:false, lift:false, cast:0, face:1, cp:0, ride:false, fly:false});
const hit = (a, b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
const create = (lv = 0) => ({lv, p:[body(60), body(110)], link:null, req:null, cool:0, gate:false, rock:!!LEVELS[lv].rock, moon:0,
  locked:false, power:false, lt:0, ly:400, done:false, time:0, falls:0, hearts:LEVELS[lv].hearts.map(() => false),
  frozen:0, top:400, frost:0, fire:false, wheel:false, down:[false,false], last:0, cx:HIMACHAL.car.x0, cv:0, to:0, floes:[0,0,0,0],
  tide:416, ebb:0, sea:486, afloat:false, tilt:-1, down2:-1, awn:false, bx:GOA.boat.x0, bv:0,
  lamps:[0,0,0], shade:[false,false,false], show:0, known:[false,false,false,false], sym:0, gar:[0,0,0], sunT:0, moonT:0, grand:false, swept:0,
  trol:MUMBAI.trolley.x0, tr:0, toff:-2700, sc:0, sv:0, rem:1500, crowd:true, umb:0, sp:0, join:0, neck:false, fizz:0});
const deck = s => s.sea-16, sawY = (s, i) => 380 + (i ? 20 : -20)*s.tilt; // tilt -1: left end down

const lit = (s, q) => Math.abs(s.p[0].x+11-q.x-37) < GOA.light && s.p[0].y < 560; // Austin's glow makes the cave stones real
function solids(s) {
  const L = LEVELS[s.lv], a = [...L.islands, R(-40,-900,40,2000), R(L.end,-900,40,2000)];
  if (s.rock) a.push(L.rock);
  if (s.lv === 0) {
    a.push(R(L.gate.x,-900,L.gate.w,900+L.gate.y));
    if (!s.gate) a.push(L.gate);
    if (s.moon > 0 || s.locked) a.push(L.moonBridge);
    if (s.link) a.push(L.bond);
    a.push({...L.lift, y:s.ly, on:'lift'});
  } else if (s.lv === 2) {
    a.push(...L.planks, R(s.bx, deck(s), L.boat.w, 10, {one:1, on:'sail'}));
    if (s.awn) a.push(...L.awnings);
    L.saw.forEach((x, i) => a.push(R(x-30, sawY(s, i), 60, 10, {one:1, on:'saw'+i})));
    L.stones.forEach(q => { if (lit(s, q)) a.push(q); });
  } else if (s.lv === 3) {
    const open = [lampsDone(s), s.sym === 3, hung(s), s.grand];
    a.push(...L.planks, ...tiles.filter(q => q.real).map(q => ({...q, on:'t'+q.col})));
    L.doors.forEach((d, i) => { a.push(R(d.x,-900,d.w,900+d.y)); if (!open[i]) a.push(d); });
  } else if (s.lv === 4) {
    const T = L.trolley, [t0, t1] = L.train;
    a.push(...L.planks, R(s.trol, T.y, T.w, 54, {on:'tro'}), R(t0,-900,t1-t0,1150));
    if (s.tr < 2) a.push(R(t0,-900,14,1300)); else a.push(R(t0,400,t1-t0,500), L.rack);  // the platform gate opens once the train has stopped
    if (s.tr > 2) a.push(R(t0-14,-900,14,1300));
    if (s.tr < 5) a.push(R(t1,-900,14,1300));
    if (s.crowd) a.push(L.crowd);
    for (let i=0; i<L.taxi.n; i++) a.push(R(taxiX(s.time, i), 400, L.taxi.w, 10, {one:1, on:'x'+i}));
  } else {
    a.push(...L.planks, R(s.cx, L.car.y, L.car.w, 10, {one:1, on:'car'}));
    if (s.frozen > 0) a.push(R(L.spring.x, s.top, L.spring.w, 10, {one:1, on:'ice'}));
    L.floes.forEach((f, i) => { if (s.floes[i] < 55) a.push({...f, on:'f'+i}); });
  }
  return a;
}
function move(b, i, so, glide, shrooms, push = 0) {
  const dir = (i.r?1:0) - (i.l?1:0), want = dir * (i.run ? 4.2 : 2.7);
  const grip = b.coy > 0 ? .55 : .42;
  if (dir) b.fly = false;
  if (!b.fly) b.vx += Math.max(-grip, Math.min(grip, want - b.vx));
  if (dir) b.face = dir;
  b.buf = i.j && !b.pj ? 8 : b.buf - 1;
  if (b.buf > 0 && b.coy > 0) { b.vy = -8; b.buf = b.coy = 0; b.bn = false; }
  if (b.vy >= 0) b.bn = false;
  b.pj = !!i.j;
  // rounded jump arc: letting go early bends it over instead of cutting it, and the top floats a touch
  const pull = b.vy < 0 && !i.j && !b.bn ? .95 : Math.abs(b.vy) < 1.4 && (i.j || b.bn) ? .31 : .4;
  b.vy = Math.min(9, b.vy + pull);
  if (glide && i.j && b.vy > 1.2) b.vy = Math.max(1.2, b.vy - .4 - (b.vy-1.2)*.22);
  b.x += b.vx;
  for (const w of so) if (!w.one && hit(b, w)) { b.x = b.vx > 0 ? w.x-b.w : w.x+w.w; b.vx = 0; }
  if (push) { b.x += push; for (const w of so) if (!w.one && hit(b, w)) b.x = push > 0 ? w.x-b.w : w.x+w.w; }
  const foot = b.y + b.h;
  b.y += b.vy; b.coy--; b.lift = false;
  for (const w of so) if (hit(b, w)) {
    if (w.one && !(b.vy >= 0 && foot <= w.y+3)) continue;
    if (b.vy >= 0) { b.y = w.y-b.h; b.coy = 6; b.lift = w.on || false; b.ride = b.lift; b.fly = false; } else b.y = w.y+w.h;
    b.vy = 0;
  }
  for (const [x, y] of shrooms) if (b.vy >= 0 && foot <= y+1 && b.y+b.h >= y-16 && b.x+b.w > x-17 && b.x < x+17) {
    b.y = y-16-b.h; b.vy = -11; b.coy = 0; b.bn = true;
  }
}
const near = s => Math.abs(s.p[0].x-s.p[1].x) <= 75 && Math.abs(s.p[0].y-s.p[1].y) <= 20;
function place(s) {
  const B = s.link.box;
  s.p.forEach((b, n) => Object.assign(b, {x:B.x + (n === s.link.left ? 0 : 28), y:B.y, vx:B.vx, vy:B.vy, face:B.face, coy:B.coy, lift:B.lift, ride:B.ride, fly:false}));
}
function release(s) { if (!s.link) return; place(s); s.link = null; s.cool = 30; }
function act(s, n, type) {
  if (type === 'release') return release(s);
  if (type === 'ask') { if (!s.link && !s.req && s.cool <= 0 && near(s)) s.req = {from:n, t:480}; return; }
  if (!s.req || s.req.from === n) return;
  if (type === 'yes' && near(s)) {
    const [a, b] = s.p, left = a.x <= b.x ? 0 : 1, lead = s.p[s.req.from], w = 50;
    const base = s.req.from === left ? lead.x : lead.x-28, so = solids(s);
    for (const dx of [0,-14,14,-28,28]) {   // nudge so the pair always fits beside walls
      const box = {...lead, x:base+dx, w};
      if (!so.some(v => !v.one && hit(box, v))) { s.link = {leader:s.req.from, left, box}; place(s); break; }
    }
  }
  if (type === 'yes' || type === 'no') { s.req = null; s.cool = type === 'no' ? 180 : 30; }
}
function step(s, inp) {
  if (s.done) return;
  const L = LEVELS[s.lv];
  s.time++; s.cool--; if (s.moon > 0) s.moon--;
  if (s.req && (--s.req.t <= 0 || !near(s))) s.req = null;
  const stands = (b, x, y) => Math.abs(b.x+11-x) < 26 && b.coy === 6 && Math.abs(b.y+H-y) < 1;
  if (s.lv === 0) s.gate = L.plates.some(x => s.p.some(b => stands(b, x, 400))) || s.p.some(b => hit(b, L.gate));
  s.p.forEach((b, n) => {
    if (b.cast > 0) b.cast--;
    if (inp[n].a && !b.pa) {
      b.cast = 28;
      const at = (x, y = 400, d = 48) => Math.abs(b.x+11-x) < d && Math.abs(b.y+H-y) < 60;
      if (n === 0) {
        if (L.rock && at(L.rock.x+23, L.rock.y+110, 76)) s.rock = false;
        if (s.lv === 0) { if (at(L.sun)) s.locked = true; if (at(L.liftSun)) s.power = true; }
        else if (s.lv === 1 && at(L.fire, 262, 75)) s.fire = true;
        else if (s.lv === 3) { L.lamps.forEach(([x, y], i) => { if (at(x, y, 56)) s.lamps[i] = 540; }); if (at(L.suns)) s.sunT = 720; }
        else if (s.lv === 4) { if (at(L.signal, 400, 65) && s.tr === 0) s.tr = 1; if (at(L.box, 400, 60) && !s.sp && !s.neck) s.sp = L.box; }
      } else if (s.lv === 0) { if (L.moons.some(x => at(x))) s.moon = 600; }
      else if (s.lv === 2) {
        if (at(L.shells[0], 400, 60)) s.ebb = 780;
        if (at(L.shells[1], 400, 60)) s.afloat = true;
      } else if (s.lv === 3) {
        L.lamps.forEach(([x, y], i) => { if (at(x, y, 56) && s.lamps[i] > 0) s.shade[i] = true; });
        if (b.x > 1060 && b.x < 1900) s.show = 330;
        if (at(L.moons)) s.moonT = 720;
      } else if (s.lv === 4) {
        if (s.tr === 2 && s.p.every(q => q.x > L.train[0]+8 && q.x < L.train[1])) s.tr = 3;
        else if (b.x > L.spray[1]+120) { s.umb = 0; if (at(L.joint, 400, 75)) s.join = 120; }  // by the lamps her magic is moonlight, not the umbrella
        else if (b.x > 3650) s.umb = 420;
      } else {
        if (Math.abs(b.x+11-1110) < 260) { s.frozen = 660; s.top = springTop(s.time); }
        if (b.x > 3470 && b.x < 4130) { s.frost = 600; s.floes = s.floes.map(() => 0); }
      }
    }
    b.pa = !!inp[n].a;
  });
  if (s.power) s.lt++;
  const riders = s.link ? [s.link.box] : s.p;
  if (s.lv === 0) {
    const ly = 320 + 80*Math.max(-1, Math.min(1, 1.5*Math.cos(s.lt/75)));
    for (const b of riders) if (b.lift === 'lift') b.y = ly - b.h;
    s.ly = ly;
  } else if (s.lv === 2) {
    if (s.ebb > 0) s.ebb--;
    const T = L.tide, go = (v, to, d) => v + Math.max(-d, Math.min(d, to-v));
    s.tide = go(s.tide, s.ebb > 0 ? T.lo : T.hi, 1.3);
    s.sea = go(s.sea, s.afloat ? 414 : 486, .6);
    if (s.p.some(b => stands(b, L.bell, 230))) s.awn = true;
    // surfboard seesaw: landing on the raised end throws whoever waits on the low end
    const up = s.down2 < 0 ? 1 : 0;
    if (!s.link && s.p.some(b => b.lift === 'saw'+up)) {
      s.down2 = up ? 1 : -1;
      for (const b of s.p) if (b.lift !== 'saw'+up && Math.abs(b.x+11-L.saw[1-up]) < 36 && b.coy > 3 && b.y+H > 390)
        Object.assign(b, {vy:-13, vx:(2618-b.x)/44, coy:0, bn:true, fly:true, face:1, lift:false, y:b.y-2});
    }
    s.tilt = go(s.tilt, s.down2, .2);
    for (const b of riders) if (b.lift === 'saw0' || b.lift === 'saw1') b.y = sawY(s, +b.lift[3]) - b.h;
    // the boat sails with both aboard, and comes back for anyone left on the dock
    const on = b => b.ride === 'sail', B = L.boat, both = s.p.every(on);
    const gap = (s.afloat && (both || !s.p.some(b => b.x < B.x0-8)) && s.p.some(b => on(b) || b.x > 4680) ? B.x1 : B.x0) - s.bx;
    s.bv += Math.max(-.04, Math.min(.04, Math.sign(gap)*Math.min(2.2, Math.sqrt(Math.abs(gap)*.07)) - s.bv));
    if (Math.abs(gap) < .6 && Math.abs(s.bv) < .4) s.bv = gap;
    const ox = s.bx; s.bx = Math.max(B.x0, Math.min(B.x1, s.bx+s.bv)); if (s.bx === ox) s.bv = 0;
    for (const b of riders) { if (on(b)) b.x += s.bx-ox; if (b.lift === 'sail') b.y = deck(s)-b.h; }
  } else if (s.lv === 3) {
    // a lamp burns until the wind takes it, unless Saili's moon glass is around it
    s.lamps = s.lamps.map((v, i) => s.shade[i] ? 540 : Math.max(0, v-1));
    if (s.show > 0) s.show--;
    riders.forEach(b => { if (b.lift && b.lift[0] === 't') s.known[+b.lift[1]] = true; });
    if (s.sym < 3) { const k = L.seq[s.sym], lo = L.low[k], hi = L.high[L.highAt.indexOf(k)]; if (s.p.some(b => stands(b, lo, 400)) && s.p.some(b => stands(b, hi, 290))) s.sym++; }
    s.p.forEach((b, n) => {
      L.garlands.forEach(([x, y], i) => { if (!s.gar[i] && Math.abs(b.x+11-x) < 28 && Math.abs(b.y+18-y) < 34) s.gar[i] = n+1; });
      if (Math.abs(b.x+11-L.arch) < 60 && b.y > 300) s.gar = s.gar.map(g => g === n+1 ? 3 : g);
    });
    // shadows carry anyone who walks alone back to the ballroom door; two hands together part them
    if (!s.link && !s.grand) for (const b of s.p) if (b.y+H > 300 && L.ghosts.some((g, i) => Math.abs(b.x+11-ghostX(s, i)) < 24)) {
      const [x, y] = L.spawns[L.ball]; s.swept++; b.cp = L.ball; Object.assign(b, {x:x+(b === s.p[1] ? 26 : 0), y:y-H, vx:0, vy:0, face:1, lift:false, ride:false, fly:false});
    }
    if (s.sunT > 0) s.sunT--; if (s.moonT > 0) s.moonT--;
    if (s.sunT > 0 && s.moonT > 0) s.grand = true;
  } else if (s.lv === 4) {
    // the luggage trolley is too heavy for one
    const T = L.trolley, low = b => Math.abs(b.y+H-400) < 1 && Math.abs(b.x+b.w-s.trol) < 4;
    const heave = s.link ? inp[s.link.leader].r && low(s.link.box) : s.p.every((b, n) => inp[n].r && low(b));
    if (heave && s.trol < T.x1) { const d = Math.min(1.5, T.x1-s.trol); s.trol += d; for (const b of riders) if (low({...b, x:b.x+d})) b.x += d; }
    // train: 0 none, 1 arriving, 2 at the platform, 3 running, 4 braking, 5 at the last stop
    if (s.tr === 1) { s.toff += Math.max(.5, Math.min(17, -s.toff*.028)); if (s.toff >= 0) { s.toff = 0; s.tr = 2; } }
    if (s.tr === 3) { s.sv = Math.min(13, s.sv+.06); if (s.p.every(b => b.x > 2490)) s.tr = 4; }
    if (s.tr === 4) { s.sv = Math.min(s.sv, Math.max(.35, s.rem*.022)); s.rem -= s.sv; if (s.rem <= 0) { s.rem = 0; s.sv = 0; s.tr = 5; } }
    s.sc += s.sv;
    if (s.crowd && s.tr === 3 && s.p.some(b => stands(b, L.bell, L.rack.y))) s.crowd = false;
    for (const b of riders) if (b.ride && b.ride[0] === 'x') { const i = +b.ride[1], d = taxiX(s.time, i)-taxiX(s.time-1, i); if (d > 0) b.x += d; }
    if (s.umb > 0) s.umb--; if (s.join > 0) s.join--; if (s.fizz > 0) s.fizz--;
    if (s.sp > 0 && !s.neck) { const was = s.sp; s.sp += 2.4; if (was < L.joint && s.sp >= L.joint && !s.join) { s.sp = 0; s.fizz = 60; } if (s.sp >= L.last) s.neck = true; }
  } else {
    if (s.frozen > 0) s.frozen--;
    if (s.frost > 0) s.frost--;
    // whoever stands on a winch brings the cable car to the other one, then carries them across
    const down = s.p.map(b => L.winch.some(x => stands(b, x, 262)));
    down.forEach((v, i) => { if (v && !s.down[i]) s.last = i; }); s.down = down; // the newest press wins
    const n = down[s.last] ? s.last : down.indexOf(true), q = s.p[n === 1 ? 0 : 1], C = L.car;
    s.wheel = n >= 0;
    if (n >= 0) s.to = q.lift === 'car' ? 1 : q.x < 2030 ? 0 : 1;
    const gap = (s.to ? C.x1 : C.x0) - s.cx;
    s.cv += Math.max(-.05, Math.min(.05, Math.sign(gap)*Math.min(3, Math.sqrt(Math.abs(gap)*.09)) - s.cv));
    if (Math.abs(gap) < .6 && Math.abs(s.cv) < .4) s.cv = gap;
    const ox = s.cx; s.cx = Math.max(C.x0, Math.min(C.x1, s.cx+s.cv)); if (s.cx === ox) s.cv = 0;
    for (const b of riders) if (b.ride === 'car') b.x += s.cx-ox;
    s.floes = s.floes.map((c, i) => c >= 55 ? (c > 210 ? 0 : c+1) : s.frost > 0 ? c : riders.some(b => b.lift === 'f'+i) || c ? c+1 : 0);
  }
  const so = solids(s), windy = b => s.lv === 1 && b.x > L.wind[0] && b.x < L.wind[1];
  const shove = b => { if (s.lv !== 4) return 0; const m = b.x+b.w/2, j = joltAt(s.time);
    if (s.tr === 3 && m > L.jolt[0] && m < L.jolt[1] && j >= 145 && j < 195 && !byPole(b)) return -6.5;
    return m > L.spray[0] && m < L.spray[1] && waveAt(s.time) >= 100 && !dry(s, b) ? -10 : 0; };
  // in Mumbai you can stand on each other's shoulders
  const lap = (b, o) => s.lv === 4 && o.coy === 6 && !o.lift ? [...so, R(o.x-5, o.y, 32, 8, {one:1, on:'hd'})] : so;
  if (s.link) { const b = s.link.box; move(b, inp[s.link.leader], so, false, L.shrooms, windy(b) ? -1.2 : shove(b)); place(s); }
  else s.p.forEach((b, n) => move(b, inp[n], lap(b, s.p[1-n]), n === 1, L.shrooms, windy(b) ? -5.2 : shove(b)));
  const lost = b => b.y > 640 || L.water && b.x > L.water[0] && b.x < L.water[1] && b.y > L.water[2]
    || s.lv === 4 && b.x+11 > L.road[0] && b.x+11 < L.road[1] && b.y+H > 436
    || s.lv === 2 && (b.x+11 > L.tide.x0 && b.x+11 < L.tide.x1 && b.y+H > s.tide+26 || b.x+11 > L.sea[0] && b.x+11 < L.sea[1] && b.y+H > s.sea+22);
  if (s.p.some(lost)) {
    release(s);
    s.p.forEach((b, n) => { if (lost(b)) { const [x, y] = L.spawns[b.cp]; s.falls++; Object.assign(b, {x:x+n*26, y:y-H-30, vx:0, vy:0, face:1, lift:false, ride:false, fly:false}); } });
  }
  for (const b of s.p) {
    if (b.coy === 6 && !b.lift) L.spawns.forEach(([x, y], i) => { if (b.x >= x-20 && Math.abs(b.y+H-y) < 1) b.cp = Math.max(b.cp, i); });
    L.hearts.forEach(([x, y], i) => { if (!s.hearts[i] && hit(b, R(x-15,y-17,30,34))) s.hearts[i] = true; });
  }
  s.done = s.lv === 4 ? s.neck && !!s.link && s.p.every(b => Math.abs(b.x+11-L.wall) < 110 && b.coy === 6) : s.lv === 3 ? s.grand && !!s.link && s.p.every(b => Math.abs(b.x+11-L.mandap) < 80 && b.coy === 6) : s.lv === 2 ? !!s.link && s.p.every(b => Math.abs(b.x+11-L.sunset) < 110 && b.coy === 6) : s.lv === 0 ? s.p.every(b => Math.abs(b.x+11-L.door) < 50 && b.coy === 6) : s.fire && s.p.every(b => Math.abs(b.x+11-L.fire) < 110 && b.coy === 6);
}
function hint(s) {
  const [a, b] = s.p, m = Math.min(a.x, b.x), M = Math.max(a.x, b.x);
  if (s.done) return '';
  if (s.lv === 4) {
    const L = MUMBAI;
    if (m < 640) return M > 640 ? 'Now bring the other one over' : s.trol < L.trolley.x1 ? (M < 200 ? 'Off to Marine Drive by local train! The ticket office is in the way' : s.link ? 'Push together!' : 'That trolley is too heavy alone. Hold hands and push it to the wall') : 'Climb the trolley and hop over the ticket office';
    if (s.tr === 0) return M < 1100 ? 'Head for the signal at the end of the platform' : 'Austin: turn the signal red so the train stops';
    if (s.tr === 1) return 'Here comes the local';
    if (s.tr === 2) return m > L.train[0] ? 'Saili: turn the signal green with magic' : 'Get in, both of you';
    if (s.tr === 3) { if (s.crowd) return a.lift === 'hd' || b.lift === 'hd' || M < 1850 && Math.min(a.y, b.y) < 270 ? 'Ring the bell on the luggage rack' : 'Packed! Stand on each other’s shoulders to reach the rack'; if (m < 2480) { const j = joltAt(s.time); return j >= 115 && j < 195 ? 'Hold a pole!' : 'The train jolts. Run from pole to pole'; } return 'Wait at the front door'; }
    if (s.tr === 4) return 'Next station, Churchgate';
    if (m < 2990) return 'The road is flooded! Hop on a taxi';
    if (m < 3640) return 'Ride the taxis across';
    if (m < 4440) return m < 3900 && M < 3900 ? 'Marine Drive! Mind the big waves' : s.umb > 60 ? 'Stay close under the umbrella and keep walking' : 'Saili: open your umbrella with magic. Austin: stay close to her';
    if (!s.neck) return s.fizz ? 'So close! The spark needs moonlight at the broken lamp' : s.sp ? (s.sp > L.joint ? 'Look at the lights!' : 'Saili: use magic at the broken lamp as the spark arrives') : Math.abs(b.x+11-L.joint) < 75 ? 'Austin: send a spark from the switch box' : 'The Queen’s Necklace is dark. Saili: wait by the broken lamp';
    return s.link ? 'Sit on the sea wall together' : 'Hold hands. The chai is ready';
  }
  if (s.lv === 3) {
    const L = WEDDING;
    if (!lampsDone(s)) { const i = L.lamps.findIndex(([x], k) => s.lamps[k] > 0 && !s.shade[k]); return M < 300 ? 'The palace has gone dark on the wedding night. Who took the lights?' : i >= 0 ? 'Saili: shield the flame with magic before the wind blows it out' : 'Austin: light the brass lamps with magic'; }
    if (m < 1740) return M < 1000 ? 'The palace door is open' : s.show > 0 ? 'Only the glowing tiles are real. Remember them!' : s.known.every(Boolean) ? 'The path is found. Bring both across' : 'Some tiles are only shadows. Saili: reveal the real ones with magic';
    if (s.sym < 3) return M < 1850 ? 'The door wants matching signs. Find the plates ahead' : `Find the two ${['lotus','peacock feather','oil lamp'][L.seq[s.sym]]} plates: one of you below, one above`;
    if (!hung(s)) { if (m < 2660) return 'The door is open. Three garlands are missing inside'; if (s.gar.some(g => g === 1 || g === 2)) return 'Take the garland to the bare arch'; return !s.gar[0] ? 'Bounce on the dhol to reach the first garland' : !s.gar[1] ? 'Saili: glide from the balcony to the far ledge' : 'Austin: melt the wax seal on the old trunk'; }
    if (!s.grand) { if (m < 4700) return s.link ? 'The shadows part for you. Mind the gaps in the floor' : m < 3600 ? 'The arch is dressed. Into the ballroom' : 'Shadows carry off anyone alone. Hold hands'; return s.sunT > 0 ? 'Saili: now wake the moon lamp' : s.moonT > 0 ? 'Austin: now light the sun lamp' : 'A little monkey has the lights! Light the sun and moon lamps for it'; }
    return m < 5080 ? 'Look at you two! Walk out to the mandap' : s.link ? 'Stand under the flowers together' : 'Hold hands under the mandap';
  }
  if (s.lv === 2) {
    if (m < 1060) return M < 380 ? 'Head down the beach to the moon shell' : s.ebb > 150 ? 'The tide is out. Hurry across the sand to the cave' : s.ebb > 0 ? 'The sea is coming back. Hurry!' : 'Saili: use magic at the moon shell to pull the tide out';
    if (m < 1790) return a.x > 1790 ? 'Austin: go back to the middle stone and light the way' : 'The stones are only real in Austin’s light. Stay close to him';
    if (s.rock) return 'A sleepy crab! Austin: warm it up with magic';
    if (m < 2590) return s.awn ? 'The awnings are open. Climb up' : M > 2590 ? 'Stand on the plate to open the awnings' : 'One waits on the low end of the surfboard, the other jumps onto the high end';
    if (m < 3230) return 'Hop across the rooftops to the harbour';
    if (!s.afloat) return 'Saili: use the moon shell to float the boat';
    if (m < 4690) return s.p.every(b => b.ride === 'sail') ? 'Enjoy the ride, and jump for the hearts' : M > 4690 ? 'Step onto the beach' : 'The boat sails when you are both aboard';
    return s.link ? 'Walk to the driftwood and watch the sunset' : 'Hold hands for the sunset';
  }
  if (s.lv === 1) {
    if (m < 1150) return M < 700 ? 'Follow the snow towards the mountains' : s.frozen > 0 ? (s.top <= 334 ? 'Climb the ice before it melts' : 'Too low. Freeze it again when the spring is tall') : 'Saili: use magic to freeze the hot spring while it is tall';
    if (s.rock) return 'Austin: melt the ice wall with magic';
    if (m < 2350) return M < 2350 ? 'One stands on the winch, the other rides the cable car' : 'Now use this winch to bring the other one across';
    if (m < 3410) return s.link ? 'Lean in together, all the way through the wind' : 'This wind is too strong alone. Hold hands';
    if (m < 4100) return 'The ice cracks underfoot. Keep moving, or let Saili freeze it solid';
    return s.fire ? 'Sit by the fire together' : 'Austin: light the campfire';
  }
  if (m < 940) return M < 700 ? 'Jump across to the great tree' : 'One stands on a glowing plate, the other goes through the tree';
  if (s.rock) return 'Austin: use magic on the cracked boulder';
  if (!s.locked) return a.x > 1740 ? 'Austin: light the sun crystal so the bridge stays'
    : b.x > 1740 ? 'Saili: call the bridge again from this side' : s.moon > 0 ? 'Austin: run across before the moon bridge fades' : 'Saili: use magic at the moon crystal';
  if (m < 1740) return 'The bridge is safe now. Bring both across';
  if (!s.power) return 'Austin: wake the leaf lift with the sun crystal';
  if (m < 2140) return 'Ride the leaf up';
  if (m < 3060) return s.link ? 'Cross together, and don’t let go' : 'Stand close and hold hands to grow the bond bridge';
  return 'Step into the moon gate together';
}
return {levels:LEVELS, taxiX, joltAt, waveAt, dry, tiles, lampsDone, hung, ghostX, springTop, deck, sawY, lit, create, step, act, release, near, hint};
})();
if (typeof module !== 'undefined') module.exports = G;

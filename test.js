const G = require('./game.js'), assert = require('assert');
const idle = () => [{}, {}], run = (s, i, n) => { for (let k=0; k<n; k++) G.step(s, i); };
// hand-holding, both directions
for (const lead of [0,1]) {
  const s = G.create(); run(s, idle(), 5);
  G.act(s, lead, 'ask'); G.act(s, lead, 'yes'); assert(!s.link, 'no self-accept');
  G.act(s, 1-lead, 'no'); assert(!s.link && !s.req, 'decline'); run(s, idle(), 200);
  G.act(s, lead, 'ask'); run(s, idle(), 490); G.act(s, 1-lead, 'yes'); assert(!s.link, 'expired');
  G.act(s, lead, 'ask'); G.act(s, 1-lead, 'yes'); assert(s.link, 'accepted');
  const x = s.p[1-lead].x, i = idle(); i[lead] = {r:true}; run(s, i, 30);
  assert(s.p[1-lead].x > x+40, 'follower moves'); assert(Math.abs(Math.abs(s.p[0].x-s.p[1].x)-28) < .01);
  i[lead] = {j:true}; run(s, i, 8); const y = s.p[1-lead].y; assert(y < 350, 'follower jumps');
  G.act(s, 1-lead, 'release'); G.act(s, 1-lead, 'release'); assert(!s.link && s.p[1-lead].y === y, 'mid-air release');
}
// closed door blocks; glide cannot skip either gap
{ const s = G.create(); s.p[0].x = 850; run(s, [{r:1},{}], 100); assert(s.p[0].x+22 <= 900); }
for (const [x, y, far] of [[1200,364,1760],[2500,204,3080]]) for (let d=0; d<40; d++) {
  const s = G.create(); s.rock = false; Object.assign(s.p[1], {x, y}); const e = x===1200?1300:2600; let j = false;
  for (let k=0; k<300 && s.falls===0; k++) { if (s.p[1].x > e-30+d*1.3) j = true; G.step(s, [{},{r:1,run:1,j}]); assert(!(s.p[1].x > far-22 && s.p[1].coy > 0), 'glide skipped a gap'); }
}
// full level, controlling one character at a time (solo mode)
{ const s = G.create();
  const go = (n, x, run_=true) => { let k=0; const d = Math.sign(x-s.p[n].x);
    while (!s.done && (x-s.p[n].x)*d > 4) { const b = s.p[n], i = idle(), f = b.x+(d>0?22:0);
      const edge = b.coy > 0 && G.levels[s.lv].islands.some(q => Math.abs(b.y+36-q.y)<1 && (d>0 ? f>q.x+q.w-8 && f<q.x+q.w+8 : false)) && !((s.locked||s.moon>0)&&f>1280&&f<1320) && !(s.link&&f>2580&&f<2620) && !(f>2040&&f<2080);
      i[n] = {r:d>0, l:d<0, run:run_, j:edge || b.vy<0}; G.step(s, i); assert(++k < 2000, `stuck ${n} at ${b.x|0},${b.y|0} going ${x}`); }
    run(s, idle(), 25); };
  const magic = n => { const i = idle(); i[n] = {a:true}; run(s, i, 2); run(s, idle(), 2); };
  go(0,790); go(1,1050); assert(s.p[1].x > 960); go(0,1040); go(0,1095);
  magic(0); assert(!s.rock); go(1,1230); magic(1); assert(s.moon); go(0,1850); magic(0); assert(s.locked); go(1,1830);
  go(0,1980); magic(0); assert(s.power);
  for (const n of [0,1]) { let k=0; while (s.ly<400) { run(s,idle(),1); k++; } go(n,2098,false); while (s.ly>240) run(s,idle(),1); go(n,2300+n*30); }
  assert(s.p.every(b => b.y === 204)); G.act(s,0,'ask'); G.act(s,1,'yes'); assert(s.link); go(0,3120); G.act(s,1,'release');
  go(0,3455,false); assert(!s.done, 'needs both'); go(1,3470,false); assert(s.done, 'finished'); assert.strictEqual(s.falls, 0);
  console.log('Solo run finished in', Math.round(s.time/60), 's of game time');
}
{ const s = G.create(1), H = G.levels[1]; run(s, idle(), 5);
  const go = (n, x, o = {}) => { let k = 0; const d = Math.sign(x-s.p[n].x); while (!s.done && (x-s.p[n].x)*d > 4) { const b = s.p[n], i = idle(), f = b.x+(d>0?22:0), jump = b.vy < 0 || b.coy > 0 && (o.at||[]).some(a => f > a && f < a+10); i[n] = {r:d>0, l:d<0, run:!o.walk, j:jump}; G.step(s, i); assert(++k < 2500, `stuck ${n} at ${b.x|0},${b.y|0} going ${x}`); } run(s, idle(), 25); };
  const magic = n => { const i = idle(); i[n] = {a:true}; run(s, i, 2); run(s, idle(), 2); };
  // the wind stops one person alone
  { const w = G.create(1); Object.assign(w.p[0], {x:2600, y:226, cp:3}); run(w, [{r:1,run:1},{}], 400); assert(w.p[0].x < 2720, 'wind blocks one alone'); }
  go(0,930,{at:[608]}); go(1,880,{at:[608]});
  while (G.springTop(s.time) > 300) run(s, idle(), 1); magic(1);
  for (const n of [1,0]) { go(n,1000,{at:[960],walk:1}); assert(s.p[n].y === 304, 'plank'); go(n,1100,{at:[1034],walk:1}); assert(s.p[n].lift === 'ice', 'on the ice'); go(n,1240+n*40,{at:[1138],walk:1}); }
  assert(s.p.every(b => b.y === 226)); go(0,1340); magic(0); assert(!s.rock);
  go(0,1520); go(1,1745); assert(s.p[1].lift === 'car'); let k = 0; while (s.cx < 2256 && k++ < 900) run(s, idle(), 1); assert.strictEqual(s.p[1].lift, 'car'); console.log('ride frames', k);
  go(1,2480); k = 0; while (s.cx > 1704 && k++ < 900) run(s, idle(), 1); go(0,1745); k = 0; while (s.cx < 2256 && k++ < 900) run(s, idle(), 1); go(0,2450);
  G.act(s,0,'ask'); G.act(s,1,'yes'); assert(s.link); go(0,3470,{at:[2992]}); G.act(s,1,'release');
  for (const n of [0,1]) go(n,4300+n*40,{at:[3552,3670,3796,3922,4048],walk:1});
  go(1,4500); assert(!s.done); go(0,4480); assert(!s.done, 'needs the fire'); magic(0); run(s, idle(), 2); assert(s.done); assert.strictEqual(s.falls, 0);
  console.log('Himachal solo run', Math.round(s.time/60), 's');
}
{ const s = G.create(1); Object.assign(s.p[0], {x:3620, y:254, cp:4}); run(s, idle(), 120); assert(s.falls === 1, 'thin ice breaks'); }
const goer = s => (n, x, o = {}) => { let k = 0; const d = Math.sign(x-s.p[n].x); while (!s.done && (x-s.p[n].x)*d > 4) { const b = s.p[n], i = idle(), f = b.x+(d>0?22:0), jump = b.vy < 0 || o.glide && b.coy < 0 || b.coy > 0 && (o.at||[]).some(a => d > 0 ? f > a && f < a+10 : f < a && f > a-10); i[n] = {r:d>0, l:d<0, run:!o.walk, j:jump}; G.step(s, i); assert(++k < 2500, `lv${s.lv+1} stuck ${n} at ${b.x|0},${b.y|0} going ${x}`); } run(s, idle(), 25); };
const caster = s => n => { const i = idle(); i[n] = {a:true}; run(s, i, 2); run(s, idle(), 2); };
{ const s = G.create(2); run(s, idle(), 5); const go = goer(s), magic = caster(s);
  // glide cannot cross the channel or the cave gap
  for (const [x, far, cp] of [[540,1080,0],[1240,1800,1]]) for (let d=0; d<40; d++) { const w = G.create(2); Object.assign(w.p[1], {x, y:364, cp}); let j = false; const e = x === 540 ? 640 : 1340; for (let k=0; k<320 && !w.falls; k++) { if (w.p[1].x > e-30+d*1.3) j = true; G.step(w, [{},{r:1,run:1,j}]); assert(!(w.p[1].x > far-22 && w.p[1].coy > 0), 'goa glide skip'); } }
  go(1,550); magic(1); run(s, idle(), 80); assert(s.tide > 500);
  for (const n of [1,0]) go(n,1150-n*30,{at:[994,1074]}); assert.strictEqual(s.falls, 0); assert(s.p.every(b => b.y === 364));
  const stones = [1330,1464,1599,1734]; go(0,1562,{at:stones,walk:1}); assert(s.p[0].y === 364, 'middle stone');
  go(1,1840,{at:stones,walk:1}); go(0,1860,{at:[1599,1734],walk:1}); assert(s.p.every(b => b.y === 364)); assert.strictEqual(s.falls, 0);
  go(0,2110); magic(0); assert(!s.rock); go(1,2329); go(0,2449,{at:[2420],walk:1}); run(s, idle(), 60); assert(s.p[1].y === 194, 'launched to the roof');
  go(1,2750); assert(s.awn); go(0,2550); for (let k=0;k<3;k++) { run(s, [{j:true, r:k===2},{}], 45); run(s, idle(), 10); } go(0,2640); assert(s.p[0].y === 194, 'climbed the awnings');
  for (const n of [1,0]) go(n,3380-n*20,{at:[2808,3030],walk:1}); assert(s.p.every(b => b.y === 364), 'harbour'); assert.strictEqual(s.falls, 0);
  magic(1); assert(s.afloat); run(s, idle(), 150); go(0,3720); run(s, idle(), 60); assert(s.bx < 3640, 'waits for both'); go(1,3680); let k = 0; while (s.bx < 4540 && k++ < 1500) run(s, k%90 < 30 ? [{j:true},{j:true}] : idle(), 1); run(s, idle(), 60); assert(s.p.every(b => b.lift === 'sail'), 'still aboard');
  go(0,5000); go(1,5030); assert(!s.done, 'needs hands'); G.act(s,0,'ask'); G.act(s,1,'yes'); run(s, idle(), 5); assert(s.done); assert.strictEqual(s.falls, 0);
  console.log('Goa solo run', Math.round(s.time/60), 's');
}
{ const s = G.create(2); s.afloat = true; s.sea = 414; Object.assign(s.p[0], {x:4100, y:362, ride:'sail', lift:'sail', cp:5}); Object.assign(s.p[1], {x:3300, y:364, cp:5}); s.bx = 4050; run(s, idle(), 700); assert(s.bx < 3636 && s.p[0].lift === 'sail', 'boat returns for the one left behind'); }
// ---- The Wedding Mystery ----
{ const s = G.create(3), L = G.levels[3]; run(s, idle(), 5); const go = goer(s), magic = caster(s);
  { const w = G.create(3); w.p[0].x = 1000; run(w, [{r:1},{}], 80); assert(w.p[0].x+22 <= 1060, 'door 1 shut'); }
  { const w = G.create(3); w.p[0].x = 430; caster(w)(0); assert(w.lamps[0] > 0); run(w, idle(), 600); assert(w.lamps[0] === 0 && !w.shade[0], 'the wind blows an unshielded lamp out'); }
  for (let d=0; d<40; d++) { const w = G.create(3); w.shade = [true,true,true]; Object.assign(w.p[1], {x:1100, y:364}); let j = false; for (let k=0; k<320 && !w.falls; k++) { if (w.p[1].x > 1150+d*1.3) j = true; G.step(w, [{},{r:1,run:1,j}]); assert(!(w.p[1].x > 1708 && w.p[1].coy > 0), 'glide skips the hidden path'); } }
  // 1. lamps: he lights, she shields
  go(0,430); go(1,400); magic(0); magic(1); assert(s.shade[0]);
  for (const n of [0,1]) { go(n,760+n*22,{at:[600,712]}); assert(s.p[n].y === 226, 'balcony '+n+' '+s.p[n].y); } magic(0); magic(1); assert(s.shade[1]);
  go(0,930); go(1,900); magic(0); assert(!G.lampsDone(s)); magic(1); assert(G.lampsDone(s));
  // 2. hidden path
  for (const n of [1,0]) { go(n,1120); if (n) { magic(1); assert(s.show > 0); } go(n,1800,{at:[1168,1284,1404,1524,1644],walk:1}); assert(s.p[n].y === 364, 'crossed the hidden path'); } assert.strictEqual(s.falls, 0); assert.deepStrictEqual(s.known, [true,true,true,true]);
  // 3. matching symbols, one low and one high
  go(1,2050); go(1,2150,{at:[2106],walk:1}); go(1,2240,{at:[2180],walk:1}); assert(s.p[1].y === 254, 'mezzanine '+s.p[1].y);
  for (let q=0; q<3; q++) { const k = L.seq[q]; assert.strictEqual(s.sym, q); go(1,L.high[(L.highAt.indexOf(k))]-11,{walk:1}); assert.strictEqual(s.sym, q); go(0,L.low[k]-11,{walk:1}); assert.strictEqual(s.sym, q+1, 'pair '+q); }
  // 4. garlands
  go(1,2700); go(0,2760); 
  go(0,2852-11); { let k = 0; while (s.p[0].y !== 226 && k++ < 200) run(s, [{r:s.p[0].y < 300},{}], 1); } go(0,2940,{walk:1}); assert.strictEqual(s.gar[0], 1, 'garland on the balcony'); go(0,3380);
  magic(0); assert(!s.rock); go(0,3510); assert.strictEqual(s.gar[0], 3); assert.strictEqual(s.gar[2], 3);
  go(1,2852-11); { let k = 0; while (s.p[1].y !== 226 && k++ < 200) run(s, [{},{r:s.p[1].y < 300}], 1); } go(1,3290,{at:[3000],glide:1}); assert.strictEqual(s.p[1].y, 226, 'glided to the far ledge'); assert.strictEqual(s.gar[1], 2); assert(!G.hung(s));
  go(1,3510); assert(G.hung(s)); 
  // 5. ballroom: alone the shadows carry you back, hand in hand they part
  { const w = JSON.parse(JSON.stringify(s)), f = goer(w); for (let q=0;q<2;q++) { let k = 0; while (!w.swept && k++ < 900) run(w, q ? [{},{r:1,run:1}] : [{r:1,run:1},{}], 1); assert(w.swept, 'swept'); assert(w.p[q].x < 3680, 'back at the start'); w.swept = 0; } }
  go(0,3620); go(1,3650); G.act(s,0,'ask'); G.act(s,1,'yes'); assert(s.link); const box = s.link.box;
  { let k = 0; while (s.p[0].x < 4780 && k++ < 2500) { const f = box.x+50, j = box.vy < 0 || box.coy > 0 && [3948,4348].some(a => f > a && f < a+12); run(s, [{r:1,run:1,j},{}], 1); } } run(s, idle(), 20); assert(s.link && !s.swept, 'crossed together'); assert.strictEqual(s.falls, 0);
  // 6. chandelier needs both lights
  G.act(s,1,'release'); go(0,4830); magic(0); assert(!s.grand); go(1,4990); magic(1); assert(s.grand);
  go(0,5320); go(1,5350); run(s, idle(), 5); assert(!s.done, 'needs hands'); G.act(s,1,'ask'); G.act(s,0,'yes'); run(s, idle(), 5); assert(s.done); assert.strictEqual(s.falls, 0);
  console.log('Wedding solo run', Math.round(s.time/60), 's');
}
{ const s = G.create(3), L = G.levels[3]; L.hearts.forEach(([x,y]) => { const p = [...L.islands, ...L.planks, ...G.tiles.filter(q => q.real)].filter(q => x > q.x-70 && x < q.x+q.w+70 && y < q.y); assert(p.some(q => q.y-y < 125) || y > 200 && x > 2800 && x < 3260, 'heart in reach '+x); }); }
console.log('All rule tests passed');

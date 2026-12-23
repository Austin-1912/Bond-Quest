const G = require('./game.js'), assert = require('assert');
const idle = () => [{}, {}], run = (s,i,n) => { for (let k=0;k<n;k++) G.step(s,i); };
for (const lead of [0,1]) {
  const s = G.create(); run(s, idle(), 5);
  G.act(s, lead, 'ask'); G.act(s, lead, 'yes'); assert(!s.link, 'no self-accept');
  G.act(s, 1-lead, 'yes'); assert(s.link);
  const before = s.p[1-lead].x, i = idle(); i[lead] = {r:true}; run(s, i, 30);
  assert(s.p[1-lead].x > before); assert(Math.abs(Math.abs(s.p[0].x-s.p[1].x)-28) < .01);
  run(s, i, 300); assert(Math.max(s.p[0].x, s.p[1].x) + 22 <= 380, 'gate blocks pair');
  G.act(s, 1-lead, 'release'); G.act(s, 1-lead, 'release'); assert(!s.link);
}
console.log('All rule tests passed');

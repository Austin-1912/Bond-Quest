// World rules for the 3D game: no drawing, no network. The host (or a solo player) runs this 60 times a second.
// x = east, z = south, y = up, in metres. Player 0 is Austin (sun), player 1 is Saili (moon).
const Sim = (() => {
const NEST = typeof Home !== 'undefined' ? Home : require('./home.js');
const DT = 1/60, GRAV = 17, R = .34, WALK = 3.1, RUN = 6.3, TAU = Math.PI*2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, v) => { const t = clamp((v-a)/(b-a), 0, 1); return t*t*(3-2*t); };
const hyp = Math.hypot, rng = seed => () => { seed = seed+0x6D2B79F5|0; let t = Math.imul(seed^seed>>>15, 1|seed); t = t+Math.imul(t^t>>>7, 61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const turn = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const wob = (x, z) => .5*Math.sin(x*.13+1)*Math.cos(z*.11)+.22*Math.sin(x*.31+z*.23)+.1*Math.sin(z*.6-x*.17);

// ---------- Bond Sanctuary: a floating island ----------
const rim = a => 43+3*Math.sin(a*3+.6)+2.2*Math.sin(a*5+2);
// ---------- Cloudfall Valley: the wide land around and below the Sanctuary ----------
const LEVEL = -14.9, LOW = -13.4, rim2 = a => 137+6*Math.sin(a*2+1)+4*Math.sin(a*5);
const PEAK = [-74,-64], TRAIL = [-92,-6], HILLS = [[92,-26,24,36],[64,-90,29,38]], LAKE2 = [26,92], RIVER = [[-58,-24],[-66,4],[-80,34],[-62,78],[-18,98],[26,92],[72,84],[126,104]];
const seg = (x, z, a, b) => { const dx = b[0]-a[0], dz = b[1]-a[1], t = clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz), 0, 1); return [hyp(x-a[0]-dx*t, z-a[1]-dz*t), t]; };
const riverD = (x, z) => { let d = 99; for (let i=1;i<RIVER.length;i++) d = Math.min(d, seg(x,z,RIVER[i-1],RIVER[i])[0]); return d; };
const RAMP = [Math.cos(2.55), Math.sin(2.55)], BRIDGE = {x:-73, z:19, ry:-.434}, bridgeEnd = d => [BRIDGE.x+Math.cos(BRIDGE.ry)*d, BRIDGE.z-Math.sin(BRIDGE.ry)*d];
function valleyH(x, z, r, a) {
  let h = LOW+wob(x*.8, z*.8)*.75; for (const [hx, hz, up, R0] of HILLS) h += up*(1-sm(0, R0, hyp(x-hx, z-hz)));
  const pk = hyp(x-PEAK[0], z-PEAK[1]); if (pk < 72) { h += 44*(1-sm(0, 44, pk)); h += (30.4-h)*(1-sm(4.5, 9, pk)); const [d, t] = seg(x, z, TRAIL, PEAK); h += (LOW+44*Math.min(1, t*1.06)-h)*(1-sm(2.2, 6.5, d))*sm(0,.05,t); }
  h += (-17.4-h)*(1-sm(2.4, 8, riverD(x, z))); h += (-19-h)*(1-sm(12, 21, hyp(x-LAKE2[0], z-LAKE2[1])));
  for (const d of [-9.6,9.6]) { const q = bridgeEnd(d); h += (-13.35-h)*(1-sm(1.6, 5, hyp(x-q[0], z-q[1])))*sm(5.4,8,riverD(x,z)); }
  const e = rim2(a); return h-80*sm(e-1, e+3, r)**2;
}
function homeH(x, z) {
  const r = hyp(x, z), a = Math.atan2(z, x), e = rim(a); if (r < e-9) return yardH(x, z); const t = sm(e-1, e+4.5, r), v = t > 0 ? valleyH(x, z, r, a) : 0; let h = t < 1 ? yardH(x, z)*(1-t)+v*t : v;
  const u = x*RAMP[0]+z*RAMP[1]; if (u > 33 && u < 83) { const w = Math.abs(x*RAMP[1]-z*RAMP[0]); h += (.8+(LOW-.8)*sm(38,78,u)*.35+(LOW-.8)*clamp((u-39)/38,0,1)*.65-h)*(1-sm(2.8, 7, w))*sm(34, 40, u)*(1-sm(77, 82, u)); }  // the long way down
  return h;
}
function yardH(x, z) {
  const r = hyp(x, z);
  let h = wob(x, z)*1.3+.5;
  h += (0-h)*(1-sm(9, 15, r));                                                      // courtyard
  h += (2.4-h)*(1-sm(12, 17.5, hyp(x, z+27)));                                      // portal terrace
  h += (.6-h)*(1-sm(6.5, 10, hyp(x+22, z-4)));                                      // cabin garden
  h += (6.2-h)*(1-sm(3.5, 14, hyp(x-31, z+8)));                                     // lookout
  h += (.55-h)*(1-sm(5.2, 9.5, hyp(x-NEST.FARM[0], z-NEST.FARM[1])));                 // the farm
  h += (-.75-h)*(1-sm(3.6, 7.2, hyp(x-15, z-17)));                                  // pond
  h += (.9-h)*(1-sm(3.6, 7, hyp(x-5, z-31))); h += (.7-h)*(1-sm(3, 7, hyp(x+13, z-25)));                                        // campfire
  return h;
}
const portal = (id, name, line, open, a, alt = '') => { const x = Math.cos(a)*13.2, z = -27+Math.sin(a)*13.2; return {id, name, line, open, alt, x, z, ry:Math.atan2(-x, -27-z)}; };
const PORTALS = [
  portal('forest','Moonlit Forest','The glowing woods where your story began.','world:5',Math.PI*1.03,'classic:0'),
  portal('himachal','Himachal Hideaway','Snow, pines and a campfire under the stars.','world:1',Math.PI*1.19,'classic:1'),
  portal('goa','Goa Getaway','Tides, rooftops and one perfect sunset.','world:2',Math.PI*1.345,'classic:2'),
  portal('wedding','The Wedding Mystery','A garden, a blackout and a missing keepsake.','world:3',Math.PI*1.5,'classic:3'),
  portal('mumbai','Mumbai Meri Jaan','Rain, street food and the lights of Marine Drive.','world:4',Math.PI*1.655,'classic:4'),
  portal('cafe','Kootus Café','Still asleep. This world is not built yet.','',Math.PI*1.81),
  portal('star','The Starbound Realm','Still asleep. This world is not built yet.','',Math.PI*1.97),
];
const HOME = {
  id:0, name:'Bond Sanctuary', H:homeH, start:[0,7.5], floor:-46, fly:true, level:LEVEL, edge:rim2, line:'Welcome home', checks:[[0,7.5]],
  portals:PORTALS, water:[], fire:[-13,25],
  seats:[{x:-15.2,z:25,ry:Math.PI/2},{x:-15.2,z:25.9,ry:Math.PI/2},{x:33.6,z:-9.4,ry:Math.PI/2},{x:33.6,z:-8.4,ry:Math.PI/2},{x:-.5,z:12.4,ry:Math.PI},{x:.5,z:12.4,ry:Math.PI},{x:-25.15,z:4.35,ry:Math.PI/2,y:1.08},{x:-25.15,z:5.25,ry:Math.PI/2,y:1.08}, {x:-74.5,z:-66,ry:.85},{x:-73.8,z:-66.8,ry:.85}, {x:25.4,z:85,ry:0,y:-13.79,back:true},{x:26.6,z:85,ry:0,y:-13.79,back:true}, {x:77,z:19.5,ry:-Math.PI/2,y:20.42,bench:true},{x:77,z:20.5,ry:-Math.PI/2,y:20.42,bench:true}],
  hearts:[[20,-3],[31,-13],[15,21.5],[15,12.7],[-27,15],[-33,-6],[-18,-22],[26,17],[5,31],[-4,-33],[36,2],[-22,2], [-34,-70,1,15.95],[4,-87,1,21.95],[37,-76,1,17.95],[74,25,1,20.95],[-22,70,1,12.95],[16,17,1,27.9],[-76,-62],[92,-26],[64,-90],[-73,19,1,-12.2],[-41,88.5,1,-13.3],[26,92,1,-14],[62,50],[-46,58,1,-2],[104,40],[-100,30]],
  // rising winds [x, z, top], wind roads you can ride, and islets in the air [x, top, z, radius]
  winds:[[57,20,13],[-6,-60,25],[-45,-56,42],[24,62,17],[99,8,31],[-46,58,10]].map(([x,z,top]) => ({x, z, top, r:4.6})),
  roads:[[[-70,36,-57],[-38,35,-32],[0,31,0],[32,24,34],[42,9,66],[33,-5,80]], [[64,23,-84],[38,25,-80],[2,28,-82],[-34,33,-72],[-62,37,-65]]],
  isles:[[-34,15,-68,5],[2,21,-86,5],[36,17,-74,5.5],[76,20,22,7],[-20,12,68,6]], mill:[60,56], jetty:{x:26, z:78, hz:7.2, top:-13.75},
  cabin:{x:-22, z:4}, garden:[5,31], lamps:[[3.4,10.4],[-3.4,10.4],[4.5,-13.6],[-4.5,-13.6],[-17.4,8.6],[27.4,-4],[-10,21.6],[8,12.4]],
};
// ---------- Himachal: a snow valley, walked from south to north ----------
const LAKE = {x:0, z:-4, rx:30, rz:17, y:-.5}, GORGE = [-40,-57];
function himH(x, z) {
  let h = wob(x, z)*1.1+.9;
  h += (4.6-h)*(1-sm(2.6, 11, hyp(x+25, z-33))); h += (4.6-h)*(1-sm(2.6, 11, hyp(x-25, z-35)));   // the two crystal hills
  h += (.9-h)*(1-sm(3, 6.5, Math.abs(x)))*sm(10, 20, z);                                             // trail
  h += (.02-h)*(1-sm(3, 8, Math.abs(x)))*(sm(9, 12, z)*(1-sm(14.5, 17.5, z))+sm(-26, -22.5, z)*(1-sm(-20, -17, z)));  // gentle shores where the ice lands
  const l = hyp((x-LAKE.x)/LAKE.rx, (z-LAKE.z)/LAKE.rz); h += (-3.4-h)*(1-sm(.84, 1, l));           // lake bed
  h += (.55-h)*(1-sm(3.4, 6, hyp(x, z+4)));                                                          // lake island
  h += (9.5-h)*sm(3.1, 4.6, Math.abs(x))*(1-sm(1.6, 3.4, Math.abs(z-20)));                         // ridge with the great gate
  h += (9.6-h)*(1-sm(4.3, 5.6, hyp(x-33, z+27)));                                                    // secret ledge
  h += (1.4-h)*sm(-60, -64, z); 
  h += (.86-h)*(1-sm(3.4, 9, Math.abs(x)))*(sm(-61.5, -58, z)*(1-sm(-36, -33, z)));  // level ground at both ends of the bond bridge
                                                                      // campsite plateau
  const side = Math.abs(x)-(z < 17 && z > -25 ? 27 : 45); h += Math.max(0, 15-h*.3)*sm(0, 7, side)+Math.max(0, side-5)*.75; // valley walls
  h += 16*sm(60, 68, z)+16*sm(-79, -86, z);
  h += (-30-h)*sm(GORGE[0]+.9, GORGE[0]-.6, z)*sm(GORGE[1]-.9, GORGE[1]+.6, z);
  return h;
}
const HIM = {
  id:1, name:'Himachal Hideaway', line:'Snow, pines and a promise of fire', H:himH, start:[0,53], floor:-13, checks:[[0,53],[0,14.6],[0,-24],[0,-60.5]],
  portals:[{id:'home', name:'Bond Sanctuary', line:'Back to your island.', open:'world:0', x:0, z:58.5, ry:Math.PI}, {id:'home2', name:'Bond Sanctuary', line:'Back to your island.', open:'world:0', x:0, z:-76.5, ry:0, after:true}],
  water:[LAKE], sun:[-25,33], moon:[25,35], iceStone:[4.4,14.4], brazier:[0,-4], star:[24,-26], fire:[0,-67], heart:[0,-37.5],
  seats:[{x:-2.3,z:-67.5,ry:Math.PI/2},{x:-2.3,z:-66.6,ry:Math.PI/2},{x:2.3,z:-67.5,ry:-Math.PI/2},{x:2.3,z:-66.6,ry:-Math.PI/2}],
  hearts:[[-14,46],[-31,50],[14,49],[33,47],[-25,29.6],[25,31.5],[0,24.5],[-19,16.8,true],[0,-7],[-17,-26],[33,-27],[34.6,-25],[31.6,-29],[12,-33],[0,-48.5,true],[17,-68]],
  lamps:[[3.2,49],[-3.4,37],[3.6,26],[-3.6,26],[2.9,-25.5],[-4.6,-62],[4.8,-62.5],[-29.4,45.6]], snowman:[-5.4,44],
  tents:[[-9,-69,.7],[9.5,-70,-.6],[-37,41,.9]], cabins:[[-33,49,.75],[35,51,-.7]],
};
const STAR_STEPS = [0,1,2,3,4,5,6,7].map(i => { const a = Math.PI*(1.02+i*.078), d = i === 7 ? 5.5 : 6.9; return {x:33+Math.cos(a)*d, z:-27+Math.sin(a)*d, y:2+i*1.07}; });  // a stair of light curling up to the secret ledge
// ---------- Goa: a small island in a warm sea. The sun sets in the west (-x) ----------
const shore = z => -34*sm(34, 62, Math.abs(z))+3*Math.sin(z*.12), COVE = [-14,-60], HEAD = [-19,58], ISLET = [-72,-4], PEARL = [-19,20], SLOT = [6,-38];
function goaH(x, z) {
  const isl = hyp(x-ISLET[0], z-ISLET[1]); if (hyp(x, z) > 128 || x < -52) { const h = -7; return h+(1.7-h)*(1-sm(8, 20, isl))+(isl < 9 ? wob(x*2,z*2)*.12 : 0); }
  const dw = x-shore(z), dq = Math.min(76+4*Math.sin(z*.09)-x, 80-Math.abs(z)+3*Math.sin(x*.1)), d = Math.min(dw, dq < 0 ? dq*2.4 : dq); let h = d > 0 ? Math.min(2.1, d*.11) : Math.max(-7, d > -24 ? d*.11 : -2.64+(d+24)*.2); h += (Math.min(h,-7)-h)*sm(-38, -51, x);
  if (d > 0) { const in7 = sm(0, 8, d); h += wob(x, z)*.5*sm(12, 24, d); h += (13+wob(x*.7, z*.7)*4)*sm(40, 64, x)*sm(0, 13, d)*(1-.55*sm(.2,.9,Math.sin(z*.07+1)));
    h += (10-h)*(1-sm(11, 21, hyp(x-COVE[0]-3, z-COVE[1])))*in7; h += (8.6-h)*(1-sm(8, 24, hyp(x-HEAD[0], z-HEAD[1])))*in7;
    h += (3-h)*(1-sm(17, 27, hyp(x-31, z+4)));                                                       // village
    h += (1.2-h)*(1-sm(1.7, 3.6, seg(x, z, SLOT, COVE)[0])); h += (1.2-h)*(1-sm(5.6, 8.2, hyp(x-COVE[0], z-COVE[1]))); }  // the hidden cove and the crack that leads in
  h += (-1.95-h)*(1-sm(3, 8, hyp(x-PEARL[0], z-PEARL[1]))); return h;
}
const SEQ = [[0,1,1,0,1,0],[1,0,0,1,0,1],[0,0,1,0,1,1],[1,1,0,1,0,0]];     // the chime tunes: 0 sun, 1 moon
const GOA = {
  id:2, name:'Goa Getaway', line:'Warm sand, and a sunset worth waiting for', H:goaH, start:[14,30], floor:-24, fly:true, level:0, edge:() => 112, checks:[[14,30]],
  portals:[{id:'home', name:'Bond Sanctuary', line:'Back to your island.', open:'world:0', x:22, z:34, ry:-2.2}, {id:'home2', name:'Bond Sanctuary', line:'Back to your island.', open:'world:0', x:-70, z:-12, ry:.2, after:true}],
  water:[], fire:[11,-22], shell:[5,22], pearl:PEARL, cove:COVE, chimes:[[26,-9],[35,1]], tower:[40,-13], light:{x:-20, z:58, top:19.6}, jetty:{x:-2, z:9, hx:10, top:.8},
  boat:[[-14,9],[-38,20],[-60,2]], land:[[-9.5,9],[-64.2,-.6]],
  seats:[{boat:-.42, y:.5},{boat:.42, y:.5}, {x:-77,z:-4.5,ry:-Math.PI/2},{x:-77,z:-3.5,ry:-Math.PI/2}, {x:8.6,z:-22.5,ry:Math.PI/2},{x:8.6,z:-21.5,ry:Math.PI/2}, {x:9,z:14.2,ry:-Math.PI/2},{x:9,z:15.2,ry:-Math.PI/2}, {x:30.5,z:9.4,ry:Math.PI},{x:31.5,z:9.4,ry:Math.PI}, {x:-27.4,z:60.6,ry:-2.2},{x:-28,z:61.4,ry:-2.2}],
  hearts:[[2,-10],[16,8],[24,20],[45,8],[-14,-57.5],[-4,49],[-72,3],[-9,9,1,1.8],[-46,-30,1,7],[-52,40,1,10],[-31,-40,1,5],[22.5,-17,1,8.4],[40,-13,1,18.4],[14,3.2,1,4],[-20,54.8,1,15.6],[-40,22,1,22],[56,-34],[-25,22,1,-1.2]],
  winds:[[-14.5,-61.5,16],[-13,55,21],[23,8,18],[-58,-10,15],[48,-30,24]].map(([x,z,top]) => ({x, z, top, r:4.2})),
  roads:[[[-22,23,51],[-44,22,30],[-60,13,6]], [[-12,18,-53],[-30,22,-26],[-26,26,8],[-15,24,44]]], stacks:[[-46,6,-30,3.2],[-52,9,40,3],[-31,4,-40,2.6]], isles:[],
  houses:[[22,-17,3.2,2.6,.15,0],[31,-21,3,2.6,-.1,1],[47,-6,2.7,3.2,.1,2],[45,8.5,2.8,2.8,-.25,3],[20,1,2.5,2.8,.2,4]], shacks:[[14,3,.1],[11,-33,-.25]],
  lamps:[[25,4],[36,-8],[30,14],[17,14],[7,-14],[-13,52],[-68,4],[-10.5,7.6]], parasols:[[4,-3],[6,2.5],[3,34],[8,40]],
};
// ---------- The Wedding Mystery: a palace garden at dusk. The stage is north, the gate is south ----------
const POND = {x:-31, z:-35, rx:16, rz:13.5, y:-.35}, ISLE = [-31,-35], TERR = [27,-31];
function wedH(x, z) {
  let h = (.25+wob(x*.9, z*.9)*.5)*sm(18, 25, hyp(x, z-3))*sm(3, 7, Math.abs(x));
  h += (0-h)*(1-sm(3.4, 7, seg(x, z, [-11.5,-6], [-11.5,-37])[0]));                             // the lantern walk
  h += (3.4-h)*(1-sm(7.2, 16.5, hyp(x-TERR[0], z-TERR[1])));                                     // the little terrace
  h += (-3-h)*(1-sm(.84, 1, hyp((x-POND.x)/POND.rx, (z-POND.z)/POND.rz))); h += (.3-h)*(1-sm(7, 8.4, hyp(x-ISLE[0], z-ISLE[1])));
  return h-14*sm(44.5, 58, Math.abs(x))-14*sm(47.5, 60, z);
}
const DECO = [[1,4,2,3],[3,2,4,1],[2,3,1,4],[4,1,3,2]], GIFT = [[2,0],[0,2],[1,1],[2,1]];          // stands: gate-west, gate-east, stage-west, stage-east. gifts: [box colour, ribbon colour]
const LAMPS6 = [[-13.9,-9],[-9.3,-13.5],[-13.9,-18],[-9.3,-22.5],[-13.9,-27],[-9.3,-31.5]], LEAVES = [0,1,2,3,4,5].map(i => [-15.2-i*1.62, -35+Math.sin(i*1.25)*.55]);
const BOXES9 = Array.from({length:9}, (_, i) => { const a = .35+i*(TAU-.7)/8; return {x:ISLE[0]+Math.cos(a)*5.3, z:ISLE[1]+Math.sin(a)*5.3, a, c:i*2%9%3, b:i*2%9/3|0}; });
const WED = {
  id:3, name:'The Wedding Mystery', line:'The lights are out and a keepsake is missing', H:wedH, start:[0,38], floor:-9, checks:[[0,38],[-11.5,-30]],
  portals:[{id:'home', name:'Bond Sanctuary', line:'Back to your island.', open:'world:0', x:8.5, z:39.5, ry:-2.2}, {id:'home2', name:'Bond Sanctuary', line:'Back to your island.', open:'world:0', x:15, z:-13, ry:-.7, after:true}],
  water:[POND], fire:[31,-28], arch:[0,-15], deck:{x:0, z:-16.4, hx:7.4, hz:5.4, top:.8}, stands:[[-9.6,11.5],[9.6,11.5],[-9.6,-3.5],[9.6,-3.5]], boards:[[-31,12],[31,12]],
  notes:[[-37,29],[36.5,29.5],[24.5,-35.5],[3.6,-26.5]],                                             // even ones are gold for Austin, odd ones lavender for Saili
  seats:[{x:-.5,z:-19.4,ry:0,y:1.24},{x:.5,z:-19.4,ry:0,y:1.24}, {x:33,z:-28.5,ry:-Math.PI/2},{x:33,z:-27.5,ry:-Math.PI/2}, {x:21.4,z:-33,ry:-Math.PI/2+.25},{x:21.7,z:-32,ry:-Math.PI/2+.25}, {x:-37.5,z:11.5,ry:Math.PI/2},{x:-37.5,z:12.5,ry:Math.PI/2}, {x:37.5,z:11.5,ry:-Math.PI/2},{x:37.5,z:12.5,ry:-Math.PI/2}, {x:-5.4,z:-37.5,ry:-Math.PI/2},{x:-5.4,z:-36.5,ry:-Math.PI/2}, {x:-14.6,z:4,ry:Math.PI/2},{x:-14.6,z:5,ry:Math.PI/2}, {x:14.6,z:4,ry:-Math.PI/2},{x:14.6,z:5,ry:-Math.PI/2}],
  hearts:[[0,24],[-22,34],[23,36],[-39,4],[-25,20],[39,18],[25,4],[0,3],[-5.6,-19.5,1,1.75],[7,-27],[39,-12],[31,-35.5],[-31,-29.2],[-38,-36],[-39,-14],[19,-20]],
  lamps:[[-4,31],[4,31],[-15.5,14],[15.5,14],[-24,8],[24,8],[-20,24],[20,24],[20,-14],[-4,-29]], poles:[0,1,2,3,4,5,6,7].map(i => { const a = i/8*TAU+TAU/16; return [Math.cos(a)*17.2, 3+Math.sin(a)*17.2]; }),
  tables:[[-19.5,-3],[20,-4],[-23,29.5],[22.5,29.5]], hedges:[[-31,18.6,5,.45],[-31,5.4,5,.45],[31,18.6,5,.45],[31,5.4,5,.45],[-11,30,4.2,.45],[11,30,4.2,.45],[9.5,-23.5,4.2,.45],[-6.6,-25,.45,3]],
};
// ---------- Mumbai Meri Jaan: a rainy evening. The station is east, the food lane in the middle, Marine Drive and the sea are west ----------
const coast = z => -20-.003*z*z, STREET = [17,24];                                                 // where the sea wall runs, and the street with the downpour
function mumH(x, z) { const c = coast(z), road = (a, b) => sm(a-.15, a+.15, x)*(1-sm(b-.15, b+.15, x)); return -.12*(road(...STREET)+road(c+8, c+14))-5.5*sm(c-1, c-6, x); }
const FOODS = ['pav','vada','chutney','sev','puri','chai'], ORDER = [[0,1,2,3,5],[4,1,2,3,5],[5,4,2,3,0],[5,0,2,1,3]], DISH = ['Vada pav and chai','Sev puri and chai','Chai and bhel','Chai and a monsoon pav'];
const STALLS = [[2.5,-4],[8.5,-3.4],[14.2,-4],[2.5,-20],[8.5,-20.6],[14.2,-20]], SWZ = [38,22,8], SWITCH = SWZ.map(z => [[coast(z)+2.4,z],[coast(z)+2.4,-z]]);   // pairs of switches: Austin south, Saili north, each pair closer together
const PIER = {x:-31.5, z:-31, end:-37.5, r:3.7, top:.42};
const MUM = {
  id:4, name:'Mumbai Meri Jaan', line:'The last train is in, and the clouds are rolling over the sea', H:mumH, start:[28.4,6], yaw:-Math.PI/2, floor:-3, near:true, checks:[[28.4,6]],
  portals:[{id:'home', name:'Bond Sanctuary', line:'Back to your island.', open:'world:0', x:30.6, z:21.5, ry:-2.2}, {id:'home2', name:'Bond Sanctuary', line:'Back to your island.', open:'world:0', x:-9.6, z:0, ry:-Math.PI/2, after:true}],
  water:[], fire:[8.4,-12], parts:[[28.6,37],[34.6,-34]], cafe:[7,15.5],
  seats:[{x:-19.95,z:-.5,ry:-Math.PI/2,y:.62,back:true},{x:-19.95,z:.5,ry:-Math.PI/2,y:.62,back:true}, {x:PIER.end-1.2,z:PIER.z+.5,ry:-Math.PI/2,y:PIER.top+.42,bench:true},{x:PIER.end-1.2,z:PIER.z-.5,ry:-Math.PI/2,y:PIER.top+.42,bench:true},
    {x:-15.6,z:15.5,ry:-Math.PI/2},{x:-15.6,z:14.5,ry:-Math.PI/2}, {x:-15.6,z:-14.5,ry:-Math.PI/2},{x:-15.6,z:-15.5,ry:-Math.PI/2}, {x:3.5,z:7.6,ry:Math.PI},{x:2.5,z:7.6,ry:Math.PI}, {x:11.5,z:7.6,ry:Math.PI},{x:10.5,z:7.6,ry:Math.PI}, {x:27,z:14.5,ry:-Math.PI/2},{x:27,z:13.5,ry:-Math.PI/2}, {x:34.2,z:-25.5,ry:Math.PI/2},{x:34.2,z:-24.5,ry:Math.PI/2}],
  hearts:[[26,-6],[35.4,-41],[25.6,42],[20.5,-28],[20.5,30],[-1,-12],[15.6,-12],[8.5,-26.5],[7,24.6],[-1.4,38],[-1.6,-40],[-9,-24],[-9,26],[-24,-31,1,1.4],[-19.4,-1.4+20,1,1.6],[-24,41]],
  lamps:[...[-42,-36,-30,-24,-18,-12,-5,5,12,18,24,30,36,42].map(z => [coast(z)+7.3,z]), [25.4,-12],[25.4,20],[25.4,34],[25.4,-32],[-2.2,2],[-2.2,-23],[15.8,2],[15.8,-24],[-2.2,26],[15.8,26]],
  taxis:[[18.4,9,0],[22.6,-21,Math.PI],[-10.6,14,-.08],[-7.4,-17,.1],[-11.4,-34,.2]], bus:[22.4,31,0], blocks:[[6.5,35,8,8,17],[6.5,-37,8,8.5,20],[7,15.5,6.4,5.6,8]], station:[35.4,7,1.9,18.5],
};
// ---------- The Moonlit Forest: three forks, a ravine and a lake with an ancient tree. You walk north, from z = 55 to z = -63 ----------
const LANES = [-8,0,8], FORKS = [33,16,-1], LANE = 7, HID = [[-22,20.5,4.2,2.7],[24.5,-35,4.2,2.7]], RAV = -21, ISLET5 = [0,-64], TRAILS = [[0,2,1],[2,0,1],[1,2,0],[2,1,0]];   // where the lanes run, where each fork begins, two hidden clearings, the ravine, the island
function forH(x, z) {
  const a = Math.abs(x), side = 14.5+5*sm(-26, -32, z)+9*sm(-40, -47, z), lane = Math.min(...LANES.map(q => Math.abs(x-q)));
  let h = wob(x*1.1, z*1.1)*.34*sm(1.5, 6, a)*(1-sm(-10, -13, z)*(1-sm(-29.5, -33, z)));
  h += (-.32-h)*(1-sm(.7, 2, Math.abs(z-46.5-1.3*Math.sin(x*.24))));                              // the little stream you can wade through
  for (const f of FORKS) h += (3.3+.5*Math.sin(x*.9+f)-h)*sm(1.75, 2.75, lane)*sm(f+.4, f-.7, z)*(1-sm(f-LANE+.7, f-LANE-.4, z));   // banks between the trails
  h += (-4.2-h)*sm(6.6, 5.2, Math.abs(z-RAV));                                                     // the ravine
  h += (-3-h)*(1-sm(.86, 1, hyp(x/27, (z+63)/20.5))); h += (.2-h)*(1-sm(7.2, 9, hyp(x-ISLET5[0], z-ISLET5[1])));   // the lake and its island
  h += (7.5-h)*sm(0, 4.6, a-side)*(z < -28 || z > -14 ? 1 : 1); h += Math.max(0, a-side-7)*.5+15*sm(60, 66, z)+15*sm(-84.5, -90, z);
  for (const [hx, hz, R0, y] of HID) { if (x*hx > 0 && a < Math.abs(hx)+1 && h > y) h += (y-h)*(1-sm(2.6, 3.8, Math.abs(z-hz))); h += (y-h)*(1-sm(R0, R0+1.1, hyp(x-hx, z-hz))); }   // two clearings above the woods, open towards the path
  return h;
}
const STONES = FORKS.map(f => [0,f+4.2]), BUDS = FORKS.map(f => LANES.map(x => [x-2.7,f+1.5])), BLOOM = [-13,-11.6], MSTONE = [11.6,-30.6], SPAN = [-11,11], LENS = [[-8,-37],[8,-37]], STARS3 = [[-11,3.6,-48],[0,5.2,-51],[11,3.6,-48]];
const PADS = [0,1,2,3,4,5].map(i => [Math.sin(i*1.2)*.5,-43.4-i*2.3]), SHROOMS = [[-14.6,20.5],[18.6,-35],[11.5,51.5],[-10.5,7]];
const FOR = {
  id:5, name:'The Moonlit Forest', line:'The woods remember the night you met', H:forH, start:[0,55], floor:-12, near:true, checks:[[0,55]],
  portals:[{id:'home', name:'Bond Sanctuary', line:'Back to your island.', open:'world:0', x:-8.5, z:56, ry:2}, {id:'home2', name:'Bond Sanctuary', line:'Back to your island.', open:'world:0', x:5, z:-59.6, ry:-.9, after:true}],
  water:[{x:0,z:RAV,rx:60,rz:7.4,y:-2.3},{x:0,z:-63,rx:27,rz:20.5,y:-.35}], fire:[7.4,53.4], tree:[0,-67.4],
  seats:[{x:-4.6,z:-62.4,ry:1.9},{x:-4.92,z:-61.45,ry:1.9}, {x:7.9,z:56,ry:Math.PI},{x:6.9,z:56,ry:Math.PI}, {x:-24,z:20,ry:Math.PI/2},{x:-24,z:21,ry:Math.PI/2}, {x:26.4,z:-35.5,ry:-Math.PI/2},{x:26.4,z:-34.5,ry:-Math.PI/2}, {x:-15.5,z:-39.4,ry:Math.PI+.5},{x:-14.62,z:-39.88,ry:Math.PI+.5}],
  hearts:[[-11,50.5],[11,40],[-12,23.4],[12,20],[-21.5,22.6],[-12,4],[12,6.5],[-6,-12],[14,-11],[11,-21,1,1.25],[-11,-21,1,1.25],[-15,-32],[2,-83.6],[24.5,-37],[PADS[2][0],PADS[2][1],1,1.3],[5.4,-66]],
  lamps:[[-3.4,50],[3.6,42.6],[-13,37.5],[13,24.5],[-13,12],[13,2],[4.5,-11.8],[-5,-30.4],[16.8,-39]], old:[[-13.2,44],[14,33.6],[13.6,12.6],[-14.2,-4.6],[14.6,-5.6],[-17.4,-28.6],[1.6,-30.2],[-8.6,60]],
};
const WORLDS = [HOME, HIM, GOA, WED, MUM, FOR];
// where the boat is: b runs from 0 (jetty) to 1 (sunset islet)
function boatAt(b) { const t = sm(0, 1, b), u = 1-t, [a, c, e] = GOA.boat, x = u*u*a[0]+2*u*t*c[0]+t*t*e[0], z = u*u*a[1]+2*u*t*c[1]+t*t*e[1], dx = u*(c[0]-a[0])+t*(e[0]-c[0]), dz = u*(c[1]-a[1])+t*(e[1]-c[1]); return {x, z, ry:Math.atan2(dx, dz)}; }
const SUN = [Math.atan2(-.55,-.72), Math.atan2(-.78,-.42), -Math.PI/2, Math.atan2(-.82,-.5), -Math.PI/2, Math.atan2(-.28,-1)];  // where the sun stands in each world
function seatAt(s, i) { if (i >= 100) { const g = s.rug || {x:s.p[i-100].x, z:s.p[i-100].z, y:s.p[i-100].y, ry:0}, k = s.rug ? (i-100 ? .46 : -.46)*(g.f || 1) : 0; return {x:g.x+Math.cos(g.ry)*k, z:g.z-Math.sin(g.ry)*k, y:g.y+.03, ry:g.ry}; } const q = WORLDS[s.w].seats[i]; if (q.boat == null) return q; const b = boatAt(s.pz.b), y = Math.max(s.pz.lv, goaH(b.x, b.z)-.1)+q.y; return {x:b.x+Math.cos(b.ry)*q.boat, z:b.z-Math.sin(b.ry)*q.boat, ry:b.ry, y, boat:true}; }

// ---------- scenery that both the rules and the artwork need ----------
function scatter(W) {
  const r = rng(W.id ? 77 : 31), out = {trees:[], rocks:[], flowers:[], boxes:[]}, H = W.H, clear = (x, z, d, l) => l.every(q => hyp(q[0]-x, q[1]-z) > (q[2] || d));
  if (W.id === 0) {
    const keep = [[0,0,13],[0,-27,18],[-22,4,10],[31,-8,8],[15,17,9],[-13,25,6],[5,31,6],[-32,21.5,5],...W.hearts.map(h => [h[0],h[1],2.2])];
    for (let i=0; i<900 && out.trees.length<24; i++) { const a = r()*TAU, d = 14+r()*26, x = Math.cos(a)*d, z = Math.sin(a)*d; if (d > rim(a)-5 || !clear(x,z,3,keep) || out.trees.some(t => hyp(t.x-x,t.z-z) < 5)) continue; out.trees.push({x, z, s:.85+r()*.6, k:r()*3|0, ry:r()*6, r:.42, top:6}); }
    for (let i=0; i<500 && out.rocks.length<26; i++) { const a = r()*TAU, d = 12+r()*30, x = Math.cos(a)*d, z = Math.sin(a)*d; if (d > rim(a)-2.2 || !clear(x,z,3,keep)) continue; const s = .35+r()*.9; out.rocks.push({x, z, s, ry:r()*6, r:s*.85, top:s*.75}); }
    const C = W.cabin, y = .6, t = .16, wall = (x, z, hx, hz, h = 2.7, lift = 0) => out.boxes.push({x:C.x+x, y:y+lift, z:C.z+z, hx, h, hz, ry:0, k:'wall'});
    wall(0,-3.2,4,t); wall(-4,0,t,3.2); wall(4,0,t,3.2); wall(-2.5,3.2,1.5,t); wall(2.5,3.2,1.5,t); wall(0,3.2,1,t,.55,2.15);
    out.boxes.push({x:C.x-2.9, y, z:C.z-2.2, hx:.9, h:.5, hz:.8, ry:0, k:'bed'}, {x:C.x+2.9, y, z:C.z-2.75, hx:.8, h:1.9, hz:.25, ry:0, k:'shelf'}, {x:C.x-3.3, y, z:C.z+.8, hx:.4, h:.46, hz:1.05, ry:0, k:'couch'}, {x:C.x, y, z:C.z-2.85, hx:.75, h:1.2, hz:.3, ry:0, k:'hearth'});
    out.boxes.push({x:15, y:-.05, z:17, hx:7.4, h:.32, hz:1.05, ry:.5, k:'bridge'});
    { const N = NEST, [fx, fz] = N.FARM, free = [[fx,fz,6.6],[...N.BOX,2.4],[...N.DEN,2.8],...N.SLOTS.filter(q => !q[3]).map(q => [q[1],q[2],2.7]),...N.SPOTS.map(q => [q[0],q[1],1.5])], ok = q => clear(q.x,q.z,2,free); out.trees = out.trees.filter(ok); out.rocks = out.rocks.filter(ok);
      for (const s of [-1,1]) out.boxes.push({x:fx, z:fz+s*4.1, y:.3, hx:4.2, h:.95, hz:.07, ry:0, k:'low'}); out.boxes.push({x:fx+4.2, z:fz, y:.3, hx:.07, h:.95, hz:4.1, ry:0, k:'low'}, {x:N.BOX[0], z:N.BOX[1], y:H(...N.BOX)-.2, hx:.24, h:1.6, hz:.24, ry:0, disc:.26}, {x:N.DEN[0], z:N.DEN[1], y:H(...N.DEN)-.2, hx:.8, h:1.3, hz:.7, ry:.5, k:'den'}, {x:C.x+N.STOVE[0]+.02, y, z:C.z+N.STOVE[1], hx:.4, h:.94, hz:1.3, ry:0, k:'counter'}); }
    out.rocks.push({x:0, z:0, s:0, ry:0, r:1.5, top:4, hide:true});
  } else if (W.id === 2) {
    const keep = [[31,-4,19],[14,30,4],[22,34,5],[11,-22,5],[5,22,4],[9,14.7,3],[-4,9,9.5],[-20,58,9],[-27,61,3],[-77,-4,5],[-70,-4,6.5],[-63,-4,6],[-83,-4,6],[-70,-12,4],[-14,-60,9.5],[14,3,5],[11,-33,5],...W.hearts.map(h => [h[0],h[1],2]),...W.winds.map(w => [w.x,w.z,5.5]),...W.lamps.map(l => [l[0],l[1],1.5]),...W.parasols.map(l => [l[0],l[1],2.5])];
    for (let i=0; i<4000 && out.trees.length<62; i++) { const far = i%9 === 0, x = far ? ISLET[0]+(r()-.5)*18 : -34+r()*108, z = far ? ISLET[1]+(r()-.5)*18 : (r()-.5)*156, y = H(x,z); if (y < .75 || y > 13 || !clear(x,z,3,keep) || seg(x,z,SLOT,COVE)[0] < 5 || hyp(H(x+.5,z)-y,H(x,z+.5)-y) > .45 || out.trees.some(t => hyp(t.x-x,t.z-z) < (far ? 3.2 : 4))) continue; const hill = x > 46 && r() < .6; out.trees.push({x, z, s:.85+r()*.45, k:hill ? 6 : 5, ry:r()*6, r:hill ? .42 : .3, top:6}); }
    for (let i=0,n=0; i<900 && n<34; i++) { const x = -36+r()*112, z = (r()-.5)*160, y = H(x,z); if (y < -2.4 || y > 14 || !clear(x,z,3,keep) || hyp(x-PEARL[0],z-PEARL[1]) < 6 || seg(x,z,SLOT,COVE)[0] < 4) continue; const s = .4+r()*1.2; out.rocks.push({x, z, s, ry:r()*6, r:s*.85, top:s*.75}); n++; }
    for (const [x,z,hx,hz,ry,k] of W.houses) { const y = H(x,z)-.2; out.boxes.push({x, z, y, hx, h:3.4, hz, ry, k:'house', n:k}, {x, z, y, hx:hx*.5, h:4.6, hz:hz*.5, ry, k:'house'}); }
    for (const [x,z,ry] of W.shacks) out.boxes.push({x, z, y:H(x,z)+2.35, hx:2.5, h:.3, hz:2.1, ry, k:'shack'}, {x, z, y:H(x,z), hx:1.5, h:1, hz:.35, ry, k:'low'});
    { const [x, z] = W.tower, y = H(x,z); out.boxes.push({x, z, y, hx:2, h:11.4, hz:2, ry:0, k:'house'}); }
    { const l = W.light, y = H(l.x,l.z); out.rocks.push({x:l.x, z:l.z, s:0, ry:0, r:1.9, top:l.top-y+3.4, hide:true}); out.boxes.push({x:l.x, z:l.z, y:l.top-4.7, h:.5, hx:3.4, hz:3.4, ry:0, disc:3.4, k:'isle'}); }
    for (const [x,top,z,rad] of W.stacks) out.boxes.push({x, z, y:-8, h:8+top, hx:rad, hz:rad, ry:0, disc:rad, k:'stack'});
    const J = W.jetty; out.boxes.push({x:J.x, z:J.z, y:J.top-.3, h:.3, hx:J.hx, hz:1.3, ry:0, k:'jetty'});
  } else if (W.id === 3) {
    const D = W.deck, keep = [[0,3,20],[-31,12,9.5],[31,12,9.5],[0,34,8],[0,42,6],[8.5,39.5,5],[-31,-35,18.5],[27,-31,11],[0,-17,13],[-5,-37,3],[15,-13,5],[4,-26,4],...W.hearts.map(h => [h[0],h[1],2]),...W.notes.map(h => [h[0],h[1],2.6]),...W.lamps.map(h => [h[0],h[1],2]),...W.tables.map(h => [h[0],h[1],3.6]),...W.hedges.map(h => [h[0],h[1],h[2]+1.4])];
    for (let i=0; i<4000 && out.trees.length<46; i++) { const x = (r()-.5)*83, z = -48+r()*92, y = H(x,z), rimY = Math.min(42-Math.abs(x), 45-z, z+50) < 7; if (!clear(x,z,3,keep) || y > 2.5 || y < -.2 || seg(x,z,[-11.5,-6],[-11.5,-37])[0] < 5 || out.trees.some(t => hyp(t.x-x,t.z-z) < (rimY ? 3.6 : 6.5)) || !rimY && r() < .75) continue; out.trees.push({x, z, s:.8+r()*.45, k:rimY && r() < .5 ? 3 : r()*2|0, ry:r()*6, r:.4, top:7}); }
    out.boxes.push({x:D.x, z:D.z, y:0, hx:D.hx, h:D.top, hz:D.hz, ry:0, k:'stage'}, {x:0, z:D.z+D.hz+.55, y:0, hx:3.4, h:.4, hz:.62, ry:0, k:'stage'}, {x:0, z:-19.5, y:D.top, hx:1.25, h:.44, hz:.42, ry:0, k:'low'}, {x:0, z:-20, y:D.top, hx:1.25, h:1.3, hz:.16, ry:0, k:'low'});
    for (const [x,z,hx,hz] of W.hedges) out.boxes.push({x, z, y:H(x,z)-.3, hx, h:1.5, hz, ry:0, k:'hedge'});
    for (const [x,z,hx,hz] of [[-43,-2,.4,50],[43,-2,.4,50],[0,46.5,44,.4],[0,-51,44,.4]]) out.boxes.push({x, z, y:-3, hx, h:12, hz, ry:0, k:'low'});
  } else if (W.id === 4) {
    const B = (x, z, hx, hz, h, k = 'block', y = -.3, ry = 0) => out.boxes.push({x, z, y, hx, h, hz, ry, k});
    for (let z=-46;z<46;z+=4) { const a = z+2, d = (coast(z+4)-coast(z))/4; if (Math.abs(a-PIER.z) < 2.1) { for (const e of [-1.75,1.75]) B(coast(PIER.z+e)-.05,PIER.z+e*1.0,.35,.22,.8,'low'); continue; } B(coast(a),a,.35,2.05,.8,'low',-.3,Math.atan2(d,1)); }                 // the sea wall
    B((coast(PIER.z)+PIER.end)/2+.4,PIER.z,(coast(PIER.z)-PIER.end)/2+.4,1.35,.5,'jetty',PIER.top-.5); out.boxes.push({x:PIER.end, z:PIER.z, y:PIER.top-.5, h:.5, hx:PIER.r, hz:PIER.r, ry:0, disc:PIER.r, k:'jetty'}); B(PIER.end-1.2,PIER.z,.28,1.05,.5,'low',PIER.top); B(PIER.end-.93,PIER.z,.07,1.05,1,'low',PIER.top);
    for (const [x,z,hx,hz,h] of W.blocks) B(x,z,hx,hz,h); { const [x,z,hx,hz] = W.station; B(x,z,hx,hz,9); } B(37.4,0,.25,48,5,'low');                                    // town blocks, the station and the platform edge
    for (const [x,z] of STALLS) B(x,z+(z > -12 ? .5 : -.5),1.35,.62,1.3,'low'); for (const [x,z,ry] of W.taxis) B(x,z,.9,2.05,1.55,'low',-.3,ry); B(W.bus[0],W.bus[1],1.25,4.3,3.2,'block');
    for (const [x,z,hx,hz] of [[8,46.6,46,.6],[8,-46.6,46,.6]]) B(x,z,hx,hz,14,'low'); for (const z of [-45,45]) B(20.5,z,3.4,1.2,1.3,'low');
  } else if (W.id === 5) {
    const keep = [[0,55,6],[-8.5,56,4],[7.4,54,4.5],[0,46.5,3],...W.hearts.map(h => [h[0],h[1],2.2]),...W.lamps.map(h => [h[0],h[1],1.6]),...W.old.map(h => [h[0],h[1],3.2]),...SHROOMS.map(h => [h[0],h[1],2.4]),...HID.map(h => [h[0],h[1],h[2]+.8]),...STONES.map(h => [h[0],h[1],4]),...BUDS.flat().map(h => [h[0],h[1],2]),[BLOOM[0],BLOOM[1],4],[MSTONE[0],MSTONE[1],4],...LENS.map(h => [h[0],h[1],4]),...SPAN.flatMap(x => [[x,-12.5,3.4],[x,-29.5,3.4]]),[ISLET5[0],ISLET5[1],9.5]];
    for (let i=0; i<9000 && out.trees.length<170; i++) { const x = (r()-.5)*84, z = 68-r()*166, y = H(x,z), a = Math.abs(x), wall = y > 2.6; if (y < -.05 || y > 13 || !clear(x,z,3,keep) || out.trees.some(t => hyp(t.x-x,t.z-z) < (wall ? 3.3 : 5.5))) continue; if (!wall && (a < 9 || r() < .8 || z < -10 && z > -32) || wall && hyp(H(x+.5,z)-y, H(x,z+.5)-y) > .8) continue; if (FORKS.some(f => z < f+.6 && z > f-LANE-.6) && Math.min(...LANES.map(q => Math.abs(x-q))) < 3.1) continue; out.trees.push({x, z, s:.95+r()*.75, k:r()*3|0, ry:r()*6, r:.42, top:8}); }
    for (let i=0,n=0; i<900 && n<34; i++) { const x = (r()-.5)*40, z = 60-r()*140, y = H(x,z); if (y < -.2 || y > 2 || Math.abs(x) < 4 || !clear(x,z,3,keep) || FORKS.some(f => z < f+1.5 && z > f-LANE-1.5) || out.trees.some(t => hyp(t.x-x,t.z-z) < 2)) continue; const s = .35+r()*.75; out.rocks.push({x, z, s, ry:r()*6, r:s*.85, top:s*.75}); n++; }
    for (const [x,z] of SHROOMS) out.boxes.push({x, z, y:H(x,z)-.3, h:.72, hx:.95, hz:.95, ry:0, disc:.95, k:'shroom'});
    out.boxes.push({x:0, z:46.5, y:-.5, hx:1.6, h:.62, hz:2.7, ry:0, k:'plank'});
  } else {
    const keep = [[-25,33,5],[25,35,5],[0,-4,8],[4.4,14.4,4],[24,-26,3.4],[28,-32,5],[33,-27,6],[0,-67,8],[0,-37.5,5],[0,58,6],[-9,-69,3.4],[9.5,-70,3.4],[-37,41,3.6],[-33,49,5],[35,51,5],...W.hearts.map(h => [h[0],h[1],2])];
    for (let i=0; i<4000 && out.trees.length<112; i++) { const x = (r()-.5)*104, z = 64-r()*146, y = H(x,z); if (Math.abs(x) < 3.8 || y < .1 || y > 13 || !clear(x,z,3,keep) || out.trees.some(t => hyp(t.x-x,t.z-z) < 2.7)) continue; if (z < 24.5 && z > 15.5 || z < -36 && z > -60.5) continue; if (hyp(H(x+.5,z)-y, H(x,z+.5)-y) > .75) continue; out.trees.push({x, z, s:.8+r()*.85, k:r()*3|0, ry:r()*6, r:.4, top:8}); }
    for (let i=0; i<900 && out.rocks.length<40; i++) { const x = (r()-.5)*88, z = 62-r()*142, y = H(x,z); if (Math.abs(x) < 4 || y < .1 || y > 11 || !clear(x,z,3,keep) || z < 24 && z > 16 || z < -37 && z > -60) continue; const s = .4+r()*1.1; out.rocks.push({x, z, s, ry:r()*6, r:s*.85, top:s*.75}); }
    for (const [x,z,ry] of W.cabins) out.boxes.push({x, y:H(x,z)-.4, z, hx:2.6, h:3.4, hz:2.1, ry, k:'hut'});
    for (const e of [1,-1]) out.boxes.push({x:0, z:-4+e*4.15, y:-1.2, hx:1.75, h:1.32, hz:.62, ry:0, k:'stair'}, {x:0, z:-4+e*3.72, y:-1.2, hx:1.55, h:1.6, hz:.55, ry:0, k:'stair'}, {x:0, z:-4+e*3.3, y:-1.2, hx:1.35, h:1.72, hz:.4, ry:0, k:'stair'});   // steps up from the ice onto the island
    for (const [x,z] of W.tents) out.rocks.push({x, z, s:0, r:1.35, top:2, ry:0, hide:true});
  }
  if (W.id === 0) {
    const q = rng(12), tr = [], free = (x, z, d) => hyp(x-PEAK[0],z-PEAK[1]) > 10 && riverD(x,z) > 8+d && hyp(x-LAKE2[0],z-LAKE2[1]) > 23 && seg(x,z,TRAIL,PEAK)[0] > 5 && W.winds.every(w => hyp(w.x-x,w.z-z) > 7) && hyp(x-W.mill[0],z-W.mill[1]) > 8 && hyp(x-BRIDGE.x,z-BRIDGE.z) > 13 && W.hearts.every(h => hyp(h[0]-x,h[1]-z) > 2.5) && !(x*RAMP[0]+z*RAMP[1] > 30 && Math.abs(x*RAMP[1]-z*RAMP[0]) < 9);
    for (let i=0;i<2500 && tr.length<84;i++) { const a = q()*TAU, d = 54+q()*76, x = Math.cos(a)*d, z = Math.sin(a)*d, y = H(x,z), n = hyp(H(x+.6,z)-y,H(x,z+.6)-y)/.6; if (d > rim2(a)-7 || n > .85 || y > 17 || y < -14.3 || !free(x,z,0) || tr.some(t => hyp(t.x-x,t.z-z) < 5.5) || Math.sin(x*.05+1)*Math.cos(z*.06) < -.25) continue; const pine = y > -7 || x < -50 && z < 0; tr.push({x, z, s:.95+q()*.8, k:pine ? 3 : q()*3|0, ry:q()*6, r:.45, top:7}); }
    out.trees.push(...tr); for (let i=0,n=0;i<900 && n<44;i++) { const a = q()*TAU, d = 52+q()*82, x = Math.cos(a)*d, z = Math.sin(a)*d; if (d > rim2(a)-3 || H(x,z) < -14.4 || !free(x,z,-3) || tr.some(t => hyp(t.x-x,t.z-z) < 2.5)) continue; const s = .5+q()*1.5; out.rocks.push({x, z, s, ry:q()*6, r:s*.85, top:s*.75}); n++; }
    for (const [x,top,z,rad] of W.isles) out.boxes.push({x, y:top-2.6, z, h:2.6, hx:rad, hz:rad, ry:0, disc:rad, k:'isle'});
    out.boxes.push({...BRIDGE, y:-14.1, hx:9.6, h:.85, hz:1.5, k:'bridge'}); for (const d of [-1.55,1.55]) out.boxes.push({x:BRIDGE.x+d*Math.sin(BRIDGE.ry), z:BRIDGE.z+d*Math.cos(BRIDGE.ry), ry:BRIDGE.ry, y:-13.3, hx:9, h:.95, hz:.07, k:'low'});
    for (let i=-4;i<=4;i++) out.boxes.push({x:-40-.41*i*1.75, z:88+.91*i*1.75, y:-17.5, h:3.1, hx:.8, hz:.8, ry:0, disc:.8, k:'step'});
    const J = W.jetty; out.boxes.push({x:J.x, z:J.z, y:J.top-.3, h:.3, hx:1.35, hz:J.hz, ry:0, k:'jetty'});
  }
  // everything else you can bump into
  const post = (x, z, r, top) => out.rocks.push({x, z, s:0, ry:0, r, top, hide:true}), at = (b, lx, lz) => { const c = Math.cos(b.ry), q = Math.sin(b.ry); return [b.x+lx*c+lz*q, b.z-lx*q+lz*c]; };
  for (let i=0;i<W.seats.length;i+=2) { const a = W.seats[i], b = W.seats[i+1]; if (a.y) continue; const m = {x:(a.x+b.x)/2, z:(a.z+b.z)/2, ry:a.ry}, y = H(m.x,m.z), log = hyp(m.x-W.fire[0],m.z-W.fire[1]) < 4; out.boxes.push({...m, y, hx:log ? 1.15 : 1.05, h:.5, hz:log ? .24 : .28, k:'low'}); if (!log) { const [x, z] = at(m,0,-.27); out.boxes.push({x, z, ry:a.ry, y, hx:1.05, h:1, hz:.07, k:'low'}); } }
  if (W.mill) post(W.mill[0],W.mill[1],2.1,10);
  for (const [x,z] of W.lamps) post(x,z,.12,2.6); post(W.fire[0],W.fire[1],.78,.9);
  for (const g of W.portals) if (!g.after) for (const d of [-1.68,1.68]) { const [x, z] = at(g,d,0); post(x,z,.36,3.6); }
  if (W.id === 0) { for (let i=0;i<8;i++) { const a = i/8*TAU+.2; post(W.garden[0]+Math.cos(a)*3.1,W.garden[1]+Math.sin(a)*3.1,.32,1.1); } post(34.6,-6.2,.62,1.9); post(W.cabin.x+3.5,W.cabin.z+2.7,.3,1); const b = out.boxes.find(q => q.k === 'bridge'); for (const d of [-1.12,1.12]) { const [x, z] = at(b,0,d); out.boxes.push({x, z, ry:b.ry, y:.2, hx:7.2, h:.92, hz:.05, k:'low'}); } }
  else if (W.id === 2) { for (const c of W.chimes) post(c[0],c[1],.55,1.4); post(W.shell[0],W.shell[1],.8,1.2); post(PEARL[0],PEARL[1],.7,1.3); for (const q of W.parasols) post(q[0],q[1],.12,2.4); for (const [x,z,ry] of W.shacks) for (const [a,b] of [[-2.2,-1.8],[2.2,-1.8],[-2.2,1.8],[2.2,1.8]]) { const [px, pz] = at({x,z,ry},a,b); post(px,pz,.12,2.3); } }
  else if (W.id === 3) { for (const q of [...W.stands]) post(q[0],q[1],.62,1.5); for (const q of W.boards) post(q[0],q[1]-.1,.55,2); for (const q of LAMPS6) post(q[0],q[1],.3,2.4); for (const q of W.poles) post(q[0],q[1],.16,5); for (const q of W.tables) post(q[0],q[1],1.15,1); for (const q of BOXES9) post(q.x,q.z,.5,1.2); for (let i=0;i<6;i++) { const a = i/6*TAU; post(ISLE[0]+Math.cos(a)*2.7,ISLE[1]+Math.sin(a)*2.7,.2,4); } post(...ISLE,.7,1); for (const x of [-4.6,4.6]) for (const z of [-12.4,-20.2]) post(x,z,.24,5); for (const x of [-2,2]) post(x,-15,.26,4); for (const x of [-3.2,3.2]) post(x,33.4,.4,4.5); }
  else if (W.id === 4) { for (const pr of SWITCH) for (const q of pr) post(q[0],q[1],.42,1.5); for (const z of [-40,-33,-26,-19]) post(33.3,z,.16,4); for (const [x,z] of [[27,39.4],[30.4,39.4]]) post(x,z,.1,3); for (let z=-39;z<=39;z+=13) if (Math.abs(z) > 5) post(coast(z)+3.6,z,.3,6); }
  else if (W.id === 5) { for (const q of W.old) post(q[0],q[1],1.15,9); for (const q of STONES) post(q[0],q[1],.75,1.6); for (const q of BUDS.flat()) post(q[0],q[1],.28,1.1); post(BLOOM[0],BLOOM[1],.6,1.2); post(MSTONE[0],MSTONE[1],.75,1.8); for (const q of LENS) post(q[0],q[1],.6,1.9); post(W.tree[0],W.tree[1],1.7,12); for (const x of SPAN) for (const d of [-1.75,1.75]) for (const z of [-13.4,-28.6]) post(x+d,z,.24,2); }
  else { for (const [q, r, t] of [[W.sun,1.05,2.6],[W.moon,1.05,2.6],[W.iceStone,1.05,2.6],[W.star,1.05,2.6],[W.brazier,.72,1.4],[[W.heart[0]-3.2,W.heart[1]],.9,1.9],[W.snowman,.6,2.2],[[-8,-71],.1,3.6],[[8,-71],.1,3.6]]) post(q[0],q[1],r,t); }
  return out;
}
const SCENE = WORLDS.map(scatter);

const body = (x, y, z) => ({x, y, z, vx:0, vy:0, vz:0, yaw:Math.PI, g:true, coy:0, buf:0, pj:false, pa:false, gl:1.3, cast:0, cp:0, sit:-1, em:'', et:0, sp:0, wg:4, fl:0, sw:0, rd:0, fp:0, fs:null, fw:0, rx:x, ry:y, rz:z});
function create(w = 0, keep) {
  const W = WORLDS[w], [x, z] = W.start, s = {w, time:0, p:[-1,1].map(d => W.yaw ? {...body(x, W.H(x, z), z-d*.8), yaw:W.yaw} : body(x+d*.8, W.H(x+d*.8, z), z)), link:null, req:null, cool:0, duo:null, h:W.hearts.map(() => 0),
    pz:{sun:0, moon:0, gate:false, ice:0, lake:false, star:0, fire:false, ...(w === 2 && {low:0, lv:0, pearl:false, wake:false, wx:COVE[0], wy:2.6, wz:COVE[1], wt:0, beam:false, seq:keep?.seq|0, note:0, nt:0, bad:0, bells:false, b:0, dir:1}), ...(w === 3 && {seq:keep?.seq|0, d0:0, d1:0, d2:0, d3:0, c0:false, c1:false, deco:false, lit:0, lt:0, path:false, n0:false, n1:false, n2:false, n3:false, g0:-1, g1:-1, gt:0, miss:0, mb:-1, keep:false}), ...(w === 4 && {seq:keep?.seq|0, rain:false, u0:false, u1:false, um:false, op:false, cross:false, st:0, wr:0, wy:0, wi:0, k0:0, k1:0, food:false, li:0, s0:0, s1:0}), ...(w === 5 && {seq:keep?.seq|0, fk:0, mt:0, wr:0, wy:0, wi:0, u0:false, u1:false, b0:0, b1:0, over:false, x0:0, x1:0, x2:0, y0:0, y1:0, y2:0, al:0, open:false}), ...(w === 0 && {tr:keep?.tr|0, dm:keep?.dm|0})}, done:false, falls:0};
  if (keep?.link) link(s, keep.link.leader); return s;
}
const KEEP = [[-7.4,-6.4],[7.4,-6.4],[0,-10.6],[-9.4,1.6],[9.4,2]];  // where the mountain lantern, the seashell, the wedding arch, the waterfront lamp and the glowing flower stand in the Sanctuary
// solid things that depend on the puzzles
function dynamic(s) {
  const a = [], P = s.pz;
  if (s.w === 3 && P.path) for (const [x,z] of LEAVES) a.push({x, z, y:-.4, h:.42, hx:1.12, hz:1.12, ry:0, disc:1.12});
  if (s.w === 0 && P.dm) NEST.SLOTS.forEach(([, x, z, i], k) => { if (P.dm>>k&1) { const X = i ? HOME.cabin.x+x : x, Z = i ? HOME.cabin.z+z : z, d = i ? .24 : .62; a.push({x:X, z:Z, y:i ? .6 : homeH(X,Z)-.2, h:1.25, hx:d, hz:d, ry:0, disc:d}); } });
  if (s.w === 0) for (const [bit, x, z, d] of [[1,...KEEP[0],.5],[2,...KEEP[1],.5],[4,KEEP[2][0]-1.75,KEEP[2][1],.28],[4,KEEP[2][0]+1.75,KEEP[2][1],.28],[8,...KEEP[3],.5],[16,...KEEP[4],.5]]) if (P.tr & bit) a.push({x, z, y:0, h:3, hx:d, hz:d, ry:0, disc:d});
  if (s.w === 4 && !P.cross && !P.op) a.push({x:STREET[1]+.3, z:0, y:-1, h:9, hx:.3, hz:47, ry:0, k:'low'});   // the downpour: nobody crosses it without the umbrella
  if (s.w === 5) {
    FORKS.forEach((f, k) => LANES.forEach((x, i) => { if (P.fk <= k || TRAILS[P.seq][k] !== i) a.push({x, z:f-1.3, y:-.5, h:4.6, hx:2.5, hz:.55, ry:0, k:'thorn'}); }));
    if (P.over || P.b0 > 0) a.push({x:SPAN[1], z:RAV, y:-.4, h:.46, hx:1.45, hz:8, ry:0, k:'span'}); if (P.over || P.b1 > 0) a.push({x:SPAN[0], z:RAV, y:-.4, h:.46, hx:1.45, hz:8, ry:0, k:'span'});
    if (P.open) for (const [x,z] of PADS) a.push({x, z, y:-.4, h:.56, hx:1.35, hz:1.35, ry:0, disc:1.35, k:'pad'});
    return a; }
  if (s.w !== 1) return a;
  if (!P.gate) a.push({x:0, y:0, z:20, hx:3.9, h:9.5, hz:.5, ry:0});
  const ice = (z, hz) => a.push({x:0, y:-.75, z, hx:1.7, h:.6, hz, ry:0});
  if (P.ice > 0 || P.lake) ice(6.9, 7.2); if (P.lake) ice(-14.6, 7.4);
  if (P.star > 0) for (const q of STAR_STEPS) a.push({x:q.x, y:q.y-.2, z:q.z, hx:.78, h:.2, hz:.78, ry:0});
  if (s.link) a.push({x:0, y:.35, z:(GORGE[0]+GORGE[1])/2, hx:1.8, h:.55, hz:9.6, ry:0, bond:true});
  return a;
}
const inBox = (b, x, z, pad) => { if (b.disc) return hyp(x-b.x, z-b.z) < b.disc+pad ? [x-b.x, z-b.z, 1, 0] : null; const c = Math.cos(b.ry), q = Math.sin(b.ry), dx = x-b.x, dz = z-b.z, lx = dx*c-dz*q, lz = dx*q+dz*c; return Math.abs(lx) < b.hx+pad && Math.abs(lz) < b.hz+pad ? [lx, lz, c, q] : null; };
function ground(W, boxes, x, z, y) { let g = W.H(x, z); for (const b of boxes) { const t = b.y+b.h; if (t > g && t <= y+.48 && inBox(b, x, z, .12)) g = t; } return g; }
const wetAt = (W, x, z) => W.water.find(l => hyp((x-l.x)/l.rx, (z-l.z)/l.rz) < 1);

const DEEP = .42, PUSH = .17; // landing on something you cannot stand on slides you off it, instead of throwing you
function slide(W, sc, boxes, p, dx, dz) { // move over the ground, along steep slopes and round obstacles
  const d = hyp(dx, dz); if (d > 1e-6) {
    const ok = (x, z) => W.H(x, z) <= p.y+1.25*hyp(x-p.x, z-p.z)+.03; let nx = p.x+dx, nz = p.z+dz;
    if (!ok(nx, nz)) { const e = .15, gx = W.H(nx+e, nz)-W.H(nx-e, nz), gz = W.H(nx, nz+e)-W.H(nx, nz-e), l = gx*gx+gz*gz || 1, k = (dx*gx+dz*gz)/l; nx = p.x+dx-gx*k; nz = p.z+dz-gz*k; if (!ok(nx, nz)) { nx = p.x; nz = p.z; } }
    p.x = nx; p.z = nz;
  }
  for (const list of [sc.trees, sc.rocks]) for (const c of list) { const ax = p.x-c.x, az = p.z-c.z, m = c.r+R; if (ax > m || ax < -m || az > m || az < -m) continue; const q = hyp(ax, az); const top = W.H(c.x, c.z)+c.top; if (q < m && p.y < top) { if (m-q > DEEP) { if (p.y > top-.6) { p.y = top-.01; p.vy = Math.max(0, p.vy); } p.x += (q ? ax/q : 1)*PUSH; p.z += az/(q || 1)*PUSH; continue; } const k = m/(q || 1); p.x = c.x+(q ? ax : 1)*k; p.z = c.z+az*k; } }
  for (const b of boxes) { if (b.bond || p.y >= b.y+b.h-.46 || p.y+1.5 < b.y) continue; const l = inBox(b, p.x, p.z, R); if (!l) continue; let [lx, lz, c, q] = l; const deep = b.disc ? b.disc+R-hyp(lx, lz) : Math.min(b.hx+R-Math.abs(lx), b.hz+R-Math.abs(lz));
    if (deep > DEEP && p.y+1.5-b.y < .5 && b.y-1.5 > W.H(p.x, p.z)-.05) { p.y = b.y-1.501; p.vy = Math.min(0, p.vy); continue; } // bumped your head
    if (b.disc) { const d = hyp(lx, lz) || 1, m = (deep > DEEP ? d+PUSH : b.disc+R)/d; p.x = b.x+lx*m; p.z = b.z+lz*m; continue; } const ox = b.hx+R-Math.abs(lx), oz = b.hz+R-Math.abs(lz); if (ox < oz) lx = Math.sign(lx || 1)*(ox > DEEP ? Math.abs(lx)+PUSH : b.hx+R); else lz = Math.sign(lz || 1)*(oz > DEEP ? Math.abs(lz)+PUSH : b.hz+R); p.x = b.x+lx*c+lz*q; p.z = b.z-lx*q+lz*c; }
}
// Too steep to stand on: slide down it, never faster than SKID. Wedged in a corner for a moment, you find your feet and can jump out.
const SKID = 9; function skid(p, gx, gz) { const l = hyp(gx, gz), q = p.wd || [p.x, p.z, 0]; p.vx -= gx/l*24*DT; p.vz -= gz/l*24*DT; p.vy = -3; const v = hyp(p.vx, p.vz); if (v > SKID) { p.vx *= SKID/v; p.vz *= SKID/v; }
  if (hyp(p.x-q[0], p.z-q[1]) > .25) p.wd = [p.x, p.z, 0]; else { p.wd = [q[0], q[1], q[2]+1]; if (q[2] > 30) { p.g = true; p.coy = 7; p.vy = 0; p.vx *= .5; p.vz *= .5; p.gl = 1.3; } } }
function fall(W, boxes, p, hold) {
  if (p.vy < 0 && hold && !p.g && p.gl > 0) { p.gl -= DT; p.vy = Math.max(p.vy, -2)+(-2-Math.max(p.vy, -2))*.12; } else p.vy = Math.max(-24, p.vy-GRAV*DT*(p.vy > 0 && !hold && !(p.fp > 0) ? 2 : 1));
  const was = p.y; p.y += p.vy*DT; const g = ground(W, boxes, p.x, p.z, Math.max(was, p.y)), stick = p.g && p.vy <= 0 ? .34 : 0;
  if (p.vy <= 0 && p.y <= g+stick) { const e = .2, gx = (W.H(p.x+e,p.z)-W.H(p.x-e,p.z))/(2*e), gz = (W.H(p.x,p.z+e)-W.H(p.x,p.z-e))/(2*e), steep = hyp(gx, gz) > 1.45 && g <= W.H(p.x, p.z)+.01;
    p.y = g; p.vy = 0; if (steep) { p.g = false; p.coy = 0; skid(p, gx, gz); } else { p.g = true; p.coy = 7; p.gl = 1.3; p.wd = 0; } }
  else { p.g = false; p.coy--; const h = W.H(p.x, p.z); if (p.y < h) p.y = h; }
}
// In the home world you can glide for as long as you hold jump, flap by tapping it in the air, ride winds and swim.
function onRoad(W, p) { let best = null; for (const L of W.roads) for (let i=1;i<L.length;i++) { const a = L[i-1], b = L[i], dx = b[0]-a[0], dy = b[1]-a[1], dz = b[2]-a[2], l2 = dx*dx+dy*dy+dz*dz, t = ((p.x-a[0])*dx+(p.y+1-a[1])*dy+(p.z-a[2])*dz)/l2; if (t < -.02 || t > 1 || t > .97 && i === L.length-1) continue; const ox = a[0]+dx*t-p.x, oy = a[1]+dy*t-p.y-1, oz = a[2]+dz*t-p.z, d = Math.hypot(ox,oy,oz); if (d < 5 && (!best || d < best.d)) { const l = Math.sqrt(l2); best = {d, x:dx/l, y:dy/l, z:dz/l, ox, oy, oz}; } } return best; }
function soar(W, boxes, p, hold, lv = W.level) {
  const bed = W.H(p.x, p.z), was = p.y; p.rd = 0; if (p.fp > 0) p.fp--;
  if (bed < lv-.92 && p.y < lv-.62 && p.vy < 2 && (W.id === 2 || hyp(p.x, p.z) < rim2(Math.atan2(p.z, p.x)))) { if (!p.sw) p.vy *= .3; p.sw = 1; p.fl = 0; p.vy += ((lv-.86-p.y)*26-p.vy*7)*DT; p.y = Math.max(bed, p.y+p.vy*DT); p.g = true; p.coy = 7; p.wg = Math.min(4, p.wg+DT*3); if (W.id === 2) { const r = hyp(p.x, p.z); if (r > 100) slide(W, SCENE[2], boxes, p, -p.x/r*4*DT, -p.z/r*4*DT); return; } let bd = 9, bx = 0, bz = 0; for (let i=1;i<RIVER.length;i++) { const [d] = seg(p.x,p.z,RIVER[i-1],RIVER[i]); if (d < bd) { bd = d; bx = RIVER[i][0]-RIVER[i-1][0]; bz = RIVER[i][1]-RIVER[i-1][1]; } } if (bd < 5 && hyp(p.x-LAKE2[0],p.z-LAKE2[1]) > 18) { const l = hyp(bx,bz); slide(W, SCENE[W.id], boxes, p, bx/l*.9*DT, bz/l*.9*DT); } return; }
  p.sw = 0; const air = !p.g; if (air && hold && p.vy < 1.6) p.fl = 1; if (!hold || !air) p.fl = 0;
  if (p.fl) {
    const rd = onRoad(W, p), up = !rd && W.winds.find(w => hyp(w.x-p.x, w.z-p.z) < w.r && p.y < w.top+1 && p.y > W.H(w.x, w.z)-1);
    if (rd) { p.rd = 1; const v = 15, k = .07; p.vx += (rd.x*v+rd.ox*1.6-p.vx)*k; p.vy += (rd.y*v+rd.oy*1.6-p.vy)*k; p.vz += (rd.z*v+rd.oz*1.6-p.vz)*k; p.wg = Math.min(4, p.wg+DT*2); }
    else if (up) { p.vy += (Math.min(10, (up.top+1.4-p.y)*2.2)-p.vy)*.07; p.wg = Math.min(4, p.wg+DT*2); }
    else if (p.vy > -1.7) p.vy = Math.max(-1.7, p.vy-9*DT); else p.vy += (-1.7-p.vy)*.1;
  } else p.vy = Math.max(-26, p.vy-(p.fp > 0 ? 9 : GRAV)*DT*(p.vy > 0 && !hold && !(p.fp > 0) ? 2 : 1));
  p.y += p.vy*DT; if (p.y > 74) { p.y = 74; p.vy = Math.min(0, p.vy); }
  const r = hyp(p.x, p.z), e = W.edge(Math.atan2(p.z, p.x)); if (air && r > e+18) { p.vx -= p.x/r*22*DT; p.vz -= p.z/r*22*DT; }
  const g = ground(W, boxes, p.x, p.z, Math.max(was, p.y)), stick = p.g && p.vy <= 0 ? .34 : 0;
  if (p.vy <= 0 && p.y <= g+stick) { const q = .2, gx = (W.H(p.x+q,p.z)-W.H(p.x-q,p.z))/(2*q), gz = (W.H(p.x,p.z+q)-W.H(p.x,p.z-q))/(2*q), land = g <= bed+.01, steep = land && hyp(gx, gz) > 1.45; p.y = g; p.vy = 0; p.fl = 0;
    if (steep) { p.g = false; p.coy = 0; skid(p, gx, gz); } else { p.g = true; p.coy = 7; p.wd = 0; p.wg = Math.min(4, p.wg+DT*5); if (r < e-5 && (!land || hyp(gx, gz) < .9)) { p.rx = p.x; p.ry = p.y; p.rz = p.z; } } }
  else { p.g = false; p.coy--; const h = W.H(p.x, p.z); if (p.y < h) p.y = h; }
}
function steer(p, i, W) { // acceleration, turning, jumping
  let mx = i.x || 0, mz = i.z || 0; const m = hyp(mx, mz); if (m > 1) { mx /= m; mz /= m; } const top = p.fl ? 9.6 : p.sw ? (i.run ? 3.4 : 2.2) : i.run ? RUN : WALK, want = Math.min(1, m);
  if (p.fl && m < .1) { mx = Math.sin(p.yaw)*.55; mz = Math.cos(p.yaw)*.55; }
  const a = (p.rd ? 0 : p.fl ? 11 : p.g ? 26 : 13)*DT, tx = mx*top-p.vx, tz = mz*top-p.vz, l = hyp(tx, tz), k = l > a ? a/l : 1; p.vx += tx*k; p.vz += tz*k;
  if (p.rd) { const d = turn(Math.atan2(p.vx, p.vz)-p.yaw); p.yaw = turn(p.yaw+d*.12); }
  else if (want > .08) { const d = turn(Math.atan2(mx, mz)-p.yaw); p.yaw = turn(p.yaw+clamp(d, -11*DT, 11*DT)+d*.06); }
  if (W.fly && i.j && !p.pj && !p.g && p.coy <= 0 && p.wg >= 1) { p.wg--; p.vy = Math.max(0, p.vy)*.3+7.4; p.fl = 0; p.fp = 34; p.pj = true; p.buf = 0; p.sp = hyp(p.vx, p.vz); return false; }
  p.buf = i.j && !p.pj ? 9 : p.buf-1; const jump = p.buf > 0 && p.coy > 0; if (jump) { p.vy = 6.5; p.buf = p.coy = 0; p.g = false; } p.pj = !!i.j; p.sp = hyp(p.vx, p.vz); return jump;
}
const FISH = [ // name, water, how common, smallest and largest in cm, two colours
  ['Petal Koi','pond',5,22,48,'#ff9fc0','#fff1e6'],['Lantern Guppy','pond',4,5,11,'#ffc04f','#ff7f50'],['Moon Carp','pond',1,40,75,'#cfc4ff','#7f74d8'],
  ['Silver Dart','river',5,12,26,'#dbe9f5','#7fb0d6'],['Amber Trout','river',4,24,52,'#f2a64a','#a85a3a'],['Ribbon Eel','river',1,60,110,'#6fd6c4','#2f7f9f'],
  ['Cloud Perch','lake',5,18,40,'#f4eaff','#b79fe0'],['Sunscale','lake',3,30,64,'#ffd45e','#ff8f3f'],['Starfin','lake',.7,55,96,'#5a5fd0','#fff0b0'],
  ['Coral Snapper','sea',5,20,45,'#ff7f6e','#ffd9c4'],['Lagoon Parrotfish','sea',3,28,58,'#3fc9c0','#ffb84f'],['Sunset Marlin','sea',.8,90,180,'#4f7fe0','#ffb38a']];
const hash = (a, b) => { let t = Math.imul(a^b*7919, 1597334677)^a>>>7; t = Math.imul(t^t>>>15, 1181783497); return ((t^t>>>14)>>>0)/4294967296; };
// water within casting reach: straight ahead if possible, otherwise the nearest side
function water(s, n) { const W = WORLDS[s.w], p = s.p[n]; if (!W.fly || !p.g || p.sw || p.fs || W.seats[p.sit]?.boat) return null; for (const da of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]) for (const d of [3.4,4.8,6.2]) { const a = p.yaw+da, x = p.x+Math.sin(a)*d, z = p.z+Math.cos(a)*d; if (W.id === 2) { if (W.H(x,z) < s.pz.lv-.9 && p.y < s.pz.lv+4) return {x, z, y:s.pz.lv, a, q:'sea'}; continue; } if (hyp(x-15,z-17) < 4.6 && p.y > -2) return {x, z, y:-.18, a, q:'pond'}; if (W.H(x,z) < W.level-.9 && p.y < W.level+3.5 && hyp(x,z) < 128) return {x, z, y:W.level, a, q:hyp(x-LAKE2[0],z-LAKE2[1]) < 22 ? 'lake' : 'river'}; } return null; }
function angling(s, p, n, i) { const f = p.fs, o = s.p[1-n]; f.t--; const tug = i.a && !p.pa;
  if (f.st < 2 && (hyp(i.x || 0, i.z || 0) > .6 || i.j && !p.pj)) { p.fs = null; p.pj = !!i.j; return; }
  if (f.st === 0) { if (tug) { f.t = Math.max(f.t, 100+hash(s.time, n)*90|0); f.early = (f.early || 0)+1; } if (f.t <= 0) { f.st = 1; f.t = 84; } }
  else if (f.st === 1) { if (tug) { const pair = o.fs && hyp(o.x-p.x,o.z-p.z) < 9, L = FISH.map((q, k) => [k, q[1] === f.q ? q[2]*(q[2] <= 1 && pair ? 3 : 1) : 0]); let r = hash(s.time, n+3)*L.reduce((a, q) => a+q[1], 0), k = L.find(q => q[1] > 0)[0]; for (const [j, w] of L) { if (w > 0 && (r -= w) <= 0) { k = j; break; } } const q = FISH[k]; f.k = k; f.cm = Math.round(q[3]+(q[4]-q[3])*hash(s.time, n+9)**1.4); f.st = 2; f.t = 170; } else if (f.t <= 0) { f.st = 0; f.t = 110+hash(s.time, n)*200|0; f.miss = (f.miss || 0)+1; } }
  else if (f.t <= 0) p.fs = null; }
const near = (s, d = 2.6) => hyp(s.p[0].x-s.p[1].x, s.p[0].z-s.p[1].z) < d && Math.abs(s.p[0].y-s.p[1].y) < 1.3;
function link(s, leader) { const a = s.p[leader], b = s.p[1-leader], rx = Math.cos(a.yaw), rz = -Math.sin(a.yaw); s.link = {leader, side:(b.x-a.x)*rx+(b.z-a.z)*rz >= 0 ? 1 : -1, yaw:a.yaw, t:0}; }
const free = p => p.sit < 0 && !p.fs;
const seatY = (W, q) => q.boat ? q.y-.42 : q.back ? q.y : q.y ? q.y-.42 : W.H(q.x, q.z);
function blocked(W, boxes, x, z, y, pad = R) { const sc = SCENE[W.id]; for (const l of [sc.trees, sc.rocks]) for (const t of l) if (hyp(t.x-x, t.z-z) < t.r+pad && y < W.H(t.x, t.z)+t.top-.05) return true; for (const b of boxes) if (y < b.y+b.h-.46 && y+1.5 > b.y && inBox(b, x, z, pad)) return true; return false; }
function pairSeat(s) { const W = WORLDS[s.w], [a, b] = s.p; let best = -1, bd = 3.4; for (let i=0;i<W.seats.length;i+=2) { const q = seatAt(s, i), r = seatAt(s, i+1); if (q.boat) continue; const x = (q.x+r.x)/2, z = (q.z+r.z)/2, d = Math.max(hyp(a.x-x, a.z-z), hyp(b.x-x, b.z-z)); if (d < bd && Math.abs(seatY(W, q)-a.y) < 1.2 && Math.abs(seatY(W, q)-b.y) < 1.2) { bd = d; best = i; } } return best; }
function sitTogether(s, from, sun) { const [a, b] = s.p, W = WORLDS[s.w], f = s.p[from], i = sun ? -1 : pairSeat(s), put = (p, k) => { p.sit = k; p.vx = p.vy = p.vz = 0; p.fs = null; }; if (i >= 0) { const q = seatAt(s, i), swap = hyp(a.x-q.x, a.z-q.z) > hyp(b.x-q.x, b.z-q.z) ? 1 : 0; put(a, i+swap); put(b, i+1-swap); return; }
  const ry = sun ? SUN[s.w] ?? f.yaw : f.yaw, f0 = (b.x-a.x)*Math.cos(ry)-(b.z-a.z)*Math.sin(ry) >= 0 ? 1 : -1; s.rug = {x:(a.x+b.x)/2, z:(a.z+b.z)/2, y:Math.max(a.y, b.y), ry, f:f0}; put(a, 100); put(b, 101); }
const TWO = {hug:170, five:75, flower:150, dance:1500, 'pose:hug':900, 'pose:five':900, 'pose:stand':900}, ASK = ['hand','sit2','sun',...Object.keys(TWO)];
function stand(s, n) { const W = WORLDS[s.w], up = p => { const i = p.sit; if (i >= 100) { p.sit = -1; p.vx = p.vy = p.vz = 0; p.g = true; return; } if (!W.seats[i]) return; const q = seatAt(s, i); p.sit = -1; if (q.boat) { const e = GOA.land[s.pz.b > .5 ? 1 : 0], home = s.pz.b === 0 || s.pz.b === 1; if (home) { p.x = e[0]+(i ? .5 : -.5); p.z = e[1]+(i ? .4 : -.4); p.y = Math.max(W.H(p.x, p.z), s.pz.b ? -9 : W.jetty.top); } else { p.x = q.x+Math.cos(q.ry)*(i ? 1.7 : -1.7); p.z = q.z-Math.sin(q.ry)*(i ? 1.7 : -1.7); p.y = s.pz.lv-.5; } p.vx = p.vy = p.vz = 0; p.g = home; return; } const f = q.back ? -.78 : .78; p.x = q.x+Math.sin(q.ry)*f; p.z = q.z+Math.cos(q.ry)*f; p.y = Math.max(W.H(p.x,p.z), q.y ? seatY(W, q) : -99); p.yaw = q.ry; p.vx = p.vy = p.vz = 0; p.g = true; }; up(s.p[n]); if (s.link) { up(s.p[1-n]); link(s, s.link.leader); } }
function release(s) { if (s.link) { s.link = null; s.cool = 25; } }
const GO = /^go:(world:[0-5]|classic:[0-4])$/;
// requests: hand, hug, five, lead (swap who leads), go:<world or classic level>
function act(s, n, what) {
  const p = s.p[n], o = s.p[1-n], W = WORLDS[s.w]; if (typeof what !== 'string' || what.length > 24) return;
  if (what === 'fish') { const q = water(s, n); if (!q || s.duo) return; if (s.link) release(s); if (p.sit < 0) p.yaw = turn(q.a); p.vx = p.vz = 0; p.fs = {st:0, t:130+hash(s.time, n)*240|0, x:q.x, y:q.y, z:q.z, q:q.q, k:-1, cm:0, miss:0}; return; }
  if (what === 'unfish') { p.fs = null; return; }
  if (what.startsWith('at:')) { const N = NEST, k = what.slice(3), C = HOME.cabin, i = k.startsWith('slot') ? +k.slice(4) : -1, q = i >= 0 ? N.SLOTS[i] : null, t = k === 'farm' ? [N.FARM[0]-3.6,N.FARM[1]] : k === 'box' ? [N.BOX[0]-1.1,N.BOX[1]+.9] : k === 'den' ? [N.DEN[0]+1,N.DEN[1]+1.5] : k === 'stove' ? [C.x+N.STOVE[0]-1.1,C.z+N.STOVE[1]] : q ? (q[3] ? [C.x+q[1]*.6,C.z+q[2]*.6] : [q[1]*.88,q[2]*.88]) : null; if (s.w || !t || s.duo) return; release(s); const boxes = [...SCENE[0].boxes, ...dynamic(s)], e = [[0,0],[.7,0],[-.7,0],[0,.7],[0,-.7],[1.2,1.2],[-1.2,-1.2],[1.6,0],[0,1.6]].map(d => [t[0]+d[0],t[1]+d[1]]).find(d => !blocked(W,boxes,d[0],d[1],W.H(d[0],d[1])+.1)) || W.start; Object.assign(p, {x:e[0], z:e[1], y:W.H(e[0],e[1])+.3, vx:0, vy:0, vz:0, g:false, sit:-1, fs:null, fl:0, sw:0}); return; }
  if (what === 'warp' || what === 'yard') { if (!W.fly || what === 'warp' && (!o.g || o.sw || o.sit >= 0)) return; release(s); const boxes = [...SCENE[s.w].boxes, ...dynamic(s)], spot = [0,.8,-.8,1.6,-1.6,2.4,-2.4,3.1].map(d => [o.x-Math.sin(o.yaw+d)*1.1, o.y+.4, o.z-Math.cos(o.yaw+d)*1.1]).find(q => !blocked(W, boxes, q[0], q[2], o.y) && Math.abs(ground(W, boxes, q[0], q[2], o.y+.3)-o.y) < .8) || [o.x, o.y+.4, o.z], a = what === 'warp' ? spot : [W.start[0]+(n ? .8 : -.8), W.H(...W.start)+.4, W.start[1]]; Object.assign(p, {x:a[0], y:Math.max(a[1], W.H(a[0],a[2])), z:a[2], vx:0, vy:0, vz:0, g:false, sit:-1, fs:null, fl:0, sw:0}); return; }
  if (what === 'release') return release(s);
  if (what.startsWith('em:')) { p.em = what.slice(3, 12); p.et = 150; return; }
  if (what === 'stand') return stand(s, n);
  if (what === 'sit') { if (!p.g || p.sit >= 0) return; let best = -1, bd = 2.2; W.seats.forEach((_, i) => { const q = seatAt(s, i), d = hyp(q.x-p.x, q.z-p.z)-(q.boat ? 3.2 : 0); if (d < bd && o.sit !== i && Math.abs(seatY(W, q)-p.y) < (q.boat ? 3 : 1.2)) { bd = d; best = i; } }); if (best >= 0) { const mate = best^1; if (s.link && o.g && o.sit < 0 && hyp(o.x-p.x,o.z-p.z) < 2) { o.sit = mate; o.vx = o.vz = 0; } else if (s.link) release(s); p.sit = best; p.vx = p.vz = 0; } return; }
  if (what === 'yes' || what === 'no') { const q = s.req; if (!q || q.from === n) return; s.req = null; s.cool = what === 'no' ? 150 : 20; if (what === 'no') return;
    if (q.kind.startsWith('go:')) { s.go = q.kind.slice(3); return; }
    if (q.kind === 'lead') { if (s.link) { const l = s.link; l.leader = q.from; l.side *= -1; } return; }
    if (!near(s) || !free(p) || !free(o)) return; if (q.kind === 'hand') { if (!s.link) link(s, q.from); return; }
    if (q.kind === 'sit2' || q.kind === 'sun') { if (p.g && o.g && !p.sw && !o.sw) sitTogether(s, q.from, q.kind === 'sun'); return; }
    const l = s.link; if (q.kind !== 'flower') release(s); const k = q.kind.replace('pose:', ''), f = s.p[q.from]; s.duo = {k, t:TWO[q.kind], n:0, from:q.from, long:k === 'dance' || k !== q.kind, yaw:f.yaw, x:(p.x+o.x)/2, z:(p.z+o.z)/2, a:Math.atan2(s.p[1].x-s.p[0].x, s.p[1].z-s.p[0].z)}; return; }
  if (what === 'stopduo') { if (s.duo?.long) s.duo = null; return; }
  const ok = what === 'lead' ? s.link && s.link.leader !== n : what.startsWith('go:') ? GO.test(what) : ASK.includes(what) && near(s) && free(p) && free(o) && !(what === 'hand' && s.link) && (!/^(sit2|sun|dance|pose)/.test(what) || p.g && o.g && !p.sw && !o.sw);
  if (ok && s.req && s.req.from !== n && s.req.kind === what) return act(s, n, 'yes');
  if (ok && !s.req && (!s.duo || what.startsWith('go:')) && s.cool <= 0) s.req = {from:n, kind:what, t:what.startsWith('go:') ? 900 : 480};
}
function respawn(s, p, n) { const W = WORLDS[s.w], [x, z] = W.checks[p.cp]; release(s); s.falls++; p.fs = null; if (W.fly || W.near) { Object.assign(p, {x:p.rx, y:p.ry+1.2, z:p.rz, vx:0, vy:0, vz:0, g:false, sit:-1, fl:0, sw:0}); return; } Object.assign(p, {x:x+(n ? .8 : -.8), z, vx:0, vy:0, vz:0, g:false, sit:-1}); p.y = W.H(p.x, p.z)+1.2; }

function step(s, inp) {
  const W = WORLDS[s.w], sc = SCENE[s.w], boxes = [...sc.boxes, ...dynamic(s)], P = s.pz; s.time++; s.cool--;
  if (s.req && (--s.req.t <= 0 || !s.req.kind.startsWith('go:') && s.req.kind !== 'lead' && !near(s, 3.4) || s.req.kind === 'lead' && !s.link)) { s.req = null; s.cool = Math.max(s.cool, 90); }
  if (s.duo) { const D = s.duo; D.n++; if (D.k === 'flower' && D.t === 70) s.p[1-D.from].fw = 7200; if (--D.t <= 0 || D.long && D.n > 40 && inp.some(i => hyp(i.x || 0, i.z || 0) > .5 || i.j)) s.duo = null; }
  for (const k of ['sun','moon','ice','star']) if (P[k] > 0) P[k]--;
  s.p.forEach((p, n) => { const i = inp[n]; if (p.cast > 0) p.cast--; if (p.et > 0) p.et--; if (p.fw > 0) p.fw--; if (p.fs) angling(s, p, n, i); else if (i.a && !p.pa && p.sit < 0 && !s.duo) { p.cast = 42; magic(s, W, p, n); } p.pa = !!i.a; if (p.sit < 0) p.sn = 0; else if (hyp(i.x || 0, i.z || 0) > .5 || i.j) { p.sn = (p.sn || 0)+.025; if (p.sn > .99) { stand(s, n); p.pj = true; } } else p.sn = 1; }); // sitting down while still pushing the stick keeps you seated until you let go, or push on for a moment
  if (P.sun > 0 && P.moon > 0) P.gate = true;
  if (s.w === 2) goaStep(s, P); if (s.w === 3) wedStep(s, P); if (s.w === 4) mumStep(s, P); if (s.w === 5) forStep(s, P);
  const still = {x:0, z:0}, L0 = s.link;
  if (s.duo) { const [a, b] = s.p, D = s.duo, dx = b.x-a.x, dz = b.z-a.z, d = hyp(dx, dz) || 1, go = (p, x, z, k) => slide(W, sc, boxes, p, clamp((x-p.x)*k, -.09, .09), clamp((z-p.z)*k, -.09, .09));
    if (D.k === 'dance') { D.a += .019; const q = .39+.05*Math.sin(D.n*.05), x = Math.sin(D.a)*q, z = Math.cos(D.a)*q; go(a, D.x-x, D.z-z, .14); go(b, D.x+x, D.z+z, .14); a.yaw += turn(D.a-a.yaw)*.15; b.yaw += turn(D.a+Math.PI-b.yaw)*.15; }
    else if (D.k === 'stand') { const k = (dx*Math.cos(D.yaw)-dz*Math.sin(D.yaw) >= 0 ? 1 : -1)*.3, cx = Math.cos(D.yaw)*k, cz = -Math.sin(D.yaw)*k; go(a, D.x-cx, D.z-cz, .12); go(b, D.x+cx, D.z+cz, .12); for (const p of s.p) p.yaw += turn(D.yaw-p.yaw)*.12; }
    else if (!L0) { const want = D.k === 'hug' ? .5 : .95, k = clamp((d-want)*.08, -.08, .08)/d; slide(W, sc, boxes, a, dx*k, dz*k); slide(W, sc, boxes, b, -dx*k, -dz*k); const y = Math.atan2(dx, dz); a.yaw += turn(y-a.yaw)*.15; b.yaw += turn(y+Math.PI-b.yaw)*.15; } }
  const L = s.link, order = L ? [L.leader, 1-L.leader] : [0, 1];
  for (const n of order) { const p = s.p[n];
    if (p.sit >= 0) { const q = seatAt(s, p.sit); p.x += (q.x-p.x)*(q.boat ? .35 : .15); p.z += (q.z-p.z)*(q.boat ? .35 : .15); p.y += ((q.y ?? W.H(q.x, q.z)+.42)-p.y)*.15; p.yaw += turn(q.ry-p.yaw)*.15; p.fl = p.sw = 0; p.vx = p.vy = p.vz = p.sp = 0; p.g = true; continue; }
    if (L && n !== L.leader) { // the partner runs alongside, half a step behind, and jumps on the same beat
      const a = s.p[L.leader]; L.t++; const dy = turn(a.yaw-L.yaw); L.yaw = turn(L.yaw+clamp(dy, -4.2*DT, 4.2*DT)*(.35+.65*Math.min(1, a.sp/2))); const rx = Math.cos(L.yaw)*L.side, rz = -Math.sin(L.yaw)*L.side, fx = Math.sin(L.yaw), fz = Math.cos(L.yaw);
      const room = k => { const x = a.x+Math.cos(L.yaw)*k*.8-fx*.2, z = a.z-Math.sin(L.yaw)*k*.8-fz*.2; return !blocked(W, boxes, x, z, a.y, .3) && (!a.g || a.sw || Math.abs(ground(W, boxes, x, z, a.y+.6)-a.y) < .85); }; if (L.t%4 === 0) { L.nar = !room(L.side); if (L.nar && (L.tk || 0) > .8 && room(-L.side)) { L.side *= -1; L.nar = false; } } L.tk = clamp((L.tk || 0)+(L.nar ? .06 : -.035), 0, 1);
      const K = L.tk, tx = a.x+rx*(.8-.62*K)-fx*(.2+.72*K)-p.x, tz = a.z+rz*(.8-.62*K)-fz*(.2+.72*K)-p.z, d = hyp(tx, tz), v = Math.min(d*12, W.fly ? 20 : RUN*1.75), wx = d ? tx/d*v : 0, wz = d ? tz/d*v : 0, e = 60*DT; p.vx += clamp(wx-p.vx, -e, e); p.vz += clamp(wz-p.vz, -e, e);
      if (L.jump && (p.g || p.coy > 0)) { p.vy = a.vy; p.g = false; p.coy = 0; } p.yaw = turn(p.yaw+clamp(turn(L.yaw-p.yaw), -9*DT, 9*DT)); p.sp = hyp(p.vx, p.vz); p.pj = !!inp[L.leader].j; p.buf = 0;
      slide(W, sc, boxes, p, p.vx*DT, p.vz*DT); if (W.fly && !a.g) { p.vy = a.vy+(a.y-p.y)*8; p.y += p.vy*DT; p.g = false; p.coy = 0; p.fl = a.fl; p.fp = a.fp; p.sw = 0; const g = ground(W, boxes, p.x, p.z, p.y); if (p.y < g) p.y = g; } else (W.fly ? soar : fall)(W, boxes, p, !!inp[L.leader].j, P.lv);
      const gx = a.x-p.x, gz = a.z-p.z, g = hyp(gx, gz); L.tight = g > 1.32; if (g > 1.3) { const k = Math.min(.4, g-1.3)/g; slide(W, sc, boxes, a, -gx*k, -gz*k); if (hyp(a.x-p.x, a.z-p.z) > 2.6 || Math.abs(a.y-p.y) > 2.6) release(s); }
    } else { const j = steer(p, s.duo || p.fs ? still : inp[n], W); if (L) L.jump = j; slide(W, sc, boxes, p, p.vx*DT, p.vz*DT); (W.fly ? soar : fall)(W, boxes, p, !!inp[n].j && !s.duo && !p.fs, P.lv); if (L && W.fly) p.wg = Math.min(4, p.wg+DT/4); }
  }
  s.p.forEach((p, n) => {
    const l = wetAt(W, p.x, p.z); if (p.y < W.floor || !W.fly && l && p.y < l.y-.55) respawn(s, p, n);
    if (p.g) W.checks.forEach(([, z], i) => { if (i > p.cp && p.z <= z+1.2 && (s.w !== 1 || i !== 1 || P.gate)) p.cp = i; });
    W.hearts.forEach(([x, z, air], i) => { if (s.h[i] || hyp(p.x-x, p.z-z) > 1.35) return; const y = heartY(s.w, i); if (Math.abs(p.y+.8-y) < 1.7) s.h[i] = 1; });
  });
  if (s.w === 1 && P.fire && s.p.every(p => p.sit >= 0 && p.sit < 100)) s.done = true;
  if (s.w === 2 && P.pearl && P.beam && P.bells && s.p.every(p => p.sit === 2 || p.sit === 3)) s.done = true;
}
// ---------- the forest's three puzzles ----------
const lensAt = s => { const left = [0,1,2].filter(i => !(s.pz.al>>i&1)); return left.length ? left[Math.floor(s.time/150)%left.length] : 1; };                                                      // which crystal both lenses point at
function forStep(s, P) {
  s.p.forEach((p, n) => { if (p.fp > 0) p.fp--; if (p.g && FOR.H(p.x, p.z) > -.3 && p.y < 4 && Math.abs(p.z-RAV) > 8.2) { p.rx = p.x; p.ry = p.y; p.rz = p.z; }
    if (p.g && p.sit < 0 && !s.duo && SHROOMS.some(q => hyp(p.x-q[0], p.z-q[1]) < 1 && p.y > FOR.H(q[0], q[1])+.3)) { p.vy = 10.6; p.g = false; p.coy = 0; p.fp = 42; if (s.link) { const o = s.p[1-n]; if (o.g) { o.vy = 10.6; o.g = false; o.coy = 0; o.fp = 42; } } } });
  for (const k of ['mt','x0','x1','x2','y0','y1','y2']) if (P[k] > 0) P[k]--;
  const [a, b] = s.p; if (hyp(a.x-BLOOM[0], a.z-BLOOM[1]) > 4.6) P.u0 = false; if (hyp(b.x-MSTONE[0], b.z-MSTONE[1]) > 4.6) P.u1 = false;
  P.b0 = P.u0 ? 150 : Math.max(0, P.b0-1); P.b1 = P.u1 ? 150 : Math.max(0, P.b1-1);
  if (!P.over && P.fk === 3 && s.p.every(p => p.z < RAV-7.4 && p.g)) P.over = true;
  if (P.open && s.link && s.p.every(p => hyp(p.x-FOR.tree[0], p.z-FOR.tree[1]) < 8)) s.done = true;
}
function forMagic(s, P, p, n) {
  const at = (q, d) => hyp(p.x-q[0], p.z-q[1]) < d;
  if (P.fk < 3) { if (n) { if (at(STONES[P.fk], 4)) P.mt = 1500; return; } let i = -1, d = 2.9; BUDS[P.fk].forEach((q, k) => { const e = hyp(p.x-q[0], p.z-q[1]); if (e < d) { d = e; i = k; } }); if (i < 0) return;
    if (!P.mt) { P.wr++; P.wy = 2; } else if (TRAILS[P.seq][P.fk] === i) { P.fk++; P.mt = 0; } else { P.wr++; P.wy = 1; P.mt = 0; } P.wi = i; return; }
  if (!P.over) { if (!n && at(BLOOM, 3.8)) P.u0 = true; if (n && at(MSTONE, 3.8)) P.u1 = true; return; }
  if (!P.open && at(LENS[n], 3.6)) { const i = lensAt(s); if (P.al>>i&1) return; P[(n ? 'y' : 'x')+i] = 600; if (P['x'+i] > 0 && P['y'+i] > 0) { P.al |= 1<<i; P['x'+i] = P['y'+i] = 0; if (P.al === 7) P.open = true; } }
}
const WAY = ['left','middle','right'];
function forHint(s, me) {
  const P = s.pz, p = s.p[me], o = 1-me, near = (q, d) => hyp(p.x-q[0], p.z-q[1]) < d;
  if (P.fk < 3) { const st = STONES[P.fk]; if (!s.p.some(q => hyp(q.x-st[0], q.z-st[1]) < 14)) return P.fk ? 'Follow the open trail to the next fork' : 'Follow the lanterns over the little bridge';
    if (P.mt > 0) return me ? `Silver footprints lead to the ${WAY[TRAILS[P.seq][P.fk]]} trail. Tell Austin` : 'Saili can see footprints. Ask her which flower to wake';
    return me ? near(st, 4) ? 'Use magic to call the moonlight' : 'Saili: the moonstone in the middle is waiting for you' : 'Austin: the way is hidden. Saili’s moonlight comes first'; }
  if (!P.over) { const n = P.b0 > 0 || P.b1 > 0 || P.u0 || P.u1, north = s.p[1].z < RAV-6.5;
    if (!north) return me ? P.b0 > 0 ? 'Saili: the bridge on the right is open. Cross while Austin holds it' : 'Saili: wait by the vine posts on the right. Austin can open a bridge' : P.u0 ? 'Stay by the bloom to keep the bridge open for Saili' : near(BLOOM, 3.8) ? 'Use magic to open the sun bloom' : 'Austin: a golden bloom sleeps on the left bank';
    return me ? P.u1 ? 'Stay by the moonstone to keep the bridge open for Austin' : near(MSTONE, 3.8) ? 'Use magic to wake the moonstone' : 'Saili: find the moonstone on this side and open a bridge for Austin' : P.b1 > 0 ? 'Austin: the bridge on the left is open. Cross while Saili holds it' : 'Austin: Saili is across. Wait by the vine posts on the left'; }
  if (!P.open) { const i = lensAt(s), mine = me ? 'y' : 'x', his = me ? 'x' : 'y', wait = [0,1,2].find(k => P[his+k] > 0), own = [0,1,2].find(k => P[mine+k] > 0);
    if (!near(LENS[me], 3.6)) return `${NAME[me]}: stand at the ${me ? 'silver lens on the right' : 'golden lens on the left'}`;
    if (wait != null) return `${NAME[o]} lit the ${WAY[wait]} crystal. Send your light when your lens points there`; if (own != null) return `Now ${NAME[o]} must light the ${WAY[own]} crystal too`;
    return `Your lens points to the ${WAY[i]} crystal. Agree on one, then both use magic`; }
  return s.p.every(q => hyp(q.x-FOR.tree[0], q.z-FOR.tree[1]) < 8) ? 'Hold hands beneath the old tree' : 'The way is open. Cross the lake to the old tree together';
}
// ---------- Mumbai's three puzzles ----------
const togetherIn = (s, d) => hyp(s.p[0].x-s.p[1].x, s.p[0].z-s.p[1].z) < d;
function mumStep(s, P) {
  for (const p of s.p) if (p.g && p.x > coast(p.z)+1.2 && p.x < 36.5) { p.rx = p.x; p.ry = p.y; p.rz = p.z; }
  if (!P.rain && (s.time > 1500 || s.p.some(p => hyp(p.x-MUM.start[0], p.z-MUM.start[1]) > 7))) P.rain = true;
  s.p.forEach((p, n) => { if (hyp(p.x-MUM.parts[n][0], p.z-MUM.parts[n][1]) < 1.7) P['u'+n] = true; for (const k of ['k','s']) if (P[k+n] > 0) P[k+n]--; });
  if (P.u0 && P.u1 && !P.um && togetherIn(s, 2.3)) P.um = true;
  P.op = P.um && togetherIn(s, P.op ? 3.4 : 2.7);
  if (P.um && !P.cross && s.p.every(p => p.x < STREET[0]-.3)) P.cross = true;
  if (P.li === 3 && !s.done && s.p.every(p => p.sit === 0 || p.sit === 1)) s.done = true;
}
function mumMagic(s, P, p, n) {
  const at = (q, d) => hyp(p.x-q[0], p.z-q[1]) < d; if (!P.cross) return;
  if (!P.food) {
    if (P.st === 5) { if (at(MUM.fire, 4.2)) { P['k'+n] = 900; if (P.k0 > 0 && P.k1 > 0) { P.food = true; P.k0 = P.k1 = 0; } } return; }
    let i = -1, b = 2.7; STALLS.forEach((q, k) => { const d = hyp(p.x-q[0], p.z-q[1]); if (d < b) { b = d; i = k; } }); if (i < 0) return;
    if (P.st%2 === n) { P.wr++; P.wy = 2; P.wi = i; } else if (ORDER[P.seq][P.st] === i) P.st++; else { P.wr++; P.wy = 1; P.wi = i; } return; }   // whoever reads a line cannot fetch it
  if (P.li < 3 && at(SWITCH[P.li][n], 3.1)) { P['s'+n] = 900; if (P.s0 > 0 && P.s1 > 0) { P.li++; P.s0 = P.s1 = 0; } }
}
const NTH = ['First','Second','Third','Fourth','Last'];
function mumHint(s, me) {
  const P = s.pz, p = s.p[me], o = 1-me, near = (q, d) => hyp(p.x-q[0], p.z-q[1]) < d, both = P.u0 && P.u1;
  if (!P.um) { if (both) return 'Bring the two halves of the umbrella together'; if (!P.rain) return ''; if (P['u'+me]) return `You have the ${me ? 'canopy' : 'handle'}. ${NAME[o]} is still looking for the ${me ? 'handle' : 'canopy'}`; return me ? 'Saili: something lavender is glowing on the platform, north of the station' : 'Austin: something golden is glowing at the bus stop, south of the station'; }
  if (!P.cross) return P.op ? 'Cross the street together under the umbrella' : 'The rain is too heavy to cross alone. Stay close to share the umbrella';
  if (!P.food) { if (P.st === 5) return P['k'+me] ? `${NAME[o]}: use magic at the counter too` : P['k'+o] ? 'Now you: use magic at the counter' : 'Everything is here. Both use magic at the counter to cook';
    if (P.st === 0 && !s.p.some(q => hyp(q.x-MUM.fire[0], q.z-MUM.fire[1]) < 13)) return 'Something smells wonderful. Follow the lanterns to the food lane';
    const i = STALLS.findIndex(q => near(q, 2.7)); return P.st%2 === me ? `${NTH[P.st]}: ${FOODS[ORDER[P.seq][P.st]]}. Tell ${NAME[o]} to fetch it` : `${NAME[o]} can read the next line. Fetch what ${NAME[o]} tells you${i >= 0 ? `. This stall has ${FOODS[i]}` : ''}`; }
  if (P.li < 3) { const w = me ? 'north' : 'south'; if (near(SWITCH[P.li][me], 3.1)) return P['s'+me] ? `Yours is on. Waiting for ${NAME[o]}` : 'Use magic to pull the switch'; return P['s'+o] ? `${NAME[o]}’s switch is on. Quick, find yours to the ${w}` : ['Marine Drive is dark. Your first switch is at the '+w+' end','One stretch is lit. Walk towards each other to the next pair','Almost there. The last pair is close to the middle'][P.li]; }
  return 'The rain has stopped. Sit on the two cushions on the sea wall';
}
// ---------- the wedding's three puzzles ----------
const knows = (P, n) => P['n'+n] && P['n'+(n+2)], allNotes = P => P.n0 && P.n1 && P.n2 && P.n3, giftAt = P => { const [c, b] = GIFT[P.seq]; return BOXES9.findIndex(q => q.c === c && q.b === b); };
function wedStep(s, P) {
  s.p.forEach((p, n) => { if (hyp(p.x-WED.boards[n][0], p.z-WED.boards[n][1]) < 4.6) P['c'+n] = true; for (const i of [n, n+2]) if (hyp(p.x-WED.notes[i][0], p.z-WED.notes[i][1]) < 1.7) P['n'+i] = true; });
  if (P.lt > 0 && --P.lt === 0 && P.lit%2) P.lit--;                                                  // a gold lantern waits for its lavender partner, then goes out
  if (P.gt > 0 && --P.gt === 0) P.g0 = P.g1 = -1;
  if (P.keep && !s.done && s.p.every(p => hyp(p.x-WED.arch[0], p.z-WED.arch[1]) < 2.3 && p.y > .6)) s.done = true;
}
function wedMagic(s, P, p, n) {
  const best = (l, d) => { let k = -1; l.forEach((q, i) => { const e = hyp(p.x-(q.x ?? q[0]), p.z-(q.z ?? q[1])); if (e < d) { d = e; k = i; } }); return k; };
  if (!P.deco) { const i = best(WED.stands, 2.9); if (i >= 0 && i%2 === n) { P['d'+i] = P['d'+i]%4+1; if (DECO[P.seq].every((v, k) => P['d'+k] === v)) P.deco = true; } return; }
  if (!P.path) { const i = best(LAMPS6, 2.9); if (i === P.lit && i%2 === n) { P.lit++; P.lt = 1200; if (P.lit === 6) { P.path = true; P.lt = 0; } } return; }
  if (!P.keep && allNotes(P)) { const i = best(BOXES9, 1.9); if (i < 0) return; P['g'+n] = i; P.gt = 1200; if (P.g0 === P.g1) { if (i === giftAt(P)) P.keep = true; else { P.miss++; P.mb = i; } P.g0 = P.g1 = -1; P.gt = 0; } }
}
function goaStep(s, P) {
  if (P.low > 0) P.low--; const want = P.low > 0 && !P.pearl || P.low > 700 ? -2.6 : 0; P.lv += clamp(want-P.lv, -.0075, .0075);
  if (P.nt > 0 && --P.nt === 0 && !P.bells) { P.note = 0; P.bad++; }
  // the shy light: follows only while you hold hands, and slips home if it waits too long
  const [a, b] = s.p, mx = (a.x+b.x)/2, my = (a.y+b.y)/2, mz = (a.z+b.z)/2;
  if (!P.beam) {
    if (!P.wake && s.link && hyp(mx-COVE[0], mz-COVE[1]) < 4 && my < 6) { P.wake = true; P.wt = 0; }
    if (P.wake) { const d = Math.hypot(mx-P.wx, my+2.3-P.wy, mz-P.wz); if (s.link && d < 9) { P.wt = 0; const k = .055; P.wx += (mx-P.wx)*k; P.wy += (my+2.3-P.wy)*k; P.wz += (mz-P.wz)*k; } else if (++P.wt > 1200) { const dx = COVE[0]-P.wx, dy = 2.6-P.wy, dz = COVE[1]-P.wz, l = Math.hypot(dx,dy,dz); if (l < .3) P.wake = false; else { const v = Math.min(l, 12*DT); P.wx += dx/l*v; P.wy += dy/l*v; P.wz += dz/l*v; } }
      const L = GOA.light; if (Math.hypot(P.wx-L.x, P.wy-L.top, P.wz-L.z) < 6.5) P.beam = true; } }
  // the boat sails when all three lights are lit and both are aboard
  const aboard = s.p.filter(p => p.sit === 0 || p.sit === 1).length, v = DT/24; if (aboard === 2 && P.pearl && P.beam && P.bells) { P.b = clamp(P.b+P.dir*v, 0, 1); if (P.b === 0 || P.b === 1) { P.dir = P.b ? -1 : 1; stand(s, 0); stand(s, 1); } }
  else if (!aboard) { const home = hyp(a.x-GOA.boat[0][0], a.z-GOA.boat[0][1]) < hyp(a.x-GOA.boat[2][0], a.z-GOA.boat[2][1]) ? 0 : 1, e = P.b; if (home !== P.b && (P.b > 0 && P.b < 1 || home === 0 && hyp(b.x-GOA.boat[2][0], b.z-GOA.boat[2][1]) > 30)) { P.b = clamp(P.b+(home ? v : -v)*2, 0, 1); P.dir = P.b === 1 ? -1 : 1; } }
}
const heartY = (w, i) => { const [x, z, air, at] = WORLDS[w].hearts[i]; return at != null ? at : air ? (x ? 11.4 : 1.9) : Math.max(-.1, w === 0 && i === 2 ? .4 : WORLDS[w].H(x, z))+.95; };
function magic(s, W, p, n) {
  const at = (q, d = 3.2) => q && hyp(p.x-q[0], p.z-q[1]) < d, P = s.pz;
  if (s.w === 3) return wedMagic(s, P, p, n); if (s.w === 4) return mumMagic(s, P, p, n); if (s.w === 5) return forMagic(s, P, p, n);
  if (s.w === 2) { const on = P.lv < -1.8; if (n === 1 && at(W.shell)) P.low = Math.max(P.low, 1900); if (n === 0 && on && p.y < 0 && at(PEARL) && !P.pearl) { P.pearl = true; P.low = 900; }
    if (!P.bells && at(W.chimes[n], 4)) { if (SEQ[P.seq][P.note] === n) { P.note++; P.nt = 420; if (P.note === 6) { P.bells = true; P.nt = 0; } } else { P.note = SEQ[P.seq][0] === n ? 1 : 0; P.nt = P.note ? 420 : 0; P.bad++; } } return; }
  if (n === 0) { if (at(W.sun)) P.sun = 1500; if (at(W.brazier, 4.6)) P.lake = true; if (at(W.fire, 4.2)) P.fire = true; }
  else { if (at(W.moon)) P.moon = 1500; if (at(W.iceStone, 3.6)) P.ice = 960; if (at(W.star, 4)) P.star = 1200; }
}
const NAME = ['Austin','Saili'], FLOWER = ['','marigold','rose','jasmine','lotus'], BOXC = ['rose','blue','cream'], RIB = ['gold','green','violet'];
function wedNote(P, n, i) { const v = GIFT[P.seq][n], o = [0,1,2].filter(k => k !== v)[i >> 1]; return n ? `not the ${RIB[o]} ribbon` : `not a ${BOXC[o]} box`; }   // each note rules one thing out
function wedHint(s, me) {
  const P = s.pz, W = WED, p = s.p[me], o = 1-me, near = (q, d) => hyp(p.x-(q.x ?? q[0]), p.z-(q.z ?? q[1])) < d, D = DECO[P.seq];
  if (!P.deco) { if (near(W.boards[me], 5)) return `Your painting: ${NAME[o]}’s stand by the gate wears ${FLOWER[D[o]]}, by the stage ${FLOWER[D[o+2]]}`; if (near(W.boards[o], 5)) return `This painting only shows itself to ${NAME[o]}`;
    const i = W.stands.findIndex(q => near(q, 3.2)); if (i >= 0) return i%2 === me ? `Magic changes the flowers. ${NAME[o]}’s painting shows which belong here` : `This stand answers to ${NAME[o]}’s magic`;
    return P.c0 && P.c1 ? `Tell each other what you saw. ${NAME[me]} dresses the two ${me ? 'eastern' : 'western'} stands` : P['c'+me] ? `${NAME[o]} still has to find the painting in the ${me ? 'western' : 'eastern'} garden` : `Find your painting in the ${me ? 'eastern' : 'western'} garden`; }
  if (!P.path) { const n = P.lit%2; return near([-11.5,-21], 21) || P.lit ? P.lit%2 ? 'Saili: light the lavender lantern before the gold one fades' : `Austin: light the ${P.lit ? 'next ' : 'first '}gold lantern` : 'Lanterns wait on the walk west of the stage'; }
  if (!P.keep) { const mine = [me, me+2].filter(i => P['n'+i]).map(i => wedNote(P, me, i)), got = [0,1,2,3].filter(i => P['n'+i]).length, isle = near(ISLE, 8.6);
    if (got < 4) return mine.length < 2 ? `${isle ? 'The gifts stay shut until all four notes are found. ' : ''}${mine.length ? 'Your note says '+mine[0]+'. One' : 'Two'} more ${me ? 'lavender' : 'gold'} note${mine.length ? '' : 's'} for you` : `Your notes: ${mine.join(', ')}. ${NAME[o]} is still looking`;
    if (isle) { const b = BOXES9.find(q => near(q, 1.9)); if (P['g'+me] >= 0) return `You chose. Now ${NAME[o]} must choose the same gift`; return b ? `A ${BOXC[b.c]} box with a ${RIB[b.b]} ribbon. Your notes: ${mine.join(', ')}` : `Your notes: ${mine.join(', ')}. Agree on one gift and both use magic`; }
    return `Your notes: ${mine.join(', ')}. Cross the lotus leaves to the gifts`; }
  return s.p.some(q => hyp(q.x-W.arch[0], q.z-W.arch[1]) < 8) ? 'Stand together beneath the arch' : 'You found it. Bring it home to the arch on the stage';
}
function hint(s, me = 0) {
  const [a, b] = s.p, P = s.pz, S = Math.max(a.z, b.z), N = Math.min(a.z, b.z);
  if (s.w === 0) return '';
  if (s.done) return '';
  if (s.w === 3) return wedHint(s, me); if (s.w === 4) return mumHint(s, me); if (s.w === 5) return forHint(s, me);
  if (s.w === 2) { const at = (q, d) => s.p.some(p => hyp(p.x-q[0], p.z-q[1]) < d), W = GOA, n = P.pearl+P.beam+P.bells;
    if (!P.pearl && P.low > 0 && P.lv < -.4) return 'Austin: run out over the wet sand and light the sunken pearl'; if (!P.pearl && at(W.shell, 7)) return 'Saili: use magic at the moon shell to pull the tide out';
    if (!P.bells && s.p.some(p => W.chimes.some(q => hyp(p.x-q[0], p.z-q[1]) < 9))) return P.note ? `${['Austin','Saili'][SEQ[P.seq][P.note]]} plays next` : 'Play the lanterns’ tune: gold for Austin, lavender for Saili';
    if (P.wake && !P.beam) return s.link ? at([W.light.x,W.light.z], 14) ? 'Rise with the wind and bring the little light to the lamp' : 'It follows you. Lead it to the lighthouse, hand in hand' : 'The little light waits. Hold hands or it slips home';
    if (!P.beam && at(COVE, 13)) return s.link ? 'Step closer to the little light together' : 'A shy light sleeps here. Come close, hand in hand';
    if (n < 3) return s.time%1500 < 620 ? ['Wake three lights: the beach, the village and the northern cove','Two lights still sleep: '+[!P.pearl && 'the beach', !P.bells && 'the village chimes', !P.beam && 'the lighthouse'].filter(Boolean).join(' and '),'One light still sleeps: '+(!P.pearl ? 'the beach' : !P.bells ? 'the village chimes' : 'the lighthouse')][n] : '';
    if (s.p.every(p => p.sit === 0 || p.sit === 1)) return 'Sit back. The sun will wait for you'; if (at(ISLET, 16)) return 'Sit together and watch the sun go down'; return 'Every light is awake. Take the boat at the jetty together'; }
  if (!P.gate) return P.sun ? 'Saili: wake the moon crystal on the eastern hill before the sun fades' : P.moon ? 'Austin: wake the sun crystal on the western hill before the moon fades' : 'Two crystals on two hills open the great gate';
  if (S > 16) return 'The gate is open. Follow the trail north together';
  if (!P.lake) return P.ice ? 'Austin: cross the ice and light the brazier on the island' : 'Saili: freeze a path from the stone at the shore';
  if (S > -22) return 'The ice will hold now. Bring both across the lake';
  if (S > -57) return s.link ? 'Cross together, and don’t let go' : N < -34 ? 'Hold hands at the edge to grow the bond bridge' : 'Follow the heart stone to the gorge';
  if (!P.fire) return 'Austin: light the campfire';
  return 'Sit by the fire together';
}
return {FOR, LANES, FORKS, LANE, HID, RAV, ISLET5, TRAILS, STONES, BUDS, BLOOM, MSTONE, SPAN, LENS, STARS3, PADS, SHROOMS, lensAt, WAY, MUM, FOODS, ORDER, DISH, STALLS, SWITCH, STREET, PIER, coast, dynamic, WED, POND, ISLE, TERR, DECO, GIFT, LAMPS6, LEAVES, BOXES9, KEEP, FLOWER, giftAt, allNotes, wedNote, SUN, GO, ASK, blocked, SEQ, GOA, COVE, SLOT, HEAD, ISLET, PEARL, shore, boatAt, seatAt, FISH, water, riverD, rim2, homeSeat:seatY, LEVEL, PEAK, TRAIL, RIVER, LAKE2, BRIDGE, RAMP, seg, WORLDS, SCENE, STAR_STEPS, GORGE, LAKE, rim, create, step, act, release, near, hint, heartY, clamp, sm, turn, rng};
})();
if (typeof module !== 'undefined') module.exports = Sim;

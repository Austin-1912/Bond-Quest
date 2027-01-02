// Visual effects that can each be switched on or off in Settings. Loaded after scene.js. Nothing here touches the rules of the game.
// 1. Contact shadows (a light form of ambient occlusion): soft darkening where things meet the ground. No extra pass over the scene:
//    each world gets small patches bent to the shape of its ground, drawn a few dozen metres around you, and one patch under each of you.
const FX = (() => {
const T = THREE, hyp = Math.hypot, {clamp} = Sim, on = {ao:true, grd:true, sky:true, par:true, shd:true, sss:true, col:true}, SKIP = new Set(['isle','stack','jetty','bridge','shack','plank','span','pad','shroom','step']);
const TINT = [[.40,.27,.46],[.34,.32,.56],[.50,.33,.34],[.40,.26,.42],[.30,.26,.44],[.20,.18,.40]]; // what the ground is multiplied by in the deepest shade, per world
const camAt = {value:new T.Vector3()}, reach = {value:52};
let W, root = null, dyn = null, key = '', feet = [], petP = null;
const material = tint => new T.ShaderMaterial({transparent:true, depthWrite:false, blending:T.MultiplyBlending, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-6, uniforms:{tint:{value:new T.Vector3(...tint)}, camAt, far:reach},
  vertexShader:'attribute vec2 q;attribute vec4 a;attribute vec3 b;varying vec2 p;varying vec4 k;varying vec3 e;uniform vec3 camAt;uniform float far;void main(){p=q;k=a;e=b;e.xy*=1.-smoothstep(far*.65,far,distance(position.xz,camAt.xz));gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  // k: half size x, half size z, radius, reach. e: strength of the contact, strength of the wide shade, how wide
  fragmentShader:'varying vec2 p;varying vec4 k;varying vec3 e;uniform vec3 tint;void main(){float d=length(max(abs(p)-k.xy,0.))-k.z;float c=1.-clamp(d/k.w,0.,1.),w=1.-clamp(d/e.z,0.,1.);float s=1.-(1.-e.x*c*c)*(1.-e.y*w*w*(3.-2.*w));gl_FragColor=vec4(mix(vec3(1.),tint,s),1.);}'});
// one patch: {x,z,ry,hx,hz,r (radius), reach, s (contact strength), wide, ws, y (flat floor, if any)}
function patches(list) { const P = [], Q = [], A = [], B = [], I = []; for (const o of list) { const out = Math.max(o.reach,o.ws ? o.wide : 0)+o.r, ex = o.hx+out, ez = o.hz+out, nx = clamp(Math.ceil(ex*2/.85),2,o.hx > 4 ? 40 : 5), nz = clamp(Math.ceil(ez*2/.85),2,o.hz > 4 ? 40 : 5), c = Math.cos(o.ry), n = Math.sin(o.ry), base = P.length/3;
  for (let j=0;j<=nz;j++) for (let i=0;i<=nx;i++) { const u = (i/nx*2-1)*ex, v = (j/nz*2-1)*ez, x = o.x+u*c+v*n, z = o.z-u*n+v*c, h = o.y ?? W.H(x,z), far = o.y == null ? clamp(1.6-Math.abs(h-o.h0)/1.1,0,1) : 1; P.push(x,h+.035,z); Q.push(u,v); A.push(o.hx,o.hz,o.r,o.reach); B.push(o.s*far,o.ws*far,o.wide); }
  for (let j=0;j<nz;j++) for (let i=0;i<nx;i++) { const k = base+j*(nx+1)+i, l = k+nx+1; I.push(k,l,k+1,k+1,l,l+1); } }
  const g = new T.BufferGeometry(), f = (n, a, s) => g.setAttribute(n,new T.Float32BufferAttribute(a,s)); f('position',P,3); f('q',Q,2); f('a',A,4); f('b',B,3); g.setIndex(I); return g; }
const inside = (x, z) => W.id === 0 && Math.abs(x-W.cabin.x) < 4 && Math.abs(z-W.cabin.z) < 3.2, onDeck = (x, z) => W.id === 3 && Math.abs(x-W.deck.x) < W.deck.hx-.3 && Math.abs(z-W.deck.z) < W.deck.hz-.3; // raised floors
const item = o => ({hx:0, hz:0, r:0, ry:0, ws:0, wide:1, ...o, y:o.y ?? (inside(o.x,o.z) ? .66 : onDeck(o.x,o.z) && o.s ? W.deck.top+.02 : undefined), h0:W.H(o.x,o.z)});
function boxPatch(b) { if (SKIP.has(b.k) || b.h > 7 || b.y > 20 || b.k === 'wall' && b.y > 2) return null; const h = W.H(b.x,b.z), top = b.y+b.h; if (top < h+.12 || b.h < .1) return null; const up = b.y > h+.45, tall = clamp(top-Math.max(h,b.y),.2,2.4), d = b.disc; return item({x:b.x, z:b.z, ry:b.ry || 0, hx:d ? 0 : b.hx, hz:d ? 0 : b.hz, r:d || 0, reach:.22+tall*.2, s:b.k === 'low' ? .62 : .72, wide:.7+tall*.45, ws:.2, y:up ? b.y+.07 : b.k === 'stage' ? h : undefined}); }
function mesh(list, m, to) { const by = new Map(); for (const o of list) if (o) { const k = Math.floor(o.x/28)*999+Math.floor(o.z/28); by.has(k) ? by.get(k).push(o) : by.set(k,[o]); } for (const l of by.values()) { const q = new T.Mesh(patches(l),m); q.renderOrder = -1; q.castShadow = q.receiveShadow = false; q.geometry.computeBoundingSphere(); to.add(q); } }
const wipe = g => { g.traverse(o => o.geometry?.dispose()); g.parent?.remove(g); };
// the group belongs to the world, so it is cleared away together with it
function build(group, world, q, X) { W = world; reach.value = q > 1 ? 52 : 36; root = new T.Group(); root.userData.fx = 1; group.add(root); const m = root.userData.m = material(TINT[W.id]), S = Sim.SCENE[W.id], L = [];
  for (const t of S.trees) { const s = t.s || 1; L.push(item({x:t.x, z:t.z, r:.26*s, reach:.75*s, s:.78, wide:2.3*s, ws:.34})); }
  for (const t of S.rocks) { const big = t.hide ? t.r : Math.max(t.r,t.s*.8); L.push(item({x:t.x, z:t.z, r:big*.82, reach:.3+Math.min(.5,big*.5), s:t.r < .2 ? .6 : .74, wide:.5+big*.9, ws:.2})); }
  for (const b of S.boxes) L.push(boxPatch(b));
  if (W.id === 4) { const [x,z,,hz] = W.blocks[2]; for (const s of [-1,1]) { for (const d of [1.3,5.9]) L.push(item({x:x+s*d, z:z-hz-.55, r:.24, reach:.4, s:.74, ws:.2, wide:.7})); L.push(item({x:x+s*3.9, z:8.9, r:.1, reach:.5, s:.6})); } } mesh(L,m,root); dyn = null; key = ''; petP = null; root.visible = on.ao; air(group,q,X); grounds = fresh; fresh = []; leaves = freshL; freshL = []; }
function moving(s) { const l = Sim.dynamic(s).filter(b => b.h < 5 && !SKIP.has(b.k) && b.h > .5), k = l.map(b => b.x.toFixed(1)+b.z.toFixed(1)).join(); if (k === key) return; key = k; if (dyn) wipe(dyn); dyn = new T.Group(); root.add(dyn); mesh(l.map(boxPatch),root.userData.m,dyn); }
// under each of you: a soft pool below the body and a darker touch below each boot that lets go as the foot lifts
const footM = () => new T.ShaderMaterial({transparent:true, depthWrite:false, blending:T.MultiplyBlending, polygonOffset:true, polygonOffsetFactor:-3, polygonOffsetUnits:-10, uniforms:{tint:{value:new T.Vector3()}, l:{value:new T.Vector3()}, r:{value:new T.Vector3()}, b:{value:new T.Vector2(.5,.5)}},
  vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 p;uniform vec3 tint,l,r;uniform vec2 b;float foot(vec3 f){vec2 d=(p-f.xy-vec2(0.,.03))/vec2(.13,.2);float k=max(0.,1.-dot(d,d));return f.z*k*sqrt(k);}void main(){float k=max(0.,1.-dot(p,p)/(b.x*b.x));float s=1.-(1.-b.y*k*k)*(1.-foot(l))*(1.-foot(r));gl_FragColor=vec4(mix(vec3(1.),tint,s),1.);}'});
const UP = new T.Vector3(0,1,0), nor = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion();
function init(scene) { const g = new T.PlaneGeometry(2.4,2.4); g.rotateX(-Math.PI/2); feet = [0,1].map(() => { const m = new T.Mesh(g,footM()); m.renderOrder = -1; m.visible = false; m.frustumCulled = false; scene.add(m); return m; }); }
function lay(m, x, y, z, yaw) { const e = .3, on0 = Math.abs(W.H(x,z)-y) < .12; if (on0) nor.set(W.H(x-e,z)-W.H(x+e,z),2*e,W.H(x,z-e)-W.H(x,z+e)).normalize(); else nor.copy(UP); q0.setFromUnitVectors(UP,nor); q1.setFromAxisAngle(UP,yaw); m.quaternion.copy(q0).multiply(q1); m.position.set(x,y,z).addScaledVector(nor,.03); }
function under(n, c, p, sun) { const m = feet[n], u = m.material.uniforms, show = on.ao && c.g.visible && !p.sw; m.visible = show; if (on.ao) c.blob.visible = false; if (!show) return; const gy = p.gy, h = Math.max(0,p.y-gy), k = clamp(1-h/3.2,0,1); lay(m,p.x,gy,p.z,p.yaw); u.tint.value.set(...TINT[W.id]); u.b.value.set(Math.min(1.15,.52+h*.2),(sun ? .64 : .76)*k*k*(p.sit >= 0 ? .7 : 1));
  c.legs.forEach((l, i) => { const f = l.f.position, y = Math.max(0,h+f.y); (i ? u.r : u.l).value.set(f.x,f.z,.8*clamp(1-y/.2,0,1)*(p.sit >= 0 && p.sit < 100 ? .4 : 1)); }); }
function frame(chars, s, p, eye, tick, sun, cam) { cam.getWorldDirection(look); if (!root) return; for (const m of leaves) if (('SSS' in m.defines) !== on.sss) { if (on.sss) m.defines.SSS = 1; else delete m.defines.SSS; m.needsUpdate = true; } for (const m of grounds) if (('GROUND' in m.defines) !== on.grd) { if (on.grd) m.defines.GROUND = GK[m.userData.w]; else delete m.defines.GROUND; m.needsUpdate = true; } if (par && par.visible !== on.par) show(); if (par) { const e = pu.ct.value;  fwd.copy(look); e.copy(eye).addScaledVector(fwd,W.id === 4 ? 6 : W.id === 3 ? 7 : 9); if (W.id === 4) e.y = eye.y; } if (par && W.id === 5) { const v = pu.pc.value, a = p[0], b = p[1], t = s.link ? 1 : 0; v.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,v.w+(t-v.w)*.025); } camAt.value.copy(eye); root.visible = on.ao; chars.forEach((c, n) => under(n,c,p[n],sun)); if (!on.ao) { if (petP) petP.visible = false; return; } if (tick%30 === 2 || !key) moving(s); if (tick%10 === 0) root.traverse(o => { const b = o.geometry?.boundingSphere; if (b && o !== petP) o.visible = hyp(b.center.x-eye.x,b.center.z-eye.z) < reach.value+b.radius; });
  const a = s.w === 0 && Stage.nest?.petAt; if (a && !petP) { petP = new T.Mesh(feet[0].geometry,footM()); petP.renderOrder = -1; root.add(petP); } if (petP) { petP.visible = !!a; if (a) { const room = Math.abs(a.x+22) < 4 && Math.abs(a.z-4) < 3.2, gy = room ? .66 : W.H(a.x,a.z); lay(petP,a.x,gy,a.z,0); const u = petP.material.uniforms; u.tint.value.set(...TINT[0]); u.b.value.set(.4,.75*clamp(1-(a.y-gy)/1.2,0,1)); } } }
// 2. Natural ground. Two small tiles of noise are made once, when the game starts, and looked up by position: grass that varies, pebbles on paths,
//    ripples in sand, drifts and glints in snow. Nothing extra is drawn. Switched off, the ground shader is exactly the one from before.
const GK = [1,3,2,1,1,1]; // which loose ground a world has: 1 path with pebbles, 2 sand, 3 snow
let tiles = null, wide = null, grounds = [], fresh = [];
function makeTiles() { const N = 256, hs = (x, y, s) => { let h = Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,974634777)|0; h = Math.imul(h^h>>>13,1274126177); return ((h^h>>>16)>>>0)/4294967296; };
  const layer = (n, s) => { const a = new Float32Array(N*N), k = n/N; for (let j=0;j<N;j++) for (let i=0;i<N;i++) { const x = i*k, y = j*k, X = x|0, Y = y|0, u = x-X, v = y-Y, a1 = u*u*(3-2*u), b1 = v*v*(3-2*v), X1 = (X+1)%n, Y1 = (Y+1)%n, p = hs(X,Y,s), q = hs(X1,Y,s), r = hs(X,Y1,s), t = hs(X1,Y1,s); a[j*N+i] = p+(q-p)*a1+(r-p)*b1+(p-q-r+t)*a1*b1; } return a; };
  const sum = (l) => { const o = new Float32Array(N*N); for (const [n, k, s] of l) { const a = layer(n,s); for (let i=0;i<o.length;i++) o[i] += a[i]*k; } let lo = 9, hi = -9; for (const v of o) { lo = Math.min(lo,v); hi = Math.max(hi,v); } for (let i=0;i<o.length;i++) o[i] = (o[i]-lo)/(hi-lo); return o; };
  const tex = (hgt, b, a, k) => { const d = new Uint8Array(N*N*4), at = (i, j) => hgt[((j+N)%N)*N+(i+N)%N]; for (let j=0;j<N;j++) for (let i=0;i<N;i++) { const q = (j*N+i)*4; d[q] = 127.5+clamp((at(i+1,j)-at(i-1,j))*k,-1,1)*127; d[q+1] = 127.5+clamp((at(i,j+1)-at(i,j-1))*k,-1,1)*127; d[q+2] = b[j*N+i]*255; d[q+3] = a[j*N+i]*255; } const t = new T.DataTexture(d,N,N,T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
  const fine = sum([[32,.8,1],[64,1,2],[128,.8,3]]), broad = sum([[4,1,4],[8,.6,5],[16,.35,6],[32,.2,7]]); wide = broad;
  // pebbles: the nearest of a scatter of points, some missing, each with its own size and shade
  const M = 13, ph = new Float32Array(N*N), pt = new Float32Array(N*N).fill(.5), pm = new Float32Array(N*N); for (let j=0;j<N;j++) for (let i=0;i<N;i++) { const x = i/N*M, y = j/N*M, X = x|0, Y = y|0; let best = 0; for (let b=-1;b<2;b++) for (let a=-1;a<2;a++) { const u = (X+a+M)%M, v = (Y+b+M)%M; if (hs(u,v,20) < .42) continue; const dx = X+a+.2+hs(u,v,21)*.6-x, dy = Y+b+.2+hs(u,v,22)*.6-y, t = hs(u,v,25)*3, c = Math.cos(t), s = Math.sin(t), R = .16+hs(u,v,23)*.26, d = 1-hyp((dx*c+dy*s)/R,(dy*c-dx*s)/(R*.72)); if (d > best) { best = d; pt[j*N+i] = hs(u,v,24); } } ph[j*N+i] = Math.sqrt(clamp(best*2.2,0,1)); pm[j*N+i] = clamp(best*7,0,1); }
  tiles = {gT:{value:tex(fine,broad,fine,3.2)}, gQ:{value:tex(ph,pt,pm,1.6)}};
  // the light version: the same tiles with the bumps already shaded in. red fine grain, green broad patches, blue pebbles (half means none), alpha soft bumps for snow and sand
  const d = new Uint8Array(N*N*4), dif = (h, i, j) => h[j*N+(i+1)%N]-h[j*N+(i+N-1)%N]+h[((j+1)%N)*N+i]-h[((j+N-1)%N)*N+i]; for (let j=0;j<N;j++) for (let i=0;i<N;i++) { const k = j*N+i, b = dif(fine,i,j), p = dif(ph,i,j); d[k*4] = clamp(fine[k]*.75+.125-b*.9,0,1)*255; d[k*4+1] = broad[k]*255; d[k*4+2] = clamp(.5+pm[k]*(pt[k]-.38)*.55+p*.42,0,1)*255; d[k*4+3] = clamp(.5-b*1.5,0,1)*255; }
  const t = new T.DataTexture(d,N,N,T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapNearestFilter; t.generateMipmaps = true; t.needsUpdate = true; tiles.gL = {value:t}; }
function ground(m, w, q, g) { if (!tiles) makeTiles(); if (g && q < 2) { const P = g.attributes.position, B = new Float32Array(P.count), N = 256; for (let i=0;i<P.count;i++) { const x = P.getX(i), z = P.getZ(i), u = (x*.8+z*.6)*.043*N, v = (z*.8-x*.6)*.043*N, X = Math.floor(u), Y = Math.floor(v), a = u-X, b = v-Y, at = (i, j) => wide[(j&255)*N+(i&255)]; B[i] = (at(X,Y)*(1-a)+at(X+1,Y)*a)*(1-b)+(at(X,Y+1)*(1-a)+at(X+1,Y+1)*a)*b-.5; } g.setAttribute('gb',new T.BufferAttribute(B,1)); } m.userData.w = w; m.defines = {...m.defines}; if (q < 2) m.defines.GLITE = 1; if (on.grd) m.defines.GROUND = GK[w]; fresh.push(m); const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.uniforms.gT = tiles.gT; s.uniforms.gQ = tiles.gQ; s.uniforms.gL = tiles.gL;
  s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\n#ifdef GROUND\nattribute float gk;varying vec3 gP,gN;varying float gK;\n#ifdef GLITE\nattribute float gb;varying vec3 gV;\n#endif\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef GROUND\ngP=position;gN=normal;gK=gk;\n#ifdef GLITE\nvec3 gD=position-cameraPosition;gV=vec3(gb,1.35-dot(gD,gD)*.0011,clamp(normal.y*4.-2.4,0.,1.));\n#endif\n#endif');
  s.fragmentShader = s.fragmentShader.replace('#include <common>',`#include <common>
#ifdef GROUND
uniform sampler2D gT,gQ,gL;varying vec3 gP,gN;varying float gK;vec2 gG=vec2(0.);float gS=0.;
#ifdef GLITE
varying vec3 gV;
#endif
#endif`).replace('#include <color_fragment>',`#include <color_fragment>
#if defined(GROUND) && defined(GLITE)
{vec3 c=diffuseColor.rgb;vec4 a=texture2D(gL,gP.xz*.31);float b=gV.x,nr=clamp(gV.y,0.,1.),up=gV.z,f=a.r-.5;
#if GROUND==3
float tr=clamp((c.r-c.b)*4.,0.,1.);c*=1.+up*(b*vec3(.18,.12,.02)+nr*(a.a-.5)*(.13+.34*tr));c+=(1.-tr)*up*nr*nr*step(.86,a.r)*.10;
#else
float k=clamp((gK+f*1.1)*2.5-.75,0.,1.),e=gK*(1.-gK)*4.,lo=mix(gK,k,.75)*up,gr=up-lo;
c*=1.+(k-gK)*e*up*vec3(.34,-.02,.18)+gr*(b*vec3(.40,.20,-.04)+nr*f*.72);
#if GROUND==1
c*=1.+lo*(b*.26+nr*(f*.22+(a.b-.5)*1.25));
#else
c*=1.+lo*(b*.17+nr*(a.a-.5)*.24+nr*nr*clamp(b*5.+.4,0.,1.)*.085*sin(dot(gP.xz,vec2(13.5,5.2))+b*15.));
#endif
#endif
c*=1.+(1.-up)*.3*b;diffuseColor.rgb=c;}
#elif defined(GROUND)
{vec3 c=diffuseColor.rgb;float L=distance(gP,cameraPosition),nr=1.-smoothstep(12.,42.,L);
vec4 a=texture2D(gT,gP.xz*.31),b=texture2D(gT,vec2(gP.x*.8+gP.z*.6,gP.z*.8-gP.x*.6)*.043);vec2 ag=a.rg*2.-1.;
float up=smoothstep(.6,.85,gN.y),e=gK*(1.-gK)*4.,k=smoothstep(.3,.7,gK+(a.a-.5)*1.1),lo=mix(gK,k,.75),gr=(1.-lo)*up;lo*=up;
c*=1.+(k-gK)*e*vec3(.34,-.02,.18)*up;
c*=1.+(1.-up)*(.09*nr*sin(gP.y*2.3+b.b*9.)+.30*(b.b-.5));
#if GROUND==3
gr=0.;lo=up;
#endif
c*=mix(vec3(1.),mix(vec3(.80,.90,.96),vec3(1.20,1.10,.92),b.b),gr);c*=1.+gr*nr*(a.a-.5)*.62;gG+=ag*gr*.34;
#if GROUND==1
{vec4 q=texture2D(gQ,gP.xz*.36);float s=q.a*lo*nr;c*=1.+lo*((b.b-.5)*.26+nr*(a.a-.5)*.2);c*=1.+s*(q.b-.42)*.62;gG+=(q.rg*2.-1.)*lo*.75+ag*lo*.16;}
#elif GROUND==2
{float h=dot(gP.xz,vec2(13.5,5.2))+b.b*15.+a.b*2.,m=smoothstep(.42,.66,b.b+.12*sin(gP.x*.21))*lo*(1.-smoothstep(7.,24.,L));c*=1.+lo*((b.b-.5)*.17+nr*(a.a-.5)*.2)+m*.055*sin(h);gG+=ag*lo*.2+m*.3*cos(h)*vec2(.93,.36);}
#elif GROUND==3
{float tr=smoothstep(.02,.16,(c.r-c.b)/(c.r+c.b));c*=mix(vec3(.87,.91,1.),vec3(1.05,1.03,1.),b.b);c*=1.+lo*nr*(a.a-.5)*(.07+.3*tr);float h=dot(gP.xz,vec2(3.1,5.4))+b.b*13.;gG+=ag*lo*(.16+.35*tr)+lo*nr*.09*cos(h)*vec2(.5,.87)*(1.-tr);
float t=texture2D(gT,gP.xz*1.7).a;vec3 v=normalize(cameraPosition-gP);gS=lo*(1.-tr)*smoothstep(.70,.84,t)*smoothstep(.6,1.,sin(t*90.+dot(v,vec3(23.,17.,29.))))*(1.-smoothstep(6.,20.,L));}
#endif
diffuseColor.rgb=max(c,0.);}
#endif`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#if defined(GROUND) && !defined(GLITE)
normal=normalize((viewMatrix*vec4(normalize(gN)-vec3(gG.x,0.,gG.y),0.)).xyz);
#endif`).replace('#include <opaque_fragment>',`#if defined(GROUND) && !defined(GLITE)
outgoingLight+=vec3(1.,.97,.92)*gS*1.6;
#endif
#include <opaque_fragment>`); }; const k = m.customProgramCacheKey; m.customProgramCacheKey = () => k()+'ground'; }
// 3. A sky and a light of its own for every world. The colours are painted here; thin brushed clouds come from the same noise tile as the ground.
//    The sky then lights the scene (nine numbers, worked out from the painting): walls that face the sunset turn warm, the far side stays cool.
const PAL = {
  him:{top:'#2468c4', mid:'#8fc2ee', low:'#ffe6d2', fog:'#cbdcf2', sunC:'#ffe7b0', light:'#ffeac6', li:2.7, h1:'#c9e0ff', h2:'#b7c4e4', hi:2.4, ci:.55, au:1},
  goa:{top:'#1f86e0', mid:'#8ed8f2', low:'#fff2cc', fog:'#e2ecdc', sunC:'#fff0b8', light:'#fff3d4', li:2.9, h1:'#d8f0ff', h2:'#e6c694', hi:2.4, ci:.6},
  goa1:{top:'#5650b4', mid:'#ff8c7e', low:'#ffb45e', fog:'#f7a884', sunC:'#ffd98a', light:'#ffb070', li:2.9, h1:'#ffd2d8', h2:'#dba078', hi:2.4, ci:.8},
  wed:{top:'#5a48a8', mid:'#f0909a', low:'#ffdc90', fog:'#eeb79c', sunC:'#ffdc94', light:'#ffcb90', li:2.4, h1:'#f4d8ee', h2:'#d6ac8e', hi:2.35, ci:.75},
  mum:{top:'#1d4c92', mid:'#7a92c6', low:'#ffa25c', fog:'#bba2ae', sunC:'#ff9c50', light:'#ffc892', li:2.4, h1:'#c4d2f6', h2:'#b8948e', hi:2.3, ci:.8},
  mum1:{top:'#3f4d70', mid:'#7f8da6', low:'#b9b4b8', fog:'#8a93a8', sunC:'#c9aea0', light:'#cdd6ea', li:1.35, h1:'#bccbe6', h2:'#727a90', hi:2.15, ci:.9},
  forest:{top:'#0c2c78', mid:'#2566ac', low:'#74cdc6', fog:'#33659c', sunC:'#a9d4ff', light:'#c6dcff', li:2.1, h1:'#9cc0ff', h2:'#4a9690', hi:2.45, ci:.35},
  forest1:{top:'#1c2c78', mid:'#6a5cb4', low:'#f6bd84', fog:'#5a64a0', sunC:'#ffd9a0', light:'#ffddb4', li:2.1, h1:'#c4b8ff', h2:'#c99a80', hi:2.45, ci:.35}};
const DARK = {goa:{top:'#2c2a78', mid:'#c25f86', low:'#ff9d56', fog:'#cf8078', light:'#ffae7c', li:1.35, h1:'#b98ad0', h2:'#9a5f58', hi:1.9},
  him:{top:'#050f34', mid:'#14306c', low:'#3a6496', fog:'#1f3766', light:'#9dbcff', li:.95, h1:'#5c80d0', h2:'#304272', hi:1.7},
  wed:{top:'#1a0f46', mid:'#5c2c78', low:'#cf6a78', fog:'#5e3a6c', light:'#c9a4ff', li:.95, h1:'#9468c0', h2:'#5a3654', hi:1.75},
  mum:{top:'#0a1230', mid:'#262e68', low:'#a8647a', fog:'#3a3662', light:'#93a8ff', li:.95, h1:'#6271c9', h2:'#4c3a60', hi:1.7}};
const probe = new T.LightProbe(), blend = (a, b, w) => { const o = {...a}; for (const k in b) o[k] = typeof b[k] === 'number' ? (a[k] ?? b[k])+(b[k]-(a[k] ?? b[k]))*w : '#'+new T.Color(a[k]).lerp(new T.Color(b[k]),w).getHexString(); return o; };
let skyWas = null, hiWas = null; const tilt = new T.Vector3(), warm = new T.Vector3();
function pal(name, SK) { if (!on.sky) return [SK[name],SK.night]; const a = SK[name], p = PAL[name]; return [p ? {...a, ...(PAL[name+1] && a.w ? blend(p,PAL[name+1],clamp(a.w,0,1)) : p), sunV:a.sunV} : {ci:.6, ...a},DARK[name] || SK.night]; }
const DIRS = Array.from({length:96},(_, i) => { const y = 1-(i+.5)/48, r = Math.sqrt(1-y*y), a = i*2.39996; return [Math.cos(a)*r,y,Math.sin(a)*r]; }), ss = (a, b, x) => { x = clamp((x-a)/(b-a),0,1); return x*x*(3-2*x); };
// called whenever the sky changes. u: the sky's colours, h: the ground and sky light it replaces
function light(scene, sky, hemi, a, k, q = 2) { const m = sky.material, u = m.uniforms; if (!tiles) makeTiles(); if (!u.gL) Object.assign(u,{gL:tiles.gL, fg:{value:new T.Color()}, ci:{value:0}, au:{value:0}});
  const hi = q > 1; if (skyWas !== on.sky || hiWas !== hi) { skyWas = on.sky; hiWas = hi; m.defines ||= {}; delete m.defines.FXSKY; delete m.defines.FXHI; scene.remove(probe); if (on.sky) { m.defines.FXSKY = 1; if (hi) { m.defines.FXHI = 1; scene.add(probe); } } m.needsUpdate = true; } hemi.position.set(0,1,0); if (!on.sky) return;
  u.fg.value.copy(scene.fog.color); u.ci.value = a.ci*(1-.55*k); u.au.value = a.au ? k : 0;
  const c = probe.sh.coefficients, A = u.a.value, B = u.b.value, L = u.c.value, S = u.s.value, G = u.sc.value, h1 = hemi.color, h2 = hemi.groundColor, day = 1-k; for (const v of c) v.set(0,0,0);
  for (const [x,y,z] of DIRS) { const q = Math.max(0,x*S.x+y*S.y+z*S.z), w1 = ss(-.04,.26,y), w2 = ss(.18,.85,y), g = q*q*q*.5*day, v = .5+.5*y, ch = f => { const s = y > -.05 ? (L[f]+(B[f]-L[f])*w1)*(1-w2)+A[f]*w2 : h2[f]*.8, t = h2[f]+(h1[f]-h2[f])*v; return t*.5+s*.62+G[f]*g; }, R = ch('r'), E = ch('g'), D = ch('b'), Y = [.282095,.488603*y,.488603*z,.488603*x,1.092548*x*y,1.092548*y*z,.315392*(3*z*z-1),1.092548*x*z,.546274*(x*x-y*y)]; for (let i=0;i<9;i++) { c[i].x += R*Y[i]; c[i].y += E*Y[i]; c[i].z += D*Y[i]; } }
  const lum = (r, g, b) => r*.2126+g*.7152+b*.0722, want = lum(h1.r+h2.r,h1.g+h2.g,h1.b+h2.b)*.5*hemi.intensity, n = want/(lum(c[0].x,c[0].y,c[0].z)*.886227); for (const v of c) v.multiplyScalar(n); if (hi) { hemi.intensity = 0; return; }
  // below High: the light that is there anyway leans towards the sun and takes the painting's colour on each side. This costs nothing
  const f = .75*day/(hyp(S.x,S.z)+.001); tilt.set(S.x*f,1,S.z*f).normalize(); hemi.position.copy(tilt); probe.sh.getIrradianceAt(tilt,warm); hemi.color.setRGB(warm.x,warm.y,warm.z); probe.sh.getIrradianceAt(tilt.negate(),warm); hemi.groundColor.setRGB(Math.max(0,warm.x),Math.max(0,warm.y),Math.max(0,warm.z)); hemi.intensity = 1; }
const skyDirty = () => skyWas !== on.sky;
const SKYFX = {head:`#ifdef FXSKY
uniform sampler2D gL;uniform vec3 fg;uniform float ci,au;
#endif
`, body:`#ifdef FXSKY
  if(y>-.12){float az=.5+.5*dot(normalize(n.xz+1e-4),normalize(s.xz+1e-4)),lo=1.-smoothstep(0.,.42,y);k=mix(k,mix(b,fg,.45),lo*(1.-az)*.62);k+=sc*lo*az*az*az*.16*(1.-uNight);
  if(y>.015){vec2 p=n.xz/(y+.16);float t1=texture2D(gL,p*vec2(.105,.175)+vec2(uT*.0005,0.)).g,t2=
#ifdef FXHI
texture2D(gL,p*vec2(.27,.50)+vec2(uT*.0009,t1*.15)).g
#else
.68
#endif
,cl=smoothstep(.50,.80,t1*.68+t2*.36)*smoothstep(.02,.16,y)*(1.-smoothstep(.5,.9,y));
  k=mix(k,mix(mix(vec3(1.),c,.35),fg,.25+.45*uNight)*(1.-.25*uNight)+sc*pow(q,4.)*.35*(1.-uNight),cl*ci);
  if(au>.01){float w=p.x*.9+p.y*.35+.7*sin(p.y*.9+uT*.05)+t1*.8,bn=pow(.5+.5*sin(w*1.7),4.),ry=.78+.22*sin(p.x*8.+t2*3.+uT*.2);k+=mix(vec3(.10,.85,.55),vec3(.55,.30,.95),smoothstep(.26,.7,y))*bn*ry*smoothstep(.06,.24,y)*(1.-smoothstep(.5,.9,y))*au*.75;}}
  k=mix(k,fg,exp(-abs(y)*17.)*.55);}
#else
`, tail:`
#endif
`};
// 4. Particles, moved entirely by the graphics chip, one draw per world. They take the place of the plain drifting dots:
//    snowflakes in Himachal, tumbling petals at the wedding, splashes in Mumbai's rain, fireflies in the forest that come and circle you when you hold hands.
let par = null, old = [], pu = null; const fwd = new T.Vector3(), look = new T.Vector3(), buf = new T.Vector2();
function air(group, q, X) { const {uT, uNight, K} = X, w = W.id, r = Sim.rng(77+w); old = K.parOld || []; par = null; pu = {uT, uNight, pc:{value:new T.Vector4(0,0,0,0)}, ct:{value:new T.Vector3()}, ph:{value:280}}; // ct: the middle of the falling air, a little ahead of the camera
  const pts = (n, f, m) => { const P = [], A = []; for (let i=0;i<n;i++) { const v = f(i); if (!v) continue; P.push(v[0],v[1],v[2]); A.push(v[3],v[4],v[5]); } const g = new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setAttribute('a',new T.Float32BufferAttribute(A,3)); return new T.Points(g,m); };
  const sm = (o) => new T.ShaderMaterial({transparent:true, depthWrite:false, uniforms:pu, ...o});
  if (w === 1) par = pts([260,400,620][q],i => [r(),r(),r(),i%23 === 0 ? 1 : .22+r()*.4,r(),r()],sm({vertexShader:`attribute vec3 a;uniform float uT;uniform vec3 ct;uniform float ph;varying float f,s,t;void main(){vec3 b=vec3(21.,12.,21.);float g=sin(uT*.31)*.6+sin(uT*.13+2.)*.7;vec3 w=position*b;w.y-=uT*(.55+a.x*.75);w.x+=uT*.35+g*1.3+sin(uT*(.6+a.y)+a.z*40.)*.45;w.z+=uT*.18+cos(uT*(.5+a.z)+a.y*40.)*.4;vec3 l=mod(w-ct,b)-b*.5;w=l+ct;float ed=1.-smoothstep(.8,1.,max(abs(l.x),abs(l.z))/b.x*2.);vec4 e=viewMatrix*vec4(w,1.);float d=-e.z;float px=clamp((.085+.07*a.x)*2.35*ph/max(d,.1),1.5,.17*ph);s=px/ph*280.;f=smoothstep(.7,2.4,d)*ed*mix(.92,.5,a.x*step(.99,a.x));t=uT*(a.y-.5)*1.6+a.z*6.;gl_PointSize=px;gl_Position=projectionMatrix*e;}`,
    // close flakes have six arms, far ones are soft dots
    fragmentShader:`uniform float uNight;varying float f,s,t;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),k=1.-smoothstep(.1,.95,r);if(s>11.){float c=cos(t),n=sin(t);p=mat2(c,n,-n,c)*p;float an=atan(p.y,p.x),q=abs(mod(an+.5236,1.0472)-.5236);float ar=1.-smoothstep(.05,.13,r*sin(q)),tw=1.-smoothstep(.04,.1,abs(r*sin(q)-(r*cos(q)-.42)*.8))*1.;tw*=step(.42,r*cos(q));k=mix(k,max(max(ar,tw*.8)*(1.-smoothstep(.8,.95,r)),.35*k),smoothstep(11.,18.,s));}gl_FragColor=vec4(mix(vec3(1.),vec3(.72,.8,1.),uNight),k*f);\n#include <colorspace_fragment>\n}`}));
  if (w === 5) { const H = W.H; par = pts([320,440,600][q],i => { for (let j=0;j<20;j++) { const x = (r()-.5)*44, z = 60-r()*140, y = H(x,z); if (y > 4 || y < -3 || j < 17 && K.path(x,z) > 4.5) continue; return [x,Math.max(y,-.3)+.35+r()*r()*2.6,z,r(),r(),r()]; } },sm({vertexShader:`attribute vec3 a;uniform float uT;uniform vec4 pc;uniform float ph;varying vec3 c;varying float f;void main(){vec3 w=position;float t=uT*(.35+a.x*.4)+a.y*30.;w+=vec3(sin(t)+.4*sin(t*2.3+a.z*9.),.35*sin(t*1.7+a.x*20.),cos(t*.8)+.4*sin(t*1.9))*(.6+a.z*.7);
    float n=pc.w*step(a.y,.75)*(1.-smoothstep(5.,8.5,distance(position.xz,pc.xz)));float o=uT*(.5+a.x*.5)*(a.z>.5?1.:-1.)+a.y*50.;w=mix(w,pc.xyz+vec3(cos(o)*(1.+a.z*.9),.5+a.x*1.7+.15*sin(uT*1.3+a.y*20.),sin(o)*(1.+a.z*.9)),n*.92);
    float bl=pow(.5+.5*sin(uT*(.9+a.x*1.3)+a.y*60.),2.5);vec4 e=viewMatrix*vec4(w,1.);float d=-e.z;f=(.16+.84*max(bl,n*.45))*smoothstep(.5,1.6,d)*(1.-smoothstep(26.,38.,d));c=a.z>.8?vec3(.25,.95,.80):vec3(1.,.70+.16*a.x,.12);gl_PointSize=f<.01?0.:clamp((.20+.12*a.x)*(.6+.6*bl)*4.*ph/max(d,.1),2.,.2*ph);gl_Position=projectionMatrix*e;}`,
    fragmentShader:`varying vec3 c;varying float f;void main(){float r=length(gl_PointCoord*2.-1.);float h=max(0.,1.-r);float o=smoothstep(.30,.12,r);gl_FragColor=vec4(mix(c,mix(c,vec3(1.,1.,.78),.75),o),max(h*h*.62,o)*f);\n#include <colorspace_fragment>\n}`})); }
  if (w === 3) { const n = [100,160,240][q], g = new T.InstancedBufferGeometry(), A = [], B = []; // a petal: six corners, cupped
    g.setAttribute('position',new T.Float32BufferAttribute([0,0,-1, -.62,.22,-.15, .62,.22,-.15, -.5,.26,.65, .5,.26,.65, 0,.05,.1, 0,.16,.78],3)); g.setIndex([0,1,5, 0,5,2, 1,3,5, 3,6,5, 6,4,5, 4,2,5]); for (let i=0;i<n;i++) { A.push(r(),r(),r(),r()); B.push(r(),r()); } g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(A),4)); g.setAttribute('b',new T.InstancedBufferAttribute(new Float32Array(B),2)); g.instanceCount = n;
    par = new T.Mesh(g,sm({side:T.DoubleSide, vertexShader:`attribute vec4 a;attribute vec2 b;uniform float uT;uniform vec3 ct;varying vec3 c;varying float f;void main(){vec3 x=vec3(17.,8.5,17.),w=a.xyz*x;float g=sin(uT*.27)*.8+sin(uT*.11+1.)*.6,h=uT*(.8+a.w*.8)+b.x*30.;w.y-=uT*(.42+a.w*.3)+.18*sin(h*2.);w.x+=uT*.3+g+sin(h)*.7;w.z+=uT*.12+cos(h*.8)*.5;vec3 l=mod(w-ct,x)-x*.5;w=l+ct;float ed=1.-smoothstep(.75,1.,max(abs(l.x),abs(l.z))/x.x*2.);
      float u=h*1.3+b.y*6.,v=sin(h)*1.1;mat3 m=mat3(cos(u),0.,-sin(u),0.,1.,0.,sin(u),0.,cos(u))*mat3(1.,0.,0.,0.,cos(v),sin(v),0.,-sin(v),cos(v));vec3 p=m*position*(.10+.07*b.y);vec3 nn=m*vec3(0.,1.,0.);vec4 e=viewMatrix*vec4(w+p,1.);f=smoothstep(.8,2.,-e.z)*ed;vec3 k=b.x<.34?vec3(.86,.05,.16):b.x<.62?vec3(1.,.36,.03):b.x<.86?vec3(.98,.42,.55):vec3(1.,.80,.62);c=k*(.62+.38*abs(nn.y))+.10*position.z*k;gl_Position=projectionMatrix*e;}`,
      fragmentShader:'uniform float uNight;varying vec3 c;varying float f;void main(){gl_FragColor=vec4(c*(1.-.25*uNight),f);\n#include <colorspace_fragment>\n}'})); }
  if (w === 4 && K.rain) { pu.k = K.rain.uniforms.k; pu.um = K.rain.uniforms.um; // drops that jump off the ground, and off the umbrella
    par = pts([90,160,260][q],i => [r(),i%6 === 0 ? 1 : 0,r(),r(),r(),r()],sm({vertexShader:`attribute vec3 a;uniform float uT,k;uniform vec4 um;uniform vec3 ct;uniform float ph;varying float f;float h(float x){return fract(sin(x*91.7)*4375.5);}void main(){float i=a.x*997.+a.y*131.,t=uT*(1.9+a.z)+a.y*9.,n=floor(t),x=fract(t);vec3 w;float u=um.w*position.y,g=h(i*3.1+n)*6.283;if(u>.5){w=vec3(um.x+cos(g)*1.05,um.y+.12,um.z+sin(g)*1.05);}else{vec2 p=vec2(h(i+n*3.1),h(i*1.7+n*5.3))*13.;p=mod(p-ct.xz,13.)-6.5+ct.xz;float d=p.x+20.+.003*p.y*p.y;w=vec3(p.x,d<0.?-1.5:((p.x>17.&&p.x<24.)||(d>8.&&d<14.)?-.1:.025),p.y);}
      float o=.12+.22*a.z;w.xz+=vec2(cos(g),sin(g))*o*x*(u>.5?1.6:1.);w.y+=x*(1.-x)*(.7+a.x*.8)-(u>.5?x*x*.9:0.);float dry=u>.5?0.:um.w*step(length(w.xz-um.xz),1.15);vec4 e=viewMatrix*vec4(w,1.);f=k*(1.-x*x)*(1.-dry)*smoothstep(.6,1.6,-e.z)*.85;gl_PointSize=f<.01?0.:clamp(.042*1.5*ph/max(-e.z,.1),1.5,.02*ph);gl_Position=projectionMatrix*e;}`,
      fragmentShader:'varying float f;void main(){float r=length(gl_PointCoord*2.-1.);gl_FragColor=vec4(.88,.93,1.,(1.-smoothstep(.35,1.,r))*f);\n#include <colorspace_fragment>\n}'})); }
  if (par) { par.frustumCulled = false; par.onBeforeRender = (R, sc, cm) => { R.getDrawingBufferSize(buf); pu.ph.value = buf.y*.5*cm.projectionMatrix.elements[5]; }; par.renderOrder = 5; par.castShadow = par.receiveShadow = false; group.add(par); } show(); }
function show() { if (par) par.visible = on.par; for (const o of old) o.visible = !on.par; }
// 5. Soft sun shadows (Balanced and High). Only the two of you and large things cast them; small things have their contact shadow.
//    The edge is crisp where a shadow starts and softens with the distance from what casts it. Off: no sun shadows at all.
const HALF = 18, DEEP = 119.5; let sunWas = null;
{ const C = T.ShaderChunk, k = 'shadowmap_pars_fragment', s = C[k], a = '#if defined( SHADOWMAP_TYPE_PCF )', f = 'float getShadow('; if (s.includes(a) && s.includes(f)) C[k] = s.replace(f,`#if defined( SHADOWMAP_TYPE_PCF_SOFT )
float softSun(sampler2D m,vec3 c){float e=max(abs(c.x*2.-1.),abs(c.y*2.-1.));if(e>.995)return 1.;float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.,k=0.,d;
vec2 v=vec2(cos(n),sin(n))*${(.22/36).toFixed(5)};float z=c.z-${(.24/DEEP).toFixed(6)};
d=unpackRGBAToDepth(texture2D(m,c.xy));if(d<c.z){s+=d;k+=1.;}d=unpackRGBAToDepth(texture2D(m,c.xy+v));if(d<z){s+=d;k+=1.;}d=unpackRGBAToDepth(texture2D(m,c.xy-v));if(d<z){s+=d;k+=1.;}v=vec2(-v.y,v.x);d=unpackRGBAToDepth(texture2D(m,c.xy+v));if(d<z){s+=d;k+=1.;}d=unpackRGBAToDepth(texture2D(m,c.xy-v));if(d<z){s+=d;k+=1.;}
if(k<.5)return 1.;if(k>4.5)return smoothstep(.82,.99,e);float r=clamp((c.z-s/k)*${(DEEP*.042).toFixed(3)},.045,.30);s=0.;for(int i=0;i<SUNTAPS;i++){float q=sqrt((float(i)+.5)/float(SUNTAPS))*r,t=float(i)*2.39996+n;s+=step(c.z-q*${(.7/DEEP).toFixed(6)},unpackRGBAToDepth(texture2D(m,c.xy+vec2(cos(t),sin(t))*q*${(1/36).toFixed(6)})));}
return mix(s/float(SUNTAPS),1.,smoothstep(.82,.99,e));}
#endif
`+f).replace(a,'#if defined( SHADOWMAP_TYPE_PCF_SOFT )\n\t\t\tshadow = softSun( shadowMap, shadowCoord.xyz );\n\t\t#elif defined( SHADOWMAP_TYPE_PCF )').replace(/SUNTAPS/g,'7'); }
const v0 = new T.Vector3(), ax = new T.Vector3(), ay = new T.Vector3(), az = new T.Vector3();
function sunny(R, sun, size, group, scene) { const o = on.shd && size > 0; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.enabled = sun.castShadow = o; const c = sun.shadow.camera; c.left = c.bottom = -HALF; c.right = c.top = HALF; c.updateProjectionMatrix(); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; if (sunWas !== o) { sunWas = o; scene.traverse(q => { if (q.material) for (const m of [].concat(q.material)) m.needsUpdate = true; }); }
  if (group) group.traverse(q => { if (!q.isMesh || !q.castShadow) return; const g = q.geometry; g.boundingSphere || g.computeBoundingSphere(); let k = Math.max(q.scale.x,q.scale.y,q.scale.z); if (q.isInstancedMesh) { const e = q.instanceMatrix.array; k *= Math.max(hyp(e[0],e[1],e[2]),hyp(e[4],e[5],e[6])) || 1; } if (g.boundingSphere.radius*k < .8) q.castShadow = false; }); }
// the lit square follows you in whole dots of the shadow picture, so edges stay still while you walk
function aimSun(sun, f, dir, look, size) { const c = sun.target.position; c.set(f.x+look.x*7,f.y,f.z+look.z*7); az.copy(dir).multiplyScalar(60).add(v0.set(0,18,0)).normalize(); ax.set(0,1,0).cross(az).normalize(); ay.crossVectors(az,ax); const t = HALF*2/size*4, a = c.dot(ax), b = c.dot(ay), d = c.dot(az); c.copy(ax).multiplyScalar(Math.round(a/t)*t).addScaledVector(ay,Math.round(b/t)*t).addScaledVector(az,Math.round(d/2)*2); sun.position.copy(c).addScaledVector(az,68); }
// 6. Light through leaves and snow (a light form of subsurface scattering). Leaves, grass and flowers glow in their own colour when the sun is
//    behind them, and snow carries light round into its shaded side. A few sums on light that is there already.
let leaves = [], freshL = [];
const SSLEAF = `#if defined(SSS) && NUM_DIR_LIGHTS > 0
{vec3 dc=diffuseColor.rgb,SL=directionalLights[0].direction,SV=normalize(vViewPosition);float mx=max(dc.r,max(dc.g,dc.b)),leaf=max(smoothstep(.20,.42,mx),smoothstep(0.,.03,dc.g-dc.r));
float bk=saturate(dot(SV,-SL)*.5+.5);bk*=bk*bk;float th=1.-abs(dot(normal,SV)),sh=saturate(.35-dot(normal,SL)*.65);
outgoingLight+=directionalLights[0].color*(dc*dc*dc/max(mx*mx,.0004)*.8+dc*.2)*leaf*(bk*(.13+.40*th*th)+sh*.05);}
#endif
#include <opaque_fragment>`, SSSNOW = `#if defined(SSS) && NUM_DIR_LIGHTS > 0
{vec3 SL=directionalLights[0].direction,SV=normalize(vViewPosition);float nl=dot(normal,SL),bk=saturate(dot(SV,-SL)*.5+.5);bk*=bk;float w=saturate(nl*.5+.5);
outgoingLight+=diffuseColor.rgb*directionalLights[0].color*(vec3(.16,.27,.46)*w*(1.-w)*.44+vec3(.30,.22,.14)*bk*bk*(1.-saturate(nl))*.28);}
#endif
#include <opaque_fragment>`;
function glows(m, snow) { m.defines = {...m.defines}; if (on.sss) m.defines.SSS = 1; freshL.push(m); const f = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',snow ? SSSNOW : SSLEAF); }; m.customProgramCacheKey = () => k()+(snow ? 'sn' : 'lf'); return m; }
// 7. Colour finish. Worked into the last line of every material, so there is no second pass over the screen: a little more depth and richness,
//    gold in the lights, plum in the shadows, and bright places keep their colour instead of bleaching to white.
{ const C = T.ShaderChunk, k = 'colorspace_fragment'; C[k] = `#ifdef TONE_MAPPING
{vec3 g=sqrt(max(gl_FragColor.rgb,0.));float m=max(max(g.r,g.g),max(g.b,1.));g=mix(g/m,min(g,1.),.5);
g*=0.9113+g*(0.5358-0.4487*g);float l=dot(g,vec3(.30,.59,.11)),s=max(g.r,max(g.g,g.b))-min(g.r,min(g.g,g.b));
gl_FragColor.rgb=mix(vec3(l),g,1.18-.13*s)*(vec3(1.01,1.003,1.012)+min(s,.4)*mix(vec3(-.02,-.07,.06),vec3(.085,.01,-.11),l));} // this also turns the light into screen colours
#else
`+C[k]+'\n#endif\n'; }
function tone(R) { const t = on.col ? T.CustomToneMapping : T.NoToneMapping; if (R.toneMapping !== t) R.toneMapping = t; }
return {tone, glows, sunny, aimSun, look, sunDirty:size => sunWas !== (on.shd && size > 0), on, init, build, frame, ground, pal, light, skyDirty, SKYFX};
})();

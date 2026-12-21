// Güneş Sistemi'nden gözlemlenebilir evrenin kenarına kadar olan katmanlar.

/* Gezegen konumları: J2000 yörünge öğeleri, bugünün tarihinden başlar */
const GEZ = [
  ['Merkür', .38709927, .20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 149472.67411175, [.75, .68, .6]],
  ['Venüs', .72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 58517.81538729, [1, .82, .5]],
  ['Dünya', 1.00000261, .01671123, 0, 100.46457166, 102.93768193, 0, 35999.37244981, [.35, .62, 1]],
  ['Mars', 1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 19140.30268499, [1, .4, .2]],
  ['Jüpiter', 5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 3034.74612775, [1, .76, .52]],
  ['Satürn', 9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, 1222.49362201, [1, .86, .58]],
  ['Uranüs', 19.18916464, .04725744, .77263783, 313.23810451, 170.9542763, 74.01692503, 428.48202785, [.5, .9, .95]],
  ['Neptün', 30.06992276, .00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 218.45945325, [.3, .5, 1]]
];
const RAD = Math.PI / 180, GUN0 = Date.now() / 864e5 - 10957.5;
function yorunge(g, E) {
  const [, a, e, I, , w, O] = g, x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), o = (w - O) * RAD, i = I * RAD, n = O * RAD;
  const X = Math.cos(o) * x - Math.sin(o) * y, Y = Math.sin(o) * x + Math.cos(o) * y;
  return [Math.cos(n) * X - Math.sin(n) * Math.cos(i) * Y, Math.sin(n) * X + Math.cos(n) * Math.cos(i) * Y, Math.sin(i) * Y];
}
function gezKonum(g, gun) { const M = ((g[4] - g[5] + g[7] * gun / 36525) * RAD) % 6.283185307; let E = M; for (let k = 0; k < 6; k++) E -= (E - g[2] * Math.sin(E) - M) / (1 - g[2] * Math.cos(E)); return yorunge(g, E); }
// Ekliptiği dünyaya öyle yerleştir ki Güneş, ağacı aydınlatan yönde dursun
const EKL = (() => { const p = gezKonum(GEZ[2], GUN0), L = Math.hypot(...p), s = [-p[0] / L, -p[1] / L]; const l = G.uL.value, n = new THREE.Vector3(0, 1, 0).addScaledVector(l, -l.y).normalize(), t = n.clone().cross(l);
  const X = l.clone().multiplyScalar(s[0]).addScaledVector(t, -s[1]), Y = l.clone().multiplyScalar(s[1]).addScaledVector(t, s[0]); return { X, Y, Z: n }; })();
const ekl = p => [0, 1, 2].map(k => EKL.X.getComponent(k) * p[0] + EKL.Y.getComponent(k) * p[1] + EKL.Z.getComponent(k) * p[2]);
const ZAMAN = { gun: 0 };
dugum('gunes', () => ekl(gezKonum(GEZ[2], GUN0 + ZAMAN.gun)).map(x => -x * AU), [10.6, 11.7]);

katman({ id: 'gunesi', node: 'gunes', unit: 6.96e8, in: [8.8, 9.6], out: [17.9, 18.4], sira: 6, kur(g) { g.add(glowPoints([[0, 0, 0, 5, 1, .78, .45]], { taban: 1, min: 15, max: 260, core: 7, gain: 3 })); } });
katman({ id: 'gezegen', node: 'gunes', unit: AU, in: [10, 11], out: [14.3, 15], sira: -9, kur(g) {
  const M = 220, dots = [], ols = [];
  for (const z of GEZ) {
    const p = [], q = []; for (let k = 0; k <= M; k++) { const E = k / M * 6.28319; p.push(...ekl(yorunge(z, E))); q.push(E); }
    const m = mat(`attribute float aE;varying float vE;void main(){vE=aE;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `varying float vE;uniform float uE;uniform vec3 uC;void main(){float f=fract((vE-uE)/6.2831853);gl_FragColor=vec4(uC*(.13+.8*pow(f,4.))*uFade,0.);}`, { u: { uE: 0, uC: new THREE.Vector3(...z[8]) } });
    const l = new THREE.Line(geo({ position: [new Float32Array(p), 3], aE: [new Float32Array(q), 1] }), m); l.frustumCulled = false; g.add(l); ols.push(m);
    const d = glowPoints([[0, 0, 0, .0001, ...z[8]]], { taban: 1, min: z[1] > 5 && z[1] < 10 ? 9 : 6.5, max: 12, core: 3, gain: 2.2 }); g.add(d); dots.push(d);
  }
  const r = rng(91), kusak = (n, a, b, h, c, bo) => { const L = []; for (let i = 0; i < n; i++) { const R = a + (b - a) * (r() + r()) / 2, t = r() * 6.283, w = .5 + .5 * r(); L.push([...ekl([R * Math.cos(t), R * Math.sin(t), gauss(r) * h * R]), bo, c[0] * w, c[1] * w, c[2] * w]); } return glowPoints(L, { min: 1.3, max: 3, gain: .55 }); };
  const as = kusak(3500, 2.05, 3.35, .06, [.8, .65, .5], .002), ku = kusak(6000, 30, 50, .07, [.5, .65, .85], .02); g.add(as, ku);
  return c => { GEZ.forEach((z, i) => { const G2 = GUN0 + ZAMAN.gun, k = ekl(gezKonum(z, G2)); dots[i].position.set(...k); const M2 = (z[4] - z[5] + z[7] * G2 / 36525) * RAD; ols[i].uniforms.uE.value = M2 + 2 * z[2] * Math.sin(M2) * .5; c.isaret(z[0], dots[i].getWorldPosition(new THREE.Vector3())); }); };
} });
katman({ id: 'oort', node: 'gunes', unit: 1000 * AU, in: [14.4, 15.4], out: [16.9, 17.3], sira: -10, kur(g) {
  const r = rng(95), L = []; for (let i = 0; i < 15000; i++) { const ic = i < 5000, R = ic ? 2 * Math.pow(10, r()) : 20 * Math.pow(5, r()), d = dirRand(r); if (ic) d[1] *= .3; const w = .4 + .6 * r(); L.push([d[0] * R, d[1] * R, d[2] * R, R * .004, .45 * w, .7 * w, w]); }
  g.add(glowPoints(L, { min: 1.4, max: 5, gain: .5 }));
} });

/* Gökada koordinatları (l, b, uzaklık) -> dünya */
const gZ = N3(.16, .95, .27), gX = N3(-.75, 0, -.66).addScaledVector(gZ, -N3(-.75, 0, -.66).dot(gZ)).normalize(), gY = gZ.clone().cross(gX);
const gal = (l, b, d) => { l *= RAD; b *= RAD; const x = d * Math.cos(b) * Math.cos(l), y = d * Math.cos(b) * Math.sin(l), z = d * Math.sin(b); return [0, 1, 2].map(k => gX.getComponent(k) * x + gY.getComponent(k) * y + gZ.getComponent(k) * z); };
const ekv = (ra, de, d) => { ra *= 15 * RAD; de *= RAD; const x = Math.cos(de) * Math.cos(ra), y = Math.cos(de) * Math.sin(ra), z = Math.sin(de); const a = -.0548755604 * x - .8734370902 * y - .4838350155 * z, b = .4941094279 * x - .44482963 * y + .7469822445 * z, c = -.867666149 * x - .1980763734 * y + .4559837762 * z; return [0, 1, 2].map(k => d * (gX.getComponent(k) * a + gY.getComponent(k) * b + gZ.getComponent(k) * c)); };
const T_O = [.6, .75, 1], T_A = [.8, .88, 1], T_F = [1, .97, .88], T_K = [1, .72, .42], T_M = [1, .42, .22];
const YILDIZ = [['Alfa Centauri', 14.66, -60.83, 4.37, [1, .9, .7], 11], ['Barnard', 17.963, 4.69, 5.96, T_M, 6], ['Wolf 359', 10.941, 7.01, 7.86, T_M, 5], ['Lalande 21185', 11.055, 35.97, 8.31, T_M, 6], ['Sirius', 6.752, -16.72, 8.6, T_A, 17], ['Ross 154', 18.83, -23.84, 9.7, T_M, 5], ['Epsilon Eridani', 3.549, -9.46, 10.5, T_K, 8], ['Procyon', 7.655, 5.22, 11.46, T_F, 13], ['61 Cygni', 21.115, 38.75, 11.4, T_K, 8], ['Epsilon Indi', 22.056, -56.79, 11.87, T_K, 8], ['Tau Ceti', 1.734, -15.94, 11.9, [1, .88, .62], 9], ['Kapteyn', 5.194, -45.02, 12.8, T_M, 5], ['Altair', 19.846, 8.87, 16.7, T_A, 14], ['Vega', 18.616, 38.78, 25, T_A, 16], ['Fomalhaut', 22.96, -29.62, 25.1, T_A, 14]].map(s => ({ ad: s[0], p: ekv(s[1], s[2], s[3]), c: s[4], b: s[5] }));
katman({ id: 'yildiz', node: 'gunes', unit: LY, in: [16.3, 17], out: [18.5, 19.1], sira: -11, kur(g) {
  for (const b of [5, 8, 12, 17]) { const L = YILDIZ.filter(y => y.b <= b && y.b > (b === 5 ? 0 : b === 8 ? 5 : b === 12 ? 8 : 12)).map(y => [...y.p, .0001, ...y.c]); if (L.length) g.add(glowPoints(L, { taban: 1, min: b + 3, max: b + 4, core: 5, gain: 2.4 })); }
} });
const yildizRengi = r => { const x = r(); return x < .06 ? T_O : x < .16 ? T_A : x < .32 ? T_F : x < .6 ? T_K : T_M; };
// Kürede eşit dağılmış dolgu yıldızları; diske yaklaştıkça basılır
[[18, 1, 2600], [18.75, 1, 3000], [19.5, .55, 5200], [20.1, .16, 6500]].forEach(([d, basik, n], i) => katman({ id: 'dolgu' + i, node: 'gunes', unit: Math.pow(10, d), in: [d - 1.6, d - .7], out: [d + .5, d + 1.15], sira: -12, kur(g) {
  const r = rng(200 + i), L = []; for (let k = 0; k < n; k++) { const e = dirRand(r), R = (.05 + 1.5 * Math.cbrt(r())), c = yildizRengi(r), h = e[2] * R * basik, w = Math.pow(r(), 2) * .9 + .15, p = [0, 1, 2].map(j => gX.getComponent(j) * e[0] * R + gY.getComponent(j) * e[1] * R + gZ.getComponent(j) * h); L.push([...p, .0015 + .004 * Math.pow(r(), 8), c[0] * w, c[1] * w, c[2] * w]); }
  g.add(glowPoints(L, { min: 1.9, max: 10, core: 3.5, gain: 1.25 }));
  if (i >= 2) { const B = []; for (let k = 0; k < 30; k++) { const e = dirRand(r), R = .25 + 1.1 * Math.cbrt(r()), p = [0, 1, 2].map(j => gX.getComponent(j) * e[0] * R + gY.getComponent(j) * e[1] * R + gZ.getComponent(j) * e[2] * R * basik * .5), c = r() < .5 ? [1, .3, .35] : [.35, .55, 1]; let v = dirRand(r); for (let m = 0; m < 70; m++) { const d = dirRand(r); for (let j = 0; j < 3; j++) { v[j] = v[j] * .8 + d[j] * .5; p[j] += v[j] * .014; } const w = .4 + .6 * r(); B.push([...p, .012 + .04 * r() * r() * 2, c[0] * w, c[1] * w, c[2] * w]); } } g.add(glowPoints(B, { min: 1, max: 300, core: 2.5, gain: .07 })); }
} }));

/* Sarmal gökada diski: dalga yoğunluğu, toz şeritleri, çubuk */
const diskMat = (o = {}) => mat(`varying vec2 vU;varying float vE;void main(){vU=position.xy;vec4 mv=modelViewMatrix*vec4(position,1.);vE=abs(dot(normalize(normalMatrix*vec3(0,0,1)),normalize(mv.xyz)));gl_Position=projectionMatrix*mv;}`,
 `varying vec2 vU;varying float vE;uniform float uSeed,uKol,uAci,uCub,uGain;void main(){float r=length(vU)*2.;if(r>1.)discard;float a=atan(vU.y,vU.x);vec2 s=vU*2.;
  float w=fbm2(s*3.+uSeed);float f=a*uKol-log(r+.02)*uKol/tan(uAci)+ (w-.5)*2.4;float k=.5+.5*cos(f);float t=.5+.5*cos(f+.95);float n=fbm2(s*14.+uSeed*3.),n2=fbm2(s*42.+uSeed);
  float ic=smoothstep(.05,.3,r);float dis=exp(-r*3.4)*smoothstep(1.,.55,r+.25*(w-.5));float kol=pow(k,2.2)*ic;vec2 cb=vec2(vU.x*2./.27,vU.y*2./.075);float bar=exp(-dot(cb,cb))*uCub;
  vec3 c=vec3(1.,.74,.45)*(exp(-r*r*70.)*2.6+bar*.9)+vec3(1.,.8,.6)*dis*.5+vec3(.42,.62,1.)*kol*dis*2.6*(.35+1.3*n);
  c+=vec3(1.,.25,.35)*smoothstep(.62,.8,n2)*kol*dis*3.2;float toz=pow(t,3.5)*ic*smoothstep(.95,.3,r)*smoothstep(.3,.62,n*.6+n2*.4+.08);c*=1.-.82*toz;
  float al=clamp(dis*1.4*(.25+toz*1.4),0.,.85)*uFade;gl_FragColor=vec4(c*uGain*uFade*mix(.55,1.,vE),al);}`,
 { side: THREE.DoubleSide, u: { uSeed: o.seed ?? 1, uKol: o.kol ?? 2, uAci: o.aci ?? .24, uCub: o.cub ?? 1, uGain: o.gain ?? 1 } });
const KL = 1000 * LY;
dugum('merkez', gX.toArray().map(x => x * 26.7 * KL), [19.95, 20.85]);
const duzlem = (m, X, Y, Z) => { m.matrixAutoUpdate = false; m.matrix.makeBasis(X, Y, Z); return m; };
katman({ id: 'samanyolu', node: 'merkez', unit: 105 * KL, in: [19.7, 20.6], out: [23.5, 24], sira: -14, kur(g) {
  const i = new THREE.Group(); duzlem(i, gX, gY, gZ); g.add(i);
  const disk = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), diskMat({ seed: 4.2, kol: 4, aci: .23, gain: .85 })); disk.renderOrder = -14; i.add(disk);
  const r = rng(301), L = [], N = MOBIL ? 30000 : 85000;
  for (let k = 0; k < N; k++) { let x, y, z, c, w;
    if (k < N * .16) { const d = dirRand(r), R = -.032 * Math.log(1 - r()); x = d[0] * R * 1.6; y = d[1] * R * .8; z = d[2] * R * .7; c = [1, .75, .48]; w = .7; }
    else if (k < N * .2) { const d = dirRand(r), R = .04 + .6 * Math.pow(r(), 2.5); x = d[0] * R; y = d[1] * R; z = d[2] * R; c = [1, .8, .6]; w = .28; }
    else { const R = Math.min(.5, -.115 * Math.log(1 - r() * .985) + .02), ko = (r() * 4) | 0, kolda = r() < .72; let a = r() * 6.283; if (kolda) a = (Math.log(2 * R + .02) * 4 / Math.tan(.23) + ko * 6.283 + gauss(r) * .75) / 4; x = R * Math.cos(a); y = R * Math.sin(a); z = gauss(r) * .0045 * (kolda ? .7 : 1.6); c = kolda ? (r() < .04 ? [1, .3, .4] : r() < .6 ? [.55, .72, 1] : [.9, .93, 1]) : [1, .85, .65]; w = kolda ? .75 : .35; }
    w *= .35 + .65 * r(); L.push([x, y, z, .0009, c[0] * w, c[1] * w, c[2] * w]); }
  i.add(glowPoints(L, { min: 1.5, max: 5, gain: .55 })); i.add(glowPoints([[0, 0, 0, .075, 1, .75, .45]], { min: 2, max: 500, core: 5, gain: .8 }));
} });

/* Yerel Grup */
const YG = [['Andromeda', 121.2, -21.6, 2540, 152, [.3, .55, .78], 2, .2], ['Üçgen Gökadası', 133.6, -31.3, 2730, 60, [.8, .5, .3], 2, .42], ['Büyük Macellan Bulutu', 280.5, -32.9, 163, 32, [.2, .4, .9], 1, .6], ['Küçük Macellan Bulutu', 302.8, -44.3, 200, 18, [.6, .6, .5], 1, .7], ['', 25.3, -18.4, 1630, 9, [.4, .5, .7], 1, .6], ['', 119, -3.3, 2400, 8, [.4, .9, .2], 1, .6], ['', 226, 49.1, 820, 5, [.1, .9, .2], 1, .6], ['', 121.1, -22, 2450, 9, [.5, .5, .5], 1, .9], ['', 120.7, -21.1, 2690, 14, [.7, .5, .5], 1, .9], ['', 129.7, -60.6, 2380, 8, [.5, .3, .8], 1, .6], ['', 119.2, -14.3, 2050, 9, [.5, .6, .6], 1, .9], ['', 196.9, 52.4, 2600, 7, [.2, .8, .5], 1, .7], ['', 246.2, 39.9, 4400, 10, [.8, .2, .5], 1, .7], ['', 94.8, -43.6, 3000, 7, [.3, .8, .5], 1, .7]].map(a => ({ ad: a[0], p: gal(a[1], a[2], a[3] * KL), d: a[4] * KL, n: N3(...a[5]), kol: a[6], aci: a[7] }));
dugum('yerelgrup', () => { const c = YG[0].p; return [0, 1, 2].map(k => c[k] * .5 - gX.getComponent(k) * 26.7 * KL); }, [21.95, 22.75]);
katman({ id: 'yerelgrup', node: 'yerelgrup', unit: 1e22, in: [21, 21.9], out: [23.7, 24.3], sira: -15, kur(g) {
  YG.forEach((y, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), diskMat({ seed: 10 + i * 3.7, kol: y.kol, aci: y.aci, cub: i ? .3 : .15, gain: i < 2 ? 1 : 1.5 })); const X = N3(.3, .2, .9).cross(y.n).normalize(), s = y.d / 1e22; m.matrixAutoUpdate = false; m.matrix.makeBasis(X.clone().multiplyScalar(s), y.n.clone().cross(X).multiplyScalar(s), y.n.clone().multiplyScalar(s)); const q = YG[0].p.map((c, k) => (y.p[k] - c * .5) / 1e22); m.matrix.setPosition(...q); m.frustumCulled = false; g.add(m);
    g.add(glowPoints([[...q, s * .17, 1, .78, .55]], { taban: .8, min: i < 4 ? 6 : 4, max: 300, core: 4, gain: i < 2 ? 1 : .8 })); });
} });
// Uzak gökada dolgusu
[[22.9, 160], [23.6, 900], [24.2, 1600], [24.7, 2600]].forEach(([d, n], i) => katman({ id: 'gok' + i, node: 'yerelgrup', unit: Math.pow(10, d), in: [d - 1.3, d - .5], out: [d + .5, d + 1], sira: -16, kur(g) {
  const r = rng(400 + i), P = new Float32Array(n * 3), A = new Float32Array(n * 4), C = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) { const e = dirRand(r), R = .35 + 1.3 * Math.cbrt(r()); P.set(e.map(x => x * R), k * 3); A.set([(.006 + .022 * Math.pow(r(), 3)) * (i < 2 ? .8 : .7), r() * 6.28, .18 + .8 * r(), r()], k * 4); const s = r() < .55, w = .5 + .5 * r(); C.set(s ? [.65 * w, .8 * w, w] : [w, .72 * w, .45 * w], k * 3); }
  const m = mat(`attribute vec4 aA;attribute vec3 aC;varying vec3 vC;varying vec4 vA;varying float vB;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float s=2.*aA.x*uScale*uPx/max(1e-4,-mv.z);vB=smoothstep(.1,.5,-mv.z)*clamp(s/3.,.35,1.);gl_PointSize=clamp(s,2.5,90.);vA=aA;vC=aC;gl_Position=projectionMatrix*mv;}`,
   `varying vec3 vC;varying vec4 vA;varying float vB;void main(){vec2 c=gl_PointCoord*2.-1.;float s=sin(vA.y),k=cos(vA.y);c=mat2(k,-s,s,k)*c;c.y/=vA.z;float r=length(c);if(r>1.)discard;float a=atan(c.y,c.x);float kol=.6+.4*cos(a*2.-log(r+.05)*5.+vA.w*6.);float e=exp(-r*4.)*kol*(1.-r)+exp(-r*r*60.)*.9;gl_FragColor=vec4(mix(vC,vec3(1.,.85,.6),exp(-r*r*20.))*e*1.7*vB*uFade,0.);}`);
  const q = new THREE.Points(geo({ position: [P, 3], aA: [A, 4], aC: [C, 3] }), m); q.frustumCulled = false; g.add(q);
} }));

/* Kozmik ağ: Gauss rastgele alanı + Zel'dovich yaklaşımı, 64^3 parçacık */
const kozmik = (() => { let v; return () => v || (v = hesap());
  function hesap() {
    const n = 64, N = n * n * n, r = rng(1001), D = [new Float32Array(N), new Float32Array(N)], X = [new Float32Array(N), new Float32Array(N)], Z = [new Float32Array(N), new Float32Array(N)];
    const f = i => i <= n / 2 ? i : i - n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
      const a = f(i), b = f(j), c = f(k), k2 = a * a + b * b + c * c, o = (i * n + j) * n + k; if (!k2 || k2 > 24 * 24) continue;
      const q = Math.sqrt(k2), T = 1 / (1 + Math.pow(q / 3.2, 1.55)), A = Math.sqrt(q) * T * Math.exp(-k2 / 110), re = gauss(r) * A, im = gauss(r) * A;
      D[0][o] = re; D[1][o] = im;
      // psi_x + i psi_y ve psi_z tek dönüşümde: psi_k = i k / k^2 delta_k (yalnız gerçel kısım kullanılır)
      X[0][o] = -im * a / k2; X[1][o] = re * a / k2; Z[0][o] = -im * c / k2; Z[1][o] = re * c / k2;
    }
    const Y = [new Float32Array(N), new Float32Array(N)]; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) { const a = f(i), b = f(j), c = f(k), k2 = a * a + b * b + c * c, o = (i * n + j) * n + k; if (k2) { Y[0][o] = -D[1][o] * b / k2; Y[1][o] = D[0][o] * b / k2; } }
    for (const q of [D, X, Y, Z]) fft3(q[0], q[1], n);
    let s = 0; for (let o = 0; o < N; o++) s += D[0][o] ** 2; s = Math.sqrt(s / N);
    const p = new Float32Array(N * 3), d = new Float32Array(N * 3), w = new Float32Array(N), sc = 1 / (6.2831853 * s);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) { const o = (i * n + j) * n + k; p.set([(i + r()) / n - .5, (j + r()) / n - .5, (k + r()) / n - .5], o * 3); d.set([X[0][o] * sc, Y[0][o] * sc, Z[0][o] * sc], o * 3); w[o] = D[0][o] / s; }
    // Belleğe rastgele sırayla yaz: az parçacık çizmek gerekirse baştan kesmek yeter
    const ix = new Uint32Array(N); for (let i = 0; i < N; i++) ix[i] = i; for (let i = N - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0, t = ix[i]; ix[i] = ix[j]; ix[j] = t; }
    const P = new Float32Array(N * 3), E = new Float32Array(N * 3), W = new Float32Array(N); for (let i = 0; i < N; i++) { const o = ix[i] * 3; for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[o + k]; E[i * 3 + k] = d[o + k]; } W[i] = w[ix[i]]; }
    const g = geo({ position: [P, 3], aD: [E, 3], aW: [W, 1] }); if (MOBIL) g.setDrawRange(0, 110000); return g;
  } })();
const AG_VS = `attribute vec3 aD;attribute float aW;varying vec3 vC;uniform float uB,uUfuk,uKap,uTek;
 void main(){vec3 q=position;float r=length(q);float a=1.;if(uUfuk>.5){float x=clamp(1.-r/.5,0.,1.);a=.16+.84*pow(x,1.15);}
 vec3 p=q+aD*uB*a;float R=length(p);float d=aW*uB*a;float yo=1./max(.16,1.-d*.62);
 vec4 mv=modelViewMatrix*vec4(p,1.);float s=.0035*uScale*uPx/-mv.z;
 vec3 c=mix(vec3(.12,.2,.5),vec3(.95,.5,.28),smoothstep(-.4,1.2,d));c=mix(c,vec3(1.,.88,.62),smoothstep(1.,2.3,d));
 if(uUfuk>.5)c=mix(c,vec3(.9,.16,.05),smoothstep(.2,.5,r)*.75);
 vC=c*clamp(yo*.24,.05,1.6)*smoothstep(.5,.485,uUfuk>.5?r:R*uKap)*smoothstep(.06,.4,-mv.z)*min(1.,s*s/2.+.35);gl_PointSize=clamp(s,1.3,7.)*uDpr;gl_Position=projectionMatrix*mv;if(-mv.z<.03||vC.r<.0005)gl_Position=vec4(9.,9.,9.,1.);}`;
const AG_FS = `varying vec3 vC;uniform float uGain;void main(){vec2 c=gl_PointCoord*2.-1.;float e=max(0.,1.-dot(c,c));gl_FragColor=vec4(vC*e*uFade*uGain,0.);}`;
katman({ id: 'ag', node: 'yerelgrup', unit: 1.1e26, in: [24.5, 25.3], out: [26.2, 26.6], sira: -17, kur(g) {
  const p = new THREE.Points(kozmik(), mat(AG_VS, AG_FS, { u: { uB: 1.15, uUfuk: 0, uKap: 1, uTek: 0, uGain: .8 } })); p.frustumCulled = false; g.add(p);
} });
const EV = 8.8e26;
katman({ id: 'evren', node: 'yerelgrup', unit: EV, in: [26.05, 26.55], out: [98, 99], sira: -18, kur(g) {
  const p = new THREE.Points(kozmik(), mat(AG_VS, AG_FS, { u: { uB: 1.2, uUfuk: 1, uKap: 1, uTek: 0, uGain: .95 } })); p.frustumCulled = false; p.rotation.set(.5, 1.1, .3); g.add(p);
  // Kozmik mikrodalga artalan: arka yüz tam, ön yüz yalnız kenarda görünür
  const yuz = (side, on) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.5, 128, 80), mat(`varying vec3 vO,vN,vV;void main(){vO=normalize(position);vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
    `varying vec3 vO,vN,vV;uniform float uOn;void main(){vec3 p=vO;float t=(fbm(p*5.+2.)-.48)*.9+(fbm(p*17.+7.)-.48)*1.5+(vn(p*46.)-.5)*.5;t=clamp(t*1.5+.5,0.,1.);
     vec3 c=mix(vec3(.03,.1,.45),vec3(.2,.55,.75),smoothstep(0.,.38,t));c=mix(c,vec3(1.,.78,.42),smoothstep(.36,.6,t));c=mix(c,vec3(.85,.13,.03),smoothstep(.62,.95,t));
     float f=1.-abs(dot(normalize(vN),normalize(vV)));float a=uOn>.5?smoothstep(.52,.98,f)*.95:mix(.05,.7,smoothstep(.35,1.,f));gl_FragColor=vec4(c*a*(uOn>.5?1.:.75),a*.75)*uFade;}`, { side, u: { uOn: on } })); m.frustumCulled = false; m.renderOrder = on ? -10 : -19; return m; };
  g.add(yuz(THREE.BackSide, 0), yuz(THREE.FrontSide, 1));
} });

/* Uzaktaki yıldızlı gökyüzü: ölçekle değişmeyen arka plan */
katman({ id: 'gok', node: null, unit: 1, in: [5.6, 6.8], out: [16.6, 17.6], sira: -30, kur(g) {
  const r = rng(500), L = []; for (let i = 0; i < 4200; i++) { let d = dirRand(r); if (i < 2200) { const a = r() * 6.283, h = gauss(r) * .13; d = N3(...[0, 1, 2].map(k => gX.getComponent(k) * Math.cos(a) + gY.getComponent(k) * Math.sin(a) + gZ.getComponent(k) * h)).toArray(); } const c = yildizRengi(r), w = i < 2200 ? .22 + .3 * r() : .15 + .85 * Math.pow(r(), 4); L.push([d[0] * 900, d[1] * 900, d[2] * 900, w > .7 ? 1.8 : .1, c[0] * w, c[1] * w, c[2] * w]); }
  g.add(glowPoints(L, { min: 1.6, max: 4, gain: .85 }));
} });
/* Yakın büyük gökada kümeleri */
const MLY = 1e6 * LY;
const KUME = [['Başak Kümesi', 283.8, 74.5, 54, 7], ['Saç Kümesi', 58, 88, 320, 14], ['Kahraman Kümesi', 150.6, -13.3, 240, 13], ['Büyük Çekici', 307, 9, 220, 18]].map(k => ({ ad: k[0], p: gal(k[1], k[2], k[3] * MLY), s: k[4] * MLY }));
katman({ id: 'kume', node: 'gunes', unit: 1e24, in: [23.8, 24.4], out: [25.4, 25.9], sira: -16, kur(g) {
  const r = rng(600), L = []; for (const k of KUME) for (let i = 0; i < 260; i++) { const w = .4 + .6 * r(), m = k.s / 1e24 * (.4 + .9 * r()); L.push([k.p[0] / 1e24 + gauss(r) * m, k.p[1] / 1e24 + gauss(r) * m, k.p[2] / 1e24 + gauss(r) * m, .004 + .006 * r(), w, .75 * w, .5 * w]); }
  g.add(glowPoints(L, { min: 2.2, max: 14, core: 4, gain: 1.1 }));
} });

// Planck ölçeğinden bitki hücresine kadar olan katmanlar. Uzunluklar metre.
// Düğümler iç içe merkezlerdir: off, bir önceki düğüme göre konum; w, kameranın o merkeze geçtiği aralık (log10 m).
const DUGUM = [{ id: 'kuark', off: () => [0, 0, 0], w: [-99, -98] }];
const KATMAN = [];
const dugum = (id, off, w) => DUGUM.push({ id, off: typeof off === 'function' ? off : () => off, w });
const katman = k => KATMAN.push(k);

/* Kuantum köpüğü: ışın yürütmeyle çizilen, kaynayan zarlar */
katman({ id: 'kopuk', node: 'kuark', unit: 1.6e-35, in: [-99, -98], out: [-33.7, -32.9], sira: -5, kur(g) {
  const m = mat(`varying vec2 vU;void main(){vU=position.xy;gl_Position=vec4(position.xy,.999,1.);}`,
  `varying vec2 vU;uniform vec3 uCam,uR,uUp,uF;uniform vec2 uTan;uniform float uK;
   float gy(vec3 p){return dot(sin(p),cos(p.zxy));}
   void main(){vec3 rd=normalize(uF+uR*vU.x*uTan.x+uUp*vU.y*uTan.y);vec3 ro=uCam*uK;vec3 acc=vec3(0);float T=1.;
   float dt=.033*uK;float t=dt*(1.+h2(gl_FragCoord.xy));float T0=uT*.55;
   for(int i=0;i<72;i++){vec3 p=ro+rd*t;vec3 q=p*1.9+.45*sin(p.yzx*2.6+T0*vec3(.7,.9,.8));
    float a=gy(q*1.7+T0*.5),b=gy(q*4.3-T0*1.1),c=gy(q*10.1+T0*1.9);
    float s=a+b*.55+c*.11*smoothstep(4.,1.,uK);float w=exp(-s*s*60.);float bub=smoothstep(.1,1.4,abs(b));
    vec3 col=mix(vec3(.75,.05,.015),vec3(1.,.42,.09),bub);col=mix(col,vec3(.02,.42,.6),smoothstep(.45,1.3,a+c*.6));
    float d=w*dt*3.2/uK;acc+=T*col*d*(.55+2.6*w*bub)*exp(-t/uK*.55);T*=exp(-d*1.6);t+=dt;}
   gl_FragColor=vec4(acc*uFade*1.15,(1.-T)*.7*uFade);}`,
   { dt: false, u: { uCam: new THREE.Vector3(), uR: new THREE.Vector3(), uUp: new THREE.Vector3(), uF: new THREE.Vector3(), uTan: new THREE.Vector2(), uK: 1 } });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; g.add(q);
  return c => { const u = m.uniforms, e = c.cam.matrixWorld.elements;
    u.uCam.value.copy(c.cam.position); u.uR.value.set(e[0], e[1], e[2]); u.uUp.value.set(e[4], e[5], e[6]); u.uF.value.set(-e[8], -e[9], -e[10]);
    const t = Math.tan(c.cam.fov * Math.PI / 360); u.uTan.value.set(t * c.cam.aspect, t); u.uK.value = c.H / 1.6e-35; };
} });

/* Boşluk dalgalanmaları: her basamak için sanal çift halkaları */
const ciftGeo = (() => {
  const r = rng(7), N = 90, M = 22, c = [], u = [], v = [], q = [], idx = [];
  for (let i = 0; i < N; i++) {
    const d = dirRand(r), R = .18 + 1.5 * Math.cbrt(r()), C = d.map(x => x * R), a = new THREE.Vector3(...dirRand(r)), b = new THREE.Vector3(...dirRand(r)).cross(a).normalize();
    const L = .05 + .13 * r(), ph = r(), hz = .25 + r() * .5;
    for (let s = 0; s < 2; s++) for (let k = 0; k <= M; k++) {
      if (k < M) idx.push(c.length / 3, c.length / 3 + 1);
      c.push(...C); u.push(a.x * L, a.y * L, a.z * L); v.push(b.x * L * .55, b.y * L * .55, b.z * L * .55); q.push(k / M, s, ph, hz);
    }
  }
  return geo({ position: [new Float32Array(c), 3], aU: [new Float32Array(u), 3], aV: [new Float32Array(v), 3], aQ: [new Float32Array(q), 4] }, idx);
})();
const CIFT_VS = `attribute vec3 aU,aV;attribute vec4 aQ;varying vec3 vC;uniform float uSeed;
 void main(){float th=aQ.x*3.14159*(aQ.y<.5?1.:-1.);vec3 p=position+aU*cos(th)+aV*sin(th)*(1.+.3*sin(th*3.+uSeed));
 float t=fract(uT*aQ.w+aQ.z+uSeed*.37);float h=t*1.35;float tr=smoothstep(h-.42,h,aQ.x)*step(aQ.x,h);tr*=1.-smoothstep(.85,1.,t);
 vec3 c=aQ.y<.5?vec3(1.,.42,.16):vec3(.2,.75,1.);vec4 mv=modelViewMatrix*vec4(p,1.);
 vC=c*tr*(1.+5.*smoothstep(h-.07,h,aQ.x))*smoothstep(.08,.4,-mv.z);gl_Position=projectionMatrix*mv;gl_PointSize=1.;}`;
for (let d = -34; d <= -11; d++) katman({ id: 'cift' + d, node: d < -16 ? 'kuark' : d < -14 ? 'proton' : 'cekirdek', unit: Math.pow(10, d), in: [d - 1.5, d - .7], out: [d + .35, d + .95], sira: 5, kuvvet: d > -16 ? .3 : 1, kur(g) {
  const m = mat(CIFT_VS, `varying vec3 vC;void main(){gl_FragColor=vec4(vC*uFade*1.5,0.);}`, { u: { uSeed: d * 1.7 } });
  const l = new THREE.LineSegments(ciftGeo, m); l.frustumCulled = false; l.rotation.set(d, d * 2.1, d * .7); g.add(l);
} });

/* Kuarklar: doğrusal hapsolma kuvvetiyle canlı hesaplanır, birim femtometre */
const RENK = [[1, .16, .12], [.2, 1, .32], [.2, .42, 1]];
const kuarkSim = (() => {
  const r = rng(3), q = [0, 1, 2].map(i => ({ p: [Math.cos(i * 2.094) * .45, Math.sin(i * 2.094) * .45, 0], v: [0, 0, 0], c: i }));
  let sw = 1.2, son = null;
  return { q, son: () => son, adim(dt) {
    const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n;
    for (let s = 0; s < n; s++) {
      const c = [0, 1, 2].map(k => (q[0].p[k] + q[1].p[k] + q[2].p[k]) / 3);
      for (const a of q) {
        const d = a.p.map((x, k) => x - c[k]), L = Math.hypot(...d) + 1e-3;
        // Akı tüpünün gerilimi sabit: uzaklaştıkça zayıflamaz. Çok yakında itme, merkezde serbestlik.
        for (let k = 0; k < 3; k++) { a.v[k] += h * (-3.2 * d[k] / L * Math.min(1, L / .5) + .85 * d[k] / (L * L + .05)) + Math.sqrt(h) * gauss(r) * .9; a.v[k] *= 1 - h * .8; }
      }
      for (const a of q) for (const b of q) if (a !== b) { const e = a.p.map((x, k) => x - b.p[k]), R2 = e[0] ** 2 + e[1] ** 2 + e[2] ** 2 + .08; for (let k = 0; k < 3; k++) a.v[k] += h * .22 * e[k] / R2; }
      for (const a of q) for (let k = 0; k < 3; k++) { a.p[k] += a.v[k] * h; a.p[k] -= c[k] * h * 4; }
      for (const a of q) { const L = Math.hypot(...a.p); if (L > .64) for (let k = 0; k < 3; k++) { a.p[k] *= .64 / L; a.v[k] *= .8; } }
    }
    if ((sw -= dt) < 0) { sw = .7 + r() * .9; const i = (r() * 3) | 0, j = (i + 1) % 3; [q[i].c, q[j].c] = [q[j].c, q[i].c]; son = { i, j, t: 0 }; }
    if (son) son.t += dt;
  } };
})();
dugum('proton', () => kuarkSim.q[0].p.map(x => -x * 1e-15), [-16.3, -15.3]);
katman({ id: 'proton', node: 'proton', unit: 1e-15, in: [-19.6, -18.6], out: [-14.3, -13.95], sira: 4, kur(g) {
  const p = new Float32Array(9), c = new Float32Array(9);
  const kg = geo({ position: [p, 3], aS: [new Float32Array([.17, .17, .17]), 1], aC: [c, 3], aP: [new Float32Array([0, .3, .6]), 1] });
  const kuark = new THREE.Points(kg, glowMat({ taban: 1, min: 26, max: 120, core: 3.2, gain: 1.5 })); kuark.frustumCulled = false; g.add(kuark);
  const uq = [0, 1, 2].map(() => new THREE.Vector3()), uc = [0, 1, 2].map(() => new THREE.Vector3(1, 1, 1));
  // Akı tüpleri: Y biçimli birleşme noktasına uzanan gluon alanı
  const r = rng(11), a = []; for (let i = 0; i < 6600; i++) a.push(r(), r() * 6.283, Math.sqrt(-Math.log(1 - r())) * .055, i % 3);
  const arr = new Float32Array(a);
  const tm = mat(`attribute vec4 aQ;varying vec3 vC;uniform vec3 uQ[3];uniform vec3 uC[3];uniform float uGuc;
   void main(){int i=int(aQ.w+.5);vec3 A=i==0?uQ[0]:i==1?uQ[1]:uQ[2];vec3 C=i==0?uC[0]:i==1?uC[1]:uC[2];vec3 J=(uQ[0]+uQ[1]+uQ[2])/3.;
   float t=fract(aQ.x+uT*.23);vec3 d=A-J;vec3 n=normalize(d+1e-4);vec3 u=normalize(cross(n,vec3(.31,.9,.2)));vec3 v=cross(n,u);
   float w=aQ.y+uT*2.2+t*9.;float R=aQ.z*(1.+.8*sin(t*3.14));vec3 p=J+d*t+(u*cos(w)+v*sin(w))*R;
   vec4 mv=modelViewMatrix*vec4(p,1.);vC=mix(vec3(1.,.75,.5),C,t*t)*uGuc*smoothstep(.05,.3,-mv.z);gl_PointSize=clamp(.012*uScale*uPx/-mv.z,1.4,9.)*1.;gl_Position=projectionMatrix*mv;}`,
   `varying vec3 vC;void main(){vec2 c=gl_PointCoord*2.-1.;float e=max(0.,1.-dot(c,c));gl_FragColor=vec4(vC*e*uFade*.13,0.);}`, { u: { uQ: uq, uC: uc, uGuc: 1 } });
  const tup = new THREE.Points(geo({ position: [new Float32Array(6600 * 3), 3], aQ: [arr, 4] }), tm); tup.frustumCulled = false; g.add(tup);
  // Kuark denizi
  const dz = []; for (let i = 0; i < 2600; i++) { const d = dirRand(r), R = .82 * Math.cbrt(r()), k = RENK[(r() * 3) | 0], w = r() < .5 ? .35 : .9; dz.push([d[0] * R, d[1] * R, d[2] * R, .012 + .016 * r(), k[0] * w + .15, k[1] * w + .15, k[2] * w + .15, r()]); }
  const deniz = glowPoints(dz, { min: 1.5, blink: .9, gain: .75 }); g.add(deniz);
  // Renk değiş tokuşu yapan gluon yayı
  const gl = []; for (let i = 0; i <= 160; i++) gl.push(i / 160, 0, 0);
  const gm = mat(`varying float vT;uniform vec3 uA,uB;void main(){float t=position.x;vec3 d=uB-uA;vec3 n=normalize(d+1e-4);vec3 u=normalize(cross(n,vec3(.2,.3,.93)));vec3 v=cross(n,u);
   float w=t*75.;float R=.045*sin(t*3.14159);vT=t;gl_Position=projectionMatrix*modelViewMatrix*vec4(uA+d*t+(u*cos(w)+v*sin(w))*R+n*R*sin(w)*.6,1.);}`,
   `varying float vT;uniform float uP;void main(){float h=exp(-pow((vT-uP)*5.,2.));gl_FragColor=vec4(vec3(1.,.9,.6)*h*2.5*uFade,0.);}`, { u: { uA: new THREE.Vector3(), uB: new THREE.Vector3(), uP: 0 } });
  const yay = new THREE.Line(geo({ position: [new Float32Array(gl), 3] }), gm); yay.frustumCulled = false; g.add(yay);
  const zar = shell(.84, [1, .45, .25], { pow: 2.6, base: .025, wob: .7, alpha: .1 }); g.add(zar);
  return ctx => {
    zar.material.uniforms.uFade.value *= ss(-16.2, -15.1, ctx.S); deniz.material.uniforms.uGain.value = .42 * ss(-16.2, -15.1, ctx.S); tm.uniforms.uGuc.value = ss(-17, -15.6, ctx.S);
    kuarkSim.q.forEach((k, i) => { p.set(k.p, i * 3); uq[i].set(...k.p); const t = RENK[k.c]; uc[i].x += (t[0] - uc[i].x) * .2; uc[i].y += (t[1] - uc[i].y) * .2; uc[i].z += (t[2] - uc[i].z) * .2; c.set([uc[i].x, uc[i].y, uc[i].z], i * 3); });
    kg.attributes.position.needsUpdate = kg.attributes.aC.needsUpdate = true;
    const s = kuarkSim.son(); yay.visible = !!s && s.t < .8; if (s) { gm.uniforms.uA.value.copy(uq[s.i]); gm.uniforms.uB.value.copy(uq[s.j]); gm.uniforms.uP.value = s.t / .7; }
  };
} });

/* Karbon-12 çekirdeği: 12 nükleon, sıkı paketleme gevşetmesiyle yerleştirilir */
const nukleon = (() => {
  const r = rng(21), P = []; for (let i = 0; i < 12; i++) P.push(dirRand(r).map(x => x * 2));
  for (let it = 0; it < 500; it++) for (let i = 0; i < 12; i++) {
    for (let k = 0; k < 3; k++) P[i][k] *= .985;
    for (let j = 0; j < 12; j++) if (i !== j) { const d = P[i].map((x, k) => x - P[j][k]), L = Math.hypot(...d) + 1e-6, o = 1.62 - L; if (o > 0) for (let k = 0; k < 3; k++) { P[i][k] += d[k] / L * o * .5; P[j][k] -= d[k] / L * o * .5; } }
  }
  P.sort((a, b) => b[2] - a[2]); return P;
})();
dugum('cekirdek', nukleon[0].map(x => -x * 1e-15), [-14.85, -14.35]);
katman({ id: 'cekirdek', node: 'cekirdek', unit: 1e-15, in: [-14.52, -14.25], out: [-11.6, -11], sira: 3, kur(g) {
  const L = nukleon.map((p, i) => [...p, .86, ...(i % 2 ? [.42, .5, .62] : [1, .3, .14])]);
  const b = balls(L, { glow: 1.1, depth: .5, grain: 1.2 }); g.add(b);
  const isik = glowPoints([[0, 0, 0, 5, 1, .5, .25]], { taban: 1, min: 9, max: 700, core: 6, gain: 1.2 }); g.add(isik);
  const P = b.geometry.attributes.position;
  return c => { for (let i = 0; i < 12; i++) for (let k = 0; k < 3; k++) P.array[i * 3 + k] = nukleon[i][k] * (1 + .03 * Math.sin(c.t * 5)) + .07 * Math.sin(c.t * (7 + i * .7 + k) + i * 2 + k * 4); P.needsUpdate = true; };
} });

/* Karbon atomu: Slater etkin yükleriyle |psi|^2 dağılımından Monte Carlo örnekleri, birim pikometre */
katman({ id: 'atom', node: 'cekirdek', unit: 1e-12, in: [-11.7, -10.6], out: [-9.0, -8.7], sira: 2, kur(g) {
  const r = rng(5), a0 = 52.9, L = [];
  const orn = (Z, n, l, eks) => { // r^2 R^2 reddetme örneklemesi
    const k = 2 * Z / (n * a0), f = x => Math.pow(x, 2 * n) * Math.exp(-k * x), tepe = 2 * n / k, M = f(tepe);
    let x; do x = r() * tepe * 5; while (r() * M > f(x));
    let d; do d = dirRand(r); while (l === 1 && r() > d[eks] * d[eks]);
    return [d[0] * x, d[1] * x, d[2] * x, l === 1 ? Math.sign(d[eks]) : 0];
  };
  const N = MOBIL ? 9000 : 20000;
  for (let i = 0; i < N; i++) {
    const t = i % 6; let p, c;
    if (t < 2) { p = orn(5.67, 1, 0); c = [1, .8, .45]; } else if (t < 4) { p = orn(3.22, 2, 0); c = [.2, .75, .85]; }
    else { p = orn(3.14, 2, 1, t === 4 ? 0 : 1); c = p[3] > 0 ? [1, .35, .2] : [.25, .5, 1]; }
    L.push([p[0], p[1], p[2], t < 2 ? .5 : 1.5, ...c, r()]);
  }
  g.add(glowPoints(L, { min: 2.2, max: 14, blink: .35, core: 3, gain: 1.15 }));
} });

/* DNA çift sarmalı: 10,5 baz çifti/tur, 0,34 nm yükselme, 2 nm çap */
const nm = 1e-9, bazPos = (i, s, R, da = 0) => { const a = i * 2 * Math.PI / 10.5 + (s ? 2.25 : 0) + da; return [i * .34, R * Math.cos(a), R * Math.sin(a)]; };
const seker0 = bazPos(0, 0, .74, .2);
dugum('dna', seker0.map(x => -x * nm), [-9.35, -8.75]);
katman({ id: 'dna', node: 'dna', unit: nm, in: [-9.25, -8.8], out: [-7.75, -7.35], sira: 1, kur(g) {
  const L = [], r = rng(9), B = [[1, .72, .2], [.95, .32, .22], [.25, .75, .5], [.3, .55, .95]];
  for (let i = -90; i <= 90; i++) {
    const t = (r() * 4) | 0, u = t ^ 1;
    for (let s = 0; s < 2; s++) {
      const P = bazPos(i, s, .98), S = bazPos(i, s, .74, .2), k = B[s ? u : t];
      L.push([...P, .19, 1, .6, .2]);
      for (let o = 0; o < 3; o++) { const d = dirRand(r); L.push([P[0] + d[0] * .15, P[1] + d[1] * .15, P[2] + d[2] * .15, .125, .9, .22, .16]); }
      L.push([...S, .17, .5, .56, .62]); L.push([S[0] + .12, S[1] * .92, S[2] * .92, .15, .5, .56, .62], [S[0] - .1, S[1] * 1.1, S[2] * 1.1, .14, .82, .85, .88]);
      const Q = bazPos(i, 1 - s, .74, .2), n = (t < 2) === !s ? 5 : 4;
      for (let j = 0; j < n; j++) { const f = .1 + j * .088, y = lerp(S[1], Q[1], f), z = lerp(S[2], Q[2], f), w = (j % 2 ? 1 : -1) * .07; L.push([i * .34 + w * .4, y - w * S[2], z + w * S[1], .145, ...k]); }
    }
  }
  g.add(balls(L, { glow: .35, depth: .75 }));
  return c => { };
} });

/* Kromatin: histonlara 1,65 tur sarılan DNA */
const kromYol = t => { const a = t * 6.283; return [38 * Math.sin(a * 2 + .4) + 17 * Math.sin(a * 7), 34 * Math.sin(a * 3 + 1.1) + 16 * Math.cos(a * 8 + .6), 36 * Math.cos(a * 2.0 + 2) + 17 * Math.sin(a * 9 + 1.7)]; };
dugum('kromatin', kromYol(0).map(x => -x * nm), [-7.95, -7.3]);
katman({ id: 'kromatin', node: 'kromatin', unit: nm, in: [-8.3, -7.75], out: [-6.35, -5.85], sira: 0, kur(g) {
  const L = [], r = rng(31), N = 58;
  for (let i = 0; i < N; i++) {
    const c = kromYol((i + .5) / N), ax = new THREE.Vector3(...dirRand(r)), u = new THREE.Vector3(...dirRand(r)).cross(ax).normalize(), v = ax.clone().cross(u);
    for (let k = 0; k < 8; k++) { const a = k * 1.571 + .4, z = k < 4 ? -1.2 : 1.2; L.push([0, 1, 2].map(j => c[j] + (u.getComponent(j) * Math.cos(a) + v.getComponent(j) * Math.sin(a)) * 1.7 + ax.getComponent(j) * z).concat(1.75, ...(k % 2 ? [.95, .42, .25] : [.98, .62, .34]))); }
    for (let k = 0; k <= 76; k++) { const f = k / 76, a = f * 10.37, z = (f - .5) * 4.6; for (let s = 0; s < 2; s++) L.push([0, 1, 2].map(j => c[j] + (u.getComponent(j) * Math.cos(a) + v.getComponent(j) * Math.sin(a)) * 4.3 + ax.getComponent(j) * (z + (s ? .5 : -.5) * Math.cos(k * .9))).concat(.62, ...(s ? [.25, .8, .85] : [.55, .95, .9]))); }
  }
  for (let i = 0; i < 2600; i++) L.push([...kromYol(i / 2600), .75, .35, .85, .85]);
  g.add(balls(L, { glow: .3, depth: .9 }));
} });

/* Hücre çekirdeği: her kromozom kendi bölgesinde sınırlı rastgele yürüyüş */
const um = 1e-6;
dugum('hucrecek', [-.9 * um, .35 * um, -1.1 * um], [-6.4, -5.6]);
katman({ id: 'hucrecek', node: 'hucrecek', unit: um, in: [-6.75, -6.2], out: [-4.1, -3.75], sira: -1, kur(g) {
  const L = [], r = rng(41), PAL = [[1, .48, .28], [.98, .75, .35], [.35, .85, .75], [.3, .6, .95], [.95, .4, .5], [.7, .9, .45], [.85, .85, .8]];
  const T = []; for (let i = 0; i < 16; i++) { let b, en = -1; for (let k = 0; k < 40; k++) { const d = dirRand(r), R = 1.9 * Math.cbrt(r()), c = d.map(x => x * R), m = T.length ? Math.min(...T.map(t => Math.hypot(t[0] - c[0], t[1] - c[1], t[2] - c[2]))) : 9; if (m > en) { en = m; b = c; } } T.push(b); }
  const K = MOBIL ? 900 : 1900;
  T.forEach((c, i) => { let p = [...c], v = dirRand(r); const k = PAL[i % 7]; for (let n = 0; n < K; n++) { const d = dirRand(r); for (let j = 0; j < 3; j++) { v[j] = v[j] * .86 + d[j] * .5 - (p[j] - c[j]) * .16; p[j] += v[j] * .042; } const R = Math.hypot(...p); if (R > 2.35) p = p.map(x => x * 2.35 / R); const w = .7 + .3 * Math.sin(n * .05); L.push([...p, .038, k[0] * w, k[1] * w, k[2] * w]); } });
  g.add(balls(L, { glow: .4, depth: .7 }));
  const por = []; for (let i = 0; i < 420; i++) { const y = 1 - 2 * (i + .5) / 420, a = i * 2.39996, s = Math.sqrt(1 - y * y); por.push([2.52 * s * Math.cos(a), 2.52 * y, 2.52 * s * Math.sin(a), .05, .9, .7, .5]); }
  g.add(glowPoints(por, { min: 1, gain: .35 })); g.add(shell(2.5, [1, .62, .38], { pow: 2.2, base: .05, alpha: .3 }));
} });

/* Bitki hücresi */
dugum('hucre', [10.5 * um, -3 * um, -5 * um], [-4.95, -4.4]);
katman({ id: 'hucre', node: 'hucre', unit: um, in: [-5.2, -4.75], out: [-3.75, -3.3], sira: -2, kur(g) {
  const r = rng(51), sup = (d, a, b, c) => { const p = 5, k = Math.pow(Math.abs(d[0]) ** p + Math.abs(d[1]) ** p + Math.abs(d[2]) ** p, -1 / p); return [d[0] * k * a, d[1] * k * b, d[2] * k * c]; };
  const kutu = (a, b, c) => { const q = new THREE.SphereGeometry(1, 96, 64), P = q.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, ...sup([P.getX(i), P.getY(i), P.getZ(i)], a, b, c)); q.computeVertexNormals(); return q; };
  g.add(shell(1, [.62, .95, .35], { geo: kutu(25, 15.5, 15), pow: 1.7, base: .05, wob: .12, alpha: .5 }));
  g.add(shell(1, [.8, 1, .5], { geo: kutu(23.8, 14.4, 13.9), pow: 3, base: .01, wob: .1, alpha: .1 }));
  const kof = shell(1, [.35, .85, .95], { geo: kutu(12.5, 9.5, 9), pow: 2, base: .035, wob: .25, alpha: .25 }); kof.position.set(8, 0, 0); g.add(kof);
  // Kloroplastlar
  const N = 58, sp = new THREE.InstancedBufferGeometry(), s0 = new THREE.SphereGeometry(1, 28, 18); sp.index = s0.index; sp.attributes.position = s0.attributes.position; sp.attributes.normal = s0.attributes.normal;
  const o = [], q = [], D = []; const quat = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (let t = 0; D.length < N && t < 6000; t++) { const d = dirRand(r), P = sup(d, 21.5, 12.4, 12); if (Math.hypot(P[0] + 10.5, P[1] - 3, P[2] - 5) < 5.6 || P[2] > 10 && r() < .7) continue; if (D.some(e => Math.hypot(e[0] - P[0], e[1] - P[1], e[2] - P[2]) < 5.1)) continue;
    D.push(P); const n = new THREE.Vector3((P[0] / 25) ** 5, (P[1] / 15) ** 5, (P[2] / 15) ** 5).normalize(); quat.setFromUnitVectors(up, n); o.push(...P, r()); q.push(quat.x, quat.y, quat.z, quat.w); }
  sp.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(o), 4)); sp.setAttribute('aQ', new THREE.InstancedBufferAttribute(new Float32Array(q), 4)); sp.instanceCount = D.length;
  const m = mat(`attribute vec4 aO,aQ;varying vec3 vN,vV,vO;varying float vH;vec3 rot(vec3 v,vec4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
   void main(){vec3 sc=vec3(2.7,1.25,2.1)*(.85+.3*aO.w);vec3 p=rot(position*sc,aQ)+aO.xyz+.25*sin(uT*.6+aO.w*20.+vec3(0,2,4));vec4 mv=modelViewMatrix*vec4(p,1.);
   vN=normalize(normalMatrix*rot(normal/sc,aQ));vV=normalize(-mv.xyz);vO=position*sc+aO.w*30.;vH=aO.w;gl_Position=projectionMatrix*mv;}`,
   `varying vec3 vN,vV,vO;varying float vH;void main(){vec3 n=normalize(vN);float f=pow(1.-max(0.,dot(n,normalize(vV))),2.);float d=.55+.45*dot(n,normalize((viewMatrix*vec4(uL,0.)).xyz));
   float gr=smoothstep(.52,.72,vn(vO*2.6));vec3 c=mix(vec3(.16,.5,.06),vec3(.03,.2,.03),gr);c=mix(c,vec3(.35,.6,.08),vH*.3);c=c*(.35+d)+vec3(.55,.95,.25)*f*.6;gl_FragColor=vec4(c,1.)*uFade;}`, { dw: true });
  const kl = new THREE.Mesh(sp, m); kl.frustumCulled = false; g.add(kl);
  const mt = []; for (let i = 0; i < 70; i++) { const P = sup(dirRand(r), 20 * (.75 + .25 * r()), 11.5, 11), d = dirRand(r); for (let k = -2; k <= 2; k++) mt.push([P[0] + d[0] * k * .32, P[1] + d[1] * k * .32, P[2] + d[2] * k * .32, .42 - .04 * k * k, 1, .5, .2]); }
  g.add(balls(mt, { glow: .5, depth: .15 }));
  const tz = []; for (let i = 0; i < 1500; i++) { const P = sup(dirRand(r), 22.5 * Math.cbrt(r()), 13.5, 13); tz.push([...P, .11, .8, 1, .5, r()]); }
  g.add(glowPoints(tz, { min: 1, blink: -1, gain: .5 }));
} });

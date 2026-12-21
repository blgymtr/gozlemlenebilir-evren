// Yapraktan Ay'ın yörüngesine kadar olan katmanlar.
const N3 = (...a) => new THREE.Vector3(...a).normalize();
const yZ = N3(.22, .62, .75), yY = N3(-.35, .8, -.5).addScaledVector(yZ, -N3(-.35, .8, -.5).dot(yZ)).normalize(), yX = yY.clone().cross(yZ);
const yaprakDunya = (x, y, z = 0) => [0, 1, 2].map(k => yX.getComponent(k) * x + yY.getComponent(k) * y + yZ.getComponent(k) * z);
const YB = .085, P0 = [.115, .4]; // yaprak boyu (m); hücremizin yaprak üstündeki yeri (boy birimi)

/* Yaprak: damar ağı ve hücre dokusu tek yüzeyde, piksel boyuna göre açılıp kapanan ayrıntı */
dugum('yaprak', yaprakDunya(-P0[0] * YB, (.5 - P0[1]) * YB, 0), [-2.35, -1.35]);
katman({ id: 'yaprak', node: 'hucre', unit: YB, in: [-4.15, -3.55], out: [.7, 1.1], sira: -3, kur(g) {
  const n = 72, p = [], ix = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i / n - .5) * .84 - P0[0], y = j / n * 1.3 - .24 - P0[1]; p.push(x, y, 0); if (i < n && j < n) { const a = j * (n + 1) + i; ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } }
  const m = mat(`varying vec2 vP;varying vec3 vN,vV;uniform vec2 uP0;float zz(vec2 p){vec2 q=p+uP0;float a=abs(q.x);return .5*a*a-.35*(q.y-.4)*(q.y-.4)+.012*sin(q.y*26.-a*20.)*a*4.;}
   void main(){vec3 p=position;float z0=zz(vec2(0.));p.z=zz(p.xy)-z0;float e=.004;vec3 n=normalize(vec3(zz(position.xy-vec2(e,0))-zz(position.xy+vec2(e,0)),zz(position.xy-vec2(0,e))-zz(position.xy+vec2(0,e)),2.*e));
   p.z+=.012*sin(uT*1.1+position.y*3.)*length(position.xy);vP=position.xy;vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalMatrix*n;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
  `varying vec2 vP;varying vec3 vN,vV;uniform vec2 uP0;float lod(float w,float px){return 1.-smoothstep(.12,.5,px/w);}
   void main(){vec2 q=vP+uP0;float px=length(fwidth(vP));float a=abs(q.x);float y=clamp(q.y,0.,1.);
   float hw=.33*pow(sin(3.14159*pow(y,.82)),.85)*(1.+.035*sin(y*95.)*lod(.03,px));float al=smoothstep(px,-px,a-hw)*step(0.,q.y)*step(q.y,1.);
   float sap=smoothstep(px,-px,a-.011)*step(-.24,q.y)*step(q.y,.05);float M=max(al,sap);if(M<.01)discard;
   vec2 w=q+.006*vec2(fbm2(q*14.),fbm2(q*14.+9.));float orta=smoothstep(.013*(1.15-y)+px,.003*(1.15-y),abs(w.x));
   float s=(w.y-abs(w.x)*.85-abs(w.x)*abs(w.x)*.5)*10.5+(q.x>0.?.45:0.);float yan=smoothstep(.10,.02,abs(fract(s)-.5)*(1.+1.6*a/max(hw,.01)))*smoothstep(hw*1.02,hw*.8,a);
   vec3 v1=vor(w*34.),v2=vor(w*130.),v3=vor(vP*2100.),v4=vor(vP*9000.);
   float d1=smoothstep(.12,.0,v1.y-v1.x)*lod(1./34.,px),d2=smoothstep(.14,.0,v2.y-v2.x)*lod(1./130.,px);
   float c3=lod(1./2100.,px),c4=lod(1./9000.,px);float duv=smoothstep(.16,.02,v3.y-v3.x)*c3;
   float d=max(max(orta,yan*.85),max(d1*.5,d2*.32));
   vec3 col=mix(vec3(.07,.24,.03),vec3(.16,.38,.045),fbm2(q*7.));col*=1.+(v3.z-.5)*.7*c3;col=mix(col,vec3(.02,.13,.02),smoothstep(.34,.2,v4.x)*c4*.75*(1.-duv));
   col=mix(col,vec3(.3,.46,.1),max(d*.7,duv*.5));
   vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;n=normalize(n+.25*vec3(dFdx(d),dFdy(d),0.)*min(1.,.4));vec3 l=normalize((viewMatrix*vec4(uL,0.)).xyz),v=normalize(vV);
   float df=max(0.,dot(n,l)),tr=max(0.,dot(-n,l));float sp=pow(max(0.,dot(reflect(-l,n),v)),26.);
   col=col*(.28+.85*df)+vec3(.35,.6,.05)*tr*.5*(1.-d*.5)+vec3(.7,.9,.8)*sp*.09*(.4+.6*fbm2(q*90.));gl_FragColor=vec4(col*M,M)*uFade;}`,
   { side: THREE.DoubleSide, dw: true, u: { uP0: new THREE.Vector2(...P0) } });
  const f = new THREE.Mesh(geo({ position: [new Float32Array(p), 3] }, ix), m); f.frustumCulled = false;
  f.matrixAutoUpdate = false; f.matrix.makeBasis(yX, yY, yZ); g.add(f);
} });

/* Ağaç: özyinelemeli dallanma, da Vinci kesit kuralıyla incelen dallar */
const agac = (() => {
  const r = rng(77), dal = [], uc = [];
  const buyu = (p, d, L, R, n, once = R) => {
    const k = n > 5 ? 5 : 3; let q = p.clone(), v = d.clone(), rr = R;
    for (let i = 0; i < k; i++) { const e = q.clone().addScaledVector(v, L / k); const r2 = rr * .93; dal.push([q, e, i ? rr : once, r2]); q = e; rr = r2; v.add(new THREE.Vector3(...dirRand(r)).multiplyScalar(.14)).add(new THREE.Vector3(0, n > 6 ? .02 : .045, 0)).normalize();
      if (n <= 3) uc.push(q.clone()); }
    if (n === 0) return;
    const c = r() < .3 || n > 7 ? 3 : 2, f = r() * 6.28, dik = v.clone().cross(N3(.3, .1, .9)).normalize(), dik2 = v.clone().cross(dik);
    for (let i = 0; i < c; i++) { const a = f + i * 6.283 / c, ac = (i === 0 ? .3 : .62) + r() * .22; const y = v.clone().multiplyScalar(Math.cos(ac)).addScaledVector(dik, Math.sin(ac) * Math.cos(a)).addScaledVector(dik2, Math.sin(ac) * Math.sin(a)).normalize(); if (y.y < -.15) y.y *= .3; buyu(q, y.normalize(), L * (.74 + r() * .14), rr * (c === 3 ? .62 : .72), n - 1, rr); }
  };
  buyu(new THREE.Vector3(0, 0, 0), N3(.03, 1, .02), 2.7, .34, MOBIL ? 7 : 8);
  // Kameraya bakan, tepeye yakın bir uç yaprağımız olur
  let b = 0, en = -1e9; uc.forEach((p, i) => { const s = p.z * 1.2 + p.y * .15 + p.x * .35; if (s > en) { en = s; b = i; } });
  return { dal, uc, ben: uc[b] };
})();
const ORTA = 5.6;
dugum('agac', [-agac.ben.x, ORTA - agac.ben.y, -agac.ben.z], [-.45, .85]);
katman({ id: 'agac', node: 'agac', unit: 1, in: [-1.7, -.8], out: [3, 3.5], sira: -4, kur(g) {
  const p = [], nn = [], h = [], ix = []; const T = 7;
  for (const [a, b, r1, r2] of agac.dal) { const d = b.clone().sub(a).normalize(), u = d.clone().cross(Math.abs(d.y) > .9 ? N3(1, 0, 0) : N3(0, 1, 0)).normalize(), v = d.clone().cross(u), o = p.length / 3;
    for (let k = 0; k <= T; k++) { const t = k / T * 6.28319, n = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t)); for (const [q, r] of [[a, r1], [b, r2]]) { const e = q.y < .5 ? r * (1 + 1.1 * Math.pow(1 - q.y / .5, 2)) : r; p.push(q.x + n.x * e, q.y + n.y * e - ORTA, q.z + n.z * e); nn.push(n.x, n.y, n.z); h.push(r); } if (k < T) { const i = o + k * 2; ix.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } } }
  const govde = new THREE.Mesh(geo({ position: [new Float32Array(p), 3], normal: [new Float32Array(nn), 3], aH: [new Float32Array(h), 1] }, ix), mat(
    `varying vec3 vN,vP;void main(){vN=normal;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    `varying vec3 vN,vP;void main(){float k=fbm(vP*vec3(9.,2.2,9.));vec3 c=mix(vec3(.075,.05,.035),vec3(.27,.2,.14),k);float d=max(0.,dot(normalize(vN),uL));gl_FragColor=vec4(c*(.4+1.5*d),1.)*uFade;}`, { dw: true, side: THREE.DoubleSide }));
  govde.frustumCulled = false; g.add(govde);
  const r = rng(78), K = MOBIL ? 14000 : 34000, o = [], q = [], quat = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < K; i++) { const c = agac.uc[(r() * agac.uc.length) | 0], d = dirRand(r), R = .42 * Math.cbrt(r()), P = [c.x + d[0] * R, c.y + d[1] * R - .05, c.z + d[2] * R]; if (Math.hypot(P[0] - agac.ben.x, P[1] - agac.ben.y, P[2] - agac.ben.z) < .11 || (Math.hypot(P[0] - agac.ben.x, P[1] - agac.ben.y) < .1 && P[2] > agac.ben.z)) continue; o.push(P[0], P[1] - ORTA, P[2], r()); e.set(-.5 + (r() - .5) * 1.9, r() * 6.28, (r() - .5) * 1.6); quat.setFromEuler(e); q.push(quat.x, quat.y, quat.z, quat.w); }
  const lg = new THREE.InstancedBufferGeometry(), V = [], I = []; const S = 6; for (let i = 0; i <= S; i++) { const t = i / S, w = .33 * Math.pow(Math.max(0, Math.sin(3.1416 * Math.pow(Math.max(t, 1e-4), .82))), .85); V.push(-w, t, .5 * w * w, 0, t, 0, w, t, .5 * w * w); if (i < S) { const a = i * 3; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); } }
  lg.setIndex(I); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V), 3)); lg.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(o), 4)); lg.setAttribute('aQ', new THREE.InstancedBufferAttribute(new Float32Array(q), 4)); lg.instanceCount = o.length / 4;
  const lm = mat(`attribute vec4 aO,aQ;varying vec3 vN;varying vec2 vU;varying float vH,vD;uniform float uBoy;vec3 rot(vec3 v,vec4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
   void main(){float s=uBoy*(.7+.6*aO.w);vec3 w=.02*sin(uT*1.3+aO.xyz*.9+aO.w*9.);vec3 p=rot(position*s,aQ)+aO.xyz+w;vN=rot(vec3(-position.x*1.2,0.,1.),aQ);vU=position.xy;vH=aO.w;
   vec3 c=aO.xyz-vec3(0.,.9,0.);vD=clamp(length(c*vec3(.9,1.,.9))/5.2,0.,1.);vN=normalize(vN*.6+normalize(c)*.9*step(.12,uBoy));vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;}`,
   `varying vec3 vN;varying vec2 vU;varying float vH,vD;void main(){vec3 n=normalize(vN);float d=dot(n,uL);float ic=mix(.3,1.,vD*vD);vec3 c=mix(vec3(.05,.17,.025),vec3(.2,.36,.05),vH*.8);c=mix(c,vec3(.4,.55,.16),smoothstep(.03,.0,abs(vU.x))*.5);
   c=c*ic*(.42+1.25*max(0.,d))+vec3(.3,.45,.04)*max(0.,-d)*.35*ic;gl_FragColor=vec4(c,1.)*uFade;}`, { side: THREE.DoubleSide, dw: true, u: { uBoy: .085 } });
  const y = new THREE.Mesh(lg, lm); y.frustumCulled = false; g.add(y);
  return c => { lm.uniforms.uBoy.value = lerp(.085, .24, ss(-.7, .7, c.S)); };
} });

/* Arazi: 1 metreden 300 km'ye logaritmik halkalar, yer eğriliğiyle birlikte */
const YER_R = 6.371e6;
const arazi = (() => {
  const h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
  const ham = (x, z) => {
    const d = Math.hypot(x, z); let y = 0;
    for (let w = 90, k = 0; w < 9e4; w *= 2.1, k++) { const a = w * .11 * Math.min(1, Math.pow(6000 / w, .55)), s = ss(w * .12, w * .9, d); if (s > 0) { let n = vn(x / w + k * 7.3, z / w + k * 3.1); if (w > 1500) n = Math.pow(1 - Math.abs(2 * n - 1), 1.6); y += a * s * (n - (w > 1500 ? .3 : .42)); } }
    const kiyi = z * .8 - x * .9 - 9000 - 5000 * (vn(x / 9000 + 3, z / 9000) - .5) - 26000 * (vn(x / 4e4, z / 4e4 + 5) - .5); // güneybatıda deniz
    y += 130 * ss(200, 6000, d); return y - 900 * ss(-6000, 9000, kiyi) + 60 * ss(0, -3e4, kiyi);
  };
  const h0 = ham(0, 0); return (x, z) => ham(x, z) - h0 * (1 - ss(300, 3000, Math.hypot(x, z))); // ağacın dibi sıfır kotu
})();
katman({ id: 'arazi', node: 'agac', unit: 1, in: [-1.4, -.4], out: [5.55, 6.15], sira: -6, kur(g) {
  const R = 170, A = 200, p = [], ix = [], hh = [], nn = [];
  for (let i = 0; i <= R; i++) { const d = i === 0 ? 0 : .6 * Math.pow(5.5e5, i / R); for (let j = 0; j < A; j++) { const a = j / A * 6.28319, x = d * Math.cos(a), z = d * Math.sin(a), e = Math.max(.4, d * .03), H = arazi(x, z); hh.push(H); p.push(x, Math.max(H, 0) - ORTA - d * d / (2 * YER_R), z);
      const nx = arazi(x - e, z) - arazi(x + e, z), nz = arazi(x, z - e) - arazi(x, z + e), L = Math.hypot(nx, 2 * e, nz); nn.push(nx / L, 2 * e / L, nz / L);
      if (i < R) { const b = (j + 1) % A, k = i * A; ix.push(k + j, k + b, k + A + j, k + b, k + A + b, k + A + j); } } }
  const m = mat(`attribute float aH;varying vec3 vP,vN;varying float vH,vM;void main(){vP=position;vN=normal;vH=aH;vec4 mv=modelViewMatrix*vec4(position,1.);vM=length(mv.xyz)/uScale;gl_Position=projectionMatrix*mv;}`,
  `varying vec3 vP,vN;varying float vH,vM;uniform vec3 uUfuk;uniform float uSis;float lo(float w,float px){return 1.-smoothstep(.15,.6,px/w);}
   void main(){vec2 q=vP.xz;float px=max(length(dFdx(vP)),length(dFdy(vP)));float r=length(q);
   float cim=vn2(q*7.)*lo(.14,px)+(1.-lo(.14,px))*.5,ot=vn2(q*31.)*lo(.03,px)+(1.-lo(.03,px))*.5;
   float or=fbm2(q/900.+3.),or2=fbm2(q/140.+8.);float orman=smoothstep(.42,.56,or*.7+or2*.3)*smoothstep(12.,60.,r);orman=max(orman,smoothstep(9e3,3e4,r)*.6*smoothstep(.4,.6,fbm2(q/2.2e4)));
   vec3 c=mix(vec3(.13,.21,.045),vec3(.24,.3,.075),fbm2(q/23.+1.));c*=.6+.5*cim+.35*ot;c=mix(c,vec3(.42,.38,.16),smoothstep(.5,.75,fbm2(q/410.))*.55*(1.-orman)*smoothstep(80.,400.,r));
   float ta=vor(q/11.).x*lo(11.,px)+(1.-lo(11.,px))*.45;c=mix(c,vec3(.045,.105,.03)*(1.7-1.5*ta),orman);
   float kaya=smoothstep(.12,.3,1.-vN.y+.0*vH);c=mix(c,vec3(.25,.22,.19),kaya*.8*smoothstep(250.,900.,vH));c=mix(c,vec3(.75,.78,.82),smoothstep(1500.,2100.,vH+300.*fbm2(q/700.)));
   float kum=smoothstep(26.,4.,vH)*smoothstep(500.,3000.,r);c=mix(c,vec3(.5,.43,.28),kum);
   vec3 n=normalize(vN);float d=max(0.,dot(n,uL));c*=.42+1.15*d;
   float su=smoothstep(3.,-3.,vH)*smoothstep(300.,1200.,r);vec3 v=normalize(cameraPosition-vec3(0));vec3 sn=normalize(vec3((fbm2(q/160.+uT*.05)-.5)*.12,1.,(fbm2(q/160.+9.-uT*.05)-.5)*.12));
   vec3 sc=mix(vec3(.02,.12,.15),vec3(.008,.05,.11),smoothstep(-20.,-500.,vH));sc+=vec3(1.,.93,.8)*pow(max(0.,dot(sn,normalize(uL+v))),90.)*.9;c=mix(c,sc,su);
   c*=1.-.32*smoothstep(3.6,1.2,r)*(1.-smoothstep(.0,40.,px));
   float s=(1.-exp(-vM/uSis));c=mix(c,uUfuk,s*.93);float al=uFade*smoothstep(3.25e5,1.9e5,r);gl_FragColor=vec4(c*al,al);}`,
   { dw: true, side: THREE.DoubleSide, u: { uUfuk: new THREE.Vector3(), uSis: 2e4 } });
  const t = new THREE.Mesh(geo({ position: [new Float32Array(p), 3], normal: [new Float32Array(nn), 3], aH: [new Float32Array(hh), 1] }, ix), m); t.frustumCulled = false; g.add(t);
  // Çevredeki orman: her ağaç birkaç yaprak kümesi
  const r = rng(80), L = []; const K = MOBIL ? 1500 : 4200;
  for (let i = 0; i < K; i++) { const d = 26 + 900 * Math.sqrt(r()), a = r() * 6.283, x = d * Math.cos(a), z = d * Math.sin(a); if (z > 0 && d < 75 && Math.abs(x) < 26) continue; const H = arazi(x, z); if (H < 5 && d > 1500) continue; const s = .7 + .6 * r(), y = H - ORTA - .3, k = r();
    for (let j = 0; j < 5; j++) { const e = dirRand(r); const w = .75 + .4 * r(); L.push([x + e[0] * 2.3 * s, y + (5.4 + e[1] * 2.4) * s, z + e[2] * 2.3 * s, (2.1 + r()) * s, (.36 + .12 * k) * w, (.52 + .06 * k) * w, .2 * w]); } L.push([x, y + 1.6 * s, z, .5 * s, .4, .32, .25]); }
  const or = balls(L, { glow: .1, depth: 0, yap: 1 }); g.add(or);
  // Bulut örtüsü
  const bp = [], bi = []; const BR = 60, BA = 96; for (let i = 0; i <= BR; i++) { const d = i ? 200 * Math.pow(1500, i / BR) : 0; for (let j = 0; j < BA; j++) { const a = j / BA * 6.28319; bp.push(d * Math.cos(a), 3200 - d * d / (2 * YER_R), d * Math.sin(a)); if (i < BR) { const b = (j + 1) % BA, k = i * BA; bi.push(k + j, k + b, k + BA + j, k + b, k + BA + b, k + BA + j); } } }
  const bm = mat(`varying vec3 vP;varying float vM;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vM=-mv.z;gl_Position=projectionMatrix*mv;}`,
   `varying vec3 vP;varying float vM;uniform vec3 uUfuk;void main(){vec2 q=vP.xz/9000.+uT*.004;float r=length(vP.xz);float n=fbm2(q+.7*fbm2(q*2.1))+.25*(fbm2(q*7.)-.5);float c=smoothstep(.5,.74,n);float g=smoothstep(.5,.8,n);
    float al=c*.92*uFade*smoothstep(3e5,1.4e5,r)*smoothstep(.03,.5,vM);vec3 k=mix(vec3(.95,.97,1.),vec3(.62,.7,.8),g*(cameraPosition.y<0.?1.:.35));k=mix(k,uUfuk,smoothstep(1e4,2e5,r)*.5);gl_FragColor=vec4(k*al,al);}`, { side: THREE.DoubleSide, u: { uUfuk: new THREE.Vector3() } });
  const b = new THREE.Mesh(geo({ position: [new Float32Array(bp), 3] }, bi), bm); b.frustumCulled = false; b.renderOrder = 1; g.add(b);
  return c => { m.uniforms.uUfuk.value.setFromColor(c.ufuk); bm.uniforms.uUfuk.value.setFromColor(c.ufuk); m.uniforms.uSis.value = lerp(2.4e4, 9e5, ss(3.2, 5.2, c.S)); or.visible = c.S < 3.5; or.material.uniforms.uFade.value *= 1 - ss(2.95, 3.4, c.S); };
} });

/* Dünya: 45K 8D noktası yukarı bakar, kuzey ekranda yukarıdadır */
const YER_KONUM = [45 * Math.PI / 180, 8 * Math.PI / 180];
dugum('yer', [0, -ORTA - YER_R, 0], [6.2, 7.2]);
katman({ id: 'yer', node: 'yer', unit: YER_R, in: [5, 5.6], out: [9.9, 10.4], sira: -7, kur(g) {
  const [f, l] = YER_KONUM, N = new THREE.Vector3(Math.cos(f) * Math.cos(l), Math.sin(f), -Math.cos(f) * Math.sin(l)), K = new THREE.Vector3(0, 1, 0).addScaledVector(N, -Math.sin(f)).normalize(), D = K.clone().cross(N).normalize();
  // yerel (doğu, yukarı, güney) -> dünya (x, y, z)
  const B = new THREE.Matrix4().makeBasis(D, N, K.clone().negate()).transpose();
  const tex = karaDokusu();
  const VS = `varying vec3 vO,vW,vV;void main(){vO=position;vW=normalize(mat3(modelMatrix)*position);vec4 w=modelMatrix*vec4(position,1.);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const yer = new THREE.Mesh(new THREE.SphereGeometry(.9995, 192, 128), mat(VS, `varying vec3 vO,vW,vV;uniform sampler2D uK;uniform float uBul;
   float ar(float a,float b,float x){return smoothstep(a-5.,a+5.,x)*(1.-smoothstep(b-5.,b+5.,x));}
   float kara(vec3 p){vec2 u=vec2(atan(-p.z,p.x)/6.2831853+.5,asin(clamp(p.y,-1.,1.))/3.14159265+.5);return textureLod(uK,u,0.).r;}
   float bulut(vec3 p){vec3 q=p*3.;q+=.9*vec3(fbm(q+uT*.012),fbm(q+4.),fbm(q+8.));float e=.55+.45*cos(asin(clamp(p.y,-1.,1.))*6.);float b=fbm(q*1.6+2.)*.75+fbm(q*6.+5.)*.3;return smoothstep(.5,.76,b+.13*e-.05);}
   void main(){vec3 p=normalize(vO);vec3 w=vec3(fbm(p*22.),fbm(p*22.+5.),fbm(p*22.+11.))-.48;float k=kara(normalize(p+w*.028));float L=smoothstep(.44,.54,k);
   float la=abs(p.y),en=asin(p.y)*57.3,bo=atan(-p.z,p.x)*57.3;float n=fbm(p*9.),n2=fbm(p*40.);float bk=bo+(n-.48)*34.;
   float col1=exp(-pow((en-mix(22.,40.,smoothstep(48.,72.,bo)))/(9.),2.))*ar(-22.,112.,bk);
   float col2=exp(-pow((en+25.)/6.,2.))*(ar(114.,146.,bk)+.75*ar(11.,25.,bk)+.6*ar(-75.,-65.,bk))+exp(-pow((en-33.)/7.,2.))*ar(-119.,-101.,bk)*.8;
   float muson=exp(-pow((bo-80.)/9.,2.)-pow((en-22.)/9.,2.));float cl=clamp((col1*(1.-muson)+col2)*1.25+(n-.5)*.5,0.,1.);
   vec3 yes=mix(vec3(.022,.07,.018),vec3(.1,.13,.04),smoothstep(.35,.65,n)*smoothstep(.05,.5,la));yes=mix(yes,vec3(.13,.15,.08),smoothstep(.72,.9,la));
   vec3 c=mix(yes,vec3(.42,.28,.14)*(.8+.5*n2),smoothstep(.25,.75,cl));c*=.75+.55*n2;
   float buz=max(smoothstep(.93,.965,la+(n-.5)*.09),step(p.y,-.86)*L);float gr=smoothstep(-64.,-56.,bo)*(1.-smoothstep(-24.,-16.,bo))*smoothstep(60.,64.,en);buz=max(buz,gr*L);
   vec3 su=mix(vec3(.008,.035,.095),vec3(.02,.13,.2),smoothstep(.12,.44,k));c=mix(su,c,L);c=mix(c,vec3(.82,.88,.93),buz);
   vec3 W=normalize(vW),V=normalize(vV);float d=dot(W,uL),gun=smoothstep(-.12,.22,d);
   float bl=bulut(p)*uBul;float go=bulut(normalize(p+.012*(transpose(mat3(1.))*W)))*.0;
   vec3 o=c*(max(0.,d)*1.35+.02);o+=(1.-L)*(1.-buz)*vec3(1.,.86,.66)*pow(max(0.,dot(W,normalize(uL+V))),70.)*.75*(1.-bl);
   o=mix(o,vec3(1.05,1.08,1.12)*(max(0.,d)*1.25+.025),bl*.93);
   float se=smoothstep(.62,.8,fbm(p*34.+3.))*smoothstep(.35,.62,fbm(p*6.+9.))*L*(1.-buz)*(1.-cl)*smoothstep(.2,.75,vn(p*260.));o+=vec3(1.,.62,.25)*se*(1.-gun)*1.1*(1.-bl*.8);
   float fr=pow(1.-max(0.,dot(W,V)),3.);o=mix(o,vec3(.28,.55,1.)*(gun*1.1),fr*.6*gun+.035*gun);gl_FragColor=vec4(o,1.)*uFade;}`, { dw: true, u: { uK: tex, uBul: 1 } }));
  yer.matrixAutoUpdate = false; yer.matrix.copy(B); g.add(yer);
  const hava = new THREE.Mesh(new THREE.SphereGeometry(1.035, 128, 80), mat(VS, `varying vec3 vO,vW,vV;void main(){vec3 W=normalize(vW),V=normalize(vV);float e=dot(-W,V);float a=pow(clamp(e*3.7,0.,1.),2.4);float g=smoothstep(-.3,.35,dot(W,uL));gl_FragColor=vec4(vec3(.2,.5,1.)*a*(.04+1.05*g)*uFade,0.);}`, { side: THREE.BackSide }));
  g.add(hava);
  g.add(glowPoints([[0, 0, 0, 1, .35, .6, 1]], { taban: 1, min: 5, max: 6, core: 2, gain: 1.6 }));
  return c => { yer.material.uniforms.uBul.value = 1; };
} });
const AY = 3.844e8, ayAci = t => .9 + t * .03;
katman({ id: 'ay', node: 'yer', unit: AY, in: [7.9, 8.6], out: [10, 10.6], sira: -8, kur(g) {
  const i = new THREE.Group(); i.rotation.set(.12, 0, -.16); g.add(i);
  const L = []; for (let k = 0; k <= 256; k++) { const a = k / 256 * 6.28319; L.push(Math.cos(a), 0, Math.sin(a)); }
  const o = new THREE.Line(geo({ position: [new Float32Array(L), 3] }), mat(`varying float vA;void main(){vA=atan(position.z,position.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `varying float vA;uniform float uA;void main(){float f=fract((vA-uA)/6.2831853);gl_FragColor=vec4(vec3(.7,.8,1.)*(.12+.75*pow(f,3.))*uFade,0.);}`, { u: { uA: 0 } })); i.add(o);
  const ay = new THREE.Mesh(new THREE.SphereGeometry(1.7374e6 / AY, 48, 32), mat(`varying vec3 vO,vW;void main(){vO=normalize(position);vW=normalize(mat3(modelMatrix)*position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    `varying vec3 vO,vW;void main(){float n=fbm(vO*2.4+1.);vec3 v=vor(vO.xy*7.+vO.z*3.);vec3 c=mix(vec3(.2),vec3(.5,.49,.46),smoothstep(.35,.55,n))*(.85+.3*smoothstep(.1,.35,v.x));gl_FragColor=vec4(c*(max(0.,dot(normalize(vW),uL))*1.7+.02),1.)*uFade;}`, { dw: true })); i.add(ay);
  const n = glowPoints([[0, 0, 0, .003, .8, .8, .78]], { taban: 1, min: 4, max: 7, gain: 1.4 }); i.add(n);
  const v = new THREE.Vector3();
  return c => { const a = ayAci(c.t); ay.position.set(Math.cos(a), 0, Math.sin(a)); n.position.copy(ay.position); o.material.uniforms.uA.value = a; ay.updateWorldMatrix(true, false); ay.getWorldPosition(v); c.isaret('ay', v); };
} });

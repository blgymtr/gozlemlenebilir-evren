// Ortak yardımcılar: rastgelelik, GLSL gürültüsü, malzeme fabrikası, kıta haritası.
const AU = 1.495978707e11, LY = 9.4607e15;
const MOBIL = matchMedia("(pointer:coarse)").matches && Math.min(screen.width, screen.height) < 900;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

function rng(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gauss(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2831853 * r()); }
function dirRand(r) {
  const z = 2 * r() - 1, a = 6.2831853 * r(), s = Math.sqrt(1 - z * z);
  return [s * Math.cos(a), z, s * Math.sin(a)];
}

// Bütün malzemelerin paylaştığı değerler
const G = {
  uT: { value: 0 }, uPx: { value: 1000 }, uL: { value: new THREE.Vector3(0.55, 0.5, 0.67).normalize() },
  uDpr: { value: 1 }
};

const NOISE = `
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn2(p);p=mat2(.8,.6,-.6,.8)*p*2.03+7.1;a*=.5;}return s;}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=h22(i+g);vec2 r=g+o*.8+.1-f;float d=length(r);
 if(d<a){b=a;a=d;id=h2(i+g+3.7);}else if(d<b)b=d;}return vec3(a,b,id);}
`;
const HEAD = `precision highp float;
uniform float uT,uPx,uFade,uScale,uDpr;uniform vec3 uL;
` + NOISE;

function mat(vs, fs, o = {}) {
  const u = { uT: G.uT, uPx: G.uPx, uL: G.uL, uDpr: G.uDpr, uFade: { value: 1 }, uScale: { value: 1 } };
  for (const k in (o.u || {})) u[k] = { value: o.u[k] };
  const m = new THREE.ShaderMaterial({
    uniforms: u, vertexShader: HEAD + vs, fragmentShader: HEAD + fs, transparent: true,
    side: o.side ?? THREE.FrontSide, depthWrite: o.dw ?? false, depthTest: o.dt ?? true
  });
  // Bütün gölgelendiriciler önçarpımlı çıktı verir: alfa 0 = ışık ekle, alfa 1 = ört.
  m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation;
  m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
  return m;
}
function geo(attrs, index) {
  const g = new THREE.BufferGeometry();
  for (const k in attrs) g.setAttribute(k, new THREE.BufferAttribute(attrs[k][0], attrs[k][1]));
  if (index) g.setIndex(index);
  return g;
}

// Işıyan noktalar. aS: katman birimindeki yarıçap, uMin: en küçük piksel.
function glowMat(o = {}) {
  return mat(`attribute float aS;attribute vec3 aC;attribute float aP;varying vec3 vC;varying float vA;uniform float uMin,uMax,uBlink,uTaban;
   void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float s=2.*aS*uScale*uPx/max(1e-4,-mv.z);float m=uMin*uDpr;
   float b=1.;if(uBlink>0.){float q=fract(uT*uBlink+aP);b=smoothstep(0.,.12,q)*(1.-smoothstep(.2,1.,q))*1.8;}
   if(uBlink<0.)b=.7+.3*sin(uT*(1.+aP*3.)+aP*40.);
   vA=b*min(1.,max(uTaban,s*s/(m*m)))*smoothstep(.03,.25,-mv.z);s=clamp(s,m,uMax*uDpr);
   vC=pow(aC,vec3(1.7));gl_PointSize=s;gl_Position=projectionMatrix*mv;if(-mv.z<.02)gl_Position=vec4(9.,9.,9.,1.);}`,
   `varying vec3 vC;varying float vA;uniform float uCore,uGain;
   void main(){vec2 c=gl_PointCoord*2.-1.;float r=dot(c,c);if(r>1.)discard;float e=exp(-r*uCore)*(1.-r);
   gl_FragColor=vec4((vC+vec3(.5)*exp(-r*uCore*5.))*e*vA*uFade*uGain,0.);}`,
   { u: { uMin: o.min ?? 1.5, uMax: o.max ?? 160, uBlink: o.blink ?? 0, uTaban: o.taban ?? .12, uCore: o.core ?? 4, uGain: o.gain ?? 1 } });
}
function glowPoints(list, o) { // list: [x,y,z,boyut,r,g,b,faz]
  const n = list.length, p = new Float32Array(n * 3), s = new Float32Array(n), c = new Float32Array(n * 3), f = new Float32Array(n);
  list.forEach((a, i) => { p.set([a[0], a[1], a[2]], i * 3); s[i] = a[3]; c.set([a[4], a[5], a[6]], i * 3); f[i] = a[7] ?? (i * .618) % 1; });
  const m = new THREE.Points(geo({ position: [p, 3], aS: [s, 1], aC: [c, 3], aP: [f, 1] }), glowMat(o));
  m.frustumCulled = false; return m;
}

// Nokta olarak çizilen, derinliği doğru küreler
function ballMat(o = {}) {
  return mat(`attribute float aS;attribute vec3 aC;varying vec3 vC;varying float vZ,vR,vN;varying vec4 vP;
   void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float R=aS*uScale;float s=2.*R*uPx/max(1e-4,-mv.z);
   vC=pow(aC,vec3(2.1));vZ=mv.z;vR=R;vN=smoothstep(R*1.02,R*1.6+.05,-mv.z);vP=vec4(projectionMatrix[2][2],projectionMatrix[3][2],0.,0.);
   gl_PointSize=clamp(s,1.,1000.);gl_Position=projectionMatrix*mv;if(-mv.z<R*1.02||s>1000.)gl_Position=vec4(9.,9.,9.,1.);}`,
   `varying vec3 vC;varying float vZ,vR,vN;varying vec4 vP;uniform float uGlow,uDepth,uGrain,uYap;
   void main(){vec2 c=gl_PointCoord*2.-1.;c.y=-c.y;float r=dot(c,c);if(r>1.)discard;vec3 n=vec3(c,sqrt(1.-r));float yp=0.;
   if(uYap>.5){yp=vn(vec3(c*5.,vC.g*400.));float y2=vn(vec3(c*13.,vC.g*300.));if(r>.5+.35*yp+.3*y2)discard;n=normalize(n+.9*(vec3(yp,y2,.5)-.5));}
   vec3 l=normalize((viewMatrix*vec4(uL,0.)).xyz+vec3(0.,.15,.35));float d=dot(n,l)*.5+.5;d*=d;
   float f=pow(1.-n.z,2.5);vec3 col=vC;if(uGrain>0.)col*=.75+.5*vn(n*3.+vC*9.+uT*uGrain);
   col=col*(.12+1.05*d)+vC*f*uGlow+vec3(.35)*(1.-uYap)*pow(max(0.,dot(reflect(-l,n),vec3(0,0,1))),24.);if(uYap>.5)col*=.55+.9*yp;
   col*=mix(1.,exp((vZ+1.2)*.9),uDepth);
   float z=vZ+n.z*vR;gl_FragDepth=clamp(.5-.5*(vP.x*z+vP.y)/z,0.,1.);
   float a=uFade*vN*mix(smoothstep(1.,.9,r),1.,uYap);if(a<.01)discard;gl_FragColor=vec4(col*a,a);}`,
   { dw: true, u: { uGlow: o.glow ?? .5, uDepth: o.depth ?? .6, uGrain: o.grain ?? 0, uYap: o.yap ?? 0 } });
}
function balls(list, o) { // [x,y,z,yarıçap,r,g,b]
  const n = list.length, p = new Float32Array(n * 3), s = new Float32Array(n), c = new Float32Array(n * 3);
  list.forEach((a, i) => { p.set([a[0], a[1], a[2]], i * 3); s[i] = a[3]; c.set([a[4], a[5], a[6]], i * 3); });
  const m = new THREE.Points(geo({ position: [p, 3], aS: [s, 1], aC: [c, 3] }), ballMat(o));
  m.frustumCulled = false; return m;
}

// Kenarı parlayan saydam zar
function shell(r, col, o = {}) {
  const m = new THREE.Mesh(o.geo || new THREE.SphereGeometry(r, 64, 40), mat(
    `varying vec3 vN,vV,vO;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vO=position;gl_Position=projectionMatrix*mv;}`,
    `varying vec3 vN,vV,vO;uniform vec3 uC;uniform float uPow,uBase,uWob,uAlpha;
    void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),uPow);float w=1.+uWob*(vn(normalize(vO)*4.+uT*.4)-.5)*2.;
    float a=(uBase+f)*w*uFade;gl_FragColor=vec4(uC*a,a*uAlpha);}`,
    { side: THREE.DoubleSide, u: { uC: new THREE.Vector3(...col.map(x => x ** 2)), uPow: o.pow ?? 2.5, uBase: o.base ?? .05, uWob: o.wob ?? .3, uAlpha: o.alpha ?? .2 } }));
  m.frustumCulled = false; return m;
}

// Kaba kıta çokgenleri (boylam, enlem). Kıyı ayrıntısını gölgelendirici gürültüyle bozar.
const KARA = [
 [-17,15,-16,21,-13,27,-9,31,-6,35.5,-1,35.3,5,36.8,10,37.2,11,34,15,32.4,20,31,22,32.8,29,31,32.3,31.2,34,28,35.5,24,37.3,20,39.5,15.5,43,11.8,51,11.8,49,6.5,45,1.8,41,-2,39,-6,40.6,-11,40.5,-15.5,35.5,-20,35.4,-24,32.7,-27.5,30,-31.5,26,-34,20,-34.8,18,-33,16,-28,14.2,-22,12,-17,13.5,-12,12,-6,9,-1,9.5,3.8,6,4.3,1,6,-5,5,-9,5,-13,8.8,-15.5,11.5],
 [-9,37,-9,43,-2,43.5,-1.2,46,-4.5,48.3,-1.5,49.5,2,51,5,53.3,8.3,54,8,57,10.5,57.5,10.8,54.5,14,54,19,54.5,21.3,56,24,59,30,60,23,60.2,21.5,63,25,65.3,20,64,17,61,18.7,60,16.5,56.5,13,55.5,11,59,5.5,59,5,62,12,66,18,69.5,26,71,33,69.3,41,67,38,64.5,44,66,46,68,54,68.5,60,69,68,68.5,69,73,76,72.5,82,74,98,76,105,77.6,113,74,130,71.5,140,72.7,160,70,172,70,180,69,180,65,177,62.5,170,60,163,58,162,55,157,51,156,57,163,62,156,61.5,150,59.5,142,59,136,54.5,141,52,139,47,132,43,128,40,129.4,36,126.5,34.5,125,38,121.5,40.5,118,39,122,37,119.5,35,122,31,119,26,114,22.3,108,21.5,106,18.5,109,13,107,10.5,105,9,102,12.5,100,13.3,99.5,9,103.3,4,103.6,1.4,101,3,98.3,8,97.5,16.5,94.5,16,91.5,22.5,87,21.5,82,16.5,80,13,79.5,10.3,77.5,8,74.5,14,72.7,20,70,21,67,24.8,61,25.2,57,27,51.5,28,48.5,30.3,50,26.5,51.5,24.5,56,26,59.5,22.5,55.5,17.5,45,12.8,42.8,14.5,39,21.5,35,28,34.5,31.5,36,36.5,30.5,36.5,27.5,37.2,26.5,40.3,31,41.3,36,41.5,41.5,41.6,38,44.7,39,47,35,46.2,33.5,44.5,30.5,46.4,28,43.5,27,41,23.5,40.5,24,38,22.5,36.6,19.5,41,13.5,45.6,12.4,44.3,18.4,40.2,16,38,12.3,41.8,8.8,44.3,3.5,43.2,3,41.8,-.3,39,-2,36.8,-5.6,36.1],
 [-168,66,-162,70,-156,71.3,-140,69.7,-128,70,-115,68.5,-108,68,-95,68,-94,71.5,-88,69,-82,69.5,-82,66.5,-87,64.5,-94,61,-94.5,58.8,-88,56.5,-82.3,55,-82,52.7,-79.5,51.3,-78.8,54.5,-77,58,-78,62.3,-73,62,-69.5,59,-65,60,-62,57,-56,52.5,-60,50.2,-66.5,50,-65,48.5,-64.5,46.2,-61,45.7,-66,43.6,-70,43.7,-70.5,41.7,-74,40.5,-76,37,-75.8,35.3,-81,31.7,-80.2,26,-81.5,25.5,-82.8,29,-85,29.8,-90,29.5,-94,29.6,-97.3,27.5,-97.5,22,-95.5,18.7,-91,18.8,-90.3,21,-87,21.5,-88.2,16,-83.2,15,-83.7,11,-80,9.2,-77.3,8.6,-80,7.3,-85.5,10,-88,13,-94.5,16.2,-101,17.5,-105.5,20,-106,23,-109.5,26.5,-113,31.2,-114.7,31.5,-112,27.5,-109.8,23.2,-112,25,-115,28.5,-117,32.5,-120.5,34.5,-124.2,40.3,-124,46.5,-123,49,-128,51.5,-131,55.5,-136,58.7,-145,60.3,-151.5,59.5,-158,56.5,-164,54.7,-158,58.7,-162,59,-165.5,62,-161,64.5,-167.5,65.6],
 [-77.3,8.6,-72,12,-62,10.6,-57,6,-51,4,-50,0,-44,-2.6,-37,-4.8,-35,-8,-39,-13.5,-39.5,-19,-41.5,-22.5,-48,-26,-49,-29,-53.5,-34,-58,-34.2,-57,-37.5,-62,-39,-65,-42,-66,-46,-69,-51,-68.5,-54.5,-72,-53.5,-75.5,-48,-73.5,-40,-71.5,-31,-70.3,-19,-76,-14,-81,-6,-80,-2.5,-79,1.5,-77.3,4],
 [114,-22,122,-18,126,-14,130,-12,132.5,-11.5,136.8,-12.2,135.7,-15,140.5,-17.6,142.3,-11,145.3,-15,149,-20.5,153.2,-26,152.5,-32,150,-37.3,146.3,-39,143.5,-38.7,140,-37.7,138,-35.3,136,-34.8,131,-31.5,124,-33,118,-35,115.2,-34.2,115.5,-31],
 [-73,78,-60,82,-32,83.5,-20,81.5,-18,77,-22,72,-24,69,-33,67.5,-40,65,-43,60,-48,61,-53.5,67,-54,71,-58,75.5,-68,76],
 [-180,-78,-160,-77.5,-140,-74.7,-115,-74,-100,-72,-80,-73,-68,-68,-58,-63.3,-62,-70,-60,-75,-40,-78,-25,-74,-10,-70.5,20,-69.5,45,-67.5,70,-68.5,90,-66.5,120,-66.7,145,-67,168,-71.5,165,-78,180,-78,180,-90,-180,-90],
 [43.5,-25,44,-17,49.3,-12,50.3,-16,47,-25],[-5.5,50.2,1.3,51.2,0,53.5,-2,56,-2,57.6,-5,58.5,-6,56,-3,54,-4.5,52.5],[-10,52,-6,52.3,-6,55.2,-9.5,54.2],
 [-24,65.5,-20,66.2,-14,65,-19,63.4],[130.5,31.5,132,34,136,33.6,140,35.2,142,39.6,141,41.3,139.5,38.3,136.5,37,131,34.3],[140.3,41.5,145.3,43.3,141.8,45.4],[142,46,144.5,49,142.7,54.3,142,50],
 [172.7,-34.5,178.3,-37.7,175.3,-41.5,174,-39.3],[173,-40.7,174,-41.8,170.5,-45.9,166.7,-46],[95.4,5.6,103.5,-.8,106,-5.8,102,-4,98.5,1.5],[109,1.5,112,3,117,7,119,5,117.5,1,116,-4,111,-3.3],[105.3,-6.8,114.4,-7.8,114,-8.6,106.5,-7.4],
 [131,-.8,138,-1.7,146,-5.5,150.5,-10.5,143,-9,138,-8.3,133,-4],[119,.8,125,1.5,121,.3,123,-5,120,-5.5,119,-3],[120.3,18.3,122.2,18,124,12.7,120.7,13.9],[122,7,126.3,9,125.5,6],[80,9.7,81.8,7,80.3,6],[-85,21.9,-78,22.4,-74.3,20.2,-77.5,19.9],[-74.3,19.8,-68.5,18.6,-74.3,18.2],
 [-59.3,47.7,-55.7,51.5,-53,47],[-80,73.6,-68,70.5,-62,66.5,-67,62.8,-73,64.5,-74,68],[-117,73,-105,73,-102,69,-114,69.3],[-124,74.3,-116,73.3,-119,71.4,-125.5,72],[-90,76.5,-80,76,-81,74.6,-92,74.8],[-92,80,-78,83,-65,82.5,-78,77,-88,77],[-97,80,-90,78.3,-103,78],
 [11,79.5,25,80.3,18,77],[52,71,56,75.5,68,77,57,71],[120.2,23,121.6,25.2,121,22],[145,-41,148.2,-41,147,-43.5],[12.5,38,15.5,38.2,15,36.7],[8.3,41,9.7,41,9.5,39.1,8.4,39],[8.6,42.6,9.4,42.8,9.2,41.5],[23.6,35.4,26.2,35.2,24.7,34.9],[108.7,20,111,19.8,109.6,18.3],[95,81,105,79.3,98,78.2],[138,76,150,75.2,140,73.5]
];
const DENIZ = [[47,45,51,47,53,45,51,43.5,54,40.5,53.7,37,50,37.3,49.3,40.3,47.5,43],[-92,46.8,-85,48.7,-84.7,46.5,-88,46.8],[-87.8,42,-87.8,45,-85.2,46,-86.5,42],[-84.7,45.8,-80,45.5,-82,43.2,-83.8,44],[-83,41.6,-79,42.9,-79,42.5],[-79.7,43.4,-76.3,44.1,-77,43.3],[31.8,-.5,34,.4,33.5,-2.6,32,-2.5]];

function karaDokusu(w = 2048) {
  const c = document.createElement('canvas'); c.width = w; c.height = w / 2;
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, w / 2);
  const ciz = (p, f) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo((p[i] + 180) / 360 * w, (90 - p[i + 1]) / 180 * w / 2); x.closePath(); x.fill(); };
  KARA.forEach(p => ciz(p, '#fff')); DENIZ.forEach(p => ciz(p, '#000'));
  // Yumuşatılmış kopya, kıyıyı gürültüyle kaydırmaya yarayan bir uzaklık alanı gibi davranır.
  const d = document.createElement('canvas'); d.width = w / 2; d.height = w / 4;
  const y = d.getContext('2d'); y.imageSmoothingQuality = 'high';
  y.globalAlpha = 1; y.drawImage(c, 0, 0, w / 2, w / 4);
  for (let i = 1; i <= 3; i++) for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) { y.globalAlpha = .16; y.drawImage(c, a, b, w / 2, w / 4); }
  const t = new THREE.CanvasTexture(d); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t;
}

// 3B FFT (n = 2'nin kuvveti). re, im yerinde dönüştürülür.
function fft3(re, im, n) {
  const br = new Uint16Array(n), bits = Math.log2(n), a = new Float32Array(n), b = new Float32Array(n), co = [], si = [];
  for (let i = 0; i < n; i++) { let r = 0; for (let j = 0; j < bits; j++) r |= ((i >> j) & 1) << (bits - 1 - j); br[i] = r; co.push(Math.cos(6.283185307 * i / n)); si.push(Math.sin(6.283185307 * i / n)); }
  const line = (o, s) => {
    for (let i = 0; i < n; i++) { a[br[i]] = re[o + i * s]; b[br[i]] = im[o + i * s]; }
    for (let len = 2; len <= n; len <<= 1) { const h = len >> 1, st = n / len;
      for (let i = 0; i < n; i += len) for (let k = 0; k < h; k++) {
        const c = co[k * st], d = si[k * st], p = i + k, q = p + h, x = a[q] * c - b[q] * d, y = a[q] * d + b[q] * c;
        a[q] = a[p] - x; b[q] = b[p] - y; a[p] += x; b[p] += y; } }
    for (let i = 0; i < n; i++) { re[o + i * s] = a[i]; im[o + i * s] = b[i]; }
  };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) line((i * n + j) * n, 1);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) line(i * n * n + j, n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) line(i * n + j, n * n);
}

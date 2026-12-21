// Motor: ölçek (S = log10 görüş alanı, metre), kamera, ışıma, arayüz.
const S0 = -34.65, S1 = 27.06;
const ASAMA = [
  [-34.65, 'Kuantum köpüğü', 'Planck uzunluğu, 1,6 × 10⁻³⁵ metre. Uzay ve zamanın burada pürüzsüz olmaktan çıkıp köpürdüğü düşünülüyor. Kimse ölçemedi; gördüğün, bir kuramın resmi.'],
  [-27, 'Bilinmeyen bölge', 'Planck ölçeğiyle en güçlü hızlandırıcıların görebildiği en küçük mesafe arasında yaklaşık 15 basamak var. Orada ne olduğunu bilmiyoruz. Halkalar, belirip yok olan sanal çiftleri canlandırıyor.'],
  [-17.6, 'Kuark', 'Ne kadar yaklaşırsan yaklaş nokta kalır. Deneyler 10⁻¹⁹ metreye kadar bir iç yapı bulamadı.'],
  [-14.6, 'Proton', 'Üç kuark, gluon alanıyla bağlı. Aralarındaki çekim uzaklaştıkça zayıflamaz. Proton kütlesinin yaklaşık %99’u kuarkların kendisinden değil, bu alanın ve hareketin enerjisinden gelir.'],
  [-14.02, 'Karbon çekirdeği', 'Altı proton, altı nötron. Atomun kütlesinin %99,9’undan fazlası bu yumakta.'],
  [-12.3, 'Atomun boşluğu', 'Çekirdek bir bezelye olsaydı atom bir stadyum kadar olurdu. Arada yalnızca elektronun bulunma olasılığı var.'],
  [-9.42, 'Karbon atomu', 'Elektronun yörüngesi yok, olasılığı var. Her parıltı dalga fonksiyonundan çekilmiş bir ölçüm: içte 1s, çevrede 2s ve iki loblu 2p.'],
  [-8.35, 'DNA', 'Çift sarmal iki nanometre kalınlığında. Karbon atomumuz, omurgadaki şekerlerden birinin parçası.'],
  [-6.95, 'Kromatin', 'DNA, histon proteinlerinin çevresine dolanır. Uzun iplik, birkaç mikrometrelik çekirdeğe böyle sığar.'],
  [-5.2, 'Hücre çekirdeği', 'Her renk ayrı bir kromozom. Birbirine karışmaz, her biri kendi bölgesinde durur.'],
  [-4.22, 'Yaprak hücresi', 'Yeşil diskler kloroplast: ışığı şekere çevirirler. Karbon atomumuz da buraya havadaki karbondioksitten geldi.'],
  [-2.9, 'Yaprak dokusu', 'Hücreler yan yana dizilir, damarlar su getirip şeker götürür.'],
  [-.92, 'Yaprak', 'Sekiz buçuk santimetre. Buraya kadar gördüğün her şey bu yüzeyin görünmez bir noktasındaydı.'],
  [1.26, 'Ağaç', 'İnsan ölçeğindesin. Kuantum köpüğünden 36 basamak yukarıda, evrenin kenarından 26 basamak aşağıdasın.'],
  [2.9, 'Orman', 'Az önceki yaprak, bu görüntüde milyonlarcasından biri.'],
  [4.7, 'Kıyı', 'Havanın dörtte üçü ilk 11 kilometrede. Atmosfer buradan ince bir örtü gibi görünür.'],
  [7.24, 'Dünya', 'Çapı 12.742 kilometre. Bildiğimiz bütün yaşam bu kürenin yüzeyinde.'],
  [8.98, 'Ay’ın yörüngesi', '384.400 kilometre. İnsanın gittiği en uzak yer burası. Boyutlar ve uzaklık gerçek oranda.'],
  [11.75, 'İç gezegenler', 'Güneş ışığı Dünya’ya yaklaşık 8 dakikada varır. Gezegenler bugünün tarihindeki yerlerinden yola çıkar.'],
  [13.05, 'Güneş Sistemi', 'Neptün’ün yörüngesi 9 milyar kilometre genişliğinde. Gezegenler görünsün diye büyütüldü; gerçek boylarında bir pikselden küçük kalırlardı.'],
  [16.35, 'Oort bulutu', 'Güneş’e bağlı trilyonlarca buzlu cismin oluşturduğu düşünülen kabuk. Doğrudan görülmedi, uzun dönemli kuyrukluyıldızlardan çıkarılıyor.'],
  [17.4, 'Komşu yıldızlar', 'Adı yazan yıldızların yönü ve uzaklığı gerçek. En yakını, Alfa Centauri sistemi, 4 ışık yılı ötede.'],
  [19.4, 'Orion kolu', 'Güneş, Samanyolu’nun küçük bir kolunda sıradan bir yıldız.'],
  [21.05, 'Samanyolu', '100 milyardan fazla yıldız. Merkeze 26 bin ışık yılı uzaktayız.'],
  [22.52, 'Yerel Grup', 'Andromeda 2,5 milyon ışık yılı ötede. Ondan bu gece gelen ışık, insan türü ortaya çıkmadan önce yola çıktı.'],
  [24.75, 'Gökada kümeleri', 'Artık her leke bir gökada. Kütleçekimi onları kümelere ve ipliklere topluyor.'],
  [25.85, 'Kozmik ağ', 'İplikler, düğümler ve dev boşluklar. Bu ağ, rastgele kuantum tohumlarından Zel’dovich yaklaşımıyla bu sayfada hesaplandı.'],
  [27.06, 'Gözlemlenebilir evren', 'Çapı 93 milyar ışık yılı. Kenara baktıkça geçmişi görürsün; en dıştaki ışık yaklaşık 13,8 milyar yıllık. Üstündeki lekeler, ilk anlardaki kuantum dalgalanmalarının büyümüş hâli. Yolculuk başladığı yere döndü.']
];
const BOLUM = [['Kuantum', 0], ['Atom', 6], ['Yaşam', 10], ['Dünya', 16], ['Yıldızlar', 21], ['Gökadalar', 23], ['Evren', 27]];
// S, ufuk rengi, tepe rengi (ekranda görünen değerler)
const FON = [[-35, '1c0507', '340c0c'], [-31, '12060a', '260a10'], [-26, '070813', '0d1226'], [-18, '050a18', '0a1a38'], [-16.4, '08090f', '0f1220'], [-14.8, '120709', '220b0d'], [-13, '05070f', '080d1c'], [-9.8, '021319', '06303a'], [-8.4, '04222b', '0a4350'], [-6.6, '08282b', '0f4244'], [-5.2, '1c1712', '33261b'], [-4.3, '0c2f14', '25601f'], [-2.6, '24531a', '4f8a2c'], [-1, '7fae5c', '6fa9cf'], [.6, 'd3e2e4', '3c84c6'], [3.2, 'cfdfe8', '2f74b8'], [5, 'a4c4de', '1b4c92'], [6, '3e6ea8', '0a1c3f'], [6.8, '060d1c', '01030a'], [17, '020308', '03050c'], [21, '030309', '060610'], [24.5, '05050c', '090812'], [26, '070509', '0c0810'], [27.2, '050306', '080508']]
  .map(f => [f[0], ...[f[1], f[2]].map(h => new THREE.Color().setHex(parseInt(h, 16), THREE.SRGBColorSpace))]);
const EGIM = [[-35, .25], [-12, .25], [-9, .3], [-6, .3], [-4.4, .35], [-1.2, .28], [.2, .16], [1.3, .12], [2.6, .3], [4.2, .5], [5.4, .62], [6.4, .86], [7.1, .74], [8.9, .6], [11.5, .75], [13.3, .72], [16, .35], [18.5, .4], [21, .72], [22.8, .45], [25, .25], [28, .2]];
const ara = (T, s) => { let i = 0; while (i < T.length - 2 && s > T[i + 1][0]) i++; const t = clamp((s - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1); return [T[i], T[i + 1], t]; };

const $ = i => document.getElementById(i), sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
const kanvas = $('sahne');
const rd = new THREE.WebGLRenderer({ canvas: kanvas, antialias: false, powerPreference: 'high-performance', alpha: false });
rd.autoClear = false; rd.outputColorSpace = THREE.LinearSRGBColorSpace;
const sahne = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .012, 3e4);
sahne.matrixAutoUpdate = false;

/* Son işlem: HDR hedef, kademeli ışıma, ton eşleme */
const FSV = `varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const tam = (fs, u) => new THREE.ShaderMaterial({ vertexShader: FSV, fragmentShader: 'precision highp float;varying vec2 vU;' + fs, uniforms: u, depthTest: false, depthWrite: false });
const fsS = new THREE.Scene(), fsC = new THREE.Camera(), fsM = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); fsM.frustumCulled = false; fsS.add(fsM);
const gec = (m, hedef) => { fsM.material = m; rd.setRenderTarget(hedef); rd.render(fsS, fsC); };
const fonM = tam(`uniform vec3 uA,uB,uR,uUp,uF;uniform vec2 uTan;uniform float uYer;void main(){vec2 p=vU*2.-1.;vec3 d=normalize(uF+uR*p.x*uTan.x+uUp*p.y*uTan.y);
  float s=mix(smoothstep(-1.1,1.1,p.y*.9+p.x*.25),pow(clamp(d.y*1.5,0.,1.),.62),uYer);gl_FragColor=vec4(mix(uA,uB,s),1.);}`,
  { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uR: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3() }, uF: { value: new THREE.Vector3() }, uTan: { value: new THREE.Vector2() }, uYer: { value: 0 } });
const indM = tam(`uniform sampler2D uX;uniform vec2 uP;uniform float uI;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(i%2==0?-1.:1.,i<2?-1.:1.);vec3 s=min(texture2D(uX,vU+o*uP).rgb,vec3(24.));c+=uI>.5?s/(1.+max(s.r,max(s.g,s.b))*.12):s;}gl_FragColor=vec4(c*.25,1.);}`, { uX: { value: null }, uP: { value: new THREE.Vector2() }, uI: { value: 0 } });
const cikM = tam(`uniform sampler2D uX,uY;uniform vec2 uP;void main(){vec3 c=texture2D(uX,vU).rgb*4.;c+=2.*(texture2D(uX,vU+vec2(uP.x,0)).rgb+texture2D(uX,vU-vec2(uP.x,0)).rgb+texture2D(uX,vU+vec2(0,uP.y)).rgb+texture2D(uX,vU-vec2(0,uP.y)).rgb);
  c+=texture2D(uX,vU+uP).rgb+texture2D(uX,vU-uP).rgb+texture2D(uX,vU+vec2(uP.x,-uP.y)).rgb+texture2D(uX,vU+vec2(-uP.x,uP.y)).rgb;gl_FragColor=vec4(texture2D(uY,vU).rgb+c/16.*.9,1.);}`, { uX: { value: null }, uY: { value: null }, uP: { value: new THREE.Vector2() } });
const sonM = tam(`uniform sampler2D uX,uB;uniform float uG,uV,uPer,uT;uniform vec3 uPR;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec3 c=texture2D(uX,vU).rgb+texture2D(uB,vU).rgb*uG;vec2 q=vU-.5;c*=1.-uV*smoothstep(.25,.95,length(q)*1.25);
  vec3 b=max(vec3(0),c);vec3 t=mix(b,1.-exp(-(b-.55)/.6)*1.+vec3(0),vec3(0));t=mix(b,.55+.45*(1.-exp(-(b-.55)/.45)),step(.55,b));
  t=mix(t,uPR,uPer);t=mix(12.92*t,1.055*pow(max(t,1e-5),vec3(1./2.4))-.055,step(.0031308,t));gl_FragColor=vec4(t+(h(gl_FragCoord.xy+fract(uT)*61.)-.5)/200.,1.);}`,
  { uX: { value: null }, uB: { value: null }, uG: { value: .1 }, uV: { value: .4 }, uPer: { value: 0 }, uPR: { value: new THREE.Color(.9, .35, .12) }, uT: G.uT });
let hdr, kad = [], kad2 = [], W = 0, H = 0, oran = Math.min(devicePixelRatio || 1, MOBIL ? 1.5 : 1.75);
function boyutla() {
  const w = innerWidth, h = innerHeight; rd.setPixelRatio(oran); rd.setSize(w, h, false); W = Math.max(2, Math.round(w * oran)); H = Math.max(2, Math.round(h * oran));
  [hdr, ...kad, ...kad2].forEach(t => t && t.dispose()); const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false };
  hdr = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: true, samples: 4 }); kad = []; kad2 = [];
  for (let i = 1; i <= 6; i++) { const a = Math.max(2, W >> i), b = Math.max(2, H >> i); kad.push(new THREE.WebGLRenderTarget(a, b, o)); kad2.push(new THREE.WebGLRenderTarget(a, b, o)); }
  cam.aspect = w / h; cam.updateProjectionMatrix(); G.uPx.value = H / 2 / Math.tan(cam.fov * Math.PI / 360); G.uDpr.value = oran;
}

/* Katmanları kur: açılışta yakındakiler, kalanlar sırayla */
const kuyruk = [...KATMAN];
KATMAN.forEach(k => { k.g = new THREE.Group(); k.g.visible = false; sahne.add(k.g); });
function kur(k) { if (k.hazir) return; k.hazir = true; k.guncel = k.kur(k.g); k.mats = []; k.g.traverse(o => { if (o.material) k.mats.push(o.material); if (o.isMesh || o.isLine || o.isPoints) o.renderOrder = o.renderOrder ? o.renderOrder * 10 + 1 : (k.sira || 0) * 10; });
  rd.compileAsync?.(k.g, cam, sahne).catch(() => {}); } // gölgelendiriciler sırası gelmeden arka planda derlenir
const gorunur = (k, S) => ss(k.in[0], k.in[1], S) * (1 - ss(k.out[0], k.out[1], S));

/* Durum */
let S = S0, hedefS = null, oynuyor = !sakin, hiz = 1, yOto = .6, yKul = 0, pKul = 0, vY = 0, perde = 0, bitti = false, atla = null, son = performance.now(), etkin = -1;
const ctx = { cam, S, t: 0, dt: 0, H: 1, ufuk: new THREE.Color(), isaret: (ad, v) => { const e = ETIKET.find(e => !e.d && (e.ad === ad || e.id === ad)); if (e) e.v = (e.v || new THREE.Vector3()).copy(v); } };

/* Etiketler */
const ETIKET = [
  { id: 'ay', ad: 'Ay', a: 8.35, b: 9.9 }, { ad: 'Dünya', id: 'dunya0', a: 8.1, b: 10.1, d: 'yer' }, { ad: 'Güneş', a: 11, b: 17.9, d: 'gunes' },
  ...GEZ.map((g, i) => ({ ad: g[0], a: i < 4 ? 11.15 : 12.2, b: i < 4 ? 12.55 : 14 })),
  ...YILDIZ.map(y => ({ ad: y.ad, a: 16.9, b: 18.25, d: 'gunes', p: y.p.map(x => x * LY) })),
  { ad: 'Buradayız', a: 19.95, b: 21.9, d: 'gunes' }, { ad: 'Samanyolu', a: 22, b: 23.7, d: 'merkez' },
  ...YG.filter(y => y.ad).map((y, i) => ({ ad: y.ad, a: i < 2 ? 21.9 : 21.3, b: i < 2 ? 23.6 : 22.5, d: 'gunes', p: y.p })),
  { ad: 'Yerel Grup', a: 24.1, b: 25.5, d: 'yerelgrup' }, ...KUME.map(k => ({ ad: k.ad, a: 24.25, b: 25.4, d: 'gunes', p: k.p })), { ad: 'Biz', a: 26.7, b: 99, d: 'yerelgrup' }
];
ETIKET.forEach(e => { e.el = document.createElement('span'); e.el.textContent = e.ad; $('etiket').append(e.el); });

/* Biçimleme */
const ust = n => String(n).replace(/./g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? '⁻');
const say = x => x >= 100 ? Math.round(x).toLocaleString('tr') : x.toLocaleString('tr', { maximumFractionDigits: x >= 10 ? 0 : 1 });
const birim = (x, T) => { for (const [k, ad] of T) if (x >= k) return say(x / k) + ' ' + ad; const e = Math.floor(Math.log10(x) + 1e-9); return say(x / 10 ** e) + ' × 10' + ust(e) + ' ' + T.at(-1)[2]; };
const uz = x => birim(x, [[1e9 * LY, 'milyar ışık yılı'], [1e6 * LY, 'milyon ışık yılı'], [1e3 * LY, 'bin ışık yılı'], [LY * .5, 'ışık yılı'], [1e12, 'milyar km'], [1e9, 'milyon km'], [1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'mikrometre'], [1e-9, 'nanometre'], [1e-12, 'pikometre'], [1e-15, 'femtometre', 'm']]);
const sure = x => birim(x, [[3.156e16, 'milyar yılda'], [3.156e13, 'milyon yılda'], [3.156e10, 'bin yılda'], [3.156e7, 'yılda'], [86400, 'günde'], [3600, 'saatte'], [60, 'dakikada'], [1, 'saniyede'], [1e-3, 'milisaniyede'], [1e-6, 'mikrosaniyede'], [1e-9, 'nanosaniyede'], [1e-12, 'pikosaniyede', 'saniyede']]);

/* Arayüz */
const cetvel = $('cetvel'), oyna = $('oyna');
cetvel.min = S0; cetvel.max = S1; const yuzde = s => (s - S0) / (S1 - S0) * 100;
$('ray').style.background = `linear-gradient(90deg,${FON.map(f => `#${f[2].clone().multiplyScalar(2.1).getHexString()} ${yuzde(f[0]).toFixed(1)}%`).join()})`;
$('ray').innerHTML = ASAMA.map(a => `<i style="left:${yuzde(a[0])}%"></i>`).join('');
$('bolum').innerHTML = BOLUM.map(b => `<button type="button" data-i="${b[1]}">${b[0]}</button>`).join('');
const oynat = v => { oynuyor = v; hedefS = null; oyna.dataset.d = bitti && !v ? 'bas' : v ? 'dur' : 'git'; $('oynaAd').textContent = bitti && !v ? 'Baştan büyüt' : v ? 'Durdur' : 'Büyüt'; };
const elle = () => { $('ipucu').hidden = true; };
const git = i => { i = clamp(i, 0, ASAMA.length - 1); const h = ASAMA[i][0], d = Math.abs(h - S); atla = { a: S, b: h, t: 0, T: sakin ? .01 : clamp(1.1 + d * .07, 1.3, 4.5) }; hedefS = null; bitti = false; if (i === ASAMA.length - 1) oynat(false); else oynat(oynuyor); elle(); };
const enYakin = () => { let b = 0; ASAMA.forEach((a, i) => { if (Math.abs(a[0] - S) < Math.abs(ASAMA[b][0] - S)) b = i; }); return b; };
const oynaBas = () => { if (bitti || S > S1 - .02) { perde = 1e-3; bitti = false; oynat(true); } else { atla = null; oynat(!oynuyor); } elle(); };
oyna.onclick = oynaBas; $('geri').onclick = () => git(enYakin() - 1); $('ileri').onclick = () => git(enYakin() + 1);
$('hiz').onclick = () => { hiz = hiz === 1 ? 2 : hiz === 2 ? .5 : 1; $('hiz').textContent = say(hiz) + '×'; };
$('bolum').onclick = e => { const b = e.target.closest('button'); if (b) git(+b.dataset.i); };
cetvel.oninput = () => { atla = null; bitti = false; if (oynuyor) oynat(false); hedefS = +cetvel.value; elle(); };
const yakinlas = d => { atla = null; bitti = false; if (oynuyor) oynat(false); hedefS = clamp((hedefS ?? S) + d, S0, S1); elle(); };
kanvas.addEventListener('wheel', e => { e.preventDefault(); yakinlas(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -160, 160) * .0022); }, { passive: false });
const par = new Map(); let ara0 = 0;
kanvas.addEventListener('pointerdown', e => { kanvas.setPointerCapture(e.pointerId); par.set(e.pointerId, [e.clientX, e.clientY]); ara0 = 0; });
kanvas.addEventListener('pointermove', e => { const o = par.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; par.set(e.pointerId, [e.clientX, e.clientY]);
  if (par.size === 1) { yKul -= dx * .006; vY = -dx * .006; pKul = clamp(pKul + dy * .005, -1.6, 1.6); } else { const [a, b] = [...par.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (ara0) yakinlas(Math.log10(ara0 / d) * 1.6); ara0 = d; } });
for (const t of ['pointerup', 'pointercancel']) kanvas.addEventListener(t, e => { par.delete(e.pointerId); ara0 = 0; });
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const g = e.target === cetvel, b = e.target.closest?.('button');
  if (e.key === ' ' && !b) { e.preventDefault(); oynaBas(); } else if (!g && e.key === 'ArrowRight') git(enYakin() + 1); else if (!g && e.key === 'ArrowLeft') git(enYakin() - 1); else if (!g && e.key === 'ArrowUp') { e.preventDefault(); yakinlas(.3); } else if (!g && e.key === 'ArrowDown') { e.preventDefault(); yakinlas(-.3); } });
addEventListener('resize', boyutla);

function akis(s) { // basamak/saniye: durakların yanında yavaşla, bilinmeyen bölgede hızlan
  let d = 9; for (const a of ASAMA) d = Math.min(d, Math.abs(a[0] - s)); const v = lerp(.17, s < -19 ? 1.7 : .8, ss(.05, .75, d)); return v * hiz;
}
let metinS = 0;
function yazi() {
  const i = enYakin(); if (i !== etkin) { etkin = i; $('ad').textContent = ASAMA[i][1]; $('metin').textContent = ASAMA[i][2]; $('konu').classList.remove('gel'); void $('konu').offsetWidth; $('konu').classList.add('gel');
    let b = 0; BOLUM.forEach((x, k) => { if (S >= (k ? (ASAMA[BOLUM[k - 1][1]][0] + ASAMA[x[1]][0]) / 2 : -99)) b = k; }); [...$('bolum').children].forEach((e, k) => e.toggleAttribute('aria-current', k === b)); }
  $('ad').style.fontStretch = lerp(62, 125, yuzde(S) / 100).toFixed(1) + '%';
  const n = Math.floor(S - .35), px = 10 ** (n - S) * innerHeight * (cam.aspect < 1 ? cam.aspect : 1); $('cubuk').style.width = px.toFixed(1) + 'px'; $('uzun').textContent = uz(10 ** n * 1.0000001);
  $('isik').textContent = (S > 25 ? 'Genişleme olmasa ışık bunu ' : 'Işık ekranı ') + sure(10 ** S / 299792458) + ' geçer'; $('us').textContent = '10' + ust(Math.round(S)) + ' m';
  if (document.activeElement !== cetvel || oynuyor || atla) cetvel.value = S; cetvel.setAttribute('aria-valuetext', ASAMA[i][1] + ', ' + uz(10 ** S)); $('ray').style.setProperty('--k', yuzde(S) + '%');
}

const kon = DUGUM.map(() => [0, 0, 0]), v3 = new THREE.Vector3();
let yavas = 0, olcum = 0, kareSay = 0, gizliydi = false;
function kare(simdi, zorlaDt) {
  const ham = (simdi - son) / 1000; son = simdi; const dt = zorlaDt ?? Math.min(ham, .1);
  // Uyarlanır çözünürlük
  if (!zorlaDt && !gizliydi && ham < .5 && kuyruk.length === 0) { olcum += ham; if (++kareSay === 50) { const o = olcum / 50; if (o > .03 && oran > .7) { if (++yavas > 1) { oran = Math.max(.65, oran * .8); boyutla(); yavas = 0; } } else yavas = 0; olcum = kareSay = 0; } } gizliydi = document.hidden;
  // Ölçek
  if (atla) { atla.t += dt / atla.T; const t = clamp(atla.t, 0, 1), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; S = lerp(atla.a, atla.b, e); if (t >= 1) { atla = null; if (S > S1 - .02) { bitti = true; oynat(false); } } }
  else if (hedefS !== null) { S += (hedefS - S) * (1 - Math.exp(-dt * 7)); if (Math.abs(hedefS - S) < 1e-4) hedefS = null; }
  else if (oynuyor && !(perde > 0 && perde < 1)) { S = Math.min(S1, S + akis(S) * dt); if (S >= S1) { bitti = true; oynat(false); } }
  if (perde > 0) { const once = perde; perde += dt * .9; if (once < 1 && perde >= 1) S = S0; if (perde >= 2) perde = 0; }
  sonM.uniforms.uPer.value = perde > 0 ? ss(0, 1, perde < 1 ? perde : 2 - perde) : 0;
  G.uT.value += dt * (sakin ? .25 : 1); if (G.uT.value > 4000) G.uT.value = 0;
  if (S > 10.4) ZAMAN.gun += dt * lerp(6, 160, ss(11.6, 13.1, S)) * ss(10.4, 11.4, S) * (sakin ? .1 : 1); else ZAMAN.gun += (Math.round(ZAMAN.gun / 365.25) * 365.25 - ZAMAN.gun) * (1 - Math.exp(-dt * 4));
  // Kamera
  const yer = ss(-2.4, -1.7, S) * (1 - ss(8.6, 9.6, S)); if (!sakin) yOto += dt * .055 * (1 - yer); yOto += (Math.round(yOto / 6.2831853) * 6.2831853 - yOto) * yer * (1 - Math.exp(-dt * 2.5));
  if (!par.size) { yKul += vY; vY *= Math.exp(-dt * 4); }
  const [e0, e1, et] = ara(EGIM, S), zemin = ss(-.6, .3, S) * (1 - ss(6.9, 7.4, S)), p = clamp(lerp(e0[1], e1[1], et) + pKul, lerp(-1.5, lerp(.045, .66, ss(5.6, 6.3, S)), zemin), 1.5), y = yOto + yKul;
  const mes = .5 / Math.tan(cam.fov * Math.PI / 360) / Math.min(1, cam.aspect); cam.position.set(Math.sin(y) * Math.cos(p) * mes, Math.sin(p) * mes, Math.cos(y) * Math.cos(p) * mes); cam.lookAt(0, 0, 0);
  // Geniş ekranda özne sağa, dar ekranda yukarı kayar: yazıya yer açılır
  const sx = innerWidth > 900 ? .1 : 0, sy = innerWidth > 900 ? .03 : innerWidth < 600 ? .16 : .1; cam.setViewOffset(innerWidth, innerHeight, -sx * innerWidth, sy * innerHeight, innerWidth, innerHeight); cam.updateMatrixWorld();
  if (S > -20 && S < -13.9) kuarkSim.adim(Math.min(dt, .05));
  // İç içe merkezler
  const M = 10 ** S, w = DUGUM.map(d => ss(d.w[0], d.w[1], S)), off = DUGUM.map(d => d.off());
  for (let k = 0; k < 3; k++) { let ileri = 0; for (let j = 0; j < DUGUM.length; j++) ileri += off[j][k] * w[j]; let top = 0; for (let j = 0; j < DUGUM.length; j++) { top += off[j][k]; kon[j][k] = 0; }
    // Büyük sayıların farkını almamak için katkılar ayrı toplanır
    for (let i = 0; i < DUGUM.length; i++) { let s = 0; for (let j = 0; j < DUGUM.length; j++) s += j <= i ? off[j][k] * (1 - w[j]) : -off[j][k] * w[j]; kon[i][k] = s; } }
  Object.assign(ctx, { S, t: G.uT.value, dt, H: M }); const [f0, f1, ft] = ara(FON, S); fonM.uniforms.uA.value.lerpColors(f0[1], f1[1], ft); fonM.uniforms.uB.value.lerpColors(f0[2], f1[2], ft); ctx.ufuk.copy(fonM.uniforms.uA.value);
  for (const k of KATMAN) {
    const f = gorunur(k, S) * (k.kuvvet ?? 1); if (f < .002) { k.g.visible = false; continue; } if (!k.hazir) { kur(k); const i = kuyruk.indexOf(k); if (i >= 0) kuyruk.splice(i, 1); }
    k.g.visible = true; const u = k.unit / M;
    if (k.node) { const n = kon[DUGUM.findIndex(d => d.id === k.node)]; k.g.position.set(n[0] / M, n[1] / M, n[2] / M); k.g.scale.setScalar(u); } k.g.updateMatrixWorld(true);
    for (const m of k.mats) { m.uniforms.uFade.value = f; m.uniforms.uScale.value = k.node ? u : 1; } if (k.guncel) k.guncel(ctx);
  }
  // Çizim
  const e = cam.matrixWorld.elements, fu = fonM.uniforms, tn = Math.tan(cam.fov * Math.PI / 360); fu.uR.value.set(e[0], e[1], e[2]); fu.uUp.value.set(e[4], e[5], e[6]); fu.uF.value.set(-e[8], -e[9], -e[10]).addScaledVector(fu.uR.value, -2 * sx * tn * cam.aspect).addScaledVector(fu.uUp.value, -2 * sy * tn); fu.uTan.value.set(tn * cam.aspect, tn); fu.uYer.value = ss(-1.4, -.2, S) * (1 - ss(6, 6.8, S));
  rd.setRenderTarget(hdr); rd.clear(); gec(fonM, hdr); rd.setRenderTarget(hdr); rd.render(sahne, cam);
  let x = hdr.texture, bw = W, bh = H; kad.forEach((t, i) => { indM.uniforms.uX.value = x; indM.uniforms.uP.value.set(.5 / bw, .5 / bh).multiplyScalar(i ? 2 : 1); indM.uniforms.uI.value = i ? 0 : 1; gec(indM, t); x = t.texture; bw = t.width; bh = t.height; });
  for (let i = kad.length - 2; i >= 0; i--) { const a = i === kad.length - 2 ? kad[i + 1] : kad2[i + 1]; cikM.uniforms.uX.value = a.texture; cikM.uniforms.uY.value = kad[i].texture; cikM.uniforms.uP.value.set(1 / a.width, 1 / a.height); gec(cikM, kad2[i]); }
  const gunduz = ss(-3.2, -1.2, S) * (1 - ss(5.2, 6.6, S)); sonM.uniforms.uX.value = hdr.texture; sonM.uniforms.uB.value = kad2[0].texture; sonM.uniforms.uG.value = lerp(.13, .025, gunduz); sonM.uniforms.uV.value = lerp(.5, .22, gunduz); gec(sonM, null);
  // Etiketler
  const kt = $('konu').getBoundingClientRect(), dolu = []; for (const t of ETIKET) {
    let o = ss(t.a, t.a + .25, S) * (1 - ss(t.b - .25, t.b, S)); if (o > .01) {
      if (t.d) { const n = kon[DUGUM.findIndex(d => d.id === t.d)], q = t.p || [0, 0, 0]; v3.set((n[0] + q[0]) / M, (n[1] + q[1]) / M, (n[2] + q[2]) / M); } else if (t.v) v3.copy(t.v); else o = 0;
      v3.project(cam); const X = (v3.x * .5 + .5) * innerWidth, Y = (.5 - v3.y * .5) * innerHeight, g = t.ad.length * 8 + 20; if (v3.z > 1 || X < 4 || X + g > innerWidth - 4 || Y < 70 || Y > innerHeight - 150 || (Y > kt.top - 14 && X < kt.right)) o = 0;
      if (o && dolu.some(d => X < d[0] + d[2] && d[0] < X + g && Math.abs(Y - d[1]) < 20)) o = 0; if (o) { dolu.push([X, Y, g]); t.el.style.transform = `translate(${(X + 12).toFixed(1)}px,${(Y - 10).toFixed(1)}px)`; } }
    t.el.style.opacity = o.toFixed(2); }
  yazi();
}
function dongu(t) { if (kuyruk.length && !document.hidden) { kuyruk.sort((a, b) => Math.abs(a.in[0] - S) - Math.abs(b.in[0] - S)); const b = performance.now(); while (kuyruk.length && performance.now() - b < 7) kur(kuyruk.shift()); } kare(t); requestAnimationFrame(dongu); }
kanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); $('hata').hidden = false; $('hata').textContent = 'Ekran kartı bağlantısı koptu. Sayfayı yenile.'; });
const basla = d => { boyutla(); if (Number.isFinite(d?.S)) S = clamp(d.S, S0, S1); oynat(d && 'o' in d ? d.o : oynuyor); $('yukle').hidden = true; requestAnimationFrame(t => { son = t; dongu(t); }); };
window.claude?.hot?.snapshot?.(() => ({ S, o: oynuyor }));
if (window.claude?.hot?.ready) window.claude.hot.ready(basla); else basla(window.claude?.hot?.data);
window.sim = { git: s => { oynat(false); atla = null; hedefS = null; S = s; }, bak: (y, p) => { yKul = y; pKul = p; }, kare: (n = 1, dt = .016) => { for (let i = 0; i < n; i++) kare(performance.now(), dt); }, durum: () => ({ S, oran, kuyruk: kuyruk.length, W, H, oynuyor, gun: ZAMAN.gun }) };

// Yapay zekâ ve kod sahneleri: şekil değiştiren parçacıklar, dersleri canlandıran sunucular, kodla yönetilen küpler
{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = innerWidth < 760;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = v => { v = lim(v); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;

// Sahne ancak yaklaşınca kurulur, ekrandan çıkınca durur
function sahne(canvas, kur) {
  let gl, api, on = false, last = 0;
  const draw = ms => { const dt = Math.min(.05, (ms - last) / 1000); last = ms; api.kare(ms / 1000, dt); gl.render(api.scene, api.cam); };
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2)); gl.setSize(w, h, false); api.cam.aspect = w / h; api.boy(w, h); api.cam.updateProjectionMatrix(); draw(calm ? 9e3 : performance.now());
  };
  const near = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; near.disconnect();
    try { gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { canvas.parentElement.classList.add('yok'); return; }
    gl.outputEncoding = THREE.sRGBEncoding; api = kur(); new ResizeObserver(size).observe(canvas);
    if (!calm) new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; last = performance.now(); gl.setAnimationLoop(on ? draw : null); }).observe(canvas);
  }, { rootMargin: '700px' });
  near.observe(canvas);
  return { ciz: (n = 90) => { if (gl && calm) for (let i = 0; i < n; i++) draw(9e3 + i * 50); } };
}

// ---------- 1. Kod, sinir ağı, beyin, bulut ----------
{
  const yol = $('.yol'), canvas = $('#yol3d'), N = small ? 6500 : 12000, R = Math.random;
  const ball = r => { const u = R() * 2 - 1, a = R() * 6.2832, s = Math.sqrt(1 - u * u); return [s * Math.cos(a) * r, u * r, s * Math.sin(a) * r]; };
  const nodes = [], edges = [];
  [4, 6, 6, 3].forEach((n, l) => { for (let i = 0; i < n; i++) nodes.push([(l - 1.5) * 1.75, (i - (n - 1) / 2) * .92, Math.sin(i * 2.1 + l) * .65, l]); });
  nodes.forEach((a, i) => nodes.forEach((b, k) => { if (b[3] === a[3] + 1) edges.push([i, k]); }));
  const seg = (a, b, r) => { const t = R(), p = ball(r * Math.cbrt(R())); return [mix(a[0], b[0], t) + p[0], mix(a[1], b[1], t) + p[1], p[2] * 2.2]; };
  const S = [[[-1.45, 1.35], [-2.85, 0]], [[-2.85, 0], [-1.45, -1.35]], [[.5, 1.75], [-.5, -1.75]], [[1.45, 1.35], [2.85, 0]], [[2.85, 0], [1.45, -1.35]]];
  const puffs = [[0, .55, 0, 1.25], [-1.35, .1, .1, .95], [1.4, .1, -.1, 1], [-2.25, -.25, 0, .62], [2.35, -.25, 0, .62], [.65, .9, .3, .95], [-.7, .75, -.3, .9]];
  const kod = i => { const s = S[i % 5]; return seg(s[0], s[1], .17); };
  const ag = i => { if (i % 5 < 3) { const n = nodes[i % nodes.length], p = ball(.21); return [n[0] + p[0], n[1] + p[1], n[2] + p[2]]; } const e = edges[i % edges.length], t = R(), a = nodes[e[0]], b = nodes[e[1]]; return [0, 1, 2].map(k => mix(a[k], b[k], t) + (R() - .5) * .03); };
  const beyin = i => {
    if (i % 12 === 0) { const p = ball(1); return [p[0] * .62 + 1.25, Math.round((p[1] * .42 - 1.12) * 14) / 14, p[2] * .75]; } // beyincik
    if (i % 40 === 1) { const t = R(), a = R() * 6.2832; return [.55 + t * .25 + Math.cos(a) * .2, -.95 - t * 1.05, Math.sin(a) * .2]; } // sap
    for (;;) {
      const [x, y, z] = ball(1), f = Math.sin(x * 12 + 2.2 * Math.sin(y * 6 + z * 3)) + Math.sin(y * 11 + 2.4 * Math.sin(z * 5 + x * 5)) + Math.sin(z * 9 + 2 * Math.sin(x * 6));
      if (Math.abs(f) > .34 && R() < .965) continue; // noktalar kıvrım çizgilerinde toplanır
      const r = 1, low = y < -.35 ? .72 + .28 * (1 + (y + .35) / .65) : 1;
      return [x * 2.15 * r * (x < 0 ? 1 : .98), (y * 1.5 * low + .28 - x * x * .12) * r, z * 1.42 * r + (z > 0 ? .1 : -.1)];
    }
  };
  const bulut = i => {
    if (i % 7 === 0) return [(Math.round((R() - .5) * 13) / 13) * 4.4, -.95 - R() * 1.7, (Math.round((R() - .5) * 3) / 3) * 1.4]; // akan veri
    for (;;) { const c = puffs[i % puffs.length | 0], p = ball(c[3]), q = [c[0] + p[0], Math.max(-.72, c[1] + p[1]), c[2] + p[2]]; if (puffs.every(o => o === c || Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]) > o[3] - .06)) return q; i = R() * puffs.length | 0; }
  };
  const vertex = `attribute vec3 b,c,d;attribute vec4 r;uniform float p,t,dag,boy,uzak;uniform vec2 fare;varying float v;
    float gec(float k){return smoothstep(r.x*.4,r.x*.4+.6,clamp(p-k,0.,1.));}
    void main(){float f1=gec(0.),f2=gec(1.),f3=gec(2.);
    vec3 q=mix(mix(mix(position,b,f1),c,f2),d,f3);
    float yagmur=step(d.y,-.94)*f3; q.y=mix(q.y,-.9-fract(r.y+t*.16)*1.8,yagmur);
    float ucus=4.*(f1*(1.-f1)+f2*(1.-f2)+f3*(1.-f3));
    q+=ucus*vec3(sin(r.y*40.+q.y*1.7),cos(r.z*40.+q.x*1.5),sin(r.w*40.))*.75;
    q+=.022*vec3(sin(t+r.y*30.),cos(t*1.1+r.z*30.),sin(t*.9+r.w*30.));
    q+=normalize(r.yzw-.5)*dag*(2.+r.x*7.);
    vec4 m=modelViewMatrix*vec4(q,1.); vec2 u=m.xy-fare; float l=length(u); m.xy+=u/max(l,.01)*.55*exp(-l*l*1.6);
    float kod=1.-clamp(p,0.,1.),ag=1.-min(1.,abs(p-1.)),be=1.-min(1.,abs(p-2.)),bu=clamp(p-2.,0.,1.);
    float isik=kod*pow(max(0.,sin(q.x*.9+q.y*.3-t*1.6)),14.)+ag*pow(max(0.,sin(q.x*1.2-t*2.4)),10.)+be*step(.965,fract(r.y*7.+t*.35))*2.+bu*yagmur*.7;
    float on=smoothstep(-1.9,1.5,m.z+uzak); v=clamp((.5+.5*r.z)*mix(mix(.35,1.,on),on*on*1.25,max(be,bu*.6))+isik*.7*mix(1.,on,be),0.,1.)*(1.-dag*.75);
    gl_PointSize=boy*(.7+r.w*.75+isik*.8)/-m.z; gl_Position=projectionMatrix*m;}`;
  const fragment = `varying float v;void main(){float l=length(gl_PointCoord-.5);if(l>.5)discard;gl_FragColor=vec4(vec3(.62+.38*v),v*smoothstep(.5,.28,l));}`;
  let hedef = 0, dagit = 1, mx = 0, my = 0, over = 0;
  const steps = $$('.yol .adim');
  const scroll = () => {
    const b = yol.getBoundingClientRect(), h = innerHeight, k = lim(-b.top / ((b.height - h) / (steps.length - 1)), 0, steps.length - 1), i = Math.floor(k);
    hedef = i + ease((k - i - .12) / .76); dagit = ease(lim(b.top / h) * 1.1); if (calm) { hedef = Math.round(k); dagit = 0; }
  };
  const s = sahne(canvas, () => {
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 60), g = new THREE.Group(), geo = new THREE.BufferGeometry(); scene.add(g);
    const put = (name, f) => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) a.set(f(i), i * 3); geo.setAttribute(name, new THREE.BufferAttribute(a, 3)); };
    put('position', kod); put('b', ag); put('c', beyin); put('d', bulut);
    geo.setAttribute('r', new THREE.BufferAttribute(Float32Array.from({ length: N * 4 }, R), 4));
    const u = { p: { value: 0 }, t: { value: 0 }, dag: { value: calm ? 0 : 1 }, boy: { value: 1 }, uzak: { value: 11 }, fare: { value: new THREE.Vector2(99, 99) } };
    const pts = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false })); pts.frustumCulled = false; g.add(pts);
    let ry = 0, rx = 0, half = 1;
    return {
      scene, cam,
      boy(w, h) {
        const wide = w > 760, a = w / h;
        cam.position.z = wide ? Math.max(12.4, 21 / a) : Math.max(13, 6.9 / a / .5734);
        u.uzak.value = cam.position.z; half = cam.position.z * Math.tan(cam.fov * Math.PI / 360); g.position.set(wide ? half * a * .43 : 0, wide ? 0 : half * .34, 0);
        u.boy.value = h * Math.min(devicePixelRatio, small ? 1.75 : 2) * (wide ? .034 : .021) * cam.position.z / 11;
      },
      kare(t, dt) {
        scroll(); const k = calm ? 1 : 1 - Math.exp(-dt * 7);
        u.t.value = t; u.p.value = mix(u.p.value, hedef, k); u.dag.value = mix(u.dag.value, dagit, k);
        ry = mix(ry, mx * .45, k * .5); rx = mix(rx, my * .25, k * .5);
        g.rotation.set(rx + .08, ry + (calm ? .3 : Math.sin(t * .35) * .42), 0);
        const a = half * cam.aspect; u.fare.value.set(over ? mx * a : 99, over ? -my * half : 99);
      },
    };
  });
  if (calm) addEventListener('scroll', () => s.ciz(1), { passive: true });
  yol.addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; over = e.pointerType === 'mouse'; }, { passive: true });
  yol.addEventListener('pointerleave', () => { over = 0; mx = my = 0; });
  // Telefonda yazı yalnızca şeklin altındayken görünür, üstüne binmez
  const see = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('acik', e.intersectionRatio >= (innerWidth <= 700 ? .92 : .01))), innerWidth <= 700 ? { rootMargin: '-50% 0px 0px 0px', threshold: [0, .92] } : { rootMargin: '-28% 0px -28% 0px', threshold: [0, .02] });
  steps.forEach(a => see.observe(a.firstElementChild));
}

// ---------- 2. Dersler: aynı sunucular her derste başka bir düzene geçer ----------
{
  const btns = $$('#dersler button'); let mod = 0, user = false, near = false, drag = 0, yaw = 0, mx = 0, my = 0;
  const s = sahne($('#ders3d'), () => {
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 80), g = new THREE.Group(); scene.add(g);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x222222, .6)); const sun = new THREE.DirectionalLight(0xffffff, .75); sun.position.set(4, 7, 7); scene.add(sun); const rim = new THREE.PointLight(0xffffff, .6, 25); rim.position.set(-6, 1, -3); scene.add(rim);
    const tuval = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; f(c.getContext('2d'), t); return t; };
    const add = (o, x, y, z, to) => { o.position.set(x, y, z); to.add(o); return o; };
    const label = (text, x, y, z, to, k = 1) => {
      const m = tuval(512, 96, (p, t) => { const yaz = () => { p.clearRect(0, 0, 512, 96); p.font = '700 58px Syne, sans-serif'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.lineWidth = 12; p.strokeStyle = '#101010'; p.lineJoin = 'round'; p.strokeText(text, 256, 50); p.fillStyle = '#fff'; p.fillText(text, 256, 50); t.needsUpdate = true; }; yaz(); if (document.fonts) document.fonts.ready.then(yaz); });
      const o = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: m, transparent: true, depthTest: false })), x, y, z, to); o.scale.set(2.4 * k, .45 * k, 1); o.renderOrder = 5; return o;
    };
    // Sunucular
    const on = tuval(384, 96, p => { p.fillStyle = '#141414'; p.fillRect(0, 0, 384, 96); p.strokeStyle = '#5a5a5a'; p.lineWidth = 4; p.strokeRect(4, 4, 376, 88); p.fillStyle = '#3b3b3b'; for (let i = 0; i < 9; i++) p.fillRect(24 + i * 21, 24, 12, 48); });
    const metal = new THREE.MeshStandardMaterial({ color: 0x9a9a9a, roughness: .4, metalness: .25 }), yuz = new THREE.MeshStandardMaterial({ map: on, roughness: .5 }), box = new THREE.BoxGeometry(1.5, .36, 1.1);
    const units = Array.from({ length: 12 }, (_, i) => {
      const u = new THREE.Group(); u.add(new THREE.Mesh(box, [metal, metal, metal, metal, yuz, metal]));
      u.userData.led = [0, 1, 2].map(k => add(new THREE.Mesh(new THREE.CircleGeometry(.045, 14), new THREE.MeshBasicMaterial()), .3 + k * .16, 0, .556, u)); g.add(u); return u;
    });
    const nodes = Array.from({ length: 6 }, (_, i) => { const a = (i + .5) / 6 * 6.2832; return [Math.cos(a) * 3, Math.sin(a) * 1.75 - .1, Math.sin(i * 2.2) * .6]; });
    const yer = [
      i => [((i / 4 | 0) - 1) * 2.05, -1.95 + (i % 4) * .43, 0, 1],
      i => i < 4 ? [0, -2 + i * .43, 0, 1.25] : [0, -1.3, 0, 0],
      i => i < 8 ? [-2.6, -1.55 + i * .43, -.6, 1] : [-2.6, -.3, -.6, 0],
      i => i === 0 ? [...nodes[0], .85] : i < 4 ? [nodes[5][0], nodes[5][1] + (i - 2) * .3, nodes[5][2], .7] : i === 6 ? [0, 0, 0, 1.05] : [0, 0, 0, 0],
    ];
    const katman = Array.from({ length: 4 }, () => { const k = new THREE.Group(); g.add(k); k.userData.v = 0; return k; });
    const yollar = [[], [], [], []], cizgi = [0, 1, 2, 3].map(() => new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
    const bagla = (m, a, b) => { yollar[m].push([a, b]); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]), cizgi[m]); g.add(l); };
    // Bulut mimarisi
    const cloud = add(new THREE.Group(), 0, 1.75, 0, katman[0]), ak = new THREE.MeshStandardMaterial({ color: 0xe9e9e9, roughness: .55 });
    [[0, .25, 0, .78], [-.8, 0, .1, .58], [.82, 0, 0, .62], [-1.4, -.16, 0, .38], [1.45, -.16, 0, .4], [.35, .1, .35, .55], [-.35, .02, .4, .5]].forEach(c => add(new THREE.Mesh(new THREE.SphereGeometry(c[3], 30, 22), ak), c[0], c[1], c[2], cloud));
    ['Web', 'Uygulama', 'Veritabanı'].forEach((t, i) => { const x = (i - 1) * 2.05; bagla(0, [x, -.4, 0], [x * .45, 1.35, 0]); label(t, x, -2.45, .6, katman[0], .82); }); bagla(0, [-1.3, -1.1, 0], [-.75, -1.1, 0]); bagla(0, [.75, -1.1, 0], [1.3, -1.1, 0]);
    // Sanallaştırma: tek sunucunun üstünde ayrı bilgisayarlar
    const cam3 = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .13, roughness: .1, depthWrite: false }), kenar = new THREE.LineBasicMaterial({ color: 0xffffff }), kutu = new THREE.BoxGeometry(1.35, 1.35, 1.35);
    const levha = add(new THREE.Mesh(new THREE.BoxGeometry(4.9, .1, 1.7), new THREE.MeshStandardMaterial({ color: 0x5a5a5a, roughness: .4 })), 0, -.1, 0, katman[1]); label('Hipervizör', 1.75, -.42, .9, katman[1], .8);
    const vms = ['Linux', 'Windows', 'Test'].map((t, i) => {
      const v = add(new THREE.Group(), (i - 1) * 1.75, 1.1, 0, katman[1]); v.add(new THREE.Mesh(kutu, cam3), new THREE.LineSegments(new THREE.EdgesGeometry(kutu), kenar));
      v.userData.oz = add(new THREE.Mesh(i ? i === 1 ? new THREE.BoxGeometry(.52, .52, .52) : new THREE.OctahedronGeometry(.4) : new THREE.IcosahedronGeometry(.4), ak), 0, 0, 0, v); label(t, (i - 1) * 1.75, 2.15, 0, katman[1], .8); bagla(1, [(i - 1) * .5, -.5, 0], [(i - 1) * 1.75, .42, 0]); return v;
    });
    // Linux: yazan terminal
    const SATIR = [['$', 'whoami'], ['', 'arda'], ['$', 'uname -s'], ['', 'Linux'], ['$', 'ls projeler'], ['', 'hayatnfc'], ['$', 'systemctl is-active nginx'], ['', 'active']];
    let tp, tt, harf = -1; const term = tuval(1024, 640, (p, t) => { tp = p; tt = t; });
    const yaz = n => {
      if (n === harf) return; harf = n; tp.fillStyle = '#0a0a0a'; tp.fillRect(0, 0, 1024, 640); tp.font = '40px "Space Mono", monospace'; tp.textBaseline = 'middle'; let left = n, y = 62;
      for (const [k, m] of SATIR) { if (left <= 0) break; const c = k ? m.slice(0, left) : m; tp.fillStyle = '#8f8f8f'; if (k) tp.fillText('arda@bulut:~$', 40, y); tp.fillStyle = k ? '#fff' : '#c9c9c9'; tp.fillText(c, k ? 372 : 40, y); if (k && left <= m.length) { tp.fillStyle = '#fff'; tp.fillRect(376 + tp.measureText(c).width, y - 20, 20, 40); } left -= k ? m.length + 8 : 1; y += 74; }
      tt.needsUpdate = true;
    };
    const ekran = add(new THREE.Group(), .85, .05, .4, katman[2]); add(new THREE.Mesh(new THREE.BoxGeometry(4.75, 3.05, .16), new THREE.MeshStandardMaterial({ color: 0xcfcfcf, roughness: .4 })), 0, 0, -.09, ekran); add(new THREE.Mesh(new THREE.PlaneGeometry(4.55, 2.84), new THREE.MeshBasicMaterial({ map: term })), 0, 0, .005, ekran);
    add(new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .7, 20), metal), 0, -1.8, -.1, ekran); add(new THREE.Mesh(new THREE.CylinderGeometry(.9, .95, .1, 36), metal), 0, -2.15, -.1, ekran); bagla(2, [-1.85, -1.1, -.3], [-1.4, -1.1, .2]); bagla(2, [-1.85, .7, -.3], [-1.4, .7, .2]);
    // Ağ
    nodes.forEach((n, i) => { bagla(3, [0, 0, 0], n); bagla(3, n, nodes[(i + 1) % 6]); label(['Sunucu', 'Telefon', 'Bilgisayar', 'Yazıcı', 'Kamera', 'Depolama'][i], n[0], n[1] + (i === 1 ? .82 : .68), n[2], katman[3], .8); }); label('Yönlendirici', 0, .62, 0, katman[3], .9);
    const siyah = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .3 }), isikli = new THREE.MeshBasicMaterial({ color: 0xffffff }), kut = (w, h, d, m, x, y, z, to) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, to);
    const cihaz = [1, 2, 3, 4].map(i => add(new THREE.Group(), ...nodes[i], katman[3]));
    kut(.52, .98, .08, ak, 0, 0, 0, cihaz[0]); kut(.45, .84, .02, siyah, 0, .01, .045, cihaz[0]); [.2, .06, -.08].forEach((y, i) => kut(.28 - i * .06, .04, .01, isikli, -.03 * i, y, .06, cihaz[0]));
    { const e = add(new THREE.Group(), 0, -.25, -.28, cihaz[1]); e.rotation.x = -.28; kut(1.25, .82, .06, ak, 0, .41, 0, e); kut(1.14, .7, .02, siyah, 0, .42, .035, e); [.6, .48, .36].forEach((y, i) => kut(.5 - i * .1, .045, .01, isikli, -.25 + i * .06, y, .05, e)); kut(1.25, .06, .8, ak, 0, -.27, .12, cihaz[1]); kut(1.05, .02, .42, siyah, 0, -.235, .05, cihaz[1]); }
    kut(1.05, .5, .75, ak, 0, -.05, 0, cihaz[2]); kut(.72, .05, .12, siyah, 0, -.08, .34, cihaz[2]); kut(.6, .02, .5, isikli, 0, -.1, .55, cihaz[2]); kut(.62, .42, .04, isikli, 0, .32, -.2, cihaz[2]).rotation.x = -.3;
    { const f = add(new THREE.Group(), 0, 0, 0, cihaz[3]); f.rotation.set(.15, .35, 0); const u = add(new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, .85, 28), ak), 0, .08, 0, f); u.rotation.x = Math.PI / 2; const l = add(new THREE.Mesh(new THREE.CylinderGeometry(.21, .21, .04, 28), siyah), 0, .08, .43, f); l.rotation.x = Math.PI / 2; add(new THREE.Mesh(new THREE.CircleGeometry(.07, 20), isikli), .05, .12, .455, f); kut(.12, .42, .12, metal, 0, -.33, -.1, f); }
    const halka = add(new THREE.Mesh(new THREE.TorusGeometry(1.15, .025, 10, 60), new THREE.MeshBasicMaterial({ color: 0xffffff })), 0, 0, 0, katman[3]); halka.rotation.x = Math.PI / 2;
    // Yollarda gezen veri paketleri
    const PK = 26, paket = Array.from({ length: PK }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.065, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); g.add(m); return m; });
    let bas = 0, onceki = -1, bos = 0;
    return {
      scene, cam, boy() { cam.position.set(0, 1.5, Math.max(12, 13.2 / cam.aspect)); cam.lookAt(0, -.05, 0); },
      kare(t, dt) {
        if (onceki !== mod) { onceki = mod; bas = t; } const k = calm ? .15 : 1 - Math.exp(-dt * 5);
        units.forEach((u, i) => {
          const y = yer[mod](i); u.position.x = mix(u.position.x, y[0], k); u.position.y = mix(u.position.y, y[1], k); u.position.z = mix(u.position.z, y[2], k); const c = mix(u.scale.x, Math.max(.001, y[3]), k); u.scale.setScalar(c); u.visible = c > .02;
          u.rotation.y = Math.min(1, Math.abs(u.position.x - y[0]) + Math.abs(u.position.y - y[1])) * 1.2; u.userData.led.forEach((l, n) => l.material.color.setScalar(Math.sin(t * (2 + n * 1.7) + i * 2.3 + n) > -.1 ? 1 : .16));
        });
        katman.forEach((l, i) => { const v = l.userData.v = mix(l.userData.v, i === mod ? 1 : 0, i === mod ? k * .8 : Math.min(1, k * 2)); l.visible = v > .02; l.scale.setScalar(Math.max(.001, ease(v))); cizgi[i].opacity = .38 * ease((v - .6) / .4); });
        cloud.position.y = 1.75 + Math.sin(t * 1.1) * .08; vms.forEach((v, i) => { v.position.y = 1.1 + Math.sin(t * 1.3 + i) * .07; v.userData.oz.rotation.set(t * .5 + i, t * .8, 0); }); halka.scale.setScalar(1 + (t * .5 % 1) * .5);
        yaz(calm ? 999 : Math.max(0, Math.floor((t - bas - .8) * 13)) % 170);
        const Y = yollar[mod], hazir = katman[mod].userData.v > .9;
        paket.forEach((p, i) => { p.visible = hazir && i < Y.length * 3 && !calm; if (!p.visible) return; const [a, b] = Y[i % Y.length], f0 = (t * .45 + i * .381) % 1, f = i % 2 ? 1 - f0 : f0; p.position.set(mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)); });
        if (!drag) yaw *= 1 - k * .15; bos = mix(bos, mx, k * .3);
        g.rotation.set(my * .08, yaw + bos * .3 + (calm ? 0 : Math.sin(t * .4) * .16) + (mod === 2 ? -.12 : .12), 0);
      },
    };
  });
  const sec = i => { mod = i; btns.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); s.ciz(); };
  btns.forEach((b, i) => b.addEventListener('click', () => { user = true; sec(i); }));
  if (!calm) { new IntersectionObserver(e => { near = e[e.length - 1].isIntersecting; }, { threshold: .4 }).observe($('#ders3d')); setInterval(() => { if (near && !user && !drag) sec((mod + 1) % 4); }, 7500); }
  const c = $('#ders3d'); let lx = 0;
  c.addEventListener('pointerdown', e => { drag = 1; lx = e.clientX; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => { const b = c.getBoundingClientRect(); if (drag) { yaw += (e.clientX - lx) * .009; lx = e.clientX; if (calm) s.ciz(); } else { mx = (e.clientX - b.left) / b.width * 2 - 1; my = (e.clientY - b.top) / b.height * 2 - 1; } });
  for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { drag = 0; });
}

// ---------- 3. Kodla yönetilen küpler ----------
{
  const lines = $$('#kodlar button'), src = lines.map(b => b.textContent), NC = 216, G = 2.39996;
  // Satırların sahnede yaptığı iş
  const poz = {
    tek: () => [0, 0, 0, 1], kup: i => [(i % 6 - 2.5) * .5, ((i / 6 | 0) % 6 - 2.5) * .5, ((i / 36 | 0) - 2.5) * .5, .21],
    kure: i => { const y = 1 - 2 * (i + .5) / NC, r = Math.sqrt(1 - y * y); return [Math.cos(i * G) * r * 2, y * 2, Math.sin(i * G) * r * 2, .15]; },
    dalga: (i, t) => { const x = i % 18, z = i / 18 | 0; return [(x - 8.5) * .32, Math.sin(x * .55 + t * 2) * .32 + Math.cos(z * .6 + t * 1.6) * .28, (z - 5.5) * .32, .13]; },
    sarmal: i => { const s = i % 9, k = i / 9 | 0, a = k * .42, y = (k - 11.5) * .2; if (s < 7 && k % 2) return [Math.cos(a + (s % 2) * Math.PI) * 1.25, y + (s - 3) * .02, Math.sin(a + (s % 2) * Math.PI) * 1.25, .13]; const q = s < 7 ? (s - 3) / 3.4 : s === 7 ? 1 : -1; return [Math.cos(a) * 1.25 * q, y, Math.sin(a) * 1.25 * q, s < 7 ? .06 : .15]; },
  };
  let mod = 'tek', eski = 'tek', basla = -9, hiz = .35, simdi = 0, spin = 0, mx = 0, my = 0, pausedTo = 0, i = 0, typed = calm;
  const run = k => {
    const b = lines[k]; lines.forEach(l => l.classList.toggle('calisan', l === b));
    if (b.dataset.sekil && b.dataset.sekil !== mod) { eski = mod; mod = b.dataset.sekil; basla = simdi; } if (b.dataset.hiz) hiz = +b.dataset.hiz;
    $('#cikti').textContent = b.dataset.cikti;
  };
  const s = sahne($('#kup3d'), () => {
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60), g = new THREE.Group(); scene.add(g);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1a1a, .55)); const d = new THREE.DirectionalLight(0xffffff, .8); d.position.set(4, 6, 6); scene.add(d); const p = new THREE.PointLight(0xffffff, .6, 20); p.position.set(-5, -2, 3); scene.add(p);
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshStandardMaterial({ roughness: .35, metalness: .15 }), NC), C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Z = new THREE.Vector3(), X = new THREE.Euler(); m.frustumCulled = false; g.add(m);
    for (let i = 0; i < NC; i++) m.setColorAt(i, C.setScalar(i % 7 === 0 ? .1 : .5 + (i * 7 % 10) * .05));
    return {
      scene, cam, boy() { cam.position.set(0, 2.4, Math.max(10.5, 11.8 / cam.aspect)); cam.lookAt(0, 0, 0); },
      kare(t, dt) {
        simdi = t; spin += dt * hiz; g.rotation.set(my * .25, spin + mx * .5, 0);
        for (let i = 0; i < NC; i++) {
          const f = calm ? 1 : ease((t - basla - (i % 36) * .012) / .95), a = poz[eski](i, t), b = poz[mod](i, t), up = Math.sin(f * Math.PI);
          V.set(mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)).multiplyScalar(1 + up * .55); const s = mix(a[3], b[3], f) * (i || (eski !== 'tek' && mod !== 'tek') ? 1 : 1.002);
          X.set(up * 2.5, up * 3, 0); M.compose(V, Q.setFromEuler(X), Z.setScalar(s)); m.setMatrixAt(i, M);
        }
        m.instanceMatrix.needsUpdate = true;
      },
    };
  });
  const area = $('.kodlama'); area.addEventListener('pointermove', e => { const b = area.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width * 2 - 1; my = (e.clientY - b.top) / b.height * 2 - 1; }, { passive: true });
  const html = lines.map(b => b.innerHTML);
  const finish = () => { typed = true; lines.forEach((b, k) => { b.innerHTML = html[k]; b.classList.remove('bekle'); }); };
  lines.forEach((b, k) => { b.setAttribute('aria-label', src[k].trim()); b.addEventListener('click', () => { finish(); run(k); i = k; pausedTo = performance.now() + 9000; s.ciz(); }); });
  if (calm) run(3);
  else {
    lines.forEach(b => b.classList.add('bekle')); let ch = 0, live = false, busy = false;
    const step = () => {
      if (!live) { busy = false; return; }
      let wait = 3400;
      if (performance.now() < pausedTo) wait = 700;
      else if (!typed) { // önce satır satır yazılır, biten satır çalışır
        const b = lines[i]; b.classList.remove('bekle'); b.classList.add('yaziyor'); b.textContent = src[i].slice(0, ++ch); wait = 38;
        if (ch >= src[i].length) { b.innerHTML = html[i]; b.classList.remove('yaziyor'); run(i); ch = 0; i++; wait = 1500; if (i >= lines.length) { typed = true; i = lines.length - 1; wait = 3400; } }
      } else { i = (i + 1) % lines.length; run(i); }
      setTimeout(step, wait);
    };
    new IntersectionObserver(es => { live = es[es.length - 1].isIntersecting; if (live && !busy) { busy = true; step(); } }, { threshold: .35 }).observe($('#kodlar'));
  }
}
}

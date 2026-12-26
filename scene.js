// Boyun askısındaki 3D kart: ip fiziği (verlet), sürükleme ve çevirme
{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const canvas = document.getElementById('kart'), holder = canvas.parentElement;
let gl = null;
try { gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
catch (e) { canvas.hidden = true; holder.querySelector('img').hidden = false; holder.querySelector('p').hidden = true; }
if (gl) (document.fonts ? document.fonts.load('800 40px Syne').catch(() => {}) : Promise.resolve()).then(() => start(gl));

const QR = '1fc25727f,104a30d41,175e63c5d,17562f35d,17557275d,10508c941,1fd55557f,1d12f00,17c2c857c,d8496a6d,df0f41d6,142f97a9e,1efb5f2bb,1db82e663,94ab84fa,db6229ec,50a85b1,179c0fbed,115869c34,122a90e7e,1de506198,1da8bf645,1474c108e,161a50dff,13d78c7f2,171fb15,1fc678756,105c6df1c,175d511fa,1756eee9f,175cf9fe4,104ae0e1c,1fd8ea7a2'; // linkedin.com/in/arda-kadir-bayar-25791b250

function start(gl) {
  gl.outputEncoding = THREE.sRGBEncoding;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  scene.add(new THREE.AmbientLight(0xffffff, .72));
  const key = new THREE.DirectionalLight(0xffffff, .55); key.position.set(3, 5, 9); scene.add(key);
  const rim = new THREE.PointLight(0xffffff, .5, 30); rim.position.set(-6, 2, 6); scene.add(rim);
  const lamp = new THREE.PointLight(0xffffff, .2, 14); lamp.position.set(2, 2, 4); scene.add(lamp); // fareyi izleyen ışık

  const paint = (w, h, fn) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  };
  const rounded = (w, h, r) => {
    const s = new THREE.Shape(), x = w / 2, y = h / 2;
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s;
  };
  const face = (w, h, map) => {
    const g = new THREE.ShapeGeometry(rounded(w, h, .1), 8), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
    return new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ map, roughness: .5, clearcoat: .8, clearcoatRoughness: .25 }));
  };

  // Kart
  const CW = 2.9, CH = 3.95, card = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rounded(CW, CH, .16), { depth: .18, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3 }), [new THREE.MeshStandardMaterial({ color: 0xf1f1f1, roughness: .5 }), new THREE.MeshStandardMaterial({ color: 0x8f8f8f, roughness: .35, metalness: .3 })]);
  body.position.z = -.09;
  const photo = new THREE.TextureLoader().load('arda-kart.jpg'); photo.encoding = THREE.sRGBEncoding; photo.anisotropy = 8;
  const front = face(2.52, 3.5, photo); front.position.set(0, -.04, .122);
  const back = face(2.52, 3.5, paint(504, 700, x => {
    const g = x.createLinearGradient(0, 0, 504, 700); g.addColorStop(.3, '#0d0d0d'); g.addColorStop(.5, '#4a4a4a'); g.addColorStop(.7, '#0d0d0d');
    x.fillStyle = g; x.fillRect(0, 0, 504, 700); x.fillStyle = '#fff'; x.font = '800 76px Syne, sans-serif';
    x.textAlign = 'center'; x.font = '800 42px Syne, sans-serif'; x.fillText('Arda Kadir Bayar', 252, 92, 440);
    x.fillStyle = '#c4c4c4'; x.font = '500 27px Syne, sans-serif'; x.fillText('Yazılım geliştirici', 252, 136);
    // LinkedIn adresinin QR kodu
    x.fillStyle = '#fff'; x.fillRect(67, 180, 370, 370); x.fillStyle = '#000';
    QR.split(',').forEach((r, i) => [...parseInt(r, 16).toString(2).padStart(33, '0')].forEach((b, k) => { if (b === '1') x.fillRect(103 + k * 9, 216 + i * 9, 9, 9); }));
    x.fillStyle = '#fff'; x.font = '700 30px Syne, sans-serif'; x.fillText("LinkedIn'de bul", 252, 618);
  }));
  back.position.set(0, -.04, -.122); back.rotation.y = Math.PI;
  const metal = new THREE.MeshStandardMaterial({ color: 0x8a8a8a, roughness: .3, metalness: .5 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.13, .035, 10, 28), metal); ring.position.y = CH / 2 + .1;
  const clip = new THREE.Mesh(new THREE.CylinderGeometry(.075, .1, .3, 16), metal); clip.position.y = CH / 2 + .36;
  const clamp = new THREE.Mesh(new THREE.BoxGeometry(.4, .2, .1), metal); clamp.position.y = CH / 2 + .52;
  // Dönme noktası ipin ucu: kart ne yaparsa yapsın askıdan kopmaz
  const hang = new THREE.Group(); hang.position.y = -(CH / 2 + .5);
  hang.add(body, front, back, ring, clip, clamp); card.add(hang); scene.add(card);

  // İp noktaları; son nokta kartın merkezi
  const N = 9, SEG = .5, ARM = CH / 2 + .5, TOP = 5.6, DROP = 8;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const y = i < N ? TOP - i * SEG : TOP - (N - 1) * SEG - ARM, a = calm ? 0 : .3;
    const p = new THREE.Vector3(Math.sin(a) * (TOP - y), TOP - (TOP - y) * Math.cos(a), 0);
    if (!calm) p.y += DROP;
    return { p, o: p.clone() };
  });
  // Perde açılınca askı yukarıdan iner
  let fall = calm ? 0 : -1, speed = 0;
  if (!calm) (window.perde || Promise.resolve()).then(() => { fall = DROP; });

  // Kumaş şerit
  const S = 48, pos = new Float32Array((S + 1) * 6), uv = new Float32Array((S + 1) * 4), idx = [];
  for (let i = 0; i <= S; i++) { uv.set([0, i / S * 1.6, 1, i / S * 1.6], i * 4); if (i < S) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); rg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); rg.setIndex(idx);
  const tape = paint(96, 720, x => {
    x.fillStyle = '#161616'; x.fillRect(0, 0, 96, 720); x.fillStyle = '#2d2d2d'; x.fillRect(0, 0, 5, 720); x.fillRect(91, 0, 5, 720);
    x.translate(48, 360); x.rotate(Math.PI / 2); x.fillStyle = '#fff'; x.font = '800 42px Syne, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ARDA KADİR BAYAR', 0, 0);
  });
  tape.wrapT = THREE.RepeatWrapping;
  const strap = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: tape, side: THREE.DoubleSide })); strap.frustumCulled = false; scene.add(strap);

  // Karttan tutunca çekilir, yanındaki boşluktan sürükleyince her yöne döner, kısa dokunuş arkasını çevirir
  const ray = new THREE.Raycaster(), m = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(), grab = new THREE.Vector3();
  let held = false, turning = false, moved = 0, lx = 0, ly = 0, W = 1, H = 1;
  let face0 = 0, yaw = 0, yv = 0, pitch = 0, pv = 0, tiltX = 0, tiltY = 0;
  let at = N; // tutulan nokta: N kart, küçükler ip
  const nearRope = () => {
    let k = -1, best = .42;
    for (let i = 1; i < N; i++) for (const f of [0, .5]) {
      const a = pts[i].p, b = pts[i - 1].p, l = Math.hypot(hit.x - a.x - (b.x - a.x) * f, hit.y - a.y - (b.y - a.y) * f);
      if (l < best) { best = l; k = i; }
    }
    return k;
  };
  const aim = e => {
    const b = canvas.getBoundingClientRect();
    m.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2);
    ray.setFromCamera(m, cam); ray.ray.intersectPlane(plane, hit);
    return ray.intersectObject(body).length > 0;
  };
  canvas.addEventListener('pointerdown', e => {
    plane.constant = -pts[N].p.z;
    const onCard = aim(e), k = onCard ? N : nearRope();
    held = k > 0; turning = !held; if (held) at = k; moved = 0; lx = e.clientX; ly = e.clientY;
    if (held) grab.copy(hit).sub(pts[at].p);
    canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', e => {
    const on = aim(e), dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    lamp.position.set(hit.x, hit.y, 3.5);
    if (held || turning) moved += Math.abs(dx) + Math.abs(dy);
    if (turning) { yv = dx * .011; pv = dy * .011; yaw += yv; pitch = THREE.MathUtils.clamp(pitch + pv, -1.1, 1.1); }
    else if (held) { yv += dx * .0016; pv += dy * .0012; }
    else {
      const k = on ? -1 : nearRope();
      canvas.style.cursor = on || k > 0 ? 'grab' : 'move';
      if (k > 0) pts[k].o.x -= THREE.MathUtils.clamp(dx * .004, -.08, .08); // fare değince ip titrer
      tiltY = THREE.MathUtils.clamp((hit.x - pts[N].p.x) * .16, -.45, .45);
      tiltX = THREE.MathUtils.clamp((pts[N].p.y - hit.y) * .12, -.35, .35);
    }
    if (calm) frame();
  });
  canvas.addEventListener('pointerleave', () => { tiltX = tiltY = 0; });
  const drop = () => {
    if (held && at === N && moved < 6) face0 += Math.PI;
    else if (turning) {
      // Hızına göre birkaç tur atıp en yakın yüzde durur
      face0 = Math.round((yaw + yv * 14) / Math.PI) * Math.PI;
    }
    held = turning = false; canvas.style.cursor = '';
    if (calm) { yaw = face0; pitch = 0; frame(); }
  };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('touchstart', e => { if (aim(e.touches[0]) || nearRope() > 0) e.preventDefault(); }, { passive: false });

  const d = new THREE.Vector3(), goal = new THREE.Vector3();
  const mass = i => i === 0 ? 0 : held && i === at ? .02 : i === N ? .18 : 1; // küçük değer = ağır
  function physics() {
    if (fall < 0) return;
    if (fall > 0) {
      speed = Math.min(speed + .0022, .13, .02 + fall * .06); fall = Math.max(0, fall - speed); if (fall < .01) fall = 0;
      pts[0].p.y = pts[0].o.y = TOP + fall;
    }
    pts.forEach((q, i) => {
      if (!i) return;
      const x = q.p.x, y = q.p.y, z = q.p.z;
      let vx = (x - q.o.x) * .988, vy = (y - q.o.y) * .988, vz = (z - q.o.z) * .988;
      const v = Math.hypot(vx, vy, vz); if (v > .16) { vx *= .16 / v; vy *= .16 / v; vz *= .16 / v; } // hız sınırı: kart fırlamasın
      q.p.x += vx; q.p.y += vy - .0032; q.p.z += vz;
      q.o.set(x, y, z);
    });
    if (held) {
      goal.copy(hit).sub(grab); goal.z = at === N ? 1.6 : .5; d.copy(goal).sub(pts[0].p);
      const max = Math.min(at, N - 1) * SEG + (at === N ? ARM : 0) + .3; if (d.length() > max) goal.copy(pts[0].p).add(d.setLength(max));
      pts[at].p.lerp(goal, .12);
    }
    for (let k = 0; k < 24; k++) for (let i = 0; i < N; i++) {
      const a = pts[i].p, b = pts[i + 1].p, L = i === N - 1 ? ARM : SEG;
      d.copy(b).sub(a); const len = d.length() || 1e-4, f = (len - L) / len;
      const ma = mass(i), mb = mass(i + 1), wa = ma / (ma + mb), wb = mb / (ma + mb);
      a.addScaledVector(d, f * wa); b.addScaledVector(d, -f * wb);
    }
    if (held) pts[at].o.lerp(pts[at].p, .5);
    const vx = pts[N].p.x - pts[N].o.x;
    if (turning) { yv *= .96; pv *= .96; return; } // durup bırakınca kendi kendine savrulmasın
    yv += (face0 + tiltY + THREE.MathUtils.clamp(vx * 5, -.9, .9) - yaw) * .012; yv *= .945; yaw += yv;
    pv += (tiltX - pitch) * .012; pv *= .945; pitch += pv;
  }
  // Kartın arkasında süzülen 3D kod işaretleri
  const signs = new THREE.Group(), glass = [0x3a3a3a, 0x1a1a1a].map(color => new THREE.MeshPhysicalMaterial({ color, roughness: .28, clearcoat: 1, clearcoatRoughness: .15 })); signs.position.z = -3; scene.add(signs);
  const tube = (g, points, r, mat, soft) => {
    const v = points.map(p => new THREE.Vector3(p[0], p[1], 0)), path = soft ? new THREE.CatmullRomCurve3(v) : new THREE.CurvePath();
    if (!soft) v.slice(1).forEach((p, i) => path.add(new THREE.LineCurve3(v[i], p)));
    if (soft) g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 40, r, 14), mat)); else path.curves.forEach(l => g.add(new THREE.Mesh(new THREE.TubeGeometry(l, 1, r, 14), mat)));
    (soft ? [v[0], v[v.length - 1]] : v).forEach(p => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat); b.position.copy(p); g.add(b); });
  };
  const brace = f => [[.3 * f, .8], [.05 * f, .7], [0, .3], [-.28 * f, 0], [0, -.3], [.05 * f, -.7], [.3 * f, -.8]];
  const draws = {
    etiket: (g, m) => { tube(g, [[-.6, .5], [-1.15, 0], [-.6, -.5]], .12, m); tube(g, [[.22, .72], [-.22, -.72]], .12, m); tube(g, [[.6, .5], [1.15, 0], [.6, -.5]], .12, m); },
    suslu: (g, m) => { [-1, 1].forEach(f => { const h = new THREE.Group(); h.position.x = f * .5; tube(h, brace(-f), .11, m, true); g.add(h); }); },
    ag: (g, m) => { const p = [[-.7, .5], [-.7, -.5], [0, .8], [0, 0], [0, -.8], [.75, 0]]; p.forEach(a => { const b = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 16), m); b.position.set(a[0], a[1], 0); g.add(b); }); [[0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5], [0, 4], [1, 2]].forEach(e => tube(g, [p[e[0]], p[e[1]]], .028, m)); },
    diyez: (g, m) => { [[[-.2, .7], [-.4, -.7]], [[.4, .7], [.2, -.7]], [[-.65, .26], [.7, .26]], [[-.7, -.26], [.65, -.26]]].forEach(l => tube(g, l, .1, m)); },
    kup: (g, m) => { g.add(new THREE.Mesh(new THREE.BoxGeometry(.95, .95, .95), m)); },
  };
  const floats = [['etiket', -3.7, 2.9, 0, 1, 0], ['suslu', 3.9, 1.7, -1, 1.1, 0], ['ag', -3.5, -2.6, -.5, 1, 0], ['diyez', 3.5, -2.3, .4, .85, 1], ['kup', -2.6, .3, -2.5, .7, 1], ['etiket', 2.9, 4.1, -3, .8, 1], ['suslu', -5.2, .4, -3, .75, 1], ['kup', 5, -.4, -3, .5, 0]].map(([k, x, y, z, s, c], i) => {
    const g = new THREE.Group(); draws[k](g, glass[c]); g.scale.setScalar(s); g.userData = { x, y, z, i }; signs.add(g); return g;
  });
  let px = 0, py = 0, sx = 0, sy = 0, spread = 1;
  if (!calm) addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  function drift(t) {
    sx += (px - sx) * .05; sy += (py - sy) * .05;
    floats.forEach(g => { const { x, y, z, i } = g.userData, far = 1 + z * .22; g.position.set(x * spread - sx * .5 * far, y + Math.sin(t * .7 + i * 1.9) * .22 + sy * .35 * far + fall * .5 * (1 + i % 3 * .4), z); g.rotation.set(Math.sin(t * .5 + i) * .35 + sy * .3, Math.sin(t * .42 + i * 2.3) * .7 + sx * .5, Math.sin(t * .33 + i) * .18); });
    signs.visible = fall >= 0;
  }
  const side = new THREE.Vector3();
  function place() {
    const a = pts[N - 1].p, c = pts[N].p;
    card.position.copy(a);
    card.rotation.set(0, 0, 0);
    card.rotateZ(Math.atan2(c.x - a.x, a.y - c.y));
    card.rotateX(pitch - Math.atan2(c.z - a.z, Math.hypot(a.y - c.y, c.x - a.x))); card.rotateY(yaw);
    const line = new THREE.CatmullRomCurve3(pts.slice(0, N).map(q => q.p));
    const turn = .95 * Math.sin(2 * yaw); // kart dönerken şerit de burulur
    for (let i = 0; i <= S; i++) {
      const t = i / S, p = line.getPoint(t), g = line.getTangent(t), w = .19 * (t > .95 ? 1 - (t - .95) * 3 : 1);
      side.set(-g.y, g.x, 0).normalize().applyAxisAngle(g, -turn * t * t).multiplyScalar(w);
      pos.set([p.x + side.x, p.y + side.y, p.z + side.z, p.x - side.x, p.y - side.y, p.z - side.z], i * 6);
    }
    rg.attributes.position.needsUpdate = true;
  }
  function frame() { if (calm && held) for (let i = 0; i < 6; i++) physics(); place(); drift(calm ? 2 : performance.now() / 1000); gl.render(scene, cam); }
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(W, H, false);
    cam.aspect = W / H; cam.position.z = Math.max(5 / Math.tan(Math.PI / 12), 2.3 / Math.tan(Math.PI / 12) / (holder.clientWidth / H));
    spread = Math.min(1, cam.position.z * .268 * holder.clientWidth / H / 4.6);
    // Tuval tüm girişi kaplar, kart kendi sütununda ortalanır
    const a = canvas.getBoundingClientRect(), b = holder.getBoundingClientRect();
    cam.setViewOffset(W, H, a.left + W / 2 - (b.left + b.width / 2), 0, W, H);
    frame();
  }
  THREE.DefaultLoadingManager.onLoad = frame;
  const fit = new ResizeObserver(size); fit.observe(holder); fit.observe(canvas);
  if (calm) return;
  let last = 0, left = 0;
  const loop = ms => {
    left = Math.min(left + (ms - last), 250); last = ms;
    while (left >= 1000 / 120) { physics(); left -= 1000 / 120; }
    frame();
  };
  const seen = new IntersectionObserver(es => gl.setAnimationLoop(es[0].isIntersecting ? loop : null)); seen.observe(holder);
}
}

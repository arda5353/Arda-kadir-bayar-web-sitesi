// Akbot: fareyi gözleriyle izleyen, etrafında hesap küpleri dönen, sorulara cevap veren 3D robot
{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const canvas = document.getElementById('robot3d'), $$ = s => [...document.querySelectorAll(s)];
const links = $$('.hesap a');

// ---------- Konuşma: cevap harf harf yazılır, ekran okuyucu tamamını bir kerede duyar ----------
const bubble = document.getElementById('balon'), full = document.getElementById('balon-oku'); let hush = 0, typing = 0, talkEnd = 0;
const say = (text, quiet) => {
  clearInterval(typing); clearTimeout(hush); if (!quiet) full.textContent = text; bubble.classList.add('ac'); talkEnd = performance.now() + text.length * 22;
  if (calm) { bubble.textContent = text; return; }
  let n = 0; bubble.textContent = ''; typing = setInterval(() => { bubble.textContent = text.slice(0, ++n); if (n >= text.length) { clearInterval(typing); hush = setTimeout(() => bubble.classList.remove('ac'), quiet ? 4500 : 8000); } }, 22);
};
const event = (name, detail) => dispatchEvent(new CustomEvent(name, { detail }));
// Yazılan cümlede geçen kelimeye göre hazır cevap
const plain = s => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const answers = [
  [/dans|oyna|dance/, 'Müziği aç!', 'dans'],
  [/insta|gmail|mail|posta|youtube|github|linkedin|iletisim|ulas/, 'Etrafımdaki küplerden birine dokun, hesabı açılır.', 'goster'],
  [/proje|hayat|nfc/, 'HayatNFC. Ekip arkadaşlarıyla yaptığı acil sağlık kimliği.'],
  [/dil|python|java|html|css|c#|kodla|biliyor/, 'Python, C#, JavaScript, HTML ve CSS. Robotik kodlama da var.'],
  [/sertifika|belge/, 'Yedi belgesi var. Hepsi Portfolyo bölümünde, dokununca büyüyor.'],
  [/yapay|zeka|hackathon/, 'Yapay zekâ hackathonunda ikinci oldu, Python projelerinde de kullanıyor.'],
  [/yaris|odul|derece|birinci/, 'İki birinciliği, bir de hackathon ikinciliği var.'],
  [/staj|deneyim|italya|geolumen|telekom|calis/, "İtalya'da Geolumen'de ve Ankara'da Türk Telekom'da staj yaptı."],
  [/okul|universite|ders|okuyor|bolum/, "Karabük Üniversitesi'nde bulut bilişim okuyor."],
  [/nerede|nereli|sehir|ankara|yasiyor/, "Ankara'da yaşıyor."],
  [/akbot|adin|sen kim/, 'Ben Akbot, bu sitenin robotuyum. Cevaplarım hazır ama danslarım canlı.'],
  [/kim|arda|hakkinda/, "Bulut bilişim öğrencisi ve yazılım geliştirici. Ankara'da yaşıyor."],
  [/selam|merhaba|slm|naber|hey/, 'Selam! Arda hakkında ne bilmek istersin?'],
  [/tesekkur|sagol|eyvallah/, 'Ne demek, her zaman!'],
];
// Cevap hem yazılan satırın altında hem Akbot'un balonunda görünür
const reply = document.getElementById('cevap');
const ask = text => {
  text = text.trim(); if (!text) return; const hit = answers.find(a => a[0].test(plain(text))), out = hit ? hit[1] : "Bunu bilmiyorum. Gmail küpüne dokunup Arda'ya sorabilirsin.";
  reply.hidden = false; reply.children[0].textContent = text; reply.children[1].textContent = out; reply.classList.remove('yeni'); void reply.offsetWidth; reply.classList.add('yeni');
  say(out, true); event('akbot', hit ? hit[2] || 'sevin' : 'uzgun');
  // Telefonda klavye kapanır ki cevap görünsün; dans ve küpler için sahneye çıkılır
  if (matchMedia('(hover:none)').matches) field.blur();
  setTimeout(() => (hit && hit[2] ? canvas : reply).scrollIntoView({ block: hit && hit[2] ? 'center' : 'nearest', behavior: calm ? 'auto' : 'smooth' }), 60);
};
const field = document.getElementById('satir');
document.getElementById('sor').addEventListener('submit', e => { e.preventDefault(); ask(field.value); field.value = ''; });
$$('.meydan .sorular button').forEach(b => b.addEventListener('click', () => ask(b.textContent)));

let gl = null;
try { gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { canvas.hidden = true; }
if (gl) {
  gl.outputEncoding = THREE.sRGBEncoding;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 60);
  cam.position.set(0, .35, 13.5); cam.lookAt(0, -.1, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3a3a, .75));
  const key = new THREE.DirectionalLight(0xffffff, .6); key.position.set(4, 6, 8); scene.add(key);
  const rim = new THREE.PointLight(0xffffff, .7, 30); rim.position.set(-6, 3, -2); scene.add(rim);

  const shell = color => new THREE.MeshPhysicalMaterial({ color, roughness: .35, clearcoat: .7, clearcoatRoughness: .2 });
  const dark = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0c, roughness: .2, clearcoat: 1, clearcoatRoughness: .08 });
  const grey = new THREE.MeshStandardMaterial({ color: 0x6d6d6d, roughness: .4, metalness: .4 });
  const glow = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const shape = (w, h, r) => {
    const s = new THREE.Shape(), x = w / 2, y = h / 2, k = r * .4477;
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.bezierCurveTo(x - k, -y, x, -y + k, x, -y + r); s.lineTo(x, y - r); s.bezierCurveTo(x, y - k, x - k, y, x - r, y);
    s.lineTo(-x + r, y); s.bezierCurveTo(-x + k, y, -x, y - k, -x, y - r); s.lineTo(-x, -y + r); s.bezierCurveTo(-x, -y + k, -x + k, -y, -x + r, -y); return s;
  };
  // Köşeleri yuvarlatılmış kutu
  const block = (w, h, d, r, b, mat) => {
    const g = new THREE.ExtrudeGeometry(shape(w - 2 * b, h - 2 * b, r), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 8, curveSegments: 14 });
    g.translate(0, 0, -(d - 2 * b) / 2); return new THREE.Mesh(g, mat);
  };
  const put = (o, x, y, z, to) => { o.position.set(x, y, z); to.add(o); return o; };

  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), rg = x.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, '#000000d0'); rg.addColorStop(1, '#00000000'); x.fillStyle = rg; x.fillRect(0, 0, 128, 128);
  const shadeMap = new THREE.CanvasTexture(c), tags = [];

  function build(name, side, color) {
    const white = shell(color), bot = new THREE.Group(), head = new THREE.Group(), torso = new THREE.Group(); scene.add(bot); bot.add(torso, head);
    // Kafa ve yüz
    head.position.y = .85; head.add(block(2.9, 2.05, 1.7, .5, .22, white));
    put(block(2.35, 1.45, .2, .4, .06, dark), 0, 0, .84, head);
    const face = new THREE.Group(); face.position.z = .97; head.add(face);
    const eye = x => put(new THREE.Mesh(new THREE.ShapeGeometry(shape(.34, .56, .165), 12), glow), x, .1, 0, face);
    const arc = (r, t, x, y) => put(new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 24, Math.PI), glow), x, y, 0, face);
    const eyes = [eye(-.48), eye(.48)], happy = [arc(.2, .055, -.48, .05), arc(.2, .055, .48, .05)];
    const mouth = arc(.15, .035, 0, -.3); mouth.rotation.z = Math.PI;
    for (const s of [-1, 1]) { const ear = put(new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .22, 28), grey), s * 1.52, 0, 0, head); ear.rotation.z = Math.PI / 2; }
    put(new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .5, 12), grey), 0, 1.24, 0, head);
    const lamp = put(new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })), 0, 1.56, 0, head);
    // Gövde ve kollar
    put(new THREE.Mesh(new THREE.CylinderGeometry(.3, .38, .3, 24), grey), 0, -.3, 0, torso);
    put(block(1.75, 1.5, 1.25, .42, .2, white), 0, -1.15, 0, torso);
    put(block(1.24, .72, .1, .18, .03, dark), 0, -1.1, .62, torso);
    const bars = [-.3, -.15, 0, .15, .3].map(x => put(new THREE.Mesh(new THREE.PlaneGeometry(.07, .17), glow), x, -1.27, .69, torso));
    // Göğsündeki isim
    const tag = document.createElement('canvas'); tag.width = 512; tag.height = 144;
    const tagMap = new THREE.CanvasTexture(tag);
    tags.push(() => {
      const p = tag.getContext('2d'); p.clearRect(0, 0, 512, 144); p.fillStyle = '#fff'; p.font = '800 96px Syne, sans-serif'; p.textAlign = 'center'; p.textBaseline = 'middle';
      p.fillText(name, 256, 68, 490); tagMap.needsUpdate = true;
    });
    put(new THREE.Mesh(new THREE.PlaneGeometry(1.08, .304), new THREE.MeshBasicMaterial({ map: tagMap, transparent: true })), 0, -.99, .69, torso);
    const arms = [-1, 1].map(s => {
      const g = new THREE.Group(); g.position.set(s * 1.02, -.72, 0); torso.add(g);
      put(new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 16), grey), 0, 0, 0, g);
      put(block(.34, .85, .36, .1, .07, white), s * .1, -.48, 0, g);
      put(new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 16), dark), s * .1, -1, 0, g);
      return g;
    });
    const shade = put(new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: shadeMap, transparent: true, depthWrite: false })), 0, -2.43, 0, scene); shade.rotation.x = -Math.PI / 2;
    return { side, bot, head, torso, face, eyes, happy, mouth, lamp, bars, arms, shade, gx: 0, gy: 0, blink: 1500 + side * 700 };
  }
  const bots = [build('AKBOT', 1, 0xe6e6e6)];
  const names = () => tags.forEach(f => f());
  names(); if (document.fonts) document.fonts.load('800 96px Syne', 'AKBOT').then(() => { names(); if (calm) draw(); }).catch(() => {});

  // Konuşurken etrafında yükselen kod işaretleri
  const marks = ['{ }', '</>', '01', 'AI', '( )', '#', '=='].map(text => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const p = c.getContext('2d'); p.fillStyle = '#fff'; p.font = '700 84px "Space Mono", monospace'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText(text, 128, 64);
    const s = put(new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })), 0, 0, -1, scene); s.visible = false; return s;
  });

  const mix = (a, b, k) => a + (b - a) * k, lim = v => Math.max(-1, Math.min(1, v));

  // Işıklı platform ve yükselen toz
  put(new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, .28, 64), dark), 0, -2.6, 0, scene);
  const flat = (r1, r2, o) => { const m = new THREE.Mesh(new THREE.RingGeometry(r1, r2, 90), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; };
  flat(1.6, 1.66, .95).position.y = -2.45; const waves = [0, 1, 2].map(() => { const w = flat(.985, 1, 0); w.position.y = -2.72; return w; });
  const DN = 150, dust = new Float32Array(DN * 3), seed = Float32Array.from({ length: DN * 3 }, Math.random), dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  scene.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffffff, size: .045, transparent: true, opacity: .55, depthWrite: false })));

  // Etrafında dönen küpler: gerçek hesaplar ve aralarını dolduran kod işaretleri
  const orbit = new THREE.Group(); scene.add(orbit);
  const brand = { linkedin: 0x0a66c2, github: 0x6e40c9, instagram: 0xd62976, gmail: 0xea4335, youtube: 0xff0000 };
  const cube = (a, text) => {
    const g = new THREE.Group(), base = new THREE.Color(a ? 0xe9e9e9 : 0x262626).convertSRGBToLinear(), mat = shell(base), c = document.createElement('canvas'); c.width = c.height = 256; const p = c.getContext('2d'); p.fillStyle = '#fff';
    if (a) { p.scale(256 / 24, 256 / 24); p.fill(new Path2D(document.querySelector('#' + a.dataset.ikon + ' path').getAttribute('d')), 'evenodd'); }
    else { p.font = '700 104px "Space Mono", monospace'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText(text, 128, 132); }
    const map = new THREE.CanvasTexture(c); map.anisotropy = 8; const ink = new THREE.MeshBasicMaterial({ map, transparent: true, color: a ? 0x0b0b0b : 0xbdbdbd });
    const body = block(1.5, 1.5, .5, .34, .1, mat); body.userData.i = tiles.length; g.add(body);
    for (const s of [1, -1]) { const f = put(new THREE.Mesh(new THREE.PlaneGeometry(a ? .84 : 1, a ? .84 : 1), ink), 0, 0, s * .262, g); if (s < 0) f.rotation.y = Math.PI; }
    orbit.add(g); tiles.push({ g, a, mat, ink, body, base, tint: new THREE.Color(a ? brand[a.dataset.ikon] : 0x262626).convertSRGBToLinear(), h: 0 });
  };
  const tiles = [], fill = ['</>', 'AI', '{ }']; let used = 0;
  for (let i = 0; i < Math.max(5, links.length); i++) { const k = links.length >= 5 ? i : i % 2 ? -1 : i / 2; if (links[k] && k >= 0) cube(links[k]); else cube(null, fill[used++ % 3]); }

  let tx = 0, ty = 0, seenAt = -1e9, joy = -1e9, sad = -1e9, dance = -1e9, show = -1e9, idle = 0, now = 0, prev = 0;
  let hot = -1, off = .5, vel = 0, held = false, moved = 0, lx = 0, rx = 4.7, ry = .5, big = 1;
  const lookAt = (px, py) => {
    const b = canvas.getBoundingClientRect();
    tx = lim((px - b.left - b.width / 2) / Math.max(320, innerWidth * .45)); ty = lim((py - b.top - b.height * .4) / Math.max(260, innerHeight * .5)); seenAt = now;
  };
  addEventListener('akbot', e => { const k = e.detail; if (k === 'uzgun') sad = now; else joy = now; if (k === 'dans') dance = now; if (k === 'goster') show = now; if (calm) draw(); });
  field.addEventListener('input', () => { const b = field.getBoundingClientRect(); lookAt(b.left + Math.min(b.width, field.value.length * 9), b.top); });
  const pickHot = i => { if (i === hot) return; hot = i; canvas.style.cursor = i >= 0 ? 'pointer' : 'grab'; if (i >= 0) say(tiles[i].a.dataset.soz, true); if (calm) draw(); };
  links.forEach(a => { const i = tiles.findIndex(t => t.a === a); for (const n of ['pointerenter', 'focus']) a.addEventListener(n, () => pickHot(i)); for (const n of ['pointerleave', 'blur']) a.addEventListener(n, () => pickHot(-1)); });
  const ray = new THREE.Raycaster(), m2 = new THREE.Vector2();
  const under = e => {
    const b = canvas.getBoundingClientRect(); m2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(m2, cam);
    const hit = ray.intersectObjects([...tiles.map(t => t.body), bots[0].head, bots[0].torso], true)[0]; if (!hit) return -1;
    const i = hit.object.userData.i; return i === undefined ? -2 : tiles[i].a ? i : -1; // -2: Akbot'un kendisi
  };
  // Sürükleyince küpler döner, küpe dokununca hesap açılır
  canvas.addEventListener('pointerdown', e => { held = true; moved = 0; lx = e.clientX; vel = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    lookAt(e.clientX, e.clientY); if (held) { const d = e.clientX - lx; lx = e.clientX; moved += Math.abs(d); vel = -d * .006; off += vel; if (calm) draw(); if (moved > 6) return; }
    if (e.pointerType === 'mouse') { const u = under(e); pickHot(Math.max(-1, u)); if (u === -2) canvas.style.cursor = 'pointer'; }
  });
  canvas.addEventListener('pointerup', e => {
    held = false; if (moved > 6) return; const u = under(e);
    if (u >= 0) tiles[u].a.click(); else if (u === -2) { say("Selam, ben Akbot! Arda'yı bana sorabilirsin."); joy = now; if (calm) draw(); }
  });
  canvas.addEventListener('pointercancel', () => { held = false; }); canvas.addEventListener('pointerleave', () => pickHot(-1));

  function draw() {
    const t = now / 1000, dt = Math.min(.05, (now - prev) / 1000); prev = now;
    const j = calm && joy >= 0 ? .5 : (now - joy) / 1000, glad = j < 3, down = sad > joy && now - sad < 2600, talking = !calm && performance.now() < talkEnd, showing = now - show < 5000;
    if (now - seenAt > 3500 && now > idle) { tx = Math.random() * 1.4 - .7; ty = Math.random() * .8 - .4; idle = now + 1400 + Math.random() * 1800; }
    // Küpler
    if (!calm) { if (!held) { off += vel; vel *= .95; } off += dt * (hot >= 0 || held ? 0 : showing ? 1.4 : .3); }
    tiles.forEach((k, i) => {
      const a = off + i / tiles.length * Math.PI * 2, s = Math.sin(a), on = i === hot || (showing && k.a) ? 1 : 0; k.h = calm ? on : mix(k.h, on, .14);
      k.g.position.set(Math.cos(a) * rx, .05 - s * ry + Math.sin(t * 1.3 + i * 1.7) * .13 + k.h * .25, s * 2.3 + k.h * .7);
      k.g.scale.setScalar(big * (k.a ? 1 : .68) * (1 + k.h * .24)); k.g.rotation.set(Math.sin(t * .9 + i) * .16 * (1 - k.h), Math.sin(t * .7 + i * 2) * .5 * (1 - k.h) - Math.cos(a) * .25, Math.sin(t * .8 + i) * .07);
      k.mat.color.copy(k.base).lerp(k.tint, k.h); if (k.a) k.ink.color.setScalar(k.h);
    });
    if (hot >= 0) { const p = tiles[hot].g.position; tx = lim(p.x / 4); ty = lim(-(p.y - .8) / 3.5); seenAt = now; }
    waves.forEach((w, i) => { const f = calm ? (i + 1) / 4 : (t * .22 + i / 3) % 1; const q = 1.95 + f * (rx - .2); w.scale.set(q, 1.95 + f * .8, 1); w.material.opacity = (1 - f) * .42; });
    for (let i = 0; i < DN; i++) { const a = seed[i * 3] * 6.283 + t * .06, r = 1.2 + seed[i * 3 + 1] * rx * 1.1; dust[i * 3] = Math.cos(a) * r; dust[i * 3 + 1] = -2.7 + (seed[i * 3 + 2] + t * .035 * (1 + seed[i * 3])) % 1 * 5.6; dust[i * 3 + 2] = Math.sin(a) * r * .6 - .5; } dg.attributes.position.needsUpdate = true;
    // Akbot
    const hop = j < .7 ? Math.sin(j / .7 * Math.PI) : 0, ds = (now - dance) / 1000, dk = calm ? 0 : Math.max(0, Math.min(1, ds * 3, (6 - ds) * 2)), beat = t * 7.5;
    bots.forEach(b => {
      const sway = Math.sin(t * 1.7); b.gx = mix(b.gx, tx, .09); b.gy = mix(b.gy, down ? .7 : ty, .09); const gx = b.gx, gy = b.gy;
      b.head.rotation.set(gy * .38 + (talking ? Math.sin(t * 7) * .035 : 0), gx * .75 + (down ? Math.sin(t * 6) * .18 : 0), -gx * .06 + Math.sin(beat + .6) * .16 * dk);
      b.torso.rotation.y = mix(b.torso.rotation.y, gx * .32, .05); b.face.position.set(gx * .2, -gy * .13, .97);
      if (now > b.blink + 150) b.blink = now + 1600 + Math.random() * 3200;
      const smile = glad || dk > 0; b.eyes.forEach(e => { e.visible = !smile; e.scale.y = now > b.blink ? .1 : 1; }); b.happy.forEach(e => { e.visible = smile; });
      b.mouth.rotation.z = down ? 0 : Math.PI; b.mouth.scale.y = talking ? .4 + 1.1 * Math.abs(Math.sin(t * 11)) : 1;
      const lift = .08 + sway * .07 + hop * .55 + Math.abs(Math.sin(beat)) * .28 * dk;
      b.bot.position.set(Math.sin(beat / 2) * .3 * dk, lift, 0); b.bot.rotation.set(0, ds > 2.6 && ds < 3.8 ? (1 - Math.cos((ds - 2.6) / 1.2 * Math.PI)) * Math.PI : 0, Math.sin(beat) * .13 * dk); b.shade.scale.setScalar(1 - lift * .4);
      b.arms.forEach((g, i) => {
        const o = i ? 1 : -1, point = hot >= 0 && tiles[hot].g.position.x * o > .5; // küpü eliyle gösterir
        const aim = dk ? 1.5 + Math.sin(beat + (i ? 0 : Math.PI)) * 1.1 : point ? 1.75 : i && j > .4 && glad ? 2.5 + Math.sin(j * 13) * .35 : .12 + sway * .05 + hop * 1.1;
        g.rotation.z = mix(g.rotation.z, o * aim, .2);
      });
      b.lamp.material.color.setScalar(.55 + .45 * Math.sin(t * (talking ? 14 : 3.2))); b.bars.forEach((m, i) => { m.scale.y = .45 + .55 * Math.abs(Math.sin(t * (talking || dk ? 9 : 2.6) + i * .9)); });
    });
    marks.forEach((h, i) => {
      const k = (j - .2 - i * .22) / 2.2; h.visible = k > 0 && k < 1; if (!h.visible) return;
      h.position.set((i % 2 ? 1 : -1) * (1.7 + (i * .37) % .9) + Math.sin(k * 4 + i) * .2, -1.2 + k * 3.6, -.8);
      h.scale.set(1.3, .65, 1); h.material.opacity = Math.min(1, k * 5, (1 - k) * 2.5) * .8;
    });
    gl.render(scene, cam);
  }
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false);
    const wide = w > 700; rx = wide ? 4.7 : 2.15; ry = wide ? .95 : 2.05; big = wide ? 1 : .66;
    cam.aspect = w / h; cam.position.set(0, wide ? 1.7 : 1.2, Math.max(13.6, (wide ? 6 : 2.95) / cam.aspect / .2493)); cam.lookAt(0, wide ? -.05 : -.1, 0); cam.updateProjectionMatrix(); draw();
  };
  new ResizeObserver(size).observe(canvas);
  if (!calm) new IntersectionObserver(es => gl.setAnimationLoop(es[0].isIntersecting ? ms => { now = ms; draw(); } : null)).observe(canvas);
}
}

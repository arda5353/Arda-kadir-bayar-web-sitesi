// Akbot: fareyi gözleriyle izleyen, sorulara cevap veren 3D robot
{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const canvas = document.getElementById('robot3d'), holder = canvas.parentElement;
let gl = null;
try { gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { holder.hidden = true; }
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
    const shade = put(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: shadeMap, transparent: true, depthWrite: false })), 0, -2.55, 0, scene); shade.rotation.x = -Math.PI / 2 + .12;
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
  let tx = 0, ty = 0, seenAt = -1e9, joy = -1e9, talk = 0, idle = 0, now = 0;
  const lookAt = (px, py) => {
    const b = canvas.getBoundingClientRect();
    tx = lim((px - b.left - b.width / 2) / Math.max(320, innerWidth * .45)); ty = lim((py - b.top - b.height * .4) / Math.max(260, innerHeight * .5));
    seenAt = now;
  };
  // Cevap harf harf yazılır; ekran okuyucu tamamını bir kerede duyar
  const bubble = document.getElementById('balon'), full = document.getElementById('balon-oku'); let hush = 0, typing = 0;
  const say = text => {
    clearInterval(typing); clearTimeout(hush); full.textContent = text; bubble.classList.add('ac');
    if (calm) { bubble.textContent = text; return; }
    let n = 0; bubble.textContent = ''; typing = setInterval(() => { bubble.textContent = text.slice(0, ++n); if (n >= text.length) { clearInterval(typing); hush = setTimeout(() => bubble.classList.remove('ac'), 7000); } }, 24);
    talk = now + text.length * 24;
  };
  const cheer = text => { joy = now; say(text); if (calm) draw(); };
  canvas.addEventListener('click', () => cheer("Selam, ben Akbot!\nArda hakkında bir soru seç."));
  let dance = -1e9; addEventListener('akbot-dans', () => { cheer('Müziği aç!'); dance = now; });
  document.querySelectorAll('.sorular button').forEach(b => b.addEventListener('click', () => { lookAt(...(q => [q.left + q.width / 2, q.top])(b.getBoundingClientRect())); cheer(b.dataset.cevap); }));
  const watch = e => { const b = e.target.getBoundingClientRect(); lookAt(b.left + Math.min(b.width, e.target.value.length * 9), b.top + 30); };
  document.querySelectorAll('#satir').forEach(el => { el.addEventListener('focus', watch); el.addEventListener('input', watch); });

  function draw() {
    const t = now / 1000, j = calm && joy >= 0 ? .5 : (now - joy) / 1000, glad = j < 3, talking = now < talk;
    // Bir süre hareket yoksa etrafa bakınır
    if (now - seenAt > 3500 && now > idle) { tx = Math.random() * 1.4 - .7; ty = Math.random() * .8 - .4; idle = now + 1400 + Math.random() * 1800; }
    const hop = j < .7 ? Math.sin(j / .7 * Math.PI) : 0;
    bots.forEach(b => {
      const sway = Math.sin(t * 1.7);
      b.gx = mix(b.gx, tx, .09); b.gy = mix(b.gy, ty, .09);
      const gx = b.gx, gy = b.gy;
      b.head.rotation.set(gy * .38 + (talking ? Math.sin(t * 7) * .035 : 0), gx * .75, -gx * .06);
      b.torso.rotation.y = mix(b.torso.rotation.y, gx * .32, .05);
      b.face.position.x = gx * .2; b.face.position.y = -gy * .13;
      if (now > b.blink + 150) b.blink = now + 1600 + Math.random() * 3200;
      b.eyes.forEach(e => { e.visible = !glad; e.scale.y = now > b.blink ? .1 : 1; }); b.happy.forEach(e => { e.visible = glad; });
      b.mouth.scale.y = talking ? .4 + 1.1 * Math.abs(Math.sin(t * 11)) : 1;
      const lift = sway * .09 + hop * .6;
      b.bot.position.y = lift; b.shade.scale.setScalar(1 - lift * .35);
      b.arms.forEach((g, i) => {
        const o = i ? 1 : -1, rest = .12 + sway * .05 + hop * 1.1;
        g.rotation.z = mix(g.rotation.z, o * (i && j > .4 && glad ? 2.5 + Math.sin(j * 13) * .35 : rest), .2);
      });
      b.lamp.material.color.setScalar(.55 + .45 * Math.sin(t * (talking ? 14 : 3.2)));
      b.bars.forEach((m, i) => { m.scale.y = .45 + .55 * Math.abs(Math.sin(t * (talking ? 9 : 2.6) + i * .9)); });
    });
    // Terminaldeki gizli dans komutu
    const ds = (now - dance) / 1000, dk = calm ? 0 : Math.max(0, Math.min(1, ds * 3, (6 - ds) * 2));
    bots.forEach(b => {
      const beat = t * 7.5; b.bot.rotation.set(0, ds > 2.6 && ds < 3.8 ? (1 - Math.cos((ds - 2.6) / 1.2 * Math.PI)) * Math.PI : 0, Math.sin(beat) * .13 * dk); b.bot.position.x = Math.sin(beat / 2) * .35 * dk;
      if (!dk) return; b.bot.position.y += Math.abs(Math.sin(beat)) * .28 * dk; b.head.rotation.z += Math.sin(beat + .6) * .16 * dk;
      b.arms.forEach((g, i) => { const o = i ? 1 : -1; g.rotation.z = mix(g.rotation.z, o * (1.5 + Math.sin(beat + (i ? 0 : Math.PI)) * 1.1), .35 * dk); });
      b.eyes.forEach(e => { e.visible = false; }); b.happy.forEach(e => { e.visible = true; });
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
    cam.aspect = w / h; cam.position.z = Math.max(12.6, 12 / cam.aspect); cam.updateProjectionMatrix(); draw();
  };
  new ResizeObserver(size).observe(canvas);
  if (!calm) new IntersectionObserver(es => gl.setAnimationLoop(es[0].isIntersecting ? ms => { now = ms; draw(); } : null)).observe(canvas);
}
}

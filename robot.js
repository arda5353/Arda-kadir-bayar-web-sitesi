// Akbot: fareyi gözleriyle izleyen 3D robot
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

  const white = new THREE.MeshPhysicalMaterial({ color: 0xe6e6e6, roughness: .35, clearcoat: .7, clearcoatRoughness: .2 });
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

  const bot = new THREE.Group(), head = new THREE.Group(), torso = new THREE.Group(); scene.add(bot); bot.add(torso, head);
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
  const tag = document.createElement('canvas'); tag.width = 512; tag.height = 128;
  const tagMap = new THREE.CanvasTexture(tag), write = () => {
    const p = tag.getContext('2d'); p.clearRect(0, 0, 512, 128); p.fillStyle = '#fff'; p.font = '800 96px Syne, sans-serif'; p.textAlign = 'center'; p.textBaseline = 'middle';
    p.fillText('AKBOT', 256, 68, 490); tagMap.needsUpdate = true;
  };
  put(new THREE.Mesh(new THREE.PlaneGeometry(1.08, .27), new THREE.MeshBasicMaterial({ map: tagMap, transparent: true })), 0, -.98, .69, torso);
  write(); if (document.fonts) document.fonts.load('800 96px Syne').then(() => { write(); if (calm) draw(); }).catch(() => {});
  const arms = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * 1.02, -.72, 0); torso.add(g);
    put(new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 16), grey), 0, 0, 0, g);
    put(block(.34, .85, .36, .1, .07, white), s * .1, -.48, 0, g);
    put(new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 16), dark), s * .1, -1, 0, g);
    return g;
  });
  // Yerdeki yumuşak gölge
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), rg = x.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, '#000000d0'); rg.addColorStop(1, '#00000000'); x.fillStyle = rg; x.fillRect(0, 0, 128, 128);
  const shade = put(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })), 0, -2.55, 0, scene); shade.rotation.x = -Math.PI / 2 + .12;

  const mix = (a, b, k) => a + (b - a) * k, lim = v => Math.max(-1, Math.min(1, v));
  let tx = 0, ty = 0, gx = 0, gy = 0, seenAt = -1e9, joy = -1e9, blink = 2000, idle = 0, now = 0;
  const lookAt = (px, py) => {
    const b = canvas.getBoundingClientRect();
    tx = lim((px - b.left - b.width / 2) / Math.max(320, innerWidth * .45)); ty = lim((py - b.top - b.height * .4) / Math.max(260, innerHeight * .5));
    seenAt = now;
  };
  const bubble = document.getElementById('balon'); let hush = 0;
  const say = text => { bubble.textContent = text; bubble.classList.add('ac'); clearTimeout(hush); hush = setTimeout(() => bubble.classList.remove('ac'), 4500); };
  const cheer = text => { joy = now; say(text); if (calm) draw(); };
  addEventListener('pointermove', e => lookAt(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', e => lookAt(e.clientX, e.clientY), { passive: true });
  canvas.addEventListener('click', () => cheer("Selam, ben Akbot!\nArda'nın robotuyum."));
  addEventListener('mesaj-kopyalandi', () => cheer("Mesajın hazır!\nŞimdi LinkedIn'den gönder."));
  const watch = e => { const b = e.target.getBoundingClientRect(); lookAt(b.left + Math.min(b.width, e.target.value.length * 9), b.top + 30); };
  document.querySelectorAll('#form input,#form textarea').forEach(el => { el.addEventListener('focus', watch); el.addEventListener('input', watch); });

  function draw() {
    const t = now / 1000, j = (now - joy) / 1000, glad = j < 1.9;
    // Bir süre hareket yoksa etrafa bakınır
    if (now - seenAt > 3500 && now > idle) { tx = Math.random() * 1.4 - .7; ty = Math.random() * .8 - .4; idle = now + 1400 + Math.random() * 1800; }
    gx = mix(gx, tx, .09); gy = mix(gy, ty, .09);
    head.rotation.set(gy * .38, gx * .75, -gx * .06);
    torso.rotation.y = mix(torso.rotation.y, gx * .32, .05);
    face.position.x = gx * .2; face.position.y = -gy * .13;
    if (now > blink + 150) blink = now + 1600 + Math.random() * 3200;
    const shut = now > blink ? .1 : 1;
    eyes.forEach(e => { e.visible = !glad; e.scale.y = shut; }); happy.forEach(e => { e.visible = glad; });
    // Dokununca zıplayıp bir tur döner ve el sallar
    const hop = j < .7 ? Math.sin(j / .7 * Math.PI) : 0, spin = j < .8 ? 1 - Math.pow(1 - j / .8, 3) : 0;
    const lift = Math.sin(t * 1.7) * .09 + hop * .75;
    bot.position.y = lift; bot.rotation.y = spin * Math.PI * 2;
    shade.scale.setScalar(1 - lift * .35);
    arms[0].rotation.z = -.12 - Math.sin(t * 1.7) * .05 - hop * 1.2;
    arms[1].rotation.z = mix(arms[1].rotation.z, glad && j > .5 ? 2.5 + Math.sin(j * 13) * .35 : .12 + Math.sin(t * 1.7) * .05 + hop * 1.2, .2);
    lamp.material.color.setScalar(.55 + .45 * Math.sin(t * 3.2));
    bars.forEach((b, i) => { b.scale.y = .45 + .55 * Math.abs(Math.sin(t * 2.6 + i * .9)); });
    gl.render(scene, cam);
  }
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false);
    cam.aspect = w / h; cam.position.z = 13.5 * Math.max(1, .82 / cam.aspect); cam.updateProjectionMatrix(); draw();
  };
  new ResizeObserver(size).observe(canvas);
  if (!calm) new IntersectionObserver(es => gl.setAnimationLoop(es[0].isIntersecting ? ms => { now = ms; draw(); } : null)).observe(canvas);
}
}

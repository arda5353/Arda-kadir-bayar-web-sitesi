// Akbot ve Elpiş: fareyi gözleriyle izleyen, dokununca öpüşen iki 3D robot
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
  const pink = new THREE.MeshPhysicalMaterial({ color: 0xff6f9f, roughness: .4, clearcoat: .6 });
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

  // side: -1 solda, 1 sağda
  function build(name, side, color, girl) {
    const white = shell(color), bot = new THREE.Group(), head = new THREE.Group(), torso = new THREE.Group(); scene.add(bot); bot.add(torso, head);
    // Kafa ve yüz
    head.position.y = .85; head.add(block(2.9, 2.05, 1.7, .5, .22, white));
    put(block(2.35, 1.45, .2, .4, .06, dark), 0, 0, .84, head);
    const face = new THREE.Group(); face.position.z = .97; head.add(face);
    const eye = x => put(new THREE.Mesh(new THREE.ShapeGeometry(shape(.34, .56, .165), 12), glow), x, .1, 0, face);
    const arc = (r, t, x, y) => put(new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 24, Math.PI), glow), x, y, 0, face);
    const eyes = [eye(-.48), eye(.48)], happy = [arc(.2, .055, -.48, .05), arc(.2, .055, .48, .05)];
    const mouth = arc(.15, .035, 0, -.3); mouth.rotation.z = Math.PI;
    const lips = put(new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 16), pink), 0, -.3, .16, face); lips.scale.set(.95, .95, 1);
    const blush = [-.82, .82].map(x => put(new THREE.Mesh(new THREE.CircleGeometry(.14, 24), new THREE.MeshBasicMaterial({ color: 0xff6f9f, transparent: true, opacity: 0 })), x, -.2, 0, face));
    for (const s of [-1, 1]) { const ear = put(new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .22, 28), girl ? pink : grey), s * 1.52, 0, 0, head); ear.rotation.z = Math.PI / 2; }
    let lamp = null;
    if (girl) {
      // Kirpikler ve fiyonk
      for (const s of [-1, 1]) for (const k of [0, 1]) { const l = put(new THREE.Mesh(new THREE.PlaneGeometry(.045, .17), glow), s * (.6 + k * .1), .4 - k * .07, 0, face); l.rotation.z = -s * (.5 + k * .4); }
      const bow = new THREE.Group(); bow.position.set(.62, 1.12, .25); bow.rotation.z = -.25; head.add(bow);
      for (const s of [-1, 1]) { const w = put(new THREE.Mesh(new THREE.ConeGeometry(.3, .55, 28), pink), s * .3, 0, 0, bow); w.rotation.z = s * Math.PI / 2; w.scale.z = .55; }
      put(new THREE.Mesh(new THREE.SphereGeometry(.15, 20, 16), pink), 0, 0, .04, bow);
    } else {
      put(new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .5, 12), grey), 0, 1.24, 0, head);
      lamp = put(new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })), 0, 1.56, 0, head);
    }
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
      put(new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 16), girl ? pink : dark), s * .1, -1, 0, g);
      return g;
    });
    const shade = put(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: shadeMap, transparent: true, depthWrite: false })), 0, -2.55, 0, scene); shade.rotation.x = -Math.PI / 2 + .12;
    return { side, bot, head, torso, face, eyes, happy, mouth, lips, blush, lamp, bars, arms, shade, gx: 0, gy: 0, peek: 0, blink: 1500 + side * 700 };
  }
  const bots = [build('AKBOT', -1, 0xe6e6e6, false), build('ELPİŞ', 1, 0xf6d3de, true)];
  const names = () => tags.forEach(f => f());
  names(); if (document.fonts) document.fonts.load('800 96px Syne', 'AKBOT ELPİŞ').then(() => { names(); if (calm) draw(); }).catch(() => {});

  // Öpüşünce yükselen kalpler
  const hs = new THREE.Shape(); hs.moveTo(0, -.3); hs.bezierCurveTo(-.55, .08, -.3, .42, 0, .16); hs.bezierCurveTo(.3, .42, .55, .08, 0, -.3);
  const hearts = Array.from({ length: 7 }, (_, i) => { const h = put(new THREE.Mesh(new THREE.ShapeGeometry(hs, 16), new THREE.MeshBasicMaterial({ color: 0xff6f9f, transparent: true })), 0, 0, 1.6, scene); h.visible = false; return h; });

  const mix = (a, b, k) => a + (b - a) * k, lim = v => Math.max(-1, Math.min(1, v)), ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  let tx = 0, ty = 0, seenAt = -1e9, joy = -1e9, idle = 0, now = 0;
  const lookAt = (px, py) => {
    const b = canvas.getBoundingClientRect();
    tx = lim((px - b.left - b.width / 2) / Math.max(320, innerWidth * .45)); ty = lim((py - b.top - b.height * .4) / Math.max(260, innerHeight * .5));
    seenAt = now;
  };
  const bubble = document.getElementById('balon'); let hush = 0;
  const say = text => { bubble.textContent = text; bubble.classList.add('ac'); clearTimeout(hush); hush = setTimeout(() => bubble.classList.remove('ac'), 4500); };
  let later = 0;
  // Önce öpüşürler, sonra zıplayıp el sallar ve konuşurlar
  const cheer = text => { if ((now - joy) / 1000 < 3) return; joy = now; clearTimeout(later); later = setTimeout(say, calm ? 0 : 3000, text); if (calm) draw(); };
  canvas.addEventListener('click', () => cheer("Selam, ben Akbot!\nBu da Elpiş."));
  addEventListener('mesaj-kopyalandi', () => cheer("Mesajın hazır!\nŞimdi LinkedIn'den gönder."));
  const watch = e => { const b = e.target.getBoundingClientRect(); lookAt(b.left + Math.min(b.width, e.target.value.length * 9), b.top + 30); };
  document.querySelectorAll('#form input,#form textarea').forEach(el => { el.addEventListener('focus', watch); el.addEventListener('input', watch); });

  function draw() {
    const t = now / 1000, j = calm && joy >= 0 ? 1.5 : (now - joy) / 1000;
    const near = ease(j / .8) * (1 - ease((j - 2.3) / .7)), kiss = near > .9, glad = j < 5;
    // Bir süre hareket yoksa etrafa, arada da birbirlerine bakarlar
    if (now - seenAt > 3500 && now > idle) {
      tx = Math.random() * 1.4 - .7; ty = Math.random() * .8 - .4; idle = now + 1400 + Math.random() * 1800;
      const love = Math.random() < .4; bots.forEach(b => { b.peek = love ? 1 : 0; });
    } else if (now - seenAt < 3500) bots.forEach(b => { b.peek = 0; });
    const hop = j > 3 && j < 3.7 ? Math.sin((j - 3) / .7 * Math.PI) : 0;
    bots.forEach(b => {
      const s = b.side, sway = Math.sin(t * 1.7 + s * .8);
      b.gx = mix(b.gx, b.peek ? -s * .95 : lim(tx - s * .18), .09); b.gy = mix(b.gy, b.peek ? 0 : ty, .09);
      const gx = b.gx * (1 - near), gy = b.gy * (1 - near);
      b.head.rotation.set(gy * .38 + (kiss ? Math.sin(t * 9) * .03 : 0), gx * .75, -gx * .06);
      b.torso.rotation.y = mix(b.torso.rotation.y, gx * .32, .05);
      b.face.position.x = gx * .2; b.face.position.y = -gy * .13;
      if (now > b.blink + 150) b.blink = now + 1600 + Math.random() * 3200;
      b.eyes.forEach(e => { e.visible = !glad; e.scale.y = now > b.blink ? .1 : 1; }); b.happy.forEach(e => { e.visible = glad; });
      b.mouth.visible = near < .5; b.lips.visible = near >= .5;
      b.blush.forEach(m => { m.material.opacity = mix(m.material.opacity, glad ? .85 : s > 0 ? .5 : 0, .08); });
      const lift = sway * .09 * (1 - near) + hop * .6;
      b.bot.position.set(s * mix(1.85, 1.235, near), lift, 0);
      b.bot.rotation.set(0, -s * 1.28 * near, 0);
      b.shade.position.x = b.bot.position.x; b.shade.scale.setScalar(1 - lift * .35);
      // Dıştaki kolla el sallar
      b.arms.forEach((g, i) => {
        const o = i ? 1 : -1, rest = .12 + sway * .05 + hop * 1.1;
        g.rotation.z = mix(g.rotation.z, o * (o === s && j > 3.4 && glad ? 2.5 + Math.sin(j * 13) * .35 : rest), .2);
        g.rotation.x = -near * .75;
      });
      if (b.lamp) b.lamp.material.color.setScalar(.55 + .45 * Math.sin(t * 3.2));
      b.bars.forEach((m, i) => { m.scale.y = .45 + .55 * Math.abs(Math.sin(t * (glad ? 6 : 2.6) + i * .9 + s)); });
    });
    hearts.forEach((h, i) => {
      const k = (j - .8 - i * .2) / 1.6; h.visible = k > 0 && k < 1; if (!h.visible) return;
      h.position.set(Math.sin(i * 2.4) * .9 + Math.sin(k * 5 + i) * .15, 1.3 + k * 1.9, 1.6);
      h.scale.setScalar(Math.sin(Math.min(1, k * 3) * Math.PI / 2) * (.75 + (i % 3) * .25)); h.material.opacity = Math.min(1, (1 - k) * 2.5); h.rotation.z = Math.sin(k * 6 + i) * .25;
    });
    gl.render(scene, cam);
  }
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false);
    cam.aspect = w / h; cam.position.z = Math.max(14, 16.6 / cam.aspect); cam.updateProjectionMatrix(); draw();
  };
  new ResizeObserver(size).observe(canvas);
  if (!calm) new IntersectionObserver(es => gl.setAnimationLoop(es[0].isIntersecting ? ms => { now = ms; draw(); } : null)).observe(canvas);
}
}

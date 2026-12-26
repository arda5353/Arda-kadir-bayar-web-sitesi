// Menü, yazı efekti, sekmeler, mesaj kopyalama
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');

// Açılış: harfler tek tek gelir, perde açılır, kart yukarıdan iner (scene.js bu sözü bekler)
const intro = $('#intro'), root = document.documentElement;
window.perde = new Promise(done => {
  const open = () => { root.classList.add('acik'); done(); };
  if (calm || getComputedStyle(intro).display === 'none') return open();
  let n = 0;
  const title = intro.querySelector('strong');
  title.innerHTML = title.textContent.split(' ').map(w => '<span>' + [...w].map(c => `<i style="--n:${n++}">${c}</i>`).join('') + '</span>').join(' ');
  const t = setTimeout(open, 2300);
  intro.addEventListener('click', () => { clearTimeout(t); open(); });
});

// Ekrana giren parçalar sırayla gelir
const show = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, k) => {
  e.target.style.setProperty('--d', Math.min(k, 8) * 80 + 'ms'); e.target.classList.add('in'); show.unobserve(e.target);
  const b = e.target.matches('.stats a') && e.target.querySelector('b'), end = b ? +b.textContent : 0;
  if (b && !calm) { let v = 0; b.textContent = 0; const up = setInterval(() => { b.textContent = ++v; if (v >= end) clearInterval(up); }, 220); }
}), { threshold: .06 });
$$('h2').forEach(t => { t.innerHTML = t.textContent.split(' ').map((w, i) => `<span class="w"><span style="--n:${i}">${w}</span></span>`).join(' '); show.observe(t); });
$$('.about>div>:not(h2),.about>img,.stats>a,.sub,.proje,#lab .box,.tabs,.contact>*,[role=tabpanel]>:not(.cizgi)').forEach(s => { s.classList.add('fx'); show.observe(s); });

// Kutular fareye doğru eğilir, kenarında ışık gezer
if (!calm && matchMedia('(hover:hover)').matches) $$('article,.cert,.tech p,.stats a').forEach(el => {
  el.classList.add('egil');
  const deg = el.closest('.jobs') ? 0 : el.classList.contains('proje') ? 3 : 9;
  el.addEventListener('pointermove', e => {
    const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
    el.style.transform = `perspective(800px) rotateX(${(.5 - y) * deg}deg) rotateY(${(x - .5) * deg}deg)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
});

// Logo şeridi: ikinci kopya akışı kesintisiz yapar
if (!calm) { const s = $('.serit div'); s.append(s.firstElementChild.cloneNode(true)); }

// Deneyim çizgisi kaydırdıkça uzar, geçtiği nokta yanar
const jobs = $('.jobs'), line = $('.cizgi');
const grow = () => {
  if (jobs.hidden) return;
  const b = jobs.getBoundingClientRect(), y = innerHeight * .72;
  line.style.transform = `scaleY(${Math.max(0, Math.min(1, (y - b.top) / b.height))})`;
  jobs.querySelectorAll('article').forEach(a => a.classList.toggle('yandi', a.getBoundingClientRect().top + 34 < y));
};
addEventListener('scroll', grow, { passive: true }); addEventListener('resize', grow);

// Menüde bulunduğun bölüm
const links = $$('nav a'), parts = links.map(a => $(a.getAttribute('href')));
const mark = () => {
  let k = 0;
  parts.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * .4) k = i; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = parts.length - 1;
  links.forEach((a, i) => { a.classList.toggle('on', i === k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
};
addEventListener('scroll', mark, { passive: true }); mark();

// Arka planda fareyi izleyen ışık
if (!calm && matchMedia('(hover:hover)').matches) {
  const glow = $('#isik');
  let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy, run = false;
  const follow = () => {
    gx += (tx - gx) * .08; gy += (ty - gy) * .08;
    glow.style.transform = `translate(${gx}px,${gy}px)`;
    run = Math.abs(tx - gx) + Math.abs(ty - gy) > .5;
    if (run) requestAnimationFrame(follow);
  };
  addEventListener('pointermove', e => {
    tx = e.clientX; ty = e.clientY; glow.style.opacity = 1;
    if (!run) { run = true; requestAnimationFrame(follow); }
  }, { passive: true });
}

// Kendi kendine yazılan satır
if (!calm) {
  const words = ['Bulut bilişim öğrencisi', 'Python ve yapay zekâ', 'Yazılım geliştirici'], el = $('#yaz');
  let w = 0, n = words[0].length, back = true;
  const step = () => {
    n += back ? -1 : 1;
    el.textContent = words[w].slice(0, n);
    let wait = back ? 35 : 75;
    if (!back && n === words[w].length) { back = true; wait = 1800; }
    else if (back && n === 0) { back = false; w = (w + 1) % words.length; wait = 300; }
    setTimeout(step, wait);
  };
  setTimeout(step, 4200);
}

// Sekmeler
const tabs = $$('[role=tab]');
const pick = (i, focus) => tabs.forEach((t, k) => {
  t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1;
  const p = $('#p' + k);
  if (k === i && p.hidden) p.querySelectorAll('.fx').forEach(s => { s.classList.remove('in'); show.observe(s); }); // sekme açılınca kutular yeniden dizilir
  p.hidden = k !== i;
  if (k === i && focus) t.focus();
  if (k === tabs.length - 1) grow();
});
tabs.forEach((t, i) => {
  t.addEventListener('click', () => pick(i));
  t.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); }
  });
});
$$('[data-go]').forEach(a => a.addEventListener('click', () => pick(+a.dataset.go)));

// Sertifikayı büyüt
const box = $('#buyuk'), certs = $$('.cert img');
let shown = 0;
const enlarge = i => {
  shown = (i + certs.length) % certs.length;
  const im = box.querySelector('img'); im.src = certs[shown].src; im.alt = certs[shown].alt;
  if (!box.open) box.showModal();
};
certs.forEach((im, i) => im.parentElement.addEventListener('click', () => enlarge(i)));
$('#geri').addEventListener('click', () => enlarge(shown - 1));
$('#ileri').addEventListener('click', () => enlarge(shown + 1));
$('#kapat').addEventListener('click', () => box.close());
box.addEventListener('click', e => { if (e.target === box) box.close(); });
box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') enlarge(shown + 1); if (e.key === 'ArrowLeft') enlarge(shown - 1); });

// Yarım kalan mesaj sayfa yenilenince kaybolmaz
for (const id of ['ad', 'mesaj']) {
  const el = $('#' + id);
  try { el.value = sessionStorage.getItem('taslak-' + id) || ''; } catch (e) {}
  el.addEventListener('input', () => { try { sessionStorage.setItem('taslak-' + id, el.value); } catch (e) {} });
}

// Mesajı panoya kopyala
$('#form').addEventListener('submit', async e => {
  e.preventDefault();
  const ad = $('#ad').value.trim(), text = $('#mesaj').value.trim();
  if (!text) { $('#durum').textContent = 'Önce mesajını yaz.'; return; }
  try {
    await navigator.clipboard.writeText('Merhaba Arda,\n\n' + text + (ad ? '\n\n' + ad : ''));
    $('#durum').textContent = "Kopyalandı. Şimdi LinkedIn'i açıp yapıştırabilirsin.";
    dispatchEvent(new Event('mesaj-kopyalandi'));
  } catch (err) {
    $('#mesaj').select();
    $('#durum').textContent = 'Tarayıcı izin vermedi. Metni seçtim, elle kopyalayabilirsin.';
  }
});
}

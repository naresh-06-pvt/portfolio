/* Naresh Babu M, portfolio. Behaviour: theme cord, clock, notepad, doors and pages,
   reveals, story counter, copy buttons, proof viewer, skills card (three.js, lazy). */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const PAGES = ['web', 'cloud', 'ecommerce', 'support'];

/* ---------- theme: the pull cord ---------- */
const root = document.documentElement;
const cord = $('#cord');
function setTheme(t, persist = true) {
  root.setAttribute('data-theme', t);
  const light = t === 'light';
  cord.setAttribute('aria-pressed', String(light));
  cord.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  $('.tip', cord).textContent = light ? 'Pull for dark' : 'Pull for light';
  if (persist) { try { localStorage.setItem('theme', t); } catch (e) { /* private mode */ } }
}
setTheme(root.getAttribute('data-theme') || 'dark', false);
let pulling = false;
cord.addEventListener('click', async () => {
  if (pulling) return;
  pulling = true;
  cord.classList.add('pull');
  await wait(reduced.matches ? 0 : 180);
  setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  await wait(reduced.matches ? 0 : 260);
  cord.classList.remove('pull');
  pulling = false;
});

/* ---------- clock: Chennai ---------- */
const fmtTime = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
const fmtDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
function tick() {
  const now = new Date();
  const time = fmtTime.format(now).replace(/\s*(am|pm)/i, (m, p) => ' ' + p.toLowerCase());
  $('#clock-time').textContent = time;
  $('#clock-date').textContent = fmtDate.format(now);
  $('#clock-foot').textContent = time + ' IST';
}
tick();
setInterval(tick, 20000);

/* ---------- notepad: the roles ---------- */
const roles = ['Multi-Cloud Engineer', 'DevOps Engineer', 'Zoho & Shopify Admin', 'Freelance Developer'];
const pad = $('#pad');
let roleIdx = 0;
let padTimer = 0;
let padVisible = true;
let padHover = false;
let flipping = false;
if (reduced.matches) pad.classList.add('fade');
$('.leaf.sizer', pad).textContent = roles.reduce((a, b) => (b.length > a.length ? b : a), '');
function flipRole() {
  if (flipping || document.hidden || !padVisible || padHover) return;
  const cur = $('.leaf.cur', pad);
  const next = $('.leaf.next', pad);
  if (!cur || !next) return;
  flipping = true;
  next.textContent = roles[(roleIdx + 1) % roles.length];
  cur.classList.add('leave');
  const done = () => {
    cur.removeEventListener('animationend', done);
    roleIdx = (roleIdx + 1) % roles.length;
    cur.classList.remove('cur', 'leave');
    cur.classList.add('next');
    cur.setAttribute('aria-hidden', 'true');
    cur.textContent = roles[(roleIdx + 1) % roles.length];
    next.classList.remove('next');
    next.classList.add('cur', 'enter');
    next.removeAttribute('aria-hidden');
    setTimeout(() => next.classList.remove('enter'), 300);
    flipping = false;
  };
  cur.addEventListener('animationend', done);
  setTimeout(() => { if (flipping) done(); }, 900); // safety if animationend never fires
}
function startPad() { clearInterval(padTimer); padTimer = setInterval(flipRole, reduced.matches ? 5000 : 2800); }
pad.addEventListener('pointerenter', () => { padHover = true; });
pad.addEventListener('pointerleave', () => { padHover = false; });
new IntersectionObserver((es) => { padVisible = es[0].isIntersecting; }, { threshold: 0.2 }).observe(pad);
startPad();

/* ---------- reveals ---------- */
const revealIO = new IntersectionObserver((es) => {
  es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
}, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
$$('[data-reveal]').forEach((el) => revealIO.observe(el));

const flowIO = new IntersectionObserver((es) => {
  es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('go'); flowIO.unobserve(e.target); } });
}, { threshold: 0.35 });
$$('[data-flow]').forEach((el) => flowIO.observe(el));

/* ---------- nav ---------- */
const nav = $('#nav');
const menuBtn = $('#menu-btn');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
nav.addEventListener('click', (e) => {
  if (e.target.closest('a')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
});
function setNav(id) {
  $$('a[data-nav]', nav).forEach((a) => {
    if (a.dataset.nav === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
}
const spyMap = { home: 'home', doors: null, process: null, story: 'story', contact: 'contact' };
const spyIO = new IntersectionObserver((es) => {
  if (document.body.dataset.page) return;
  es.forEach((e) => { if (e.isIntersecting) setNav(spyMap[e.target.id]); });
}, { rootMargin: '-45% 0px -45% 0px' });
['home', 'doors', 'process', 'story', 'contact'].forEach((id) => { const s = document.getElementById(id); if (s) spyIO.observe(s); });

/* ---------- doors ---------- */
const stage = $('#doors-stage');
const slots = $$('.door-slot', stage);
const infos = $$('.door-info', stage);
function activate(slot) {
  if (slot) stage.dataset.active = slot.dataset.page; else delete stage.dataset.active;
  slots.forEach((s) => s.classList.toggle('active', s === slot));
  infos.forEach((i) => i.classList.toggle('on', !!slot && i.dataset.for === slot.dataset.page));
}
let entering = false;
async function enterDoor(slot) {
  if (entering) return;
  entering = true;
  const id = slot.dataset.page;
  slot.classList.add('opening');
  activate(slot);
  const curtain = $('#curtain');
  if (reduced.matches) {
    await wait(120);
    location.hash = id;
    slot.classList.remove('opening');
    activate(null);
    entering = false;
    return;
  }
  await wait(380); // the door swings
  const room = $('.door-room', slot).getBoundingClientRect();
  curtain.classList.remove('fade', 'grow');
  curtain.style.transition = 'none';
  curtain.style.clipPath = `inset(${room.top}px ${window.innerWidth - room.right}px ${window.innerHeight - room.bottom}px ${room.left}px round 999px 999px 10px 10px)`;
  curtain.style.opacity = '1';
  void curtain.offsetWidth;
  curtain.style.transition = '';
  curtain.classList.add('grow');
  curtain.style.clipPath = 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)';
  await wait(820);
  location.hash = id; // opens the page through route()
  await wait(60);
  slot.classList.remove('opening');
  activate(null);
  curtain.classList.remove('grow');
  curtain.classList.add('fade');
  curtain.style.opacity = '0';
  await wait(320);
  curtain.classList.remove('fade');
  curtain.style.clipPath = '';
  entering = false;
}
slots.forEach((slot) => {
  const btn = $('.door', slot);
  slot.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') activate(slot); });
  slot.addEventListener('pointerleave', () => { if (!slot.classList.contains('opening')) activate(null); });
  btn.addEventListener('focus', () => activate(slot));
  btn.addEventListener('blur', () => { if (!slot.classList.contains('opening')) activate(null); });
  btn.addEventListener('click', () => enterDoor(slot));
});

/* ---------- service pages ---------- */
let current = null;
function openPage(id) {
  const page = document.getElementById(id);
  if (!page) return;
  if (current && current !== page) current.classList.remove('show');
  current = page;
  page.classList.add('show');
  page.scrollTop = 0;
  document.body.dataset.page = id;
  document.body.classList.add('lock');
  const inner = $('.wrap', page);
  inner.classList.remove('page-in');
  void inner.offsetWidth;
  inner.classList.add('page-in');
  setNav(id);
  const h1 = $('h1', page);
  if (h1) h1.focus({ preventScroll: true });
  $$('[data-flow]', page).forEach((f) => { if (!f.classList.contains('go')) flowIO.observe(f); });
}
function closePage() {
  if (!current) return;
  current.classList.remove('show');
  current = null;
  delete document.body.dataset.page;
  document.body.classList.remove('lock');
}
function route() {
  const id = location.hash.replace('#', '');
  if (PAGES.includes(id)) {
    if (!current || current.id !== id) openPage(id);
  } else {
    const wasOpen = !!current;
    closePage();
    if (id && document.getElementById(id)) {
      const target = document.getElementById(id);
      if (wasOpen) target.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'auto' : 'smooth' });
    }
    setNav(id ? (spyMap[id] ?? id) : 'home');
  }
}
window.addEventListener('hashchange', route);
route();
$('#back-doors').addEventListener('click', () => {
  if (location.hash === '#doors') route(); else location.hash = 'doors';
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (current) { location.hash = 'doors'; }
    if (nav.classList.contains('open')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  }
});

/* ---------- story counter ---------- */
const tlItems = $$('.tl-item');
const tlIO = new IntersectionObserver((es) => {
  es.forEach((e) => {
    if (!e.isIntersecting) return;
    const i = tlItems.indexOf(e.target);
    $('#year-count').textContent = `${String(i + 1).padStart(2, '0')} / ${String(tlItems.length).padStart(2, '0')}`;
    $('#year-range').textContent = e.target.dataset.range;
    const year = (e.target.dataset.range.match(/\d{4}/) || ['2026'])[0];
    const y = $('#year');
    if (y.textContent !== year) y.textContent = year;
  });
}, { rootMargin: '-35% 0px -55% 0px' });
tlItems.forEach((el) => tlIO.observe(el));

/* ---------- copy buttons ---------- */
$$('.copy').forEach((b) => b.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(b.dataset.copy);
    b.textContent = 'Copied';
    b.classList.add('done');
    setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('done'); }, 1600);
  } catch (e) {
    b.textContent = 'Select it';
  }
}));

/* ---------- proof viewer ---------- */
const viewer = $('#viewer');
$$('.proof button').forEach((b) => b.addEventListener('click', () => {
  const img = $('#viewer-img');
  img.src = b.dataset.doc;
  img.alt = b.dataset.title;
  $('#viewer-title').textContent = b.dataset.title;
  viewer.showModal();
}));
$('#viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });

/* ---------- portrait ---------- */
const photo = $('#photo');
const portrait = $('#portrait');
if (photo) {
  const ok = () => portrait.classList.add('has-photo');
  photo.addEventListener('load', ok);
  photo.addEventListener('error', () => photo.remove());
  if (photo.complete && photo.naturalWidth > 0) ok();
}

/* ---------- skills card: three.js, loaded on first flip ---------- */
const flip = $('#flip');
let skills = null;
let skillsLoading = false;
$$('[data-flip]').forEach((b) => b.addEventListener('click', async () => {
  const back = flip.classList.toggle('is-back');
  if (back) {
    await startSkills();
  } else if (skills) {
    skills.pause();
  }
  const target = back ? $('.face.back [data-flip]', flip) : $('.face.front [data-flip]', flip);
  setTimeout(() => target && target.focus({ preventScroll: true }), 650);
}));

async function startSkills() {
  if (skills) { skills.resume(); return; }
  if (skillsLoading || reduced.matches) return;
  skillsLoading = true;
  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.module.js');
    skills = buildSkills(THREE);
    $('#skills').classList.add('gl');
  } catch (e) {
    /* no WebGL or no network: the tile grid stays */
  }
  skillsLoading = false;
}

function logoTexture(THREE, id) {
  const sym = document.getElementById(id);
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  x.translate(128, 128);
  x.scale(6.2, 6.2);
  x.translate(-12, -12);
  x.fillStyle = '#ffffff';
  if (sym) $$('path', sym).forEach((p) => x.fill(new Path2D(p.getAttribute('d'))));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function buildSkills(THREE) {
  const host = $('#skills');
  const canvas = $('#skills-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 11);
  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 5, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe2a8, 1.1);
  rim.position.set(-5, -3, 4);
  scene.add(rim);

  const items = [
    ['lg-amazonaws', 0xff9900], ['lg-docker', 0x2496ed], ['lg-kubernetes', 0x326ce5], ['lg-jenkins', 0xd24939],
    ['lg-terraform', 0x7b42bc], ['lg-ansible', 0xee0000], ['lg-githubactions', 0x2088ff], ['lg-linux', 0xfcc624],
    ['lg-nginx', 0x009639], ['lg-amazoncloudwatch', 0xff4f8b], ['lg-sonarqube', 0x4e9bcd], ['lg-trivy', 0x1904da],
    ['lg-zoho', 0xe42527], ['lg-shopify', 0x7ab55c], ['lg-git', 0xf05032], ['lg-gnubash', 0x4eaa25],
  ];
  const R = 0.6;
  const geo = new THREE.SphereGeometry(R, 32, 24);
  const balls = items.map(([id, color], i) => {
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.08 });
    const m = new THREE.Mesh(geo, mat);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: logoTexture(THREE, id), transparent: true, depthTest: true, depthWrite: false }));
    sprite.scale.set(0.82, 0.82, 1);
    sprite.position.z = R + 0.02;
    m.add(sprite);
    m.userData = { home: new THREE.Vector3(), vel: new THREE.Vector3(), phase: (i * 2.399) % 6.283, z: ((i * 7) % 5 - 2) * 0.18 };
    scene.add(m);
    return m;
  });

  let vw = 1, vh = 1;
  function layout() {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    vh = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    vw = vh * camera.aspect;
    const cols = 4, rows = Math.ceil(balls.length / cols);
    const x0 = -vw * 0.74, x1 = vw * 0.74, y0 = vh * 0.5, y1 = -vh * 0.58;
    balls.forEach((b, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      const jitter = ((i * 13) % 7 - 3) * 0.05;
      b.userData.home.set(x0 + (x1 - x0) * (c / (cols - 1)) + jitter, y0 + (y1 - y0) * (r / (rows - 1)) - jitter, b.userData.z);
      if (b.position.lengthSq() === 0) b.position.copy(b.userData.home);
    });
  }
  layout();
  new ResizeObserver(layout).observe(host);

  const pointer = new THREE.Vector3(99, 99, 0);
  function setPointer(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.set((((e.clientX - rect.left) / rect.width) * 2 - 1) * vw, (-((e.clientY - rect.top) / rect.height) * 2 + 1) * vh, 0);
  }
  canvas.addEventListener('pointermove', setPointer);
  canvas.addEventListener('pointerdown', setPointer);
  canvas.addEventListener('pointerleave', () => pointer.set(99, 99, 0));
  canvas.addEventListener('pointerup', () => pointer.set(99, 99, 0));

  const Timer = THREE.Timer || class { connect() {} update() {} getDelta() { return 1 / 60; } getElapsed() { return performance.now() / 1000; } };
  const timer = new Timer();
  if (timer.connect) timer.connect(document);
  const target = new THREE.Vector3(), diff = new THREE.Vector3();
  function frame() {
    timer.update();
    const t = timer.getElapsed();
    const dt = Math.min(timer.getDelta() || 0.016, 0.05);
    for (const b of balls) {
      const u = b.userData;
      target.copy(u.home);
      target.y += Math.sin(t * 0.9 + u.phase) * 0.1;
      target.x += Math.cos(t * 0.7 + u.phase) * 0.07;
      diff.subVectors(target, b.position);
      u.vel.addScaledVector(diff, 14 * dt);
      diff.subVectors(b.position, pointer);
      diff.z = 0;
      const d = diff.length();
      if (d < 2.4) u.vel.addScaledVector(diff.normalize(), (2.4 - d) * 26 * dt);
      u.vel.multiplyScalar(Math.exp(-3.4 * dt));
    }
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        diff.subVectors(balls[i].position, balls[j].position);
        const d = diff.length();
        if (d > 0 && d < R * 2.15) {
          diff.normalize().multiplyScalar((R * 2.15 - d) * 9 * dt);
          balls[i].userData.vel.add(diff);
          balls[j].userData.vel.sub(diff);
        }
      }
    }
    for (const b of balls) {
      b.position.addScaledVector(b.userData.vel, dt);
      b.position.x = THREE.MathUtils.clamp(b.position.x, -vw + R, vw - R);
      b.position.y = THREE.MathUtils.clamp(b.position.y, -vh + R, vh - R);
    }
    renderer.render(scene, camera);
  }
  let running = false;
  const api = {
    resume() { if (!running) { running = true; renderer.setAnimationLoop(frame); } },
    pause() { running = false; renderer.setAnimationLoop(null); },
  };
  api.resume();
  document.addEventListener('visibilitychange', () => { if (document.hidden) api.pause(); else if (flip.classList.contains('is-back')) api.resume(); });
  new IntersectionObserver((es) => { if (!es[0].isIntersecting) api.pause(); else if (flip.classList.contains('is-back')) api.resume(); }, { threshold: 0.05 }).observe(host);
  return api;
}

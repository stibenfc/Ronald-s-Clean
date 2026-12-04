// ===== Videos: cargar bajo demanda y reproducir solo cuando son visibles (sin sonido) =====
function ensureSrc(v){ if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src; }
const playObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    const vids = e.target.matches('video') ? [e.target] : e.target.querySelectorAll('video');
    vids.forEach(v => {
      if (e.isIntersecting) { ensureSrc(v); v.muted = true; v.play().catch(() => {}); }
      else { v.pause(); }
    });
  });
}, { threshold: 0.35 });

// ===== Conexión lenta / ahorro de datos / movimiento reducido: no reproducir solo =====
const conn = navigator.connection || {};
const lowData = conn.saveData === true
  || /^(slow-)?2g$/.test(conn.effectiveType || '')
  || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function addManualPlay(target) {
  const vids = target.matches('video') ? [target] : target.querySelectorAll('video');
  const holder = target.matches('video') ? target.parentElement : target;
  if (!vids.length) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'v-play';
  btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg> Reproducir';
  btn.addEventListener('click', () => {
    vids.forEach(v => { ensureSrc(v); v.muted = true; v.play().catch(() => {}); });
    btn.remove();
  });
  holder.appendChild(btn);
}

// En conexión normal: se reproduce al aparecer en pantalla. En conexión lenta: solo al tocar "Reproducir".
function watchVideo(el) {
  if (!lowData) { playObserver.observe(el); return; }
  if (el.closest && el.closest('.g-open')) return; // las tarjetas de galería se abren con un toque (visor)
  addManualPlay(el);
}

// ===== Deslizador antes / después (portada y galería) =====
document.querySelectorAll('.compare').forEach(box => {
  const range = box.querySelector('.compare-range');
  const dirty = box.querySelector('.layer-dirty');
  const handle = box.querySelector('.compare-handle');
  const vids = box.querySelectorAll('video');
  const update = () => {
    const v = range.value;
    dirty.style.clipPath = `inset(0 ${100 - v}% 0 0)`;
    handle.style.left = v + '%';
  };
  range.addEventListener('input', update);
  update();
  // mantener ambos clips sincronizados
  if (vids.length === 2) {
    const [a, b] = [box.querySelector('.layer-dirty video'), box.querySelector('.layer-clean')];
    a.addEventListener('timeupdate', () => {
      if (Math.abs(a.currentTime - b.currentTime) > 0.3) b.currentTime = a.currentTime;
    });
  }
  watchVideo(box);
});

// ===== Galería: filtros por servicio =====
const gFilters = document.querySelectorAll('.g-filter');
const gCards = document.querySelectorAll('.g-card');
gFilters.forEach(btn => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    gFilters.forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-selected', b === btn); });
    gCards.forEach(card => {
      const show = f === 'all' || card.dataset.cat === f;
      card.classList.toggle('is-hidden', !show);
      if (show) { card.style.animation = 'none'; card.offsetHeight; card.style.animation = ''; }
    });
  });
});
document.querySelectorAll('video[data-autoplay]').forEach(v => watchVideo(v));

// ===== Galería: ver video en grande =====
const lb = document.getElementById('lightbox');
const lbVideo = document.getElementById('lbVideo');
const lbTitle = document.getElementById('lbTitle');
const lbImg = document.getElementById('lbImg');
if (lb) {
  document.querySelectorAll('.g-open').forEach(el => {
    el.addEventListener('click', () => {
      lbTitle.textContent = el.dataset.title || '';
      if (el.dataset.img) {
        lb.classList.add('is-img');
        lbImg.src = el.dataset.img; lbImg.alt = el.dataset.title || '';
      } else {
        lb.classList.remove('is-img');
        lbVideo.src = el.dataset.full;
      }
      lb.showModal();
      if (!el.dataset.img) lbVideo.play().catch(() => {});
    });
  });
  const closeLb = () => { lbVideo.pause(); lb.close(); };
  document.getElementById('lbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  lb.addEventListener('close', () => { lbVideo.pause(); lbVideo.removeAttribute('src'); lbVideo.load(); });
}

// ===== Mobile menu =====
const burger = document.querySelector('.burger');
const mmenu = document.getElementById('mmenu');
if (burger && mmenu) {
  burger.addEventListener('click', () => {
    mmenu.style.display = mmenu.style.display === 'flex' ? 'none' : 'flex';
  });
  document.querySelectorAll('#mmenu a').forEach(a => {
    a.addEventListener('click', () => { mmenu.style.display = 'none'; });
  });
}

// ===== Scroll reveal =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); observer.unobserve(e.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ===== Service tabs =====
const tabs = document.querySelectorAll('.svc-tab');
const panels = document.querySelectorAll('.svc-panel');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.getAttribute('data-target');
    tabs.forEach(t => t.classList.remove('active'));
    panels.forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(target).classList.add('active');
  });
});

// ===== Contact form -> WhatsApp with prefilled message =====
const quoteForm = document.getElementById('quoteForm');
if (quoteForm) {
  quoteForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const name = document.getElementById('fname').value;
    const phone = document.getElementById('fphone').value;
    const service = document.getElementById('fservice').value;
    const msg = document.getElementById('fmsg').value;
    const text = encodeURIComponent(`Hola TodoLimpio, soy ${name} (tel: ${phone}). Quiero cotizar: ${service}. ${msg}`);
    window.open(`https://api.whatsapp.com/send?phone=573124616752&text=${text}`, '_blank');
  });
}

(() => {
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const raiz = document.documentElement;
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tem = { lenis: !!window.Lenis, cenas: !!(window.gsap && window.ScrollTrigger), motion: !!window.Motion };
const on = { lenis: tem.lenis && !reduz, cenas: tem.cenas && !reduz, motion: tem.motion && !reduz };
const EASE = [0.22, 1, 0.36, 1];
if (tem.cenas) gsap.registerPlugin(ScrollTrigger);

/* 1. Lenis */
let lenis = null;
const raf = (t) => lenis && lenis.raf(t * 1000);
const fr = (t) => { if (!lenis) return; lenis.raf(t); requestAnimationFrame(fr); };
function ligaLenis() {
  if (lenis || !tem.lenis) return;
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  window.MOlenis = lenis;
  if (tem.cenas) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0); }
  else requestAnimationFrame(fr);
}

/* 2. GSAP ScrollTrigger */
function ligaCenas() {
  raiz.classList.add('fx');
  const mm = gsap.matchMedia();
  mm.add({ largo: '(min-width: 768px)', estreito: '(max-width: 767px)' }, (c) => {
    const largo = c.conditions.largo;
    $$('.linha').forEach((l) => {
      if (l.closest('#manifesto')) return;
      if (l.getBoundingClientRect().top + scrollY < innerHeight * 0.8) return;
      const st = { trigger: l, start: 'top 80%', end: 'top 45%', scrub: true };
      gsap.fromTo(l, { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', ease: 'none', scrollTrigger: st });
    });

    const cro = $('#cronograma');
    if (cro) {
      const barras = $$('.barra', cro);
      const t = gsap.timeline({ scrollTrigger: { trigger: $('.crono', cro), start: 'top 75%', once: true } });
      t.fromTo(barras, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: 0.7, ease: 'power2.out', stagger: 0.12 });
    }

    const tri = $('[data-trilha]');
    if (tri) gsap.fromTo($('[data-trilha-linha]', tri), { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 0', ease: 'none', scrollTrigger: { trigger: tri, start: 'top 70%', end: 'bottom 60%', scrub: 0.5 } });

    /* Manifesto: texto corrido; só a marcação entra, uma vez */
    const lm = $('#manifesto .linha');
    if (lm) gsap.fromTo(lm, { backgroundSize: '0% 100%', color: '#D5DADD' }, { backgroundSize: '100% 100%', color: '#1C2B3A', duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: lm, start: 'top 75%', once: true } });
    if ($('#quem img')) gsap.fromTo('#quem img', { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '#quem', start: 'top bottom', end: 'center center', scrub: true } });
  });
  ScrollTrigger.refresh();
}

/* 3. Motion */
const an = (el, k, o) => Motion.animate(el, k, { duration: 0.45, ease: EASE, ...o });
$$('.bt, .btp').forEach((b) => {
  b.addEventListener('pointerenter', (e) => { if (on.motion && e.pointerType === 'mouse') an(b, { y: -3 }, { duration: 0.3 }); });
  b.addEventListener('pointerleave', () => { if (on.motion) an(b, { y: 0, scale: 1 }, { duration: 0.3 }); });
  b.addEventListener('pointerdown', () => { if (on.motion) an(b, { scale: 0.97 }, { duration: 0.12 }); });
  b.addEventListener('pointerup', () => { if (on.motion) an(b, { scale: 1 }, { duration: 0.25 }); });
});
function entrada() {
  if (!on.motion) return;
}

/* Transição entre páginas */
const cortina = $('.cortina');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const some = () => { raiz.classList.remove('vem'); cortina.style.cssText = ''; };
async function chega() {
  if (!raiz.classList.contains('vem')) return;
  if (on.motion) await Promise.race([Motion.animate(cortina, { clipPath: ['inset(0% 0% 0% 0%)', 'inset(0% 0% 100% 0%)'] }, { duration: 0.6, ease: EASE, delay: 0.08 }).finished, espera(1200)]);
  some();
}
addEventListener('pageshow', (e) => { if (e.persisted) some(); });
document.addEventListener('click', async (e) => {
  const a = e.target.closest('a[href]');
  if (!a || !on.motion || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
  const h = a.getAttribute('href');
  if (!/^[a-z0-9-]+\.html$/.test(h)) return;
  e.preventDefault();
  raiz.classList.add('vem');
  await Promise.race([Motion.animate(cortina, { clipPath: ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'] }, { duration: 0.5, ease: EASE }).finished, espera(800)]);
  try { sessionStorage.setItem('mo-cortina', '1'); } catch (x) {}
  location.href = h;
});

/* Âncoras e menu */
const topo = $('.topo.vidro');
if (topo) { const s = () => topo.classList.toggle('solido', scrollY > 40); s(); addEventListener('scroll', s, { passive: true }); }
const nav = $('.topo nav'), bm = $('.topo button');
bm.addEventListener('click', () => { const a = nav.classList.toggle('aberto'); bm.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); bm.setAttribute('aria-expanded', a); });

/* Carrossel de participações */
$$('[data-trilho]').forEach((tr) => {
  const sec = tr.closest('section'), itens = $$('li', tr), av = $('[data-avanco]', sec), [ant, pro] = $$('[data-vai]', sec);
  const passo = () => itens[1].offsetLeft - itens[0].offsetLeft;
  const le = () => {
    const max = tr.scrollWidth - tr.clientWidth, p = max > 0 ? Math.min(1, Math.max(0, tr.scrollLeft / max)) : 0;
    av.style.width = (100 / itens.length + p * (100 - 100 / itens.length)) + '%';
    ant.disabled = p < 0.005; pro.disabled = p > 0.995;
  };
  tr.addEventListener('scroll', le, { passive: true }); addEventListener('resize', le); le();
  let alvo = 0, quando = 0;
  const vai = (d) => {
    const base = Date.now() - quando < 700 ? alvo : Math.round(tr.scrollLeft / passo());
    alvo = Math.min(Math.ceil((tr.scrollWidth - tr.clientWidth) / passo()), Math.max(0, base + d)); quando = Date.now();
    tr.scrollTo({ left: alvo * passo(), behavior: reduz ? 'auto' : 'smooth' });
  };
  [ant, pro].forEach((b) => b.addEventListener('click', () => vai(+b.dataset.vai)));
  tr.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && e.target === tr) { e.preventDefault(); vai(d); } });
  /* arrastar com o mouse */
  let x0 = null, s0 = 0, andou = false;
  tr.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; s0 = tr.scrollLeft; andou = false; });
  addEventListener('pointermove', (e) => { if (x0 === null) return; const d = e.clientX - x0; if (!andou && Math.abs(d) > 6) { andou = true; tr.style.scrollSnapType = 'none'; tr.classList.add('arrasta'); } if (andou) tr.scrollLeft = s0 - d; });
  addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; if (!andou) return; tr.classList.remove('arrasta'); const i = Math.round(tr.scrollLeft / passo()); tr.scrollTo({ left: i * passo(), behavior: reduz ? 'auto' : 'smooth' }); setTimeout(() => { tr.style.scrollSnapType = 'x mandatory'; }, 500); });
  tr.addEventListener('click', (e) => { if (andou) { e.preventDefault(); e.stopPropagation(); andou = false; } }, true);
  tr.addEventListener('dragstart', (e) => e.preventDefault());
  if (on.motion) Motion.inView(tr, () => { Motion.animate(itens, { opacity: [0, 1], x: [60, 0] }, { duration: 0.8, ease: EASE, delay: Motion.stagger(0.09) }); }, { amount: 0.2 });
});

/* Formulário: envia para o e-mail do escritório (api/contato) */
const form = $('form');
if (form) {
  const aviso = $('.aviso', form), bt = $('button', form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (bt.disabled) return;
    const rot = bt.textContent; bt.disabled = true; bt.textContent = 'Enviando'; aviso.hidden = true;
    let ok = false;
    try {
      const r = await fetch('/api/contato', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      ok = r.ok && (await r.json()).ok === true;
    } catch (x) {}
    bt.disabled = false; bt.textContent = rot;
    aviso.textContent = ok
      ? 'Mensagem enviada. O atendimento retorna para marcar a primeira reunião.'
      : 'Não foi possível enviar agora. Escreva para contato@moreiraoliveira.adv.br ou chame no WhatsApp (61) 99577-6667.';
    aviso.hidden = false;
    if (ok) form.reset();
  });
  form.addEventListener('invalid', (e) => e.target.setAttribute('data-tocado', ''), true);
}

if (window.MO) MO.init(document.body);
entrada();
chega();
if (on.lenis) ligaLenis();
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { if (on.cenas) ligaCenas(); });
addEventListener('load', () => { if (on.cenas) ScrollTrigger.refresh(); });
})();

/* Interações das páginas (canvas e site). Tudo é marcado por atributos data-*. */
window.MO = (() => {
  const $$ = (c, s) => [...c.querySelectorAll(s)], $ = (c, s) => c.querySelector(s);
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const surge = (el) => { if (window.Motion && !calmo()) Motion.animate(el, { opacity: [0, 1], y: [14, 0] }, { duration: 0.45, ease: [0.22, 1, 0.36, 1] }); };
  const ve = (el, sim, modo) => { el.style.display = sim ? (modo || el.dataset.modo || 'block') : 'none'; };
  const largura = (el, fn) => { fn(el.offsetWidth); if (window.ResizeObserver) new ResizeObserver(() => fn(el.offsetWidth)).observe(el); };
  const PONTE = 'mo-atencao';

  const abas = (c) => {
    const bs = $$(c, '[data-aba]'), ps = $$(c, '[data-painel]'), passa = c.dataset.abas === 'passa';
    let atual = 0;
    const abre = (i, anima) => {
      bs.forEach((b, j) => {
        b.setAttribute('aria-selected', String(j === i));
        b.tabIndex = j === i ? 0 : -1;
        b.style.opacity = j === i ? '1' : '0.72';
        b.style.textDecorationColor = j === i ? 'currentColor' : 'transparent';
      });
      ps.forEach((p, j) => ve(p, j === i));
      if (anima && i !== atual) surge(ps[i]);
      atual = i;
    };
    bs.forEach((b, i) => {
      b.addEventListener('click', () => abre(i, true));
      if (passa) b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') abre(i, true); });
      b.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        const n = (i + d + bs.length) % bs.length;
        abre(n, true);
        bs[n].focus();
      });
    });
    abre(0);
    if (c.dataset.sanfona !== undefined) largura(c, (w) => {
      const largo = w >= 820;
      c.style.minHeight = largo ? c.dataset.sanfona : '0';
      ps.forEach((p) => {
        p.style.position = largo ? 'absolute' : 'static';
        p.style.width = largo ? '46%' : 'auto';
        p.style.padding = largo ? '0' : '14px 0 8px';
      });
    });
  };

  const comparador = (c) => $$(c, '[data-lado]').forEach((l) => {
    const s = $(l, 'select'), ps = $$(l, '[data-setor]');
    const troca = (anima) => ps.forEach((p) => { const sim = p.dataset.setor === s.value; ve(p, sim); if (sim && anima) surge(p); });
    s.addEventListener('change', () => troca(true));
    troca(false);
  });

  const lista = (c) => {
    const cs = $$(c, 'input[type=checkbox]'), n = $(c, '[data-conta]'), lk = $(c, '[data-leva]');
    const le = () => {
      const k = cs.filter((x) => x.checked).length;
      n.textContent = k === 0 ? 'Marque o que existe na sua empresa.' : k === 1 ? '1 ponto marcado.' : k + ' pontos marcados.';
      lk.style.visibility = k ? 'visible' : 'hidden';
    };
    cs.forEach((x) => x.addEventListener('change', le));
    le();
    lk.addEventListener('click', () => {
      try { sessionStorage.setItem(PONTE, JSON.stringify({ setor: c.dataset.lista, itens: cs.filter((x) => x.checked).map((x) => x.value) })); } catch (e) {}
    });
  };

  const passos = (f) => {
    const ps = $$(f, '[data-passo]'), es = $$(f, '[data-etapa]');
    let i = 0;
    f.noValidate = true;
    const vai = (n, anima) => {
      i = n;
      ps.forEach((p, j) => ve(p, j === i));
      es.forEach((e, j) => { e.style.background = j <= i ? '#1C2B3A' : '#D5DADD'; });
      const t = $(f, '[data-passo-texto]');
      if (t) t.textContent = 'Passo ' + (i + 1) + ' de ' + ps.length;
      if (anima) {
        surge(ps[i]);
        const alvo = $(ps[i], 'input, textarea');
        if (alvo) alvo.focus({ preventScroll: true });
      }
    };
    const ok = () => $$(ps[i], 'input, textarea').every((x) => x.reportValidity());
    $$(f, '[data-avanca]').forEach((b) => b.addEventListener('click', () => { if (ok()) vai(i + 1, true); }));
    $$(f, '[data-volta]').forEach((b) => b.addEventListener('click', () => vai(i - 1, true)));
    f.addEventListener('submit', (e) => {
      const fim = i === ps.length - 1, certo = ok();
      if (certo && fim) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (certo) vai(i + 1, true);
    });
    f.addEventListener('reset', () => setTimeout(() => vai(0, false), 0));
    let comeca = 0;
    try {
      const d = JSON.parse(sessionStorage.getItem(PONTE) || 'null');
      if (d && d.itens && d.itens.length) {
        sessionStorage.setItem(PONTE, '');
        const r = $$(f, 'input[name=setor]').find((x) => x.value === d.setor);
        if (r) r.checked = true;
        const m = $(f, 'textarea');
        if (m) m.value = 'Pontos de atenção: ' + d.itens.join('; ') + '.\n\n';
        if (r) comeca = 1;
      }
    } catch (e) {}
    vai(comeca, false);
  };

  const indice = (c) => {
    const ls = $$(c, '[data-vai-para]'), al = ls.map((l) => $(c, '#' + l.dataset.vaiPara)), nav = $(c, '[data-indice-nav]');
    const marca = (i) => ls.forEach((l, j) => {
      l.style.color = j === i ? '#1C2B3A' : '#4D6273';
      l.style.fontWeight = j === i ? '500' : '400';
      l.style.textDecorationColor = j === i ? '#1C2B3A' : 'transparent';
      if (j === i) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
    ls.forEach((l, i) => l.addEventListener('click', (e) => {
      e.preventDefault();
      marca(i);
      if (window.MOlenis) window.MOlenis.scrollTo(al[i], { offset: -110 });
      else scrollTo({ top: al[i].getBoundingClientRect().top + scrollY - 110, behavior: calmo() ? 'auto' : 'smooth' });
    }));
    marca(0);
    if (window.IntersectionObserver) {
      const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) marca(al.indexOf(e.target)); }), { rootMargin: '-25% 0px -60% 0px' });
      al.forEach((a) => o.observe(a));
    }
    largura(c, (w) => { nav.style.position = w >= 900 ? 'sticky' : 'static'; });
  };

  const dobra = (b) => {
    const p = $(b.parentElement, '[data-dobra]');
    let s = b.getAttribute('aria-expanded') === 'true';
    const poe = (anima) => {
      b.setAttribute('aria-expanded', String(s));
      b.textContent = s ? 'Fechar' : b.dataset.abre;
      ve(p, s);
      if (s && anima) surge(p);
      if (anima && window.ScrollTrigger) window.ScrollTrigger.refresh();
    };
    b.addEventListener('click', () => { s = !s; poe(true); });
    poe(false);
  };

  const estante = (c) => {
    const bs = $$(c, '[data-filtro]'), is = $$(c, '[data-tipo]');
    const poe = (f, anima) => {
      bs.forEach((b) => {
        const s = b.dataset.filtro === f;
        b.setAttribute('aria-pressed', String(s));
        b.style.background = s ? '#1C2B3A' : 'transparent';
        b.style.color = s ? '#F5F4F0' : '#1C2B3A';
      });
      is.forEach((x) => { const s = f === 'tudo' || x.dataset.tipo === f; ve(x, s, 'flex'); if (s && anima) surge(x); });
      if (anima && window.ScrollTrigger) window.ScrollTrigger.refresh();
    };
    bs.forEach((b) => b.addEventListener('click', () => poe(b.dataset.filtro, true)));
    poe('tudo', false);
  };

  const liga = [['[data-abas]', abas], ['[data-comparador]', comparador], ['[data-lista]', lista], ['[data-passos]', passos], ['[data-indice]', indice], ['[data-abre]', dobra], ['[data-estante]', estante]];
  return {
    init(raiz) {
      if (!raiz) return;
      liga.forEach(([s, f]) => $$(raiz, s).forEach((el) => {
        if (el.dataset.pronto) return;
        el.dataset.pronto = '1';
        f(el);
      }));
    }
  };
})();

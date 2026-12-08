/* ==========================================================
   CONFIGURAÇÃO — ajuste aqui
   ========================================================== */
const CONFIG = {
  // Número com DDI + DDD, só dígitos. TODO: número real da Júlia
  whatsapp: '5511900000000',
  // TODO: e-mail real da Júlia (vazio = botão de e-mail escondido)
  email: '',
};

/* ==========================================================
   Ilustrações: injeta o SVG e anima contorno → preenchimento
   ========================================================== */
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function carregarSvg(el) {
  const res = await fetch(el.dataset.svg);
  const txt = await res.text();
  const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
  const svg = doc.documentElement;

  // estilos internos do Illustrator (.cls-1 etc.) colidem entre arquivos
  svg.querySelectorAll('style').forEach(s => s.remove());
  svg.querySelectorAll('[class]').forEach(n => {
    // formas brancas = "furos" do desenho
    n.setAttribute('class', 'furo');
  });
  svg.removeAttribute('id');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  el.replaceChildren(document.importNode(svg, true));
  prepararDesenho(el);
}

function prepararDesenho(el) {
  const svg = el.querySelector('svg');
  const NS = 'http://www.w3.org/2000/svg';
  const vb = svg.viewBox.baseVal;
  const larguraTela = svg.getBoundingClientRect().width || 300;
  // traço de ~1.4px na tela, convertido pra unidades do viewBox
  const sw = (vb.width / larguraTela) * 1.4;
  // data-vel acelera tudo (1 = normal, 1.6 = 60% mais rápido)
  const vel = parseFloat(el.dataset.vel || 1);
  const dur = parseFloat(el.dataset.dur || 2.4) / vel;

  // Cada forma vira: preenchimento (original, mantém os furos certos)
  // + um traço por sub-caminho, que se desenham em sequência.
  const tracos = [];
  svg.querySelectorAll('path, polygon, circle, rect').forEach(f => {
    f.classList.add('preench');
    const partes = f.tagName === 'path'
      ? f.getAttribute('d').split(/(?=M)/).filter(d => d.trim())
      : [null];
    partes.forEach(d => {
      const t = d ? document.createElementNS(NS, 'path') : f.cloneNode(false);
      if (d) {
        t.setAttribute('d', d);
        if (f.hasAttribute('transform')) t.setAttribute('transform', f.getAttribute('transform'));
      }
      t.setAttribute('class', 'traco');
      f.after(t);
      tracos.push(t);
    });
  });

  // espalha os inícios ao longo de no máximo ~1.8s
  const passo = Math.min(0.22, 1.8 / Math.max(tracos.length, 1)) / vel;
  tracos.forEach((t, i) => {
    let len = 1000;
    try { len = Math.ceil(t.getTotalLength()); } catch (e) {}
    t.style.setProperty('--len', len);
    t.style.setProperty('--atraso', (i * passo).toFixed(2) + 's');
  });
  el.style.setProperty('--sw', sw);
  el.style.setProperty('--dur', dur + 's');
  el.style.setProperty('--preench', (tracos.length * passo + dur * 0.75).toFixed(2) + 's');
}

// Anima ao entrar na tela e "rebobina" quando sai por completo,
// assim a ilustração se desenha de novo a cada visita à seção.
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach(e => {
    if (e.intersectionRatio >= 0.25) {
      // força o navegador a aplicar o estado inicial antes de animar
      e.target.getBoundingClientRect();
      e.target.classList.add('is-on');
    } else if (!e.isIntersecting) {
      e.target.classList.remove('is-on');
    }
  });
}, { threshold: [0, 0.25] });

document.querySelectorAll('.draw[data-svg]').forEach(async el => {
  try {
    await carregarSvg(el);
    if (reduzido) el.classList.add('is-on');
    else observador.observe(el);
  } catch (err) {
    console.warn('Ilustração não carregou:', el.dataset.svg, err);
  }
});

/* ==========================================================
   Tema claro / escuro
   ========================================================== */
const raiz = document.documentElement;
const metaCor = document.querySelector('meta[name="theme-color"]');
const btnTema = document.querySelector('.tema-btn');
function aplicarTema(t) {
  raiz.dataset.tema = t;
  metaCor?.setAttribute('content', t === 'claro' ? '#f4f4f1' : '#000000');
  btnTema?.setAttribute('aria-pressed', t === 'claro');
}
aplicarTema(raiz.dataset.tema);
btnTema?.addEventListener('click', () => {
  const t = raiz.dataset.tema === 'claro' ? 'escuro' : 'claro';
  localStorage.setItem('tema', t);
  aplicarTema(t);
});

/* ==========================================================
   Topo: fica sólido depois do hero
   ========================================================== */
const topo = document.querySelector('.topo');
const hero = document.querySelector('.hero');
new IntersectionObserver(([e]) => {
  topo.classList.toggle('is-solido', !e.isIntersecting);
}, { rootMargin: '-80px 0px 0px 0px' }).observe(hero);

/* ==========================================================
   WhatsApp e orçamento
   ========================================================== */
const linkWhats = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;

document.querySelectorAll('.js-whats').forEach(a => {
  a.href = linkWhats(a.dataset.msg || 'Oi Júlia!');
  a.target = '_blank';
  a.rel = 'noopener';
});

if (!CONFIG.email) {
  document.querySelector('[data-via="email"]')?.remove();
}
if (!CONFIG.whatsapp) {
  document.querySelector('[data-via="whatsapp"]')?.remove();
}

const form = document.getElementById('form-orcamento');
form?.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const via = ev.submitter?.dataset.via || 'whatsapp';
  const d = Object.fromEntries(new FormData(form));
  const erro = form.querySelector('.form__erro');

  if (!d.nome?.trim() || !d.ideia?.trim()) {
    erro.hidden = false;
    form.querySelector(!d.nome?.trim() ? '[name=nome]' : '[name=ideia]').focus();
    return;
  }
  erro.hidden = true;

  const linhas = [
    `Oi Júlia! Meu nome é ${d.nome.trim()} e quero um orçamento.`,
    '',
    `Ideia: ${d.ideia.trim()}`,
    d.local?.trim() ? `Local do corpo: ${d.local.trim()}` : null,
    d.tamanho?.trim() ? `Tamanho aproximado: ${d.tamanho.trim()}` : null,
    '',
    'Vou mandar as referências por aqui.',
  ].filter(l => l !== null);
  const msg = linhas.join('\n');

  if (via === 'email') {
    const assunto = `Orçamento de tatuagem — ${d.nome.trim()}`;
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(msg)}`;
  } else {
    window.open(linkWhats(msg), '_blank', 'noopener');
  }
});

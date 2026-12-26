/* ===== Dados que o Gustavo pode alterar ===== */
const WHATSAPP = "5567992256330"; // DDI + DDD + número, só dígitos
const PRECO_BALDE = 75;         // R$ por balde de 20 L (varejo)
const LITROS_BALDE = 20;
const ATACADO_A_PARTIR = 100;   // baldes
const ATACADO_DESCONTO = 0.10;  // 10%
const PRECO_TAMBOR_AVULSO = 80; // R$ por tambor avulso

/* ===== WhatsApp ===== */
const MENSAGENS = {
  tinta: "Olá! Vi o site e quero pedir EcoTinta (balde de 20 L, cor grafite).",
  lojista: "Olá! Tenho loja e quero revender a EcoTinta. Pode me passar as condições de atacado?",
  tambores: "Olá! Quero um orçamento de tambores de 200 L recondicionados para minha empresa.",
  avulso: "Olá! Quero comprar tambor de 200 L avulso (R$ " + PRECO_TAMBOR_AVULSO + " a unidade).",
};
const linkWhatsApp = (texto) => "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto);
document.querySelectorAll("[data-wa]").forEach((a) => {
  a.href = linkWhatsApp(MENSAGENS[a.dataset.wa] || MENSAGENS.tinta);
  a.target = "_blank"; a.rel = "noopener";
});

/* ===== Montador de pedido ===== */
const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const $ = (id) => document.getElementById(id);
const campo = $("quantidade");
let totalMostrado = PRECO_BALDE;

function calcula(q) {
  const subtotal = q * PRECO_BALDE;
  const desconto = q >= ATACADO_A_PARTIR ? subtotal * ATACADO_DESCONTO : 0;
  return { q, subtotal, desconto, total: subtotal - desconto, litros: q * LITROS_BALDE };
}

function animaTotal(de, para) {
  const el = $("total");
  if (!window.gsap || window.SEM_MOVIMENTO) { el.textContent = brl(para); return; }
  const o = { v: de };
  gsap.to(o, { v: para, duration: 0.45, ease: "power2.out", overwrite: true, onUpdate: () => (el.textContent = brl(o.v)) });
}

function atualiza() {
  let q = parseInt(campo.value, 10);
  if (!Number.isFinite(q) || q < 1) q = 1;
  if (q > 9999) q = 9999;
  const c = calcula(q);
  $("linha-baldes").textContent = q + (q === 1 ? " balde × " : " baldes × ") + brl(PRECO_BALDE);
  $("subtotal").textContent = brl(c.subtotal);
  $("desconto").textContent = "− " + brl(c.desconto);
  $("litros").textContent = c.litros.toLocaleString("pt-BR") + " L";
  $("conta").classList.toggle("com-desconto", c.desconto > 0);
  animaTotal(totalMostrado, c.total); totalMostrado = c.total;

  const falta = $("falta");
  if (c.desconto > 0) {
    falta.innerHTML = "Desconto de atacado aplicado: cada balde sai a <b>" + brl(c.total / q) + "</b>.";
  } else {
    const n = ATACADO_A_PARTIR - q, noAtacado = calcula(ATACADO_A_PARTIR).total;
    falta.innerHTML = c.total > noAtacado
      ? "Levando <b>" + ATACADO_A_PARTIR + " baldes</b> você paga menos: <b>" + brl(noAtacado) + "</b> no total."
      : (n === 1 ? "Falta <b>1 balde</b>" : "Faltam <b>" + n + " baldes</b>") + " para ganhar 10% de desconto.";
  }
  document.querySelectorAll(".atalhos button").forEach((b) => b.classList.toggle("on", parseInt(b.dataset.q, 10) === q));

  const msg = "Olá! Quero fazer um pedido de EcoTinta pelo site:\n" +
    "• " + q + (q === 1 ? " balde" : " baldes") + " de 20 L, cor grafite (" + c.litros.toLocaleString("pt-BR") + " L)\n" +
    (c.desconto > 0 ? "• Desconto de atacado: " + brl(c.desconto) + "\n" : "") +
    "• Total: " + brl(c.total) + "\n\nComo combino a entrega e o pagamento?";
  const botao = $("enviar-pedido");
  botao.href = linkWhatsApp(msg); botao.target = "_blank"; botao.rel = "noopener";
}

if (campo) {
  campo.addEventListener("input", atualiza);
  campo.addEventListener("blur", () => { if (!(parseInt(campo.value, 10) >= 1)) { campo.value = 1; atualiza(); } });
  $("menos").onclick = () => { campo.value = Math.max(1, (parseInt(campo.value, 10) || 1) - 1); atualiza(); };
  $("mais").onclick = () => { campo.value = Math.min(9999, (parseInt(campo.value, 10) || 0) + 1); atualiza(); };
  document.querySelectorAll(".atalhos button").forEach((b) => (b.onclick = () => { campo.value = b.dataset.q; atualiza(); }));
  atualiza();
}

/* ===== Área de pintura ===== */
(function pintura() {
  const lousa = $("lousa"); if (!lousa) return;
  const chao = $("chao"), tinta = $("tinta");
  const cx = chao.getContext("2d"), tx = tinta.getContext("2d");
  const COLS = 24, LINS = 18;
  let grade, W, H, dpr, ultimo = null, pintadas = 0;

  function semente(n) { let s = n; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

  function desenhaChao() {
    const r = semente(7);
    cx.fillStyle = "#b8b3a8"; cx.fillRect(0, 0, W, H);
    for (let i = 0; i < (W * H) / 26; i++) {            // granulado do concreto
      const t = r();
      cx.fillStyle = t > 0.5 ? "rgba(255,255,255," + (0.04 + r() * 0.1) + ")" : "rgba(40,36,30," + (0.04 + r() * 0.12) + ")";
      cx.fillRect(r() * W, r() * H, 1 + r() * 2.4, 1 + r() * 2.4);
    }
    cx.strokeStyle = "rgba(60,55,48,.45)"; cx.lineWidth = Math.max(2, W / 320);  // juntas das placas
    [0.34, 0.67].forEach((p) => { cx.beginPath(); cx.moveTo(W * p, 0); cx.lineTo(W * p, H); cx.stroke(); });
    cx.beginPath(); cx.moveTo(0, H * 0.52); cx.lineTo(W, H * 0.52); cx.stroke();
    for (let i = 0; i < 5; i++) {                          // manchas
      const mx = r() * W, my = r() * H; const g = cx.createRadialGradient(mx, my, 0, mx, my, W * (0.1 + r() * 0.16));
      g.addColorStop(0, "rgba(60,54,46,.16)"); g.addColorStop(1, "rgba(60,54,46,0)");
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    }
  }

  function ajusta() {
    const b = lousa.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.round(b.width * dpr); H = Math.round(b.height * dpr);
    [chao, tinta].forEach((c) => { c.width = W; c.height = H; });
    desenhaChao(); zera();
  }

  function zera() {
    tx.clearRect(0, 0, W, H);
    grade = new Uint8Array(COLS * LINS); pintadas = 0; ultimo = null;
    mostra(); lousa.classList.remove("usada");
  }

  function mostra() {
    const p = Math.round((pintadas / (COLS * LINS)) * 100);
    $("pct").textContent = p >= 96 ? "Pronto. Calçada de respeito." : p + "% pintado";
    $("barra").style.width = Math.min(100, p) + "%";
  }

  function marca(x, y, raio) {
    const cw = W / COLS, ch = H / LINS;                   // conta a célula só se o centro dela foi coberto
    for (let j = 0; j < LINS; j++) {
      if (Math.abs((j + 0.5) * ch - y) > raio) continue;
      for (let i = 0; i < COLS; i++)
        if (Math.abs((i + 0.5) * cw - x) <= raio * 0.4 + cw * 0.5 && !grade[j * COLS + i]) { grade[j * COLS + i] = 1; pintadas++; }
    }
  }

  function passa(x, y) {
    const larg = H * 0.2;                                 // largura do rolo
    const de = ultimo || { x: x - 1, y };
    const dist = Math.hypot(x - de.x, y - de.y), n = Math.max(1, Math.ceil(dist / (larg * 0.12)));
    for (let k = 1; k <= n; k++) {
      const px = de.x + ((x - de.x) * k) / n, py = de.y + ((y - de.y) * k) / n;
      tx.fillStyle = "rgba(38,41,43,.9)";
      tx.fillRect(px - larg * 0.2, py - larg / 2, larg * 0.4, larg);
      tx.fillStyle = "rgba(255,255,255,.035)";             // leve textura do rolo
      tx.fillRect(px - larg * 0.2, py - larg / 2 + ((k * 7) % larg), larg * 0.4, 2);
      marca(px, py, larg / 2);
    }
    ultimo = { x, y }; mostra();
  }

  const pos = (e) => { const b = tinta.getBoundingClientRect(); return { x: (e.clientX - b.left) * dpr, y: (e.clientY - b.top) * dpr }; };
  let apertado = false;
  tinta.addEventListener("pointerdown", (e) => { apertado = true; ultimo = null; lousa.classList.add("usada"); try { tinta.setPointerCapture(e.pointerId); } catch (_) {} const p = pos(e); passa(p.x, p.y); });
  tinta.addEventListener("pointermove", (e) => { if (!apertado && e.pointerType !== "mouse") return; lousa.classList.add("usada"); const p = pos(e); passa(p.x, p.y); });
  ["pointerup", "pointercancel", "pointerleave"].forEach((t) => tinta.addEventListener(t, () => { apertado = false; ultimo = null; }));
  $("limpar").onclick = zera;

  // Demonstração: uma passada automática quando a área aparece
  window.demoPintura = function (instantaneo) {
    const y = H * 0.24, ini = W * 0.06, fim = W * 0.94;
    if (instantaneo || !window.gsap) { ultimo = null; passa(ini, y); passa(fim, y); ultimo = null; return; }
    const o = { x: ini }; ultimo = null;
    gsap.to(o, { x: fim, duration: 1.3, ease: "power1.inOut", onUpdate: () => passa(o.x, y), onComplete: () => (ultimo = null) });
  };

  let espera; addEventListener("resize", () => { clearTimeout(espera); espera = setTimeout(ajusta, 200); });
  ajusta();
})();

/* ===== Movimento ===== */
(function movimento() {
  const estatico = new URLSearchParams(location.search).has("estatico");
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.SEM_MOVIMENTO = estatico || reduz || !window.gsap;
  if (window.SEM_MOVIMENTO) { if (window.demoPintura) window.demoPintura(true); return; }

  gsap.registerPlugin(ScrollTrigger);

  // Abertura: o rolo descobre a foto, o título sobe linha a linha
  const rolo = document.querySelector(".foto-abertura .rolo");
  rolo.style.display = "block";
  gsap.timeline({ defaults: { ease: "power3.out" } })
    .from(".abertura .sobre-titulo", { x: -30, opacity: 0, duration: 0.5 })
    .from(".abertura h1 span", { yPercent: 60, opacity: 0, duration: 0.7, stagger: 0.12 }, "-=0.25")
    .to(rolo, { scaleX: 0, duration: 1.1, ease: "power2.inOut" }, 0.15)
    .from(".abertura .lead", { y: 20, opacity: 0, duration: 0.5 }, "-=0.7")
    .from(".etiqueta", { scale: 0.7, rotate: -6, opacity: 0, duration: 0.6, ease: "back.out(2)" }, "-=0.45")
    .from(".abertura .acoes .btn", { y: 18, opacity: 0, duration: 0.45, stagger: 0.08 }, "-=0.3")
    .from(".abertura .garantias li", { opacity: 0, duration: 0.4, stagger: 0.06 }, "-=0.2")
    .from(".selo", { x: -20, opacity: 0, duration: 0.4 }, "-=0.4");

  gsap.to(".foto-abertura img", { yPercent: 8, scale: 1.08, ease: "none", scrollTrigger: { trigger: ".abertura", start: "top top", end: "bottom top", scrub: true } });

  // Entradas ao rolar
  const sobe = (alvo, extra) => gsap.utils.toArray(alvo).forEach((el) =>
    gsap.from(el, Object.assign({ y: 46, opacity: 0, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 86%", once: true } }, extra || {})));
  sobe(".secao h2"); sobe(".secao .lead"); sobe(".vitrine"); sobe(".pedido"); sobe(".ficha"); sobe(".cuidados"); sobe(".numeros"); sobe(".especs"); sobe(".lojas figure"); sobe(".fecho figure");

  const emGrupo = (pai, filhos, de) => gsap.utils.toArray(pai).forEach((p) =>
    gsap.from(p.querySelectorAll(filhos), Object.assign({ y: 50, opacity: 0, duration: 0.65, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: p, start: "top 82%", once: true } }, de || {})));
  emGrupo(".passos", "li"); emGrupo(".trilha", "figure"); emGrupo(".cartoes", "blockquote", { rotate: 1.5 });
  emGrupo(".modos", ".modo"); emGrupo(".galeria", "figure", { scale: 0.94 }); emGrupo(".pontos", "li", { x: 30, y: 0 });
  emGrupo(".lojas ul", "li", { x: -24, y: 0 }); emGrupo(".duvidas", "details", { y: 20 });

  gsap.from(".lojas .dez", { scale: 0.6, opacity: 0, duration: 0.8, ease: "back.out(1.8)", scrollTrigger: { trigger: ".lojas", start: "top 75%", once: true } });

  // Números que contam
  document.querySelectorAll("[data-conta]").forEach((el) => {
    const fim = +el.dataset.conta, pre = el.dataset.pre || "", pos = el.dataset.pos || "", o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () =>
      gsap.to(o, { v: fim, duration: 1.4, ease: "power2.out", onUpdate: () => (el.textContent = pre + Math.round(o.v).toLocaleString("pt-BR") + pos) }) });
  });

  // Pintura: passada de demonstração ao aparecer
  ScrollTrigger.create({ trigger: "#lousa", start: "top 75%", once: true, onEnter: () => window.demoPintura && window.demoPintura(false) });

  // Barra fixa do celular só depois da abertura
  const barra = document.getElementById("barra-fixa");
  gsap.set(barra, { yPercent: 110 });
  ScrollTrigger.create({ trigger: ".abertura", start: "bottom 60%", onEnter: () => gsap.to(barra, { yPercent: 0, duration: 0.35 }), onLeaveBack: () => gsap.to(barra, { yPercent: 110, duration: 0.3 }) });
})();

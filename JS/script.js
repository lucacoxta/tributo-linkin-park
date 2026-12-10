// Tributo ao Linkin Park · Lucas da Costa Ferreira

const nav = document.querySelector(".nav");
const toggle = document.querySelector(".nav__toggle");
const menu = document.querySelector(".nav__menu");
const links = [...menu.querySelectorAll("a")];

// Fundo da navegação depois de rolar a página
const onScroll = () => nav.classList.toggle("is-solid", window.scrollY > 40);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Menu no celular
const setMenu = (open) => {
  menu.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
};
toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
links.forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

// Elementos aparecem ao rolar
const reveal = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); reveal.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));

// Destaca no menu a seção visível
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
links.forEach((a) => {
  const s = document.querySelector(a.getAttribute("href"));
  if (s) spy.observe(s);
});

const $ = (s) => document.querySelector(s);
const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Números do topo contando ---------- */
document.querySelectorAll("[data-count]").forEach((el) => {
  const fim = Number(el.dataset.count);
  if (reduzMovimento) return;
  const inicio = fim > 100 ? fim - 40 : 0;
  const t0 = performance.now(), dur = 1400;
  const passo = (t) => {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(inicio + (fim - inicio) * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
});

/* ---------- Cores do site por álbum ---------- */
// Cada álbum tem uma paleta (veja [data-era] no CSS). A escolha fica salva no navegador.
function definirEra(era) {
  const raiz = document.documentElement;
  if ((raiz.dataset.era || "") === (era || "")) return;
  raiz.classList.add("trocando-cor");
  if (era) raiz.dataset.era = era; else delete raiz.dataset.era;
  try { era ? localStorage.setItem("era", era) : localStorage.removeItem("era"); } catch (e) {}
  marcarEra();
  clearTimeout(definirEra.t);
  definirEra.t = setTimeout(() => raiz.classList.remove("trocando-cor"), 700);
}
function marcarEra() {
  const atual = document.documentElement.dataset.era || "";
  document.querySelectorAll(".era").forEach((b) => b.setAttribute("aria-pressed", b.dataset.era === atual));
  const cor = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && cor) meta.content = cor;
}
document.querySelectorAll(".era").forEach((b) => b.addEventListener("click", () => definirEra(b.dataset.era)));
marcarEra();

/* ---------- Integrantes da banda ---------- */
// No computador o card vira ao passar o mouse; no celular, ao tocar.
const toque = matchMedia("(hover: none)");
document.querySelectorAll(".member__inner").forEach((card) => card.addEventListener("click", () => {
  if (toque.matches) card.classList.toggle("is-flipped");
}));
document.querySelectorAll(".band-filter .chip").forEach((chip) => chip.addEventListener("click", () => {
  const f = chip.dataset.filtro;
  document.querySelectorAll(".band-filter .chip").forEach((c) => c.setAttribute("aria-pressed", c === chip));
  document.querySelectorAll(".member").forEach((m) => {
    const g = m.dataset.grupo;
    m.hidden = !(f === "todos" || g === f || g === "ambas");
  });
}));

/* ---------- Player dos álbuns ---------- */
const player = $("#player");
const albuns = [...document.querySelectorAll(".album[data-video]")];
let albumAtual = 0;
const mostrarAlbum = (n) => {
  albumAtual = (n + albuns.length) % albuns.length;
  const a = albuns[albumAtual];
  const lista = a.dataset.list ? `&list=${a.dataset.list}` : "";
  $("#player-titulo").textContent = a.querySelector("strong").textContent;
  $("#player-ano").textContent = a.querySelector(".album__year").textContent;
  $("#player-faixas").textContent = a.querySelector("em").textContent;
  $("#player-yt").href = a.href;
  definirEra(a.dataset.era);
  $("#player-video").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${a.dataset.video}?autoplay=1&rel=0${lista}" title="${a.querySelector("strong").textContent} no YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
};
const fecharPlayer = () => { $("#player-video").innerHTML = ""; if (player.open) player.close(); };
albuns.forEach((a, n) => a.addEventListener("click", (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || !player.showModal) return; // deixa abrir em nova aba
  e.preventDefault();
  mostrarAlbum(n);
  player.showModal();
}));
$("#player-fechar").addEventListener("click", fecharPlayer);
$("#player-ant").addEventListener("click", () => mostrarAlbum(albumAtual - 1));
$("#player-prox").addEventListener("click", () => mostrarAlbum(albumAtual + 1));
player.addEventListener("click", (e) => { if (e.target === player) fecharPlayer(); });
player.addEventListener("close", () => { $("#player-video").innerHTML = ""; });

/* ---------- Carrossel de letras ---------- */
const slides = [...document.querySelectorAll(".quote__slide")];
const dots = $("#letra-dots");
let letra = 0, timerLetra;
dots.innerHTML = slides.map((_, i) => `<button type="button" aria-label="Trecho ${i + 1}"></button>`).join("");
const mostrarLetra = (n) => {
  letra = (n + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle("is-on", i === letra));
  [...dots.children].forEach((d, i) => d.setAttribute("aria-current", i === letra ? "true" : "false"));
};
const autoLetra = () => { clearInterval(timerLetra); if (!reduzMovimento) timerLetra = setInterval(() => mostrarLetra(letra + 1), 6000); };
$("#letra-ant").addEventListener("click", () => { mostrarLetra(letra - 1); autoLetra(); });
$("#letra-prox").addEventListener("click", () => { mostrarLetra(letra + 1); autoLetra(); });
dots.addEventListener("click", (e) => { const i = [...dots.children].indexOf(e.target); if (i >= 0) { mostrarLetra(i); autoLetra(); } });
mostrarLetra(0); autoLetra();

/* ---------- Vela para o Chester ---------- */
const vela = $("#vela");
const msgVela = $("#vela-msg");
const acesa = () => localStorage.getItem("vela-chester") === "1";
const desenharVela = () => {
  vela.classList.toggle("is-lit", acesa());
  vela.setAttribute("aria-pressed", String(acesa()));
  vela.querySelector(".candle__txt").textContent = acesa() ? "Vela acesa para o Chester" : "Acender uma vela para o Chester";
  msgVela.textContent = acesa() ? "Obrigado por lembrar dele. Ela continua acesa sempre que você voltar aqui." : "";
};
vela.addEventListener("click", () => {
  try { localStorage.setItem("vela-chester", acesa() ? "0" : "1"); } catch (e) {}
  desenharVela();
});
desenharVela();

/* ---------- Quiz ---------- */
const perguntas = [
  { p: "Em que ano o Linkin Park foi formado?", r: ["1992", "1996", "2000", "2003"], c: 1, x: "A banda nasceu em 1996, em Agoura Hills, na Califórnia." },
  { p: "Qual destes NÃO foi um nome da banda antes de Linkin Park?", r: ["Xero", "Hybrid Theory", "Lincoln Park", "Meteora"], c: 3, x: "Meteora é o segundo álbum, de 2003. Xero e Hybrid Theory foram nomes da banda." },
  { p: "Qual música deu à banda o primeiro Grammy, em 2002?", r: ["In the End", "Numb", "Crawling", "Faint"], c: 2, x: "Crawling venceu como Melhor Performance de Hard Rock." },
  { p: "Com quem a banda gravou Collision Course, em 2004?", r: ["Eminem", "Jay-Z", "Kanye West", "Dr. Dre"], c: 1, x: "A parceria com Jay-Z rendeu Numb/Encore e o segundo Grammy." },
  { p: "Quem assumiu os vocais na volta da banda, em 2024?", r: ["Emily Armstrong", "Hayley Williams", "Amy Lee", "Lzzy Hale"], c: 0, x: "Emily Armstrong canta ao lado de Mike Shinoda no álbum From Zero." }
];
const quiz = $("#quiz-box");
let q = 0, pontos = 0;
const desenharPergunta = () => {
  const atual = perguntas[q];
  quiz.innerHTML = `
    <div class="quiz__bar"><span style="width:${(q / perguntas.length) * 100}%"></span></div>
    <p class="quiz__count">Pergunta ${q + 1} de ${perguntas.length}</p>
    <h3 class="quiz__q">${atual.p}</h3>
    <div class="quiz__opts">${atual.r.map((r, i) => `<button type="button" class="quiz__opt" data-i="${i}"><span>${"ABCD"[i]}</span>${r}</button>`).join("")}</div>
    <p class="quiz__x" hidden></p>
    <button type="button" class="btn quiz__next" hidden>${q === perguntas.length - 1 ? "Ver resultado" : "Próxima pergunta"} →</button>`;
};
const resultado = () => {
  const msg = pontos === 5 ? "Fã de carteirinha! Acertou tudo." : pontos >= 3 ? "Mandou bem! Você conhece a banda." : "Vale reler a página e tentar de novo.";
  quiz.innerHTML = `
    <div class="quiz__bar"><span style="width:100%"></span></div>
    <p class="quiz__count">Resultado</p>
    <p class="quiz__score"><strong>${pontos}</strong>/${perguntas.length}</p>
    <h3 class="quiz__q">${msg}</h3>
    <button type="button" class="btn quiz__again">Jogar de novo</button>`;
};
quiz.addEventListener("click", (e) => {
  const opt = e.target.closest(".quiz__opt");
  if (opt && !quiz.querySelector(".quiz__opt[disabled]")) {
    const i = Number(opt.dataset.i), certa = perguntas[q].c;
    if (i === certa) pontos++;
    quiz.querySelectorAll(".quiz__opt").forEach((b, k) => {
      b.disabled = true;
      if (k === certa) b.classList.add("is-right");
      else if (k === i) b.classList.add("is-wrong");
    });
    const x = quiz.querySelector(".quiz__x");
    x.hidden = false;
    x.textContent = (i === certa ? "Isso! " : "Quase. ") + perguntas[q].x;
    const next = quiz.querySelector(".quiz__next");
    next.hidden = false; next.focus();
  }
  if (e.target.closest(".quiz__next")) { q++; q < perguntas.length ? desenharPergunta() : resultado(); }
  if (e.target.closest(".quiz__again")) { q = 0; pontos = 0; desenharPergunta(); }
});
desenharPergunta();

/* ---------- Atalhos do teclado e botão de topo ---------- */
const ajuda = $("#atalhos");
const secoes = ["historia", "discografia", "banda", "marcos", "chester", "curiosidades", "quiz", "hoje"];
$("#abrir-atalhos").addEventListener("click", () => ajuda.showModal());
$("#atalhos-fechar").addEventListener("click", () => ajuda.close());
ajuda.addEventListener("click", (e) => { if (e.target === ajuda) ajuda.close(); });
document.addEventListener("keydown", (e) => {
  const campo = e.target.closest("input, textarea, select, [contenteditable]");
  if (campo || e.ctrlKey || e.metaKey || e.altKey) return;
  if (player.open) {
    if (e.key === "ArrowLeft") mostrarAlbum(albumAtual - 1);
    if (e.key === "ArrowRight") mostrarAlbum(albumAtual + 1);
    return;
  }
  if (ajuda.open) return;
  if (e.key >= "1" && e.key <= "8") document.getElementById(secoes[Number(e.key) - 1]).scrollIntoView({ behavior: reduzMovimento ? "auto" : "smooth" });
  else if (e.key.toLowerCase() === "t") window.scrollTo({ top: 0, behavior: reduzMovimento ? "auto" : "smooth" });
  else if (e.key === "?") ajuda.showModal();
  else if (e.key === "ArrowLeft" && isVisible($(".quote"))) { mostrarLetra(letra - 1); autoLetra(); }
  else if (e.key === "ArrowRight" && isVisible($(".quote"))) { mostrarLetra(letra + 1); autoLetra(); }
});
function isVisible(el) { const r = el.getBoundingClientRect(); return r.top < innerHeight * .7 && r.bottom > innerHeight * .3; }
// Logo e "voltar ao topo": sobem até o começo da página
document.querySelectorAll('a[href="#topo"]').forEach((a) => a.addEventListener("click", (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: reduzMovimento ? "auto" : "smooth" });
  // garantia: se a rolagem suave for interrompida, sobe direto
  setTimeout(() => { if (scrollY > 0) { document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } }, 1200);
  history.replaceState(null, "", location.pathname + location.search);
}));
const topoBtn = $("#topo-btn");
const mostrarTopo = () => topoBtn.classList.toggle("is-on", scrollY > innerHeight);
mostrarTopo();
addEventListener("scroll", mostrarTopo, { passive: true });

/* ---------- Trechos de vídeo tocando sem som (fundo do topo e Chester) ---------- */
// Sem som, em loop e sem controles. Para trocar o trecho, mude data-start e data-end (em segundos) no HTML.
let apiYT;
const carregarApiYT = () => apiYT || (apiYT = new Promise((ok) => {
  window.onYouTubeIframeAPIReady = ok;
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(s);
}));

// O vídeo só aparece enquanto está tocando, então o player do YouTube
// (botão de play, pausa, tela final) nunca fica visível.
const tocarTrecho = (el) => {
  const { video } = el.dataset;
  const inicio = +el.dataset.start, fim = +el.dataset.end;
  const alvo = document.createElement("div");
  el.appendChild(alvo);
  let volta, mostrar, esconder;
  return new YT.Player(alvo, {
    videoId: video,
    host: "https://www.youtube-nocookie.com",
    playerVars: { autoplay: 1, mute: 1, controls: 0, start: inicio, playsinline: 1, rel: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1 },
    events: {
      onReady: (e) => {
        e.target.mute(); e.target.playVideo();
        // volta ao início um pouco antes do fim, para o vídeo nunca "terminar"
        clearInterval(volta);
        volta = setInterval(() => {
          if (e.target.getCurrentTime && e.target.getCurrentTime() >= fim - .3) e.target.seekTo(inicio, true);
        }, 200);
      },
      onStateChange: (e) => {
        const st = e.data, S = YT.PlayerState;
        clearTimeout(mostrar); clearTimeout(esconder);
        if (st === S.PLAYING) {
          // espera o ícone de play do YouTube sumir antes de mostrar o vídeo
          mostrar = setTimeout(() => el.classList.add("is-on"), 350);
        } else if (st === S.BUFFERING) {
          // carregando: some se demorar, para o ícone de carregamento não aparecer
          esconder = setTimeout(() => el.classList.remove("is-on"), 250);
        } else {
          // pausado, terminou ou parado: some na hora e volta a tocar
          el.classList.remove("is-on");
          if (st !== S.UNSTARTED) e.target.playVideo();
        }
      }
    }
  });
};

// Chester: só carrega quando a seção aparece na tela
const clip = $("#clip");
if (clip) {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); carregarApiYT().then(() => tocarTrecho(clip)); }
  }, { rootMargin: "200px" });
  io.observe(clip);
}

// Topo: trecho do clipe de "Lost" (arquivo do próprio site), sem som e em loop.
// Para quem prefere menos movimento, fica parado no primeiro quadro.
const fundo = $("#hero-video");
if (fundo) {
  const economia = navigator.connection && navigator.connection.saveData;
  if (reduzMovimento || economia) { fundo.removeAttribute("autoplay"); fundo.pause(); }
  else fundo.play().catch(() => {});
}

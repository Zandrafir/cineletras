/* ===================== CineLetras — lógica do site =====================
   Não é preciso mexer aqui para adicionar curtas: edite dados/catalogo.js
   ======================================================================= */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const el = {
    topo: $("#topo"), destaque: $("#destaque"), fileiras: $("#fileiras"),
    gradePagina: $("#gradePagina"), gradeTitulo: $("#gradeTitulo"), filtros: $("#filtros"),
    grade: $("#grade"), vazio: $("#vazio"), busca: $("#busca"), buscaCampo: $("#buscaCampo"),
    buscaBotao: $("#buscaBotao"), modal: $("#modal"), player: $("#player"), aviso: $("#aviso"),
  };

  // ---------- Carregamento seguro do catálogo ----------
  if (typeof CURTAS === "undefined" || !Array.isArray(CURTAS)) {
    $("#conteudo").innerHTML = `
      <div class="erro-catalogo">
        <h1>Ops! O catálogo não carregou.</h1>
        <p>Provavelmente há um pequeno erro de digitação no arquivo <code>dados/catalogo.js</code>:
        uma vírgula, aspa ou chave faltando. Confira a última alteração feita nele.</p>
      </div>`;
    return;
  }
  const cfg = Object.assign({ nomeDaPlataforma: "CineLetras", ordemDasCategorias: [], escolhasDaProfessora: [] },
    typeof CONFIG !== "undefined" ? CONFIG : {});

  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (t) => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const semAcento = (t) => String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  // ---------- Reconhecer o link do vídeo ----------
  function lerVideo(link) {
    const u = String(link || "").trim();
    let m;
    if ((m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)) || (m = u.match(/^([\w-]{11})$/)))
      return { tipo: "youtube", id: m[1] };
    if ((m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]{20,})/)))
      return { tipo: "drive", id: m[1] };
    if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/)))
      return { tipo: "vimeo", id: m[1], hash: m[2] };
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(u)) return { tipo: "arquivo", url: u };
    return null;
  }
  function urlEmbed(v) {
    switch (v.tipo) {
      case "youtube": return `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1`;
      case "drive": return `https://drive.google.com/file/d/${v.id}/preview`;
      case "vimeo": return `https://player.vimeo.com/video/${v.id}?autoplay=1${v.hash ? "&h=" + v.hash : ""}`;
    }
  }
  function capaAuto(c) {
    if (c.capa) return c.capa;
    const v = c._video;
    if (v?.tipo === "youtube") return `https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`;
    if (v?.tipo === "drive") return `https://drive.google.com/thumbnail?id=${v.id}&sz=w1280`;
    return "";
  }
  function corDoTitulo(t) {
    let h = 0; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) % 1000;
    const tons = [[350, 18], [12, 30], [265, 300], [215, 250], [28, 355], [190, 230]][h % 6];
    return `radial-gradient(120% 90% at 20% 10%, hsl(${tons[0]} 70% 42% / .95), transparent 60%), radial-gradient(90% 80% at 90% 100%, hsl(${tons[1]} 75% 35% / .9), transparent 65%), linear-gradient(#120f18, #120f18)`;
  }

  // ---------- Preparar dados ----------
  const usados = new Set();
  const curtas = CURTAS.filter(Boolean).map((c, i) => {
    let id = slug(c.id || c.titulo || "curta-" + i) || "curta-" + i;
    while (usados.has(id)) id += "-" + i;
    usados.add(id);
    const cats = Array.isArray(c.categorias) ? c.categorias : c.categorias ? [c.categorias] : ["Outros"];
    const out = { ...c, id, categorias: cats, _ordem: i, _video: lerVideo(c.video) };
    out._capa = capaAuto(out);
    out._busca = semAcento([c.titulo, c.sinopse, c.obra, c.turma, c.direcao, c.elenco, cats.join(" "), c.ano].join(" "));
    return out;
  });
  const porId = Object.fromEntries(curtas.map((c) => [c.id, c]));
  const anoMaisRecente = Math.max(...curtas.map((c) => +c.ano || 0));

  const categorias = (() => {
    const todas = [...new Set(curtas.flatMap((c) => c.categorias))];
    const ordem = cfg.ordemDasCategorias.filter((c) => todas.includes(c));
    return [...ordem, ...todas.filter((c) => !ordem.includes(c)).sort((a, b) => a.localeCompare(b, "pt-BR"))];
  })();

  // ---------- Minha lista (salva no navegador) ----------
  const CHAVE = "cineletras:lista";
  const lerLista = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; } };
  let minhaLista = lerLista().filter((id) => porId[id]);
  const naLista = (id) => minhaLista.includes(id);
  function alternarLista(id) {
    minhaLista = naLista(id) ? minhaLista.filter((x) => x !== id) : [id, ...minhaLista];
    try { localStorage.setItem(CHAVE, JSON.stringify(minhaLista)); } catch {}
    avisar(naLista(id) ? "Adicionado à sua lista" : "Removido da sua lista");
    return naLista(id);
  }
  const iconeLista = (sim) => `<span class="simbolo" aria-hidden="true">${sim ? "✓" : "+"}</span>`;

  // ---------- Pedaços de HTML ----------
  function imagem(c, classe = "") {
    const fundo = corDoTitulo(c.titulo);
    const gerada = `<div class="capa-gerada ${classe}" style="background:${fundo}">${esc(c.titulo)}</div>`;
    if (!c._capa) return gerada;
    const yt = c._video?.tipo === "youtube" && !c.capa ? `data-yt="${c._video.id}"` : "";
    return `<img class="${classe}" src="${esc(c._capa)}" alt="" loading="lazy" ${yt} data-titulo="${esc(c.titulo)}" style="background:${fundo}">`;
  }
  function meta(c) {
    const p = [];
    if (+c.ano === anoMaisRecente) p.push(`<span class="novo">Novo</span>`);
    if (c.ano) p.push(`<span>${esc(c.ano)}</span>`);
    if (c.classificacao) p.push(`<span class="classif">${esc(c.classificacao)}</span>`);
    if (c.duracao) p.push(`<span>${esc(c.duracao)}</span>`);
    if (c.turma) p.push(`<span>${esc(c.turma)}</span>`);
    return p.join("");
  }
  const iconePlay = `<i class="tri" aria-hidden="true"></i>`;
  function cartao(c, i = 0, { continuar = false } = {}) {
    const f = fracao(c.id);
    return `<a class="cartao" href="#/curta/${c.id}" aria-label="${esc(c.titulo)}" style="--i:${i}" ${continuar ? `data-assistir="${c.id}"` : ""}>
      ${imagem(c)}
      ${f ? `<span class="cartao-barra"><span style="width:${(f * 100).toFixed(1)}%"></span></span>` : ""}
      <span class="cartao-play" aria-hidden="true">${iconePlay}</span>
      <span class="cartao-info">
        <span class="cartao-titulo">${esc(c.titulo)}</span>
        ${c.obra ? `<span class="cartao-obra">inspirado em ${esc(c.obra.split(",")[0])}</span>` : ""}
        <span class="cartao-extra">${[c.duracao, c.turma, c.ano].filter(Boolean).map(esc).join(" • ")}</span>
      </span>
    </a>`;
  }
  function cartaoNumerado(c, n) {
    return `<a class="cartao cartao-num" href="#/curta/${c.id}" aria-label="${n}º: ${esc(c.titulo)}" style="--i:${n - 1}">
      <span class="numero" aria-hidden="true">${n}</span>
      <span class="poster">${imagem(c)}<span class="cartao-info"><span class="cartao-titulo">${esc(c.titulo)}</span></span></span>
    </a>`;
  }
  function fileira(titulo, itens, { numerada = false, link = "", continuar = false } = {}) {
    if (!itens.length) return "";
    const conteudo = itens.map((c, i) => (numerada ? cartaoNumerado(c, i + 1) : cartao(c, i, { continuar }))).join("");
    const extra = link ? `<small><a href="${link}">Ver tudo ›</a></small>` : `<small>${itens.length} ${itens.length === 1 ? "curta" : "curtas"}</small>`;
    return `<section class="fileira">
      <h2 class="fileira-titulo">${esc(titulo)} ${extra}</h2>
      <div class="trilho-wrap">
        <button class="seta esq" aria-label="Anterior" disabled>‹</button>
        <div class="trilho">${conteudo}</div>
        <button class="seta dir" aria-label="Próximo">‹</button>
      </div>
    </section>`;
  }

  // ---------- Páginas ----------
  // ---------- Banner rotativo com prévia em vídeo ----------
  let timerBanner, timerPrevia, slideAtual = 0;
  const itensBanner = () => {
    const lista = [...curtas.filter((c) => c.destaque),
      ...(cfg.escolhasDaProfessora || []).map((id) => porId[slug(id)]).filter(Boolean), ...curtas];
    return [...new Set(lista)].slice(0, 5);
  };
  function montarBanner() {
    clearInterval(timerBanner); clearTimeout(timerPrevia);
    const itens = itensBanner();
    if (!itens.length) { el.destaque.hidden = true; return; }
    el.destaque.innerHTML = itens.map((d, i) => `
      <div class="slide" data-i="${i}" aria-hidden="${i ? "true" : "false"}">
        <div class="destaque-fundo" style="background-image:url('${esc(d._capa)}'), ${corDoTitulo(d.titulo)}"></div>
        <div class="destaque-info">
          <span class="selo">${d.destaque ? "Em destaque" : "Escolha da professora"}</span>
          <h1>${esc(d.titulo)}</h1>
          ${d.obra ? `<p class="autor-obra">Inspirado em ${esc(d.obra)}</p>` : ""}
          <p class="meta">${meta(d)}</p>
          <p class="sinopse">${esc(d.sinopse)}</p>
          <div class="acoes">
            <button class="btn btn-play" data-assistir="${d.id}">${iconePlay}${progresso[d.id] ? "Continuar" : "Assistir"}</button>
            <a class="btn btn-info" href="#/curta/${d.id}"><i class="info" aria-hidden="true">i</i>Mais informações</a>
          </div>
        </div>
      </div>`).join("") + (itens.length > 1 ? `
      <div class="indicadores" role="tablist" aria-label="Curtas em destaque">
        ${itens.map((d, i) => `<button role="tab" data-slide="${i}" aria-label="${esc(d.titulo)}"><span></span></button>`).join("")}
      </div>` : "");
    el.destaque.onclick = (e) => { const b = e.target.closest("[data-slide]"); if (b) irPara(+b.dataset.slide); };
    irPara(0);
  }
  function irPara(i) {
    const slides = el.destaque.querySelectorAll(".slide");
    if (!slides.length) return;
    slideAtual = (i + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle("ativo", k === slideAtual); s.setAttribute("aria-hidden", k !== slideAtual); });
    el.destaque.querySelectorAll("[data-slide]").forEach((b, k) => { b.classList.toggle("ativo", k === slideAtual); b.classList.remove("cheio"); if (k < slideAtual) b.classList.add("cheio"); });
    el.destaque.querySelectorAll(".previa").forEach((v) => { v.classList.remove("on"); setTimeout(() => v.remove(), 800); });
    clearTimeout(timerPrevia); clearInterval(timerBanner);
    const c = itensBanner()[slideAtual];
    const podePrevia = c?._video?.tipo === "arquivo" && matchMedia("(min-width: 900px) and (hover: hover)").matches &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches && !(navigator.connection && navigator.connection.saveData);
    const DURACAO = podePrevia ? 16000 : 9000;
    el.destaque.style.setProperty("--dur", DURACAO + "ms");
    if (podePrevia) timerPrevia = setTimeout(() => {
      if (el.destaque.hidden || !el.player.hidden) return;
      const v = document.createElement("video");
      v.className = "previa"; v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = c._video.url;
      v.addEventListener("loadedmetadata", () => { v.currentTime = v.duration * 0.3; });
      v.addEventListener("seeked", () => v.play().then(() => v.classList.add("on")).catch(() => {}), { once: true });
      v.addEventListener("error", () => v.remove());
      slides[slideAtual].prepend(v);
    }, 2200);
    if (slides.length > 1) timerBanner = setInterval(() => irPara(slideAtual + 1), DURACAO);
  }
  function pararBanner() {
    clearInterval(timerBanner); clearTimeout(timerPrevia);
    el.destaque.querySelectorAll(".previa").forEach((v) => v.remove());
  }

  function paginaInicio(soFileiras = false) {
    el.destaque.hidden = false; el.fileiras.hidden = false; el.gradePagina.hidden = true;
    if (!soFileiras) montarBanner();
    else irPara(slideAtual);
    const recentes = [...curtas].sort((a, b) => (+b.ano || 0) - (+a.ano || 0) || b._ordem - a._ordem).slice(0, 12);
    const escolhas = (cfg.escolhasDaProfessora || []).map((id) => porId[slug(id)]).filter(Boolean).slice(0, 10);
    const continuar = Object.entries(progresso).filter(([id]) => porId[id]).sort((a, b) => b[1].em - a[1].em).map(([id]) => porId[id]);
    let html = "";
    html += fileira("Continuar assistindo", continuar, { continuar: true });
    if (minhaLista.length) html += fileira("Minha lista", minhaLista.map((id) => porId[id]), { link: "#/minha-lista" });
    html += fileira("Lançamentos", recentes);
    html += fileira("Escolhas da professora", escolhas, { numerada: true });
    for (const cat of categorias)
      html += fileira(cat, curtas.filter((c) => c.categorias.includes(cat)), { link: `#/categoria/${encodeURIComponent(cat)}` });
    if (!curtas.length) html = `<p class="vazio" style="padding:0 var(--margem)">Nenhum curta cadastrado ainda. Adicione o primeiro em <b>dados/catalogo.js</b>.</p>`;
    el.fileiras.innerHTML = html;
    prepararTrilhos();
    revelar(el.fileiras.querySelectorAll(".fileira"), soFileiras);
  }

  // Animação de entrada das fileiras ao rolar a página
  const observador = "IntersectionObserver" in window ? new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visivel"); observador.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" }) : null;
  function revelar(nos, imediato) {
    nos.forEach((n) => { if (!observador || imediato) n.classList.add("visivel"); else { n.classList.add("revelar"); observador.observe(n); } });
  }

  function paginaGrade(titulo, lista, { filtro = null, vazio = "Nada por aqui ainda." } = {}) {
    pararBanner();
    el.destaque.hidden = true; el.fileiras.hidden = true; el.gradePagina.hidden = false;
    el.gradeTitulo.textContent = titulo;
    el.filtros.innerHTML = filtro !== null
      ? [`<a class="chip ${filtro === "" ? "ativo" : ""}" href="#/catalogo">Todos</a>`,
         ...categorias.map((c) => `<a class="chip ${filtro === c ? "ativo" : ""}" href="#/categoria/${encodeURIComponent(c)}">${esc(c)}</a>`)].join("")
      : "";
    el.grade.innerHTML = lista.map((c, i) => cartao(c, i)).join("");
    el.vazio.hidden = lista.length > 0;
    el.vazio.innerHTML = vazio;
    corrigirImagens(el.grade);
  }

  function buscar(termo) {
    const t = semAcento(termo).trim();
    const palavras = t.split(/\s+/).filter(Boolean);
    const res = curtas.filter((c) => palavras.every((p) => c._busca.includes(p)));
    paginaGrade(`Resultados para “${termo}”`, res, { vazio: `Nenhum curta encontrado para “${esc(termo)}”. Tente o nome de uma turma, de um aluno ou de um gênero.` });
  }

  // ---------- Trilhos com setas ----------
  function prepararTrilhos() {
    el.fileiras.querySelectorAll(".trilho-wrap").forEach((w) => {
      const t = $(".trilho", w), esq = $(".seta.esq", w), dir = $(".seta.dir", w);
      const atualizar = () => {
        esq.disabled = t.scrollLeft < 8;
        dir.disabled = t.scrollLeft + t.clientWidth >= t.scrollWidth - 8;
      };
      esq.onclick = () => t.scrollBy({ left: -t.clientWidth * 0.85, behavior: "smooth" });
      dir.onclick = () => t.scrollBy({ left: t.clientWidth * 0.85, behavior: "smooth" });
      t.addEventListener("scroll", atualizar, { passive: true });
      atualizar();
    });
    corrigirImagens(el.fileiras);
  }

  // Capa do YouTube em alta resolução às vezes não existe: usa a menor.
  function corrigirImagens(raiz) {
    raiz.querySelectorAll("img").forEach((img) => {
      img.addEventListener("error", function trocar() {
        if (img.dataset.yt && !img.dataset.tentou) {
          img.dataset.tentou = "1";
          img.src = `https://i.ytimg.com/vi/${img.dataset.yt}/hqdefault.jpg`;
        } else {
          img.removeEventListener("error", trocar);
          const div = document.createElement("div");
          div.className = "capa-gerada " + img.className;
          div.style.background = corDoTitulo(img.dataset.titulo || "");
          div.textContent = img.dataset.titulo || "";
          img.replaceWith(div);
        }
      });
    });
  }

  // ---------- Janela de detalhes ----------
  let ultimoFoco = null;
  function abrirModal(c) {
    ultimoFoco = ultimoFoco || document.activeElement;
    $("#modalCapa").style.backgroundImage = `url('${c._capa}'), ${corDoTitulo(c.titulo)}`;
    $("#modalTitulo").textContent = c.titulo;
    const obraEl = $("#modalObra");
    obraEl.textContent = c.obra ? "Inspirado em " + c.obra : "";
    obraEl.hidden = !c.obra;
    $("#modalMeta").innerHTML = meta(c);
    $("#modalSinopse").textContent = c.sinopse || "";
    const ficha = [
      ["Obra", c.obra], ["Direção", c.direcao], ["Elenco", c.elenco], ["Turma", c.turma],
      ["Professora", c.professora || cfg.professora],
    ].filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}: </dt><dd>${esc(v)}</dd></div>`);
    ficha.push(`<div><dt>Categorias: </dt><dd>${c.categorias.map((k) => `<a href="#/categoria/${encodeURIComponent(k)}">${esc(k)}</a>`).join(", ")}</dd></div>`);
    $("#modalFicha").innerHTML = ficha.join("");

    const btnLista = $("#modalLista");
    const pintar = () => { btnLista.innerHTML = iconeLista(naLista(c.id)); btnLista.classList.toggle("marcado", naLista(c.id));
      btnLista.setAttribute("aria-label", naLista(c.id) ? "Remover da minha lista" : "Adicionar à minha lista"); };
    pintar();
    btnLista.onclick = () => { alternarLista(c.id); pintar(); };
    $("#modalPlay").onclick = () => abrirPlayer(c);
    $("#modalPlay").lastChild.textContent = progresso[c.id] ? "Continuar" : "Assistir";
    $("#modalCompartilhar").onclick = () => copiarLink(c);

    const rel = curtas.filter((o) => o.id !== c.id)
      .map((o) => ({ o, n: o.categorias.filter((k) => c.categorias.includes(k)).length + (o.turma && o.turma === c.turma ? 1 : 0) }))
      .filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 6).map((x) => x.o);
    $("#modalRelacionados").innerHTML = rel.map((c, i) => cartao(c, i)).join("");
    $(".modal-relacionados").hidden = !rel.length;
    corrigirImagens($("#modalRelacionados"));

    el.modal.hidden = false;
    el.modal.scrollTop = 0;
    document.body.classList.add("travado");
    document.title = `${c.titulo} • ${cfg.nomeDaPlataforma}`;
    $("#modalPlay").focus({ preventScroll: true });
  }
  function fecharModal() {
    if (el.modal.hidden) return;
    el.modal.hidden = true;
    document.body.classList.remove("travado");
    document.title = cfg.nomeDaPlataforma;
    if (ultimoFoco?.focus) ultimoFoco.focus({ preventScroll: true });
    ultimoFoco = null;
  }
  el.modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-fechar]")) voltarDaJanela();
  });

  function copiarLink(c) {
    const url = `${location.origin}${location.pathname}#/curta/${c.id}`;
    (navigator.clipboard?.writeText(url) || Promise.reject())
      .then(() => avisar("Link copiado! É só colar e enviar."))
      .catch(() => prompt("Copie o link do curta:", url));
  }

  // ---------- Progresso salvo ("Continuar assistindo") ----------
  const CHAVE_PROG = "cineletras:progresso";
  const lerProg = () => { try { return JSON.parse(localStorage.getItem(CHAVE_PROG)) || {}; } catch { return {}; } };
  let progresso = lerProg();
  function salvarProg(id, t, d) {
    if (!d || !isFinite(d)) return;
    if (t < 5 || t > d - 8) delete progresso[id];
    else progresso[id] = { t: Math.floor(t), d: Math.floor(d), em: Date.now() };
    try { localStorage.setItem(CHAVE_PROG, JSON.stringify(progresso)); } catch {}
  }
  const fracao = (id) => (progresso[id] ? progresso[id].t / progresso[id].d : 0);

  // ---------- Player ----------
  const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); const m = Math.floor(s / 60), h = Math.floor(m / 60);
    return (h ? h + ":" + String(m % 60).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0"); };
  let timerOcioso, atual = null, vid = null, timerProximo = null;
  const PULO = 10;

  function htmlHub(c) {
    return `
      <video playsinline preload="auto" ${c._capa ? `poster="${esc(c._capa)}"` : ""} src="${esc(c._video.url)}"></video>
      <div class="hub-toque" aria-hidden="true"><span class="zona esq"></span><span class="zona dir"></span></div>
      <div class="flash esq" aria-hidden="true"><i class="duplo vol"></i><b>${PULO} s</b></div>
      <div class="flash dir" aria-hidden="true"><b>${PULO} s</b><i class="duplo"></i></div>
      <div class="flash-centro" aria-hidden="true"></div>
      <div class="carregando" aria-hidden="true"></div>
      <div class="hub-centro">
        <button class="hub-pulo" data-acao="voltar" aria-label="Voltar ${PULO} segundos"><i class="duplo vol"></i><span>${PULO}</span></button>
        <button class="hub-play" data-acao="play" aria-label="Reproduzir ou pausar"><i class="tri"></i><i class="pausa"></i></button>
        <button class="hub-pulo" data-acao="avancar" aria-label="Avançar ${PULO} segundos"><span>${PULO}</span><i class="duplo"></i></button>
      </div>
      <div class="hub-base">
        <div class="progresso" role="slider" tabindex="0" aria-label="Posição do vídeo" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <div class="trilha"><div class="buffer"></div><div class="feito"></div></div>
          <div class="bolinha"></div>
          <div class="dica-tempo">0:00</div>
        </div>
        <div class="hub-linha">
          <div class="hub-grupo">
            <button class="hub-btn" data-acao="play" aria-label="Reproduzir ou pausar"><i class="tri"></i><i class="pausa"></i></button>
            <button class="hub-btn" data-acao="voltar" aria-label="Voltar ${PULO} segundos"><i class="duplo vol"></i></button>
            <button class="hub-btn" data-acao="avancar" aria-label="Avançar ${PULO} segundos"><i class="duplo"></i></button>
            <div class="volume">
              <button class="hub-btn" data-acao="mudo" aria-label="Som"><i class="alto"></i></button>
              <input type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume" />
            </div>
            <span class="tempo"><b class="t-atual">0:00</b> / <span class="t-total">0:00</span></span>
          </div>
          <div class="hub-titulo">${esc(c.titulo)}</div>
          <div class="hub-grupo">
            <button class="hub-btn hub-vel" data-acao="vel" aria-label="Velocidade">1×</button>
            <button class="hub-btn" data-acao="tela" aria-label="Tela cheia"><i class="cantos"></i></button>
          </div>
        </div>
      </div>
      <div class="fim" hidden></div>`;
  }

  function abrirPlayer(c, { inicio = null } = {}) {
    if (!c) return;
    const v = c._video;
    atual = c; vid = null;
    clearInterval(timerProximo);
    $("#playerTitulo").textContent = c.titulo;
    const tela = $("#playerTela");
    el.player.classList.remove("pausado", "com-hub", "terminou");
    if (!v) {
      tela.innerHTML = `<div class="player-erro"><p><b>Este curta ainda não tem um vídeo válido.</b></p><p>Confira o link no campo “video” do arquivo de catálogo.</p></div>`;
    } else if (v.tipo === "arquivo") {
      tela.innerHTML = htmlHub(c);
      el.player.classList.add("com-hub");
      ligarHub(c, tela, inicio);
    } else {
      tela.innerHTML = `<iframe src="${urlEmbed(v)}" title="${esc(c.titulo)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`;
    }
    pararBanner();
    el.player.hidden = false;
    document.body.classList.add("travado");
    $("#playerVoltar").focus();
    acordarPlayer();
  }

  function ligarHub(c, tela, inicio) {
    const v0 = (vid = $("video", tela));
    const prog = $(".progresso", tela), feito = $(".feito", tela), buffer = $(".buffer", tela),
      bolinha = $(".bolinha", tela), dica = $(".dica-tempo", tela), tAtual = $(".t-atual", tela),
      tTotal = $(".t-total", tela), volume = $(".volume input", tela);
    const salvo = progresso[c.id];
    const volSalvo = parseFloat(localStorage.getItem("cineletras:volume"));
    if (!isNaN(volSalvo)) { v0.volume = volSalvo; volume.value = volSalvo; }

    v0.addEventListener("loadedmetadata", () => {
      tTotal.textContent = fmt(v0.duration);
      const t = inicio ?? (salvo ? salvo.t : 0);
      if (t > 0 && t < v0.duration - 5) { v0.currentTime = t; if (inicio == null) avisar(`Continuando de ${fmt(t)}`); }
      const vertical = v0.videoHeight > v0.videoWidth;
      el.player.classList.toggle("video-vertical", vertical);
    });
    v0.addEventListener("timeupdate", () => {
      const p = v0.duration ? v0.currentTime / v0.duration : 0;
      feito.style.transform = `scaleX(${p})`;
      bolinha.style.left = p * 100 + "%";
      tAtual.textContent = fmt(v0.currentTime);
      prog.setAttribute("aria-valuenow", Math.round(p * 100));
      if (Math.floor(v0.currentTime) % 3 === 0) salvarProg(c.id, v0.currentTime, v0.duration);
    });
    v0.addEventListener("progress", () => {
      if (v0.buffered.length && v0.duration) buffer.style.transform = `scaleX(${v0.buffered.end(v0.buffered.length - 1) / v0.duration})`;
    });
    v0.addEventListener("play", () => { el.player.classList.remove("pausado", "terminou"); $(".fim", tela).hidden = true; acordarPlayer(); });
    v0.addEventListener("pause", () => { el.player.classList.add("pausado"); salvarProg(c.id, v0.currentTime, v0.duration); acordarPlayer(); });
    v0.addEventListener("waiting", () => el.player.classList.add("carregando-video"));
    ["playing", "canplay", "seeked"].forEach((e) => v0.addEventListener(e, () => el.player.classList.remove("carregando-video")));
    v0.addEventListener("ended", () => { salvarProg(c.id, 0, v0.duration); mostrarFim(c, tela); });
    v0.addEventListener("volumechange", () => {
      el.player.classList.toggle("mudo", v0.muted || v0.volume === 0);
      volume.value = v0.muted ? 0 : v0.volume;
      volume.style.setProperty("--v", (v0.muted ? 0 : v0.volume) * 100 + "%");
      try { localStorage.setItem("cineletras:volume", v0.volume); } catch {}
    });
    v0.addEventListener("error", () => {
      tela.innerHTML = `<div class="player-erro"><p><b>Não foi possível carregar este vídeo.</b></p><p>Confira se o arquivo <code>${esc(c._video.url)}</code> foi enviado para a pasta “videos”.</p></div>`;
      el.player.classList.remove("com-hub");
    });
    volume.addEventListener("input", () => { v0.muted = false; v0.volume = +volume.value; });
    volume.style.setProperty("--v", v0.volume * 100 + "%");

    tela.addEventListener("click", (e) => {
      const b = e.target.closest("[data-acao]");
      if (b) { acao(b.dataset.acao); e.stopPropagation(); }
    });

    // Barra de progresso: clicar, arrastar e ver o tempo
    const posicao = (e) => { const r = prog.getBoundingClientRect(); return Math.min(1, Math.max(0, ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width)); };
    let arrastando = false;
    const mover = (e) => {
      const p = posicao(e);
      dica.textContent = fmt(p * (v0.duration || 0));
      dica.style.left = p * 100 + "%";
      if (arrastando) { v0.currentTime = p * v0.duration; feito.style.transform = `scaleX(${p})`; bolinha.style.left = p * 100 + "%"; }
    };
    prog.addEventListener("pointerdown", (e) => { arrastando = true; prog.classList.add("arrastando"); prog.setPointerCapture(e.pointerId); mover(e); });
    prog.addEventListener("pointermove", mover);
    prog.addEventListener("pointerup", () => { arrastando = false; prog.classList.remove("arrastando"); });
    prog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); pular(e.key === "ArrowLeft" ? -5 : 5); }
    });

    // Toque duplo nas laterais (celular) avança/volta; toque simples mostra os controles
    let ultimoToque = 0;
    $(".hub-toque", tela).addEventListener("click", (e) => {
      const agora = Date.now();
      const lado = e.target.classList.contains("esq") ? -1 : e.target.classList.contains("dir") ? 1 : 0;
      if (agora - ultimoToque < 300 && lado) { pular(lado * PULO); ultimoToque = 0; return; }
      ultimoToque = agora;
      if (matchMedia("(hover: hover)").matches) acao("play");
      else if (el.player.classList.contains("ocioso")) acordarPlayer();
      else el.player.classList.add("ocioso");
    });
    $(".hub-toque", tela).addEventListener("dblclick", (e) => {
      if (matchMedia("(hover: hover)").matches && !e.target.classList.contains("zona")) acao("tela");
    });

    v0.play().catch(() => el.player.classList.add("pausado"));
  }

  function flash(lado, texto) {
    const tela = $("#playerTela");
    if (lado) {
      const f = $(`.flash.${lado}`, tela);
      f.classList.remove("ativo"); void f.offsetWidth; f.classList.add("ativo");
    } else {
      const f = $(".flash-centro", tela);
      f.innerHTML = texto; f.classList.remove("ativo"); void f.offsetWidth; f.classList.add("ativo");
    }
  }
  function pular(seg) {
    if (!vid || !vid.duration) return;
    vid.currentTime = Math.min(vid.duration - 0.1, Math.max(0, vid.currentTime + seg));
    flash(seg < 0 ? "esq" : "dir");
    acordarPlayer();
  }
  const velocidades = [1, 1.25, 1.5, 2, 0.75];
  function acao(a) {
    if (!vid) return;
    switch (a) {
      case "play":
        if (vid.paused || vid.ended) { vid.play(); flash(null, `<i class="tri"></i>`); }
        else { vid.pause(); flash(null, `<i class="pausa"></i>`); }
        break;
      case "voltar": pular(-PULO); break;
      case "avancar": pular(PULO); break;
      case "mudo": vid.muted = !vid.muted; break;
      case "vel": {
        const i = (velocidades.indexOf(vid.playbackRate) + 1) % velocidades.length;
        vid.playbackRate = velocidades[i];
        $(".hub-vel").textContent = String(velocidades[i]).replace(".", ",") + "×";
        avisar(`Velocidade ${String(velocidades[i]).replace(".", ",")}×`);
        break;
      }
      case "tela":
        if (document.fullscreenElement) document.exitFullscreen?.();
        else (el.player.requestFullscreen?.() || el.player.webkitRequestFullscreen?.());
        break;
    }
    acordarPlayer();
  }
  document.addEventListener("fullscreenchange", () => el.player.classList.toggle("cheia", !!document.fullscreenElement));

  function mostrarFim(c, tela) {
    el.player.classList.add("terminou");
    const lista = curtas;
    const prox = lista[(lista.indexOf(c) + 1) % lista.length];
    const fim = $(".fim", tela);
    fim.innerHTML = `
      <div class="fim-caixa">
        <p class="fim-rotulo">Você assistiu</p>
        <h3>${esc(c.titulo)}</h3>
        <div class="fim-acoes">
          <button class="btn btn-info" data-fim="denovo">↺ Assistir de novo</button>
        </div>
        ${prox && prox !== c ? `
        <button class="fim-proximo" data-fim="proximo">
          <span class="fim-capa">${imagem(prox)}<span class="anel"><i class="tri"></i></span></span>
          <span class="fim-txt"><small>A seguir em <b class="contagem">8</b> s</small><strong>${esc(prox.titulo)}</strong></span>
        </button>` : ""}
      </div>`;
    fim.hidden = false;
    corrigirImagens(fim);
    let n = 8;
    clearInterval(timerProximo);
    if (prox && prox !== c) timerProximo = setInterval(() => {
      n--; const k = $(".contagem", fim); if (k) k.textContent = n;
      if (n <= 0) { clearInterval(timerProximo); abrirPlayer(prox, { inicio: 0 }); }
    }, 1000);
    fim.onclick = (e) => {
      const b = e.target.closest("[data-fim]");
      if (!b) return;
      clearInterval(timerProximo);
      if (b.dataset.fim === "denovo") { vid.currentTime = 0; vid.play(); }
      else abrirPlayer(prox, { inicio: 0 });
    };
  }

  function fecharPlayer() {
    if (el.player.hidden) return;
    if (vid && atual) salvarProg(atual.id, vid.currentTime, vid.duration);
    clearInterval(timerProximo);
    if (document.fullscreenElement) document.exitFullscreen?.();
    el.player.hidden = true;
    $("#playerTela").innerHTML = "";
    vid = null; atual = null;
    if (el.modal.hidden) document.body.classList.remove("travado");
    if (!el.fileiras.hidden) paginaInicio(true);
  }
  function acordarPlayer() {
    el.player.classList.remove("ocioso");
    clearTimeout(timerOcioso);
    timerOcioso = setTimeout(() => { if (vid && !vid.paused) el.player.classList.add("ocioso"); }, 2800);
  }
  el.player.addEventListener("mousemove", acordarPlayer);
  $("#playerVoltar").onclick = fecharPlayer;

  // Atalhos do teclado no player
  document.addEventListener("keydown", (e) => {
    if (el.player.hidden || !vid || e.target.tagName === "INPUT" && e.target.type !== "range") return;
    const k = e.key.toLowerCase();
    const mapa = { " ": "play", k: "play", arrowleft: "voltar", j: "voltar", arrowright: "avancar", l: "avancar", m: "mudo", f: "tela" };
    if (mapa[k]) { e.preventDefault(); if (e.target.closest?.("button") && k === " ") e.target.blur(); acao(mapa[k]); }
    else if (k === "arrowup" || k === "arrowdown") {
      e.preventDefault(); vid.muted = false;
      vid.volume = Math.min(1, Math.max(0, vid.volume + (k === "arrowup" ? 0.1 : -0.1)));
      flash(null, `<span class="flash-vol">${Math.round(vid.volume * 100)}%</span>`);
    }
  }, true);

  // ---------- Rotas (endereços com #) ----------
  let paginaAtual = "#/";
  function voltarDaJanela() {
    location.hash = paginaAtual;
  }
  function rotear() {
    const h = location.hash || "#/";
    const [, rota, arg] = h.match(/^#\/([^/]*)\/?(.*)$/) || [];
    if (rota === "curta") {
      const c = porId[decodeURIComponent(arg)];
      if (!c) { location.replace("#/"); return; }
      if (!el.fileiras.innerHTML && el.gradePagina.hidden) paginaInicio();
      abrirModal(c);
      return;
    }
    const vindoDoModal = !el.modal.hidden;
    fecharModal();
    fecharPlayer();
    if (vindoDoModal && h === paginaAtual && (!el.fileiras.hidden || !el.gradePagina.hidden)) {
      if (!el.fileiras.hidden) paginaInicio(true);
      return;
    }
    paginaAtual = h;
    if (rota !== "busca") { el.buscaCampo.value = ""; el.busca.classList.remove("aberta"); }
    document.querySelectorAll(".menu a").forEach((a) => a.classList.toggle("ativo",
      a.dataset.rota === (rota || "inicio") || (a.dataset.rota === "catalogo" && rota === "categoria")));
    if (rota === "catalogo") paginaGrade("Catálogo completo", [...curtas].sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR")), { filtro: "" });
    else if (rota === "categoria") { const cat = decodeURIComponent(arg); paginaGrade(cat, curtas.filter((c) => c.categorias.includes(cat)), { filtro: cat }); }
    else if (rota === "minha-lista") paginaGrade("Minha lista", minhaLista.map((id) => porId[id]),
      { vazio: "Sua lista está vazia. Abra um curta e toque no <b>+</b> para guardá-lo aqui e assistir depois." });
    else if (rota === "busca") { const t = decodeURIComponent(arg); el.buscaCampo.value = t; el.busca.classList.add("aberta"); buscar(t); }
    else paginaInicio();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  window.addEventListener("hashchange", rotear);

  // ---------- Busca ----------
  let timerBusca;
  el.buscaBotao.onclick = () => { el.busca.classList.add("aberta"); el.buscaCampo.focus(); };
  el.buscaCampo.addEventListener("input", () => {
    clearTimeout(timerBusca);
    timerBusca = setTimeout(() => {
      const t = el.buscaCampo.value.trim();
      if (t) history.replaceState(null, "", "#/busca/" + encodeURIComponent(t)), rotearSemRolar();
      else location.hash = "#/";
    }, 220);
  });
  function rotearSemRolar() {
    const t = el.buscaCampo.value.trim();
    paginaAtual = "#/busca/" + encodeURIComponent(t);
    buscar(t);
  }
  el.buscaCampo.addEventListener("blur", () => { if (!el.buscaCampo.value) el.busca.classList.remove("aberta"); });

  // ---------- Geral ----------
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-assistir]");
    if (b) { e.preventDefault(); abrirPlayer(porId[b.dataset.assistir]); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!el.player.hidden) fecharPlayer();
      else if (!el.modal.hidden) voltarDaJanela();
      else if (document.activeElement === el.buscaCampo) { el.buscaCampo.value = ""; el.buscaCampo.blur(); location.hash = "#/"; }
    }
    if (e.key === "/" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); el.buscaBotao.click(); }
  });
  const aoRolar = () => el.topo.classList.toggle("solido", window.scrollY > 30 || !el.gradePagina.hidden);
  window.addEventListener("scroll", aoRolar, { passive: true });

  let timerAviso;
  function avisar(t) {
    el.aviso.textContent = t; el.aviso.classList.add("visivel");
    clearTimeout(timerAviso); timerAviso = setTimeout(() => el.aviso.classList.remove("visivel"), 2200);
  }

  // Textos da plataforma
  document.title = cfg.nomeDaPlataforma;
  $("#logoNome").textContent = cfg.nomeDaPlataforma;
  $("#rodapeTexto").textContent = [cfg.nomeDaPlataforma, cfg.slogan, cfg.escola].filter(Boolean).join(" • ");

  rotear();
  aoRolar();
  window.addEventListener("hashchange", aoRolar);
})();

/* Código común de optimax.lat (español) y optimax.lat/pt/ (portugués).
   Los textos que arma el JS vienen de window.T, definido en cada página antes de cargar este archivo. */
const T = window.T;

/* ===== Configuración: cambiar solo esto ===== */
const CONFIG = {
  direccionPago: "0xb4cd33650f254214ed24188ed087f6848add00d1",  // USDT en BNB Smart Chain (BEP-20)
  idBinance: "211223373",     // ID de Binance (transferencia entre usuarios de Binance)
  urlDescarga: "https://github.com/CabezaKuka/optimax-descargas/releases/latest/download/optiMAX_Setup.exe",
  virusTotal: "https://www.virustotal.com/gui/file/f2e378ae94483f006d1c793c6a2474cb4496df09a4893cbbcaca3b483016dcec",  // análisis del instalador optiMAX_Setup.exe (0/66, 2/12/2026); actualizar si se cambia el .exe
  whatsapp: "59177626675",            // ventas (comprobantes), solo dígitos
  whatsappConsultas: "59178516826",   // asistente de consultas, solo dígitos
  qrBancoVence: "2028-10-25"          // QR del BNB (590 Bs): generar uno nuevo antes de esta fecha
};
/* =========================================== */

// Dirección y QR
const dir = document.getElementById("direccion");
dir.textContent = CONFIG.direccionPago;
document.querySelectorAll(".js-consultas").forEach(a => a.href = `https://wa.me/${CONFIG.whatsappConsultas}`);
try {
  new QRCode(document.getElementById("qr"), {text: CONFIG.direccionPago, width: 136, height: 136, correctLevel: QRCode.CorrectLevel.M});
} catch (e) { document.getElementById("qr").hidden = true; }

// Copiar al portapapeles (si el navegador no deja, queda seleccionado para Ctrl+C)
function copiarTexto(boton, nodo, texto, aviso, listo, seleccionado) {
  boton.addEventListener("click", () => {
    const marcar = () => { const r = document.createRange(); r.selectNodeContents(nodo); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto)
        .then(() => { aviso.textContent = listo; })
        .catch(() => { marcar(); aviso.textContent = seleccionado; });
    } else { marcar(); aviso.textContent = seleccionado; }
  });
}
copiarTexto(document.getElementById("copiar"), dir, CONFIG.direccionPago, document.getElementById("copiado"),
            T.dirCopiada, T.dirSeleccionada);
const idb = document.getElementById("id-binance");
idb.textContent = CONFIG.idBinance;
copiarTexto(document.getElementById("copiar-id"), idb, CONFIG.idBinance, document.getElementById("copiado-id"),
            T.idCopiado, T.idSeleccionado);

// La guía de instalación se abre al elegir el EXE de GitHub.
const instalar = document.getElementById("instalar");
document.querySelectorAll(".js-vt").forEach(vt => { if (CONFIG.virusTotal) vt.href = CONFIG.virusTotal; });  // sin URL queda como texto
document.getElementById("cerrar-instalar").addEventListener("click", () => instalar.close());
instalar.addEventListener("click", ev => { if (ev.target === instalar) instalar.close(); });
// Celular o tablet: el .exe no sirve ahí, así que el botón ofrece mandarse el enlace para abrirlo en la PC
const esMovil = (() => {
  try {
    if (navigator.userAgentData && navigator.userAgentData.mobile) return true;
    const ua = navigator.userAgent || "";
    if (/Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(ua)) return true;
    return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;   // iPad que se presenta como Mac
  } catch (e) { return false; }
})();
async function compartirEnlace() {
  const aviso = document.getElementById("mensaje-compartir");
  const enlace = document.getElementById("enlace-compartir");
  const url = T.urlCompartir;
  aviso.textContent = "";
  enlace.hidden = true;
  if (navigator.share) {
    try {
      await navigator.share({title: "optiMAX DEMO", text: T.compartirTexto, url});
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    aviso.textContent = T.enlaceCopiado;
  } catch {
    aviso.textContent = T.abriEnlace;
    enlace.href = url;
    enlace.textContent = url;
    enlace.hidden = false;
  }
}
if (esMovil) {
  document.querySelectorAll(".js-solo-movil").forEach(el => { el.hidden = false; });
  document.querySelectorAll(".js-store, .js-opciones-windows").forEach(el => { el.hidden = true; });
  document.querySelectorAll(".js-descarga").forEach(a => {
    a.textContent = T.enlacePC;
  });
}

// Pestañas de forma de pago, en este orden: Tarjeta (solo informa: se paga desde el programa), ID de Binance, USDT BEP-20, QR del BNB
// (en Bolivia abre la del QR; en otros países, la del ID de Binance)
const FORMAS = T.formas;   // {tarjeta, binance, usdt, qr}: el orden de las claves es el de las pestañas
let formaPago = "binance";
function elegirPago(forma) {
  formaPago = forma;
  for (const f of Object.keys(FORMAS)) {
    document.getElementById("tab-" + f).setAttribute("aria-selected", String(f === forma));
    document.getElementById("panel-" + f).hidden = f !== forma;
  }
  if (forma === "qr") {
    const imagen = document.getElementById("img-qr-bnb");
    if (!imagen.hasAttribute("src")) imagen.src = document.getElementById("bajar-qr").href;
  }
  document.getElementById("mensaje-form").textContent = "";
  // Con tarjeta no hay comprobante que mandar: se esconde el formulario de WhatsApp (queda el chip de consultas)
  const manual = forma !== "tarjeta", f = document.getElementById("form-comprobante");
  f.querySelectorAll("label, button[type=submit], #mensaje-form, #envio, p.tenue:not(.js-solo-tarjeta)").forEach(e => {
    if (e.id === "envio") e.hidden = e.hidden || !manual; else e.hidden = !manual;
  });
  f.querySelector(".js-solo-tarjeta").hidden = manual;
  if (manual && !document.getElementById("envio").hidden) prepararMensaje(false);   // el mensaje ya armado cambia de forma de pago
}
for (const f of Object.keys(FORMAS)) document.getElementById("tab-" + f).addEventListener("click", () => elegirPago(f));
document.querySelector(".pestanas").addEventListener("keydown", ev => {
  if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
  const orden = Object.keys(FORMAS), k = orden.indexOf(formaPago);
  const otra = orden[(k + (ev.key === "ArrowRight" ? 1 : orden.length - 1)) % orden.length];
  elegirPago(otra); document.getElementById("tab-" + otra).focus();
});
try {
  if (Intl.DateTimeFormat().resolvedOptions().timeZone === "America/La_Paz") {
    elegirPago("qr");
    // Desde Bolivia el precio se muestra en bolivianos
    const comprar = document.querySelector('.portada a[href="#comprar"]');
    if (comprar) comprar.textContent = T.comprarBs;
    const precio = document.querySelector(".precio");
    if (precio) {
      precio.querySelector("b").textContent = "590 Bs";
      precio.querySelector("span").textContent = T.precioBsDetalle;
    }
    document.querySelectorAll(".js-precio-pro").forEach(m =>
      m.innerHTML = "590 Bs<small>" + T.montoBsDetalle + "</small>");
  }
} catch (e) {}

// Código de PC: mismas reglas que el programa (12 caracteres de base32; 0, 1 y 8 se leen como O, I y B)
function normalizarCodigo(c) {
  let t = String(c).toUpperCase().replace(/[^A-Z0-9]/g, "");
  t = t.replace(/0/g, "O").replace(/1/g, "I").replace(/8/g, "B");
  if (t.length !== 12 || /[^A-Z2-7]/.test(t)) return null;
  return t.slice(0, 4) + "-" + t.slice(4, 8) + "-" + t.slice(8);
}
// El programa abre la página con ?codigo=XXXX-XXXX-XXXX#comprar: se completa solo
try {
  const c = new URLSearchParams(location.search).get("codigo");
  const n = c && normalizarCodigo(c);
  if (n) document.getElementById("codigo-pc").value = n;
} catch (e) {}

// Nombre: el generador de claves acepta hasta 80 bytes (las letras con tilde ocupan 2)
const bytes = t => new TextEncoder().encode(t).length;

function prepararMensaje(mostrarErrores) {
  const msg = document.getElementById("mensaje-form");
  const nombre = document.getElementById("nombre-lic").value.split(/\s+/).filter(Boolean).join(" ");
  const campoCod = document.getElementById("codigo-pc");
  if (!nombre) { if (mostrarErrores) msg.textContent = T.errNombre; return false; }
  if (bytes(nombre) > 80) { if (mostrarErrores) msg.textContent = T.errLargo; return false; }
  const codigo = normalizarCodigo(campoCod.value);
  if (!codigo) {
    if (mostrarErrores) msg.textContent = T.errCodigo;
    return false;
  }
  campoCod.value = codigo;
  msg.textContent = "";
  const texto = T.mensajeWA(nombre, codigo, FORMAS[formaPago]);
  const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
  document.getElementById("abrir-wa").href = url;
  document.getElementById("vista-msg").textContent = texto;
  const caja = document.getElementById("qr-wa");
  caja.innerHTML = "";
  try { new QRCode(caja, {text: url, width: 360, height: 360, correctLevel: QRCode.CorrectLevel.L}); }
  catch (e) { caja.parentElement.hidden = true; }
  document.getElementById("envio").hidden = false;
  return true;
}

document.getElementById("form-comprobante").addEventListener("submit", ev => {
  ev.preventDefault();
  if (prepararMensaje(true)) document.getElementById("envio").scrollIntoView({behavior: "smooth", block: "nearest"});
});
["nombre-lic", "codigo-pc"].forEach(id => document.getElementById(id).addEventListener("input", () => {
  document.getElementById("envio").hidden = true;          // si cambian los datos, se vuelve a preparar
}));

// Píxel de Meta: clics que interesan (si un bloqueador frena el píxel, no pasa nada)
// Todos los eventos llevan el idioma de la página (es / pt-BR) para medir Brasil aparte
const conIdioma = datos => Object.assign({idioma: T.idioma}, datos || {});
function evento(nombre, datos) { try { if (window.fbq) fbq("track", nombre, conIdioma(datos)); } catch (e) {} }
function eventoPropio(nombre, datos) { try { if (window.fbq) fbq("trackCustom", nombre, conIdioma(datos)); } catch (e) {} }
const productoPC = "optiMAX DEMO";
// Lead = intención de descargar optiMAX para PC: Store, EXE o, en el celular, compartir el enlace para la PC.
// Sale una sola vez por visita a la página; `via` dice por dónde (los eventos propios siguen contando cada clic).
let leadEnviado = false;
function leadDescarga(via) {
  if (leadEnviado) return;
  leadEnviado = true;
  evento("Lead", {content_name: productoPC, via});
}
document.querySelectorAll(".js-store").forEach(a => a.addEventListener("click", () => {
  eventoPropio("ClicMicrosoftStore", {content_name: productoPC, origen: a.dataset.origen});
  leadDescarga("store");
}));
document.querySelector(".js-compartir").addEventListener("click", () => {
  eventoPropio("EnlacePC", {content_name: productoPC});
  leadDescarga("enlace-pc");
  compartirEnlace();
});
document.querySelectorAll('a[href="/taller/"], a[data-taller]').forEach(a => a.addEventListener("click", () => {
  eventoPropio("ClicOptiMAXTaller", {destino: a.dataset.taller || "pagina"});
}));
if (!esMovil && CONFIG.urlDescarga) {
  document.querySelectorAll(".js-exe").forEach(a => {
    a.href = CONFIG.urlDescarga;
    a.hidden = false;
    a.addEventListener("click", () => {
      eventoPropio("ClicDescargaDirecta", {content_name: productoPC, origen: a.dataset.origen});
      if (instalar.open) return;
      leadDescarga("exe");
      if (instalar.showModal) instalar.showModal();
    });
  });
}
document.getElementById("abrir-wa").addEventListener("click", () =>
  evento("InitiateCheckout", formaPago === "qr" ? {content_name: "optiMAX PRO", value: 590, currency: "BOB"}
                                                : {content_name: "optiMAX PRO", value: 49, currency: "USD"}));
document.querySelectorAll(".js-consultas").forEach(a => a.addEventListener("click", () => evento("Contact")));

// Visor de capturas
const visor = document.getElementById("visor"), vimg = document.getElementById("visor-img");
document.querySelectorAll(".js-ampliar").forEach(b => b.addEventListener("click", () => {
  const img = b.querySelector("img"); vimg.src = img.src; vimg.alt = img.alt;
  if (visor.showModal) visor.showModal();
}));
document.getElementById("cerrar-visor").addEventListener("click", () => visor.close());
visor.addEventListener("click", ev => { if (ev.target === visor) visor.close(); });

// Aparición al hacer scroll, cifras que cuentan y barra fija del celular
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window)) return;
  const contar = b => {
    const fin = parseFloat(b.dataset.contar), dec = +(b.dataset.dec || 0), nodo = b.firstChild, t0 = performance.now();
    const fmt = v => v.toFixed(dec).replace(".", ",");
    const paso = t => { const k = Math.min(1, (t - t0) / 1200); nodo.textContent = fmt(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  };
  if (!quieto) {
    const sel = ".intro, .video-yt, .col-foto, .mods-grupo, .cifras .dato, .catalogo, .taller figure, .plan, .requisitos div, .pasos li, .pago, .preguntas";
    const obs = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("visto"); obs.unobserve(e.target);
      e.target.querySelectorAll("[data-contar]").forEach(contar);
    }), {rootMargin: "0px 0px -8% 0px"});
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add("revelar");
      const hermanos = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.transitionDelay = Math.min(hermanos, 5) * 70 + "ms";
      obs.observe(el);
    });
  }
  const barra = document.getElementById("barra-movil"), portada = document.querySelector(".portada");
  if (barra && portada) new IntersectionObserver(([e]) => barra.classList.toggle("activa", !e.isIntersecting)).observe(portada);
})();

// Video de YouTube: el reproductor se carga recién al tocar
document.querySelectorAll(".js-video-yt").forEach(b => b.addEventListener("click", () => {
  const f = document.createElement("iframe");
  f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.id + "?autoplay=1&rel=0&modestbranding=1";
  f.title = T.tituloVideo;
  f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
  f.allowFullscreen = true;
  f.referrerPolicy = "strict-origin-when-cross-origin";
  b.replaceWith(f);
  eventoPropio("VerVideo");
}));

// Funciones: tarjetas de módulos con detalle emergente (anterior / siguiente)
(() => {
  const dlg = document.getElementById("mod-detalle"), fuente = document.querySelector(".mod-fuente");
  if (!dlg || !fuente || !dlg.showModal) return;
  const cuerpo = dlg.querySelector(".md-cuerpo"), caja = dlg.querySelector(".md-caja");
  const tarjetas = [...document.querySelectorAll(".mod")], ids = tarjetas.map(t => t.dataset.mod);
  const nombre = k => tarjetas[(k + ids.length) % ids.length].querySelector(".mod-nombre").textContent;
  const ant = dlg.querySelector(".md-ant"), sig = dlg.querySelector(".md-sig");
  let i = -1, origen = null;
  const mostrar = (k, usuario) => {
    const previo = cuerpo.firstElementChild; if (previo) fuente.appendChild(previo);
    i = (k + ids.length) % ids.length;
    const art = document.getElementById(ids[i]); art.hidden = false; cuerpo.appendChild(art);
    caja.scrollTop = 0;
    const sinCnc = art.classList.contains("sin-cnc");
    dlg.classList.toggle("sin-cnc", sinCnc);
    dlg.querySelector(".md-grupo").textContent = sinCnc ? T.sinCnc : T.conCnc;
    dlg.querySelector(".md-cuenta").textContent = (i + 1) + T.de + ids.length;
    ant.querySelector("span").textContent = nombre(i - 1);
    sig.querySelector("span").textContent = nombre(i + 1);
    ant.setAttribute("aria-label", T.anterior + nombre(i - 1));
    sig.setAttribute("aria-label", T.siguiente + nombre(i + 1));
    if (usuario) eventoPropio("VerModulo", {modulo: ids[i].slice(2)});
  };
  const abrir = (id, desde) => {
    origen = desde || null;
    mostrar(ids.indexOf(id), true);
    if (!dlg.open) dlg.showModal();
  };
  tarjetas.forEach(t => t.addEventListener("click", () => abrir(t.dataset.mod, t)));
  ant.addEventListener("click", () => mostrar(i - 1, true));
  sig.addEventListener("click", () => mostrar(i + 1, true));
  dlg.querySelector(".md-cerrar").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", ev => { if (ev.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", ev => {
    if (ev.key === "ArrowRight") { ev.preventDefault(); mostrar(i + 1, true); }
    else if (ev.key === "ArrowLeft") { ev.preventDefault(); mostrar(i - 1, true); }
  });
  // Celular: deslizar de costado para pasar de módulo
  let x0 = null, y0 = 0;
  cuerpo.addEventListener("touchstart", ev => { const t = ev.touches[0]; x0 = t.clientX; y0 = t.clientY; }, {passive: true});
  cuerpo.addEventListener("touchend", ev => {
    if (x0 === null) return;
    const t = ev.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy)) mostrar(i + (dx < 0 ? 1 : -1), true);
  }, {passive: true});
  dlg.addEventListener("close", () => {
    if (ids.includes(location.hash.slice(1))) history.replaceState(null, "", location.pathname + location.search);
    if (origen) { origen.focus({preventScroll: true}); origen = null; }
  });
  dlg.querySelector(".md-descarga").addEventListener("click", ev => {
    eventoPropio("DescargaDesdeModulo", {modulo: ids[i].slice(2)});
    if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    origen = null;
    dlg.close();
    if (location.hash !== "#descargar") location.hash = "descargar";
    else document.getElementById("descargar").scrollIntoView();
    document.getElementById("descarga-titulo").focus({preventScroll: true});
  });
  // Enlaces del menú (#f-foto, #f-letras…) abren el detalle de ese módulo
  const deHash = () => {
    const h = location.hash.slice(1); if (!ids.includes(h)) return;
    document.getElementById("funciones").scrollIntoView({block: "start"});
    abrir(h);
  };
  addEventListener("hashchange", deHash);
  deHash();
})();

// Videos: no se piden hasta que la página terminó de cargar (no compiten con la primera pantalla) y recién
// cuando están cerca de verse. La portada móvil usa una imagen fija. Con movimiento reducido,
// ahorro de datos o conexión 2G/3G se conserva el póster y el video del taller se reproduce a mano.
(function () {
  const videos = document.querySelectorAll("video[data-src]");
  if (!videos.length) return;
  const con = navigator.connection || {};
  const manual = matchMedia("(prefers-reduced-motion: reduce)").matches || !!con.saveData || /^(slow-2g|2g|3g)$/.test(con.effectiveType || "");
  const portadaMovil = matchMedia("(max-width: 900px)");
  const cargar = v => {
    if (!v.dataset.src) return;
    if (v.classList.contains("fondo-portada")) {
      if (manual || portadaMovil.matches) return;
      v.addEventListener("playing", () => v.classList.add("reproduciendo"), {once: true});
    }
    v.src = v.dataset.src; v.removeAttribute("data-src");
    if (manual) { v.controls = true; return; }
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  };
  const iniciar = () => {
    if (!("IntersectionObserver" in window)) { videos.forEach(cargar); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); cargar(e.target); } }), {rootMargin: "300px"});
    videos.forEach(v => io.observe(v));
  };
  if (document.readyState === "complete") iniciar(); else addEventListener("load", iniciar);
})();

// Selector de idioma: guarda la elección (así la portada no vuelve a redirigir) y conserva ?codigo= y el #ancla
document.querySelectorAll(".js-idioma").forEach(a => a.addEventListener("click", () => {
  try { localStorage.setItem("ox_idioma", a.dataset.idioma); } catch (e) {}
  a.href = a.getAttribute("href").split(/[?#]/)[0] + location.search + location.hash;
}));

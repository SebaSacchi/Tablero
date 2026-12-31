const app = document.getElementById("app");

const SUPABASE_URL = "https://ldjwkwfkiqqfypftdeqa.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_birytOVhIQ0AoBY6f0yT-g_HpV01OhE";

const TELEGRAM_BOT_TOKEN = "8739889673:AAFt6-uhd2dYvhwwBVBFnYeQ2LU_p9Y9D2A";
const TELEGRAM_CHAT_ID = "-1004441850561";

const loterias = ["PROVINCIA", "CIUDAD", "CORDOBA", "SANTA FE", "ENTRE RIOS", "MONTEVIDEO"];

const loteriasBase = ["PROVINCIA", "CIUDAD", "CORDOBA", "SANTA FE", "ENTRE RIOS"];

// Sorteo de Mendoza: se muestra solo en los dispositivos cuya licencia lo
// tiene habilitado (columna "sorteo_mendoza" en el Panel de Licencias), asi
// se puede mostrar en agencias de CABA sin que aparezca en las de Provincia.
// Arranca en false y se actualiza en segundo plano (ver cargarMendozaHabilitado
// mas abajo), asi que el primer render puede no tenerlo un instante hasta que
// se resuelve la consulta.
let mendozaHabilitado = false;

// Más adelante estos feriados los cargamos desde Supabase.
// Formato: "YYYY-MM-DD"
const feriadosUruguay = [
  // "2026-06-19"
];

function fechaISO(fecha) {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function esFeriadoUruguay(fecha) {
  return feriadosUruguay.includes(fechaISO(fecha));
}

function getLoteriasTurno(turno, fecha = new Date()) {
  const dia = fecha.getDay();
  // 0 domingo, 1 lunes, 2 martes, 3 miércoles, 4 jueves, 5 viernes, 6 sábado

  const esLunesAViernes = dia >= 1 && dia <= 5;
  const esSabado = dia === 6;

  let lista = [...loteriasBase];

  const montevideoHabilitado =
    !esFeriadoUruguay(fecha) &&
    (
      (esLunesAViernes && (turno === "MATUTINA" || turno === "NOCTURNA")) ||
      (esSabado && turno === "NOCTURNA")
    );

  if (montevideoHabilitado) {
    lista.push("MONTEVIDEO");
  }

  if (mendozaHabilitado) {
    lista.push("MENDOZA");
  }

  return lista;
}


const ordenTurnos = ["PREVIA", "PRIMERA", "MATUTINA", "VESPERTINA", "NOCTURNA"];
const PANTALLAS_CON_LATERAL = [...ordenTurnos, "QUINIELA_PLUS", "LOTO_PLUS", "QUINI6", "TELEKINO", "BRINCO", "LOTO5"];

const horariosTurnos = {
  PREVIA: { inicio: "10:15", fin: "10:45" },
  PRIMERA: { inicio: "12:00", fin: "12:30" },
  PRIMERA_13: { inicio: "13:00", fin: "13:30" },
  MATUTINA: { inicio: "15:00", fin: "15:30" },
  VESPERTINA: { inicio: "18:00", fin: "18:30" },
  NOCTURNA: { inicio: "21:00", fin: "21:30" }
};

const resultados = {
  PREVIA: {
    PROVINCIA: ["2170","3790","8687","9382","2432","4576","6224","8999","2896","7729","6833","2685","0028","8996","4266","9387","0263","1383","9975","0550"],
    CIUDAD: ["1715","6542","7028","5383","1409","3882","0699","3436","8194","0388","1557","2245","4655","5368","8404","3672","1240","8298","8923","8620"],
    CORDOBA: ["1898","7598","5118","5806","8995","3666","7438","1415","5458","1704","0255","4934","2238","1823","6216","8458","7575","4435","5862","5521"],
    "SANTA FE": ["0255","7489","8000","9171","2017","4061","8433","6019","0589","8197","0395","9931","4027","7983","2015","0539","6589","5454","5066","0764"],
    "ENTRE RIOS": ["5648","8444","9692","3305","8948","0133","2315","2341","0129","5048","7255","7985","1702","0116","5834","1921","3909","9153","2629","1885"],
    MONTEVIDEO: ["----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----"]
  },
  PRIMERA: {
    PROVINCIA: ["6932","2170","5801","6447","0142","5208","7010","9420","6568","3910","3367","5127","6403","6666","2383","1949","1733","9952","2359","8142"],
    CIUDAD: ["4620","9047","9205","0952","8674","0827","5584","3802","0705","6143","4232","1232","1075","7402","1661","5522","6217","5637","7269","3742"],
    CORDOBA: ["5961","6136","2943","1491","7155","5878","6894","1752","1705","9857","7241","9681","1610","2270","1964","8626","6880","0949","9527","1865"],
    "SANTA FE": ["4936","4097","4853","4584","5715","6885","4344","5562","3761","6373","5905","4172","7235","6393","7741","7911","3924","6447","7223","7232"],
    "ENTRE RIOS": ["7052","1686","0200","1479","0420","9169","1596","5882","0175","4444","6318","8888","6675","6911","1376","3528","5277","7391","7252","0784"],
    MONTEVIDEO: ["----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----"]
  },
  MATUTINA: {
    PROVINCIA: ["5608","8291","7767","3542","2897","7205","3845","4370","3630","8033","3742","7281","7359","8600","9879","2832","6712","2260","5172","3011"],
    CIUDAD: ["5898","7392","3082","3039","8419","5933","0382","2448","5197","2516","4644","6376","4099","6012","2242","3771","5175","7372","1111","0419"],
    CORDOBA: ["4507","5042","1155","2385","1699","8400","6569","3917","6542","8606","9632","9965","7849","6545","3225","2666","6676","2362","3620","6267"],
    "SANTA FE": ["2732","6479","0228","5653","2905","0496","2414","4720","7737","0855","0886","9393","8254","2976","0626","0828","7867","6083","0311","9614"],
    "ENTRE RIOS": ["1549","4232","7165","0558","9299","3305","5691","2933","9399","9761","3830","3002","7221","1915","3209","5520","5018","2804","7575","8773"],
    MONTEVIDEO: ["5892","7317","3559","3864","8552","5700","0571","2416","5210","2110","4764","6668","4756","6839","2337","3937","5201","7658","1290","0315"]
  },
  VESPERTINA: {
    PROVINCIA: ["8144","4061","8792","9775","6512","6948","7041","3813","2329","3067","8277","4296","7746","5622","3988","5818","0211","7101","1545","4834"],
    CIUDAD: ["6068","0443","5382","0367","4068","7973","7022","7866","7217","3447","9054","1837","2832","7817","9773","5475","8608","9632","2530","7196"],
    CORDOBA: ["4806","1538","1850","6579","0316","9068","4479","5426","2522","8982","0351","9870","4768","3088","0028","2573","3727","1727","1668","9001"],
    "SANTA FE": ["1741","3638","7563","8770","3195","0561","6112","0335","0104","0523","1378","6139","6806","3445","3394","6578","7371","1931","2049","7772"],
    "ENTRE RIOS": ["7313","3275","0585","1628","4805","9183","0759","3651","4145","4361","3884","1246","3834","0652","3891","6682","6584","9972","5162","2222"],
    MONTEVIDEO: ["----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----","----"]
  },
  NOCTURNA: {
    PROVINCIA: ["2771","4769","7558","3820","6921","2841","5353","5174","4830","1680","7533","5066","0306","3985","8773","7056","2881","4767","1950","1741"],
    CIUDAD: ["1488","1661","0016","9100","6422","1675","7730","4021","8876","0943","2991","7938","2256","6127","4737","8269","2173","3330","1923","5473"],
    CORDOBA: ["7750","3630","9677","1923","5365","8313","0310","8054","1095","5385","8920","3038","0634","4411","5571","3100","9840","5261","2087","1138"],
    "SANTA FE": ["8603","1183","7504","2799","6895","4944","3343","0688","0591","9337","6594","0095","7329","8084","2681","6338","4446","3772","7338","7525"],
    "ENTRE RIOS": ["8684","6424","4492","9605","4264","6641","3502","5025","2294","9570","3811","6305","1194","1572","8869","0605","4513","7451","6416","5487"],
    MONTEVIDEO: ["1626","1220","0882","9036","6781","1681","7864","4951","8689","0744","2698","7315","2340","6015","4374","8782","2071","3865","1912","5441"]
  }
};

let pantallaActual = "PREVIA";
let renderTurnoId = 0;
const resultadosSupabaseCache = {};
const resultadosCacheTiempo = {};
let ultimasCabezasCache = [];
let ultimasCabezasCacheTiempo = 0;
let resultadosPlusCache = null;
let resultadosPlusCacheTiempo = 0;

let resultadosLotoPlusCache = null;
let resultadosLotoPlusCacheTiempo = 0;

let resultadosQuini6Cache = null;
let resultadosQuini6CacheTiempo = 0;

let feriadosManual = new Set();
let feriadosManualCacheTiempo = 0;

function jornadaReducida(fecha) {
  const dia = fechaISO(fecha);
  return dia === "2026-12-24" || dia === "2026-12-31";
}

function turnosDelDia(fecha) {
  if (fecha.getDay() === 0 || esFeriadoManual(fecha)) return [];
  return jornadaReducida(fecha) ? ["PREVIA", "PRIMERA", "NOCTURNA"] : ordenTurnos;
}

function turnoHorario(turno, fecha) {
  if (turno === "PRIMERA" && fechaISO(fecha) === "2026-12-31") return "PRIMERA_13";
  return turno === "NOCTURNA" && jornadaReducida(fecha) ? "MATUTINA" : turno;
}

// Antes del inicio de cada turno, la pantalla muestra el último día de sorteo.
function turnosVisibles(fecha = new Date()) {
  const hoy = turnosDelDia(fecha);
  const anteriores = turnosDelDia(ultimoDiaSorteo(fecha));
  const minutos = fecha.getHours() * 60 + fecha.getMinutes();
  return ordenTurnos.filter(turno => {
    if (!hoy.length) return anteriores.includes(turno);
    if (!hoy.includes(turno)) return false;
    const inicio = horariosTurnos[turnoHorario(turno, fecha)].inicio;
    return anteriores.includes(turno) || minutos >= horaAMinutos(inicio);
  });
}

// La columna izquierda conserva también los turnos de ayer que hoy no se sortean.
function turnosColumnaCabezas(fecha = new Date()) {
  const visibles = turnosVisibles(fecha);
  const hoy = turnosDelDia(fecha);
  const anteriores = turnosDelDia(ultimoDiaSorteo(fecha));
  return ordenTurnos.filter(turno =>
    visibles.includes(turno) || (!hoy.includes(turno) && anteriores.includes(turno))
  );
}

function esFeriadoManual(fecha) {
  const dia = fechaISO(fecha);
  return dia === "2026-12-25" || dia === "2027-01-01" || feriadosManual.has(dia);
}

async function cargarFeriadosManual() {
  if (!supabaseConfigurado()) return feriadosManual;
  if (feriadosManualCacheTiempo > 0 && (Date.now() - feriadosManualCacheTiempo) < 10 * 60 * 1000) {
    return feriadosManual;
  }

  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  const params = new URLSearchParams({ select: "valor", clave: "eq.feriados" });

  try {
    const respuesta = await fetch(`${baseUrl}/rest/v1/config_tablero?${params.toString()}`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      }
    });
    if (respuesta.ok) {
      const filas = await respuesta.json();
      const valor = filas[0]?.valor || "";
      feriadosManual = new Set(valor.split(",").map(s => s.trim()).filter(Boolean));
    }
    feriadosManualCacheTiempo = Date.now();
  } catch (error) {
    console.warn("No se pudieron cargar los feriados manuales", error);
  }

  return feriadosManual;
}

const ANUNCIO_FULL_FILES = ["img1.jpg", "img2.jpg", "pub3.jpg"];
const TELEKINO_FILE = "telekino.jpg";
const LAT_FILES = ["img3.jpg", "lat2.jpg", "lat3.jpg", "lat4.jpg", "lat5.jpg", "lat6.jpg", "lat7.jpg", "lat8.jpg", "lat9.jpg", "lat10.jpg"];

// Promo lateral por día (lunes a sábado, 10 espacios cada uno): permite dejar
// cargada de antemano una lámina distinta para cada día de la semana (p.ej.
// efemérides), que se muestra sin tocar nada. Domingo no tiene set propio
// (no hay sorteos). Estas láminas del día se SUMAN a LAT_FILES (arriba, la
// promo genérica que se sube a diario) en vez de reemplazarla: ambos sets
// rotan juntos en la misma promo lateral.
const LAT_SLOTS_POR_DIA = 10;
const LAT_DIAS_CODIGO = { 1: "lu", 2: "ma", 3: "mi", 4: "ju", 5: "vi", 6: "sa" };

function latFilesDelDia(dia) {
  const codigo = LAT_DIAS_CODIGO[dia];
  if (!codigo) return null;
  const files = [];
  for (let i = 1; i <= LAT_SLOTS_POR_DIA; i++) files.push(`lat_${codigo}_${i}.jpg`);
  return files;
}

let anuncioFullImagesCargadas = [];
let anuncioFullActivo = false;

let latImagesCargadas = [];
let latImagesCargadasDia = null;
let fechaLat = null;
let latIndex = 0;
let latInterval = null;
let latEndedVideo = null;
let latEndedHandler = null;
let latCacheTiempo = 0;
let latSlotActivoIdx = 0;

let latVideoBases = new Set();
let latVideoBasesCacheTiempo = 0;

// Persistent file versions, updated only after an admin upload.
let mediaVersiones = {};
let mediaVersionesTiempo = 0;
let mediaVersionesPendiente = null;

function mediaURL(file) {
  return `${getMediaBase()}/${file}?v=${encodeURIComponent(mediaVersiones[file] || "original")}`;
}

async function cargarMediaVersiones() {
  if (!supabaseConfigurado() || Date.now() - mediaVersionesTiempo < 300000) return;
  if (mediaVersionesPendiente) return mediaVersionesPendiente;
  mediaVersionesPendiente = (async () => {
    try {
      const params = new URLSearchParams({ select: "clave,valor", clave: "like.media_version_*" });
      const res = await fetch(`${SUPABASE_URL}/rest/v1/config_tablero?${params}`, {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }
      });
      if (!res.ok) throw new Error(`Versiones multimedia: ${res.status}`);
      const siguientes = {};
      for (const fila of await res.json()) siguientes[fila.clave.slice("media_version_".length)] = fila.valor;
      if (JSON.stringify(siguientes) !== JSON.stringify(mediaVersiones)) latCacheTiempo = 0;
      mediaVersiones = siguientes;
    } catch (error) {
      console.warn("Error consultando versiones multimedia", error);
    } finally { mediaVersionesTiempo = Date.now(); }
  })();
  try { await mediaVersionesPendiente; } finally { mediaVersionesPendiente = null; }
}

function getMediaBase() {
  return supabaseConfigurado()
    ? `${SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/media`
    : "media";
}

async function preloadImages(files) {
  await cargarMediaVersiones();
  return Promise.all(
    files.map(file => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth <= 1 && img.naturalHeight <= 1) resolve(null);
        else resolve(mediaURL(file));
      };
      img.onerror = () => resolve(null);
      img.src = mediaURL(file);
    }))
  ).then(urls => urls.filter(Boolean));
}

async function cargarLatVideoBases() {
  if (!supabaseConfigurado()) return latVideoBases;
  if (latVideoBasesCacheTiempo > 0 && (Date.now() - latVideoBasesCacheTiempo) < 300000) {
    return latVideoBases;
  }

  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  const params = new URLSearchParams({ select: "valor", clave: "eq.lat_videos" });

  try {
    const respuesta = await fetch(`${baseUrl}/rest/v1/config_tablero?${params.toString()}`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }
    });
    if (respuesta.ok) {
      const filas = await respuesta.json();
      const valor = filas[0]?.valor || "";
      latVideoBases = new Set(valor.split(",").map(s => s.trim()).filter(Boolean));
    }
    latVideoBasesCacheTiempo = Date.now();
  } catch (error) {
    console.warn("No se pudieron cargar los videos de promo lateral", error);
  }

  return latVideoBases;
}

function limpiarLatInterval() {
  if (latInterval) { clearTimeout(latInterval); latInterval = null; }
  if (latEndedVideo && latEndedHandler) latEndedVideo.removeEventListener("ended", latEndedHandler);
  latEndedVideo = null;
  latEndedHandler = null;
}

function resolverArchivosLat(archivos) {
  return Promise.all(archivos.map(file => {
    const nombreBase = file.replace(/\.\w+$/, "");
    if (latVideoBases.has(nombreBase)) {
      return Promise.resolve({ src: mediaURL(`${nombreBase}.mp4`), tipo: "video" });
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth <= 1 && img.naturalHeight <= 1) resolve(null);
        else resolve({ src: mediaURL(file), tipo: "imagen" });
      };
      img.onerror = () => resolve(null);
      img.src = mediaURL(file);
    });
  })).then(resultados => resultados.filter(Boolean));
}

function reiniciarLateral() {
  limpiarLatInterval();
  latSlotActivoIdx = latIndex = 0;
  const panel = document.querySelector(".promo-lateral");
  if (panel) {
    panel.innerHTML = promoLateralHTML();
    delete panel.dataset.latSlots;
    iniciarLatRotacion();
  }
}

let vencimientoLat;
function programarCambioDia(fecha) {
  clearTimeout(vencimientoLat);
  const [d, m, a] = fecha.split("-").map(Number);
  const medianoche = Date.UTC(a, m - 1, d + 1, 3);
  vencimientoLat = setTimeout(() => {
    if (fecha === fechaAfiches()) return programarCambioDia(fecha);
    latImagesCargadas = [];
    fechaLat = null;
    mediaVersionesTiempo = latCacheTiempo = 0;
    reiniciarLateral();
    cargarLatImages();
  }, Math.max(0, medianoche - Date.now()));
}

async function cargarLatImages() {
  await cargarMediaVersiones();
  const fecha = fechaAfiches();
  const [d, m, a] = fecha.split("-").map(Number);
  const diaActual = new Date(Date.UTC(a, m - 1, d)).getUTCDay();
  if (fechaLat === fecha && latImagesCargadas.length > 0 && latImagesCargadasDia === diaActual && (Date.now() - latCacheTiempo) < 300000) {
    return latImagesCargadas;
  }

  await cargarLatVideoBases();
  const archivosDelDia = latFilesDelDia(diaActual);
  const diarios = archivosAfiches(fecha, mediaVersiones);
  const resultadosDia = await resolverArchivosLat([...diarios, ...(archivosDelDia || [])]);
  const resultadosGenericos = await resolverArchivosLat(LAT_FILES);

  if (fecha !== fechaAfiches()) return cargarLatImages();
  const siguientes = [...resultadosDia, ...resultadosGenericos];
  const cambio = fechaLat !== fecha || JSON.stringify(siguientes) !== JSON.stringify(latImagesCargadas);
  latImagesCargadas = siguientes;
  latImagesCargadasDia = diaActual;
  fechaLat = fecha;
  latCacheTiempo = Date.now();
  if (latImagesCargadas.length === 0) latIndex = 0;
  else latIndex = latIndex % latImagesCargadas.length;
  if (cambio) {
    programarCambioDia(fecha);
    reiniciarLateral();
  }
  return latImagesCargadas;
}

function latImagenActual() {
  if (latImagesCargadas.length === 0) return null;
  return latImagesCargadas[latIndex % latImagesCargadas.length];
}

function promoLateralHTML() {
  const actual = latImagenActual();
  if (!actual) return "";
  if (actual.tipo === "video") {
    return `<video src="${actual.src}" autoplay muted playsinline preload="auto"></video>`;
  }
  return `<img src="${actual.src}" alt="" onerror="this.remove()">`;
}

function crearElementoLat(actual) {
  return new Promise((resolve) => {
    if (!actual) { resolve(null); return; }
    if (actual.tipo === "video") {
      const video = document.createElement("video");
      video.muted = true;
      video.loop = false;
      video.playsInline = true;
      video.preload = "auto";
      const listo = () => resolve(video);
      video.addEventListener("loadeddata", listo, { once: true });
      video.addEventListener("error", listo, { once: true });
      video.src = actual.src;
    } else {
      const img = document.createElement("img");
      img.alt = "";
      img.addEventListener("load", () => resolve(img), { once: true });
      img.addEventListener("error", () => resolve(null), { once: true });
      img.src = actual.src;
    }
  });
}

// Los slots quedan montados en el DOM (nunca display:none) a proposito:
// en smart TV / Android TV el video no arranca a bufferizar hasta estar
// adjunto al DOM, asi que el slot oculto necesita estar "presente" (solo
// con opacity 0) para poder precargar el siguiente video mientras el
// actual todavia se esta reproduciendo.
function obtenerSlotsLat(contenedor) {
  if (contenedor.dataset.latSlots !== "1") {
    const existente = contenedor.querySelector("img, video");
    contenedor.innerHTML = "";
    const slotA = document.createElement("div");
    slotA.className = "lat-slot lat-slot-activo";
    const slotB = document.createElement("div");
    slotB.className = "lat-slot";
    contenedor.appendChild(slotA);
    contenedor.appendChild(slotB);
    contenedor.dataset.latSlots = "1";
    if (existente) {
      slotA.appendChild(existente);
      const actual = latImagenActual();
      slotA.dataset.latSrc = actual ? actual.src : "";
    }
  }
  return Array.from(contenedor.children).filter(el => el.classList.contains("lat-slot"));
}

// Las pantallas se redibujan por completo (app.innerHTML) cada 10s para
// refrescar datos. Sin esto, esa recreacion tira el <video> que se venia
// bufferizando/reproduciendo y hay que arrancar de cero cada vez (el
// "segundo de flecha negra" en smart TV). Por eso el nodo de la promo se
// saca antes de redibujar y se reinserta despues, intacto.
function capturarPromoLateralPrevia() {
  const contenedor = document.querySelector(".promo-lateral");
  if (!contenedor || contenedor.dataset.latSlots !== "1") return null;
  return Array.from(contenedor.childNodes);
}

function restaurarPromoLateralPrevia(nodos) {
  if (!nodos) return;
  const contenedor = document.querySelector(".promo-lateral");
  if (!contenedor) return;
  contenedor.innerHTML = "";
  nodos.forEach(nodo => contenedor.appendChild(nodo));
  contenedor.dataset.latSlots = "1";
}

// Devuelve una promesa que se resuelve cuando el video ya arranco a
// reproducirse (evento "playing"), no apenas se llama a play(). Asi el
// slot se revela recien cuando hay imagen real en pantalla y no se ve
// la flecha de "pausado" que muestran los smart TV mientras el video
// esta cargado pero todavia no reproduce.
// El video tiene loop=false: se reproduce una sola vez y dispara "ended",
// lo que hace avanzar la rotacion de inmediato (ver programarSiguienteLat)
// en vez de esperar un timer fijo. Asi no se repite de mas ni se decodifica
// video de mas en la TV.
function activarVideoDelSlot(slot) {
  const video = slot.querySelector("video");
  // dibujarTurno/etc. redibujan la pantalla cada 10s y llaman de nuevo a
  // iniciarLatRotacion: si no hubiera guarda, un video ya en reproduccion
  // se reiniciaria (currentTime=0).
  if (!video || video.dataset.latIniciado === "1") return Promise.resolve();
  video.dataset.latIniciado = "1";
  return new Promise((resolve) => {
    let resuelto = false;
    const listo = () => {
      if (resuelto) return;
      resuelto = true;
      resolve();
    };
    video.addEventListener("playing", listo, { once: true });
    video.play().catch(listo);
    setTimeout(listo, 500);
  });
}

async function precargarEnSlot(slot, item) {
  const src = item ? item.src : "";
  if (slot.dataset.latSrc === src) return slot.firstElementChild || null;
  const el = await crearElementoLat(item);
  slot.innerHTML = "";
  slot.dataset.latSrc = src;
  if (el) slot.appendChild(el);
  return el;
}

function precargarSiguienteLat(contenedor) {
  if (latImagesCargadas.length <= 1) return;
  const slots = obtenerSlotsLat(contenedor);
  const inactivo = slots[1 - latSlotActivoIdx];
  const siguienteIndex = (latIndex + 1) % latImagesCargadas.length;
  precargarEnSlot(inactivo, latImagesCargadas[siguienteIndex]);
}

async function actualizarPromoLateral() {
  const contenedor = document.querySelector(".promo-lateral");
  if (!contenedor) return;
  const slots = obtenerSlotsLat(contenedor);
  const activo = slots[latSlotActivoIdx];
  const inactivo = slots[1 - latSlotActivoIdx];
  const objetivo = latImagenActual();

  await precargarEnSlot(inactivo, objetivo);
  await activarVideoDelSlot(inactivo);

  const contenedorActual = document.querySelector(".promo-lateral");
  if (!contenedorActual) return;

  activo.style.opacity = "0";
  activo.classList.remove("lat-slot-activo");
  inactivo.style.opacity = "1";
  inactivo.classList.add("lat-slot-activo");
  latSlotActivoIdx = 1 - latSlotActivoIdx;
  precargarSiguienteLat(contenedorActual);
}

async function avanzarLat() {
  // Se llama tanto desde el evento "ended" (que ya paso por limpiarLatInterval)
  // como directo desde los setTimeout de arriba cuando se cumple el plazo: en
  // ese segundo caso latInterval todavia apunta al timeout que acaba de
  // disparar, y si no se limpia aca, el guard de programarSiguienteLat lo ve
  // como "truthy" y se niega a programar el siguiente turno -> la rotacion
  // queda trabada para siempre en lo que sea que se muestre despues.
  latInterval = null;
  latEndedVideo = null;
  latEndedHandler = null;
  latIndex = (latIndex + 1) % latImagesCargadas.length;
  await actualizarPromoLateral();
  programarSiguienteLat();
}

// Si el slot activo es un video, espera a que termine solo (evento "ended")
// en vez de cortarlo con un timer fijo: asi se ve una sola vez completo y
// se pasa al siguiente apenas termina, sin loopear de mas ni decodificar
// video de mas en la TV. El setTimeout de 30s es solo un tope de seguridad
// por si el video nunca dispara "ended" (error, archivo corrupto, etc).
// Las imagenes siguen con los 20s fijos de siempre.
function programarSiguienteLat() {
  if (latInterval) return;
  if (latImagesCargadas.length <= 1) return;

  const actual = latImagenActual();
  if (actual && actual.tipo === "video") {
    const contenedor = document.querySelector(".promo-lateral");
    const slots = contenedor ? obtenerSlotsLat(contenedor) : [];
    const video = slots[latSlotActivoIdx] ? slots[latSlotActivoIdx].querySelector("video") : null;
    if (video) {
      latEndedVideo = video;
      latEndedHandler = () => { limpiarLatInterval(); avanzarLat(); };
      video.addEventListener("ended", latEndedHandler, { once: true });
      latInterval = setTimeout(avanzarLat, 30000);
      return;
    }
  }
  latInterval = setTimeout(avanzarLat, 20000);
}

function iniciarLatRotacion() {
  const contenedor = document.querySelector(".promo-lateral");
  if (contenedor) {
    const slots = obtenerSlotsLat(contenedor);
    activarVideoDelSlot(slots[latSlotActivoIdx]);
    precargarSiguienteLat(contenedor);
  }
  programarSiguienteLat();
}

function cambiarLatImagen(dir) {
  if (latImagesCargadas.length <= 1) return;
  latIndex = (latIndex + dir + latImagesCargadas.length) % latImagesCargadas.length;
  actualizarPromoLateral();
  limpiarLatInterval();
  iniciarLatRotacion();
}

function fechaTexto() {
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString("es-AR", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).toUpperCase();
  const hora = ahora.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });

  return `${fecha} · ${hora}`;
}

function soloFechaTexto() {
  return new Date().toLocaleDateString("es-AR", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).toUpperCase();
}

function soloHoraTexto() {
  return new Date().toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
}

function formatoPesos(monto) {
  const n = Number(monto);
  if (!Number.isFinite(n)) return "$ --";
  return "$ " + n.toLocaleString("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function quitarDecimales(importe) {
  return String(importe ?? "").replace(/,\d+$/, "");
}

const cierreTurnos = {
  PREVIA: "10:05",
  PRIMERA: "11:50",
  PRIMERA_13: "12:50",
  MATUTINA: "14:50",
  VESPERTINA: "17:50",
  NOCTURNA: "20:50"
};

let cierreInterval = null;

function limpiarCierreInterval() {
  if (cierreInterval) { clearInterval(cierreInterval); cierreInterval = null; }
}

function calcularCuentaRegresiva(turno) {
  const fecha = new Date();
  if (!turnosDelDia(fecha).includes(turno)) return null;
  const cierre = cierreTurnos[turnoHorario(turno, fecha)];
  if (!cierre) return null;

  const ahora = new Date();
  const [ch, cm] = cierre.split(":").map(Number);
  const cierreMin = ch * 60 + cm;
  const ahoraMin = ahora.getHours() * 60 + ahora.getMinutes();
  const ahoraSeg = ahoraMin * 60 + ahora.getSeconds();
  const cierreSeg = cierreMin * 60;
  const diff = cierreSeg - ahoraSeg;

  if (diff <= 0) return null;

  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;

  const sPad = String(s).padStart(2, "0");
  const mPad = String(m).padStart(2, "0");

  if (h > 0) return `${h}:${mPad}:${sPad}`;
  return `${mPad}:${sPad}`;
}

function actualizarTopbar(turno) {
  const horaEl = document.getElementById("topbar-hora");
  const cierreEl = document.getElementById("topbar-cierre");
  if (horaEl) horaEl.textContent = soloHoraTexto();
  if (cierreEl) {
    const cuenta = calcularCuentaRegresiva(turno);
    cierreEl.innerHTML = cuenta ? `<small>CIERRA EN</small> ${cuenta}` : "";
  }
}

function iniciarCierreInterval(turno) {
  limpiarCierreInterval();
  actualizarTopbar(turno);
  cierreInterval = setInterval(() => actualizarTopbar(turno), 1000);
}

function fechaCortaTexto(fecha = new Date()) {
  const d = String(fecha.getDate()).padStart(2, "0");
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const y = fecha.getFullYear();
  return `${d}-${m}-${y}`;
}

function fechaCabezasTexto(fecha = new Date()) {
  const dia = fecha.toLocaleDateString("es-AR", { weekday: "long" }).toUpperCase();
  return `${dia} ${fechaCortaTexto(fecha)}`;
}

function fechaDesdeISO(fechaTxt) {
  const [y, m, d] = fechaTxt.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function etiquetaDiaHistorial(fecha, esHoy = false) {
  if (esHoy) {
    return "HOY";
  }

  return fecha.toLocaleDateString("es-AR", { weekday: "long" }).toUpperCase();
}

function horaAMinutos(hora) {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

function fechaAyer(fecha = new Date()) {
  const ayer = new Date(fecha);
  ayer.setDate(ayer.getDate() - 1);
  return ayer;
}

function fechaAyerSinDomingo(fecha = new Date()) {
  let ayer = fechaAyer(fecha);
  while (ayer.getDay() === 0 || esFeriadoManual(ayer)) {
    ayer = fechaAyer(ayer);
  }
  return ayer;
}

function ultimoDiaSorteo(fecha = new Date()) {
  const d = new Date(fecha);
  d.setDate(d.getDate() - 1);
  while (d.getDay() === 0 || esFeriadoManual(d)) {
    d.setDate(d.getDate() - 1);
  }
  return d;
}

function supabaseConfigurado() {
  return (
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL !== "PEGAR_SUPABASE_URL" &&
    SUPABASE_ANON_KEY !== "PEGAR_SUPABASE_ANON_KEY"
  );
}

function cacheKeyResultados(turno, fecha) {
  return `${fechaISO(fecha)}|${turno}`;
}

function getResultadosTurno(turno, fecha) {
  return resultadosSupabaseCache[cacheKeyResultados(turno, fecha)] || resultados[turno];
}

function getResultadosRealesTurno(turno, fecha) {
  return resultadosSupabaseCache[cacheKeyResultados(turno, fecha)] || null;
}

function tieneResultadosReales(resultadoTurno) {
  if (!resultadoTurno) return false;
  return Object.values(resultadoTurno).some(
    (numeros) => Array.isArray(numeros) && numeros[0] && numeros[0] !== "----"
  );
}

const resultadosVacioTiempo = {};

// Cuanto tiempo se reutiliza una consulta de resultados antes de repetirla.
// Solo hace falta refrescar rapido (15 s) mientras el turno esta en juego o
// recien termino; fuera de esa ventana el dato casi no cambia, y consultar
// cada 15 s por turnos futuros o pasados era la mayor fuente de requests.
function ttlResultadosMs(turno, fecha) {
  if (fechaISO(fecha) !== fechaISO(new Date())) return 30 * 60 * 1000;
  const horario = horariosTurnos[turnoHorario(turno, fecha)];
  if (!horario) return 15000;
  const ahora = new Date();
  const minutos = ahora.getHours() * 60 + ahora.getMinutes();
  const enVentana = minutos >= horaAMinutos(horario.inicio) - 5 && minutos <= horaAMinutos(horario.fin) + 90;
  return enVentana ? 45000 : 5 * 60 * 1000;
}

// PostgREST corta las respuestas en 1000 filas por defecto. Si la consulta
// de un dia entero llega a ese tope, puede venir truncada y se pide turno
// por turno.
const LIMITE_FILAS_DIA = 1000;
const resultadosFechaEnCurso = {};

function agruparFilasResultados(filas) {
  const agrupado = {};

  filas.forEach((fila) => {
    const loteria = fila.loteria;
    const posicion = Number(fila.posicion);

    if (!loteria || !Number.isFinite(posicion) || posicion < 1) {
      return;
    }

    if (!agrupado[loteria]) {
      agrupado[loteria] = [];
    }

    agrupado[loteria][posicion - 1] = loteria === "MONTEVIDEO"
      ? String(fila.numero)
      : String(fila.numero).padStart(4, "0");
  });

  return agrupado;
}

function guardarResultadosTurnoCache(turno, fecha, filas) {
  const key = cacheKeyResultados(turno, fecha);

  if (!filas || filas.length === 0) {
    delete resultadosSupabaseCache[key];
    resultadosVacioTiempo[key] = Date.now();
    return null;
  }

  const agrupado = agruparFilasResultados(filas);
  resultadosSupabaseCache[key] = agrupado;
  resultadosCacheTiempo[key] = Date.now();
  delete resultadosVacioTiempo[key];
  return agrupado;
}

async function pedirResultadosSupabase(fecha, turno) {
  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  const params = new URLSearchParams({
    select: turno ? "loteria,posicion,numero" : "turno,loteria,posicion,numero",
    fecha: `eq.${fechaISO(fecha)}`,
    order: "loteria.asc,posicion.asc"
  });
  if (turno) {
    params.set("turno", `eq.${turno}`);
  }

  const respuesta = await fetch(`${baseUrl}/rest/v1/resultados_quiniela?${params.toString()}`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`
    }
  });

  if (!respuesta.ok) {
    console.warn("No se pudieron cargar resultados desde Supabase", respuesta.status);
    return null;
  }

  const filas = await respuesta.json();
  return Array.isArray(filas) ? filas : [];
}

// Una sola consulta trae todos los turnos de la fecha y reparte las filas en
// el cache por turno. Las llamadas simultaneas para la misma fecha comparten
// la misma consulta.
function refrescarResultadosFecha(fecha) {
  const fechaTxt = fechaISO(fecha);
  if (resultadosFechaEnCurso[fechaTxt]) {
    return resultadosFechaEnCurso[fechaTxt];
  }

  const promesa = (async () => {
    try {
      const filas = await pedirResultadosSupabase(fecha, null);
      if (filas === null) return;

      if (filas.length >= LIMITE_FILAS_DIA) {
        await Promise.all(turnosDelDia(fecha).map(async (turno) => {
          let filasTurno = await pedirResultadosSupabase(fecha, turno);
          if (jornadaReducida(fecha) && turno === "NOCTURNA" && filasTurno?.length === 0) {
            filasTurno = await pedirResultadosSupabase(fecha, "MATUTINA");
          }
          if (filasTurno !== null) guardarResultadosTurnoCache(turno, fecha, filasTurno);
        }));
        return;
      }

      // Algunas cargas conservan el nombre del turno habitual de las 15.
      const usarMatutina = jornadaReducida(fecha) && !filas.some(fila => fila.turno === "NOCTURNA");
      turnosDelDia(fecha).forEach((turno) => {
        const origen = usarMatutina && turno === "NOCTURNA" ? "MATUTINA" : turno;
        guardarResultadosTurnoCache(turno, fecha, filas.filter((fila) => fila.turno === origen));
      });
    } catch (error) {
      console.warn("Error cargando resultados desde Supabase", error);
    } finally {
      delete resultadosFechaEnCurso[fechaTxt];
    }
  })();

  resultadosFechaEnCurso[fechaTxt] = promesa;
  return promesa;
}

async function cargarResultadosSupabase(turno, fecha) {
  if (!supabaseConfigurado()) {
    return null;
  }

  const key = cacheKeyResultados(turno, fecha);
  const ttl = ttlResultadosMs(turno, fecha);
  if (resultadosSupabaseCache[key] && (Date.now() - (resultadosCacheTiempo[key] || 0)) < ttl) {
    return resultadosSupabaseCache[key];
  }
  if (!resultadosSupabaseCache[key] && resultadosVacioTiempo[key] && (Date.now() - resultadosVacioTiempo[key]) < ttl) {
    return null;
  }

  if (!ordenTurnos.includes(turno)) {
    try {
      const filas = await pedirResultadosSupabase(fecha, turno);
      return filas === null ? null : guardarResultadosTurnoCache(turno, fecha, filas);
    } catch (error) {
      console.warn("Error cargando resultados desde Supabase", error);
      return null;
    }
  }

  await refrescarResultadosFecha(fecha);
  return resultadosSupabaseCache[key] || null;
}

function nombreJuegoPlus(juego) {
  return juego === "PLUS" ? "QUINIELA PLUS" :
         juego === "SUPER" ? "SUPER PLUS" :
         juego === "CHANCE" ? "CHANCE PLUS" : juego;
}

const POZO_MINIMO_PLUS = { PLUS: 60000000, SUPER: 10000000, CHANCE: 40000000 };

function calcularPozoEstimado(juego, pozoActual, premios) {
  const primerPremio = Array.isArray(premios) ? premios[0] : null;
  const vacante = !!primerPremio && /vacante/i.test(primerPremio.ganadores || "");
  if (vacante) {
    return Math.ceil((pozoActual || 0) / 1000000) * 1000000;
  }
  return POZO_MINIMO_PLUS[juego] || 0;
}

async function cargarProximoSorteoPlusManual() {
  if (!supabaseConfigurado()) return null;

  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  const params = new URLSearchParams({ select: "valor", clave: "eq.proximo_sorteo_plus" });

  try {
    const respuesta = await fetch(`${baseUrl}/rest/v1/config_tablero?${params.toString()}`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      }
    });
    if (!respuesta.ok) return null;
    const filas = await respuesta.json();
    return filas[0]?.valor || null;
  } catch (error) {
    console.warn("No se pudo cargar el próximo sorteo manual", error);
    return null;
  }
}

async function cargarResultadosPlus() {
  if (!supabaseConfigurado()) {
    return null;
  }

  if (resultadosPlusCache && (Date.now() - resultadosPlusCacheTiempo) < 60000) {
    return resultadosPlusCache;
  }

  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  const params = new URLSearchParams({
    select: "juego,fecha,sorteo,numeros,pozo,premios_detalle",
    order: "fecha.desc"
  });

  try {
    const respuesta = await fetch(`${baseUrl}/rest/v1/resultados_plus?${params.toString()}`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      }
    });

    if (!respuesta.ok) {
      console.warn("No se pudieron cargar resultados de Quiniela Plus", respuesta.status);
      return null;
    }

    const filas = await respuesta.json();

    if (!Array.isArray(filas) || filas.length === 0) {
      resultadosPlusCache = null;
      resultadosPlusCacheTiempo = Date.now();
      return null;
    }

    const fechaMax = filas[0].fecha;
    const filasDia = filas.filter(f => f.fecha === fechaMax);

    const juegos = {};
    filasDia.forEach(f => {
      const numeros = (f.numeros || "")
        .split(/[\s-]+/)
        .filter(Boolean)
        .sort((a, b) => Number(a) - Number(b));

      juegos[f.juego] = {
        numeros,
        pozo: Number(f.pozo) || 0,
        premios: Array.isArray(f.premios_detalle) ? f.premios_detalle : []
      };
    });

    const proximoSorteoManual = await cargarProximoSorteoPlusManual();

    resultadosPlusCache = { fecha: fechaMax, sorteo: filasDia[0].sorteo || "", juegos, proximoSorteoManual };
    resultadosPlusCacheTiempo = Date.now();
    return resultadosPlusCache;
  } catch (error) {
    console.warn("Error cargando resultados de Quiniela Plus", error);
    return null;
  }
}

const SUBJUEGOS_LOTO = ["TRADICIONAL", "MATCH", "DESQUITE", "SALE_O_SALE"];

function nombreSubjuegoLoto(subjuego) {
  return subjuego === "SALE_O_SALE" ? "SALE O SALE" : subjuego;
}

async function cargarProximoSorteoLotoPlusManual() {
  if (!supabaseConfigurado()) return null;

  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  const params = new URLSearchParams({ select: "valor", clave: "eq.proximo_sorteo_lotoplus" });

  try {
    const respuesta = await fetch(`${baseUrl}/rest/v1/config_tablero?${params.toString()}`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }
    });
    if (!respuesta.ok) return null;
    const filas = await respuesta.json();
    return filas[0]?.valor || null;
  } catch (error) {
    console.warn("No se pudo cargar el próximo sorteo manual de Loto Plus", error);
    return null;
  }
}

function proximoSorteoLoto(fechaBase) {
  const diasSorteo = [3, 6]; // miércoles, sábado
  const proximo = new Date(fechaBase);
  proximo.setDate(proximo.getDate() + 1);
  while (!diasSorteo.includes(proximo.getDay())) {
    proximo.setDate(proximo.getDate() + 1);
  }
  return proximo;
}

async function cargarResultadosLotoPlus() {
  if (!supabaseConfigurado()) return null;

  if (resultadosLotoPlusCache && (Date.now() - resultadosLotoPlusCacheTiempo) < 60000) {
    return resultadosLotoPlusCache;
  }

  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  const params = new URLSearchParams({
    select: "subjuego,fecha,sorteo,numeros,pozo,premios_detalle,extra",
    loteria: "eq.LOTOPLUS",
    order: "fecha.desc"
  });

  try {
    const respuesta = await fetch(`${baseUrl}/rest/v1/resultados_loterias?${params.toString()}`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      }
    });

    if (!respuesta.ok) {
      console.warn("No se pudieron cargar resultados de Loto Plus", respuesta.status);
      return null;
    }

    const filas = await respuesta.json();

    if (!Array.isArray(filas) || filas.length === 0) {
      resultadosLotoPlusCache = null;
      resultadosLotoPlusCacheTiempo = Date.now();
      return null;
    }

    const fechaMax = filas[0].fecha;
    const filasDia = filas.filter(f => f.fecha === fechaMax);

    const subjuegos = {};
    filasDia.forEach(f => {
      const numeros = (f.numeros || "")
        .split(/[\s-]+/)
        .filter(Boolean)
        .sort((a, b) => Number(a) - Number(b));

      subjuegos[f.subjuego] = {
        numeros,
        pozo: Number(f.pozo) || 0,
        premios: Array.isArray(f.premios_detalle) ? f.premios_detalle : []
      };
    });

    const extraTradicional = filasDia.find(f => f.subjuego === "TRADICIONAL")?.extra || {};
    const proximoSorteoManual = await cargarProximoSorteoLotoPlusManual();

    resultadosLotoPlusCache = {
      fecha: fechaMax,
      sorteo: filasDia[0].sorteo || "",
      subjuegos,
      numeroPlus: extraTradicional.numeroPlus ?? null,
      proximoPozo: Number(extraTradicional.proximoPozo) || 0,
      proximoFecha: extraTradicional.proximoFecha || null,
      proximoSorteoManual
    };
    resultadosLotoPlusCacheTiempo = Date.now();
    return resultadosLotoPlusCache;
  } catch (error) {
    console.warn("Error cargando resultados de Loto Plus", error);
    return null;
  }
}

const SUBJUEGOS_QUINI6 = ["TRADICIONAL", "SEGUNDA", "REVANCHA", "SIEMPRE_SALE", "EXTRA"];

function nombreSubjuegoQuini6(subjuego) {
  return subjuego === "TRADICIONAL" ? "TRADICIONAL" :
         subjuego === "SEGUNDA" ? "LA SEGUNDA" :
         subjuego === "REVANCHA" ? "REVANCHA" :
         subjuego === "SIEMPRE_SALE" ? "SIEMPRE SALE" :
         subjuego === "EXTRA" ? "PREMIO EXTRA" : subjuego;
}

async function cargarProximoSorteoQuini6Manual() {
  if (!supabaseConfigurado()) return null;

  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  const params = new URLSearchParams({ select: "valor", clave: "eq.proximo_sorteo_quini6" });

  try {
    const respuesta = await fetch(`${baseUrl}/rest/v1/config_tablero?${params.toString()}`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }
    });
    if (!respuesta.ok) return null;
    const filas = await respuesta.json();
    return filas[0]?.valor || null;
  } catch (error) {
    console.warn("No se pudo cargar el próximo sorteo manual de Quini 6", error);
    return null;
  }
}

function proximoSorteoQuini6(fechaBase) {
  const diasSorteo = [0, 3]; // domingo, miércoles
  const proximo = new Date(fechaBase);
  proximo.setDate(proximo.getDate() + 1);
  while (!diasSorteo.includes(proximo.getDay())) {
    proximo.setDate(proximo.getDate() + 1);
  }
  return proximo;
}

async function cargarResultadosQuini6() {
  if (!supabaseConfigurado()) return null;

  if (resultadosQuini6Cache && (Date.now() - resultadosQuini6CacheTiempo) < 60000) {
    return resultadosQuini6Cache;
  }

  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  const params = new URLSearchParams({
    select: "subjuego,fecha,sorteo,numeros,pozo,premios_detalle,extra",
    loteria: "eq.QUINI6",
    order: "fecha.desc"
  });

  try {
    const respuesta = await fetch(`${baseUrl}/rest/v1/resultados_loterias?${params.toString()}`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      }
    });

    if (!respuesta.ok) {
      console.warn("No se pudieron cargar resultados de Quini 6", respuesta.status);
      return null;
    }

    const filas = await respuesta.json();

    if (!Array.isArray(filas) || filas.length === 0) {
      resultadosQuini6Cache = null;
      resultadosQuini6CacheTiempo = Date.now();
      return null;
    }

    const fechaMax = filas[0].fecha;
    const filasDia = filas.filter(f => f.fecha === fechaMax);

    const subjuegos = {};
    filasDia.forEach(f => {
      const numeros = (f.numeros || "")
        .split(/[\s-]+/)
        .filter(Boolean)
        .sort((a, b) => Number(a) - Number(b));

      subjuegos[f.subjuego] = {
        numeros,
        pozo: Number(f.pozo) || 0,
        premios: Array.isArray(f.premios_detalle) ? f.premios_detalle : []
      };
    });

    const extraTradicional = filasDia.find(f => f.subjuego === "TRADICIONAL")?.extra || {};
    const proximoSorteoManual = await cargarProximoSorteoQuini6Manual();

    resultadosQuini6Cache = {
      fecha: fechaMax,
      sorteo: filasDia[0].sorteo || "",
      subjuegos,
      proximoPozo: Number(extraTradicional.proximoPozo) || 0,
      proximoFecha: extraTradicional.proximoFecha || null,
      proximoSorteoManual
    };
    resultadosQuini6CacheTiempo = Date.now();
    return resultadosQuini6Cache;
  } catch (error) {
    console.warn("Error cargando resultados de Quini 6", error);
    return null;
  }
}

function estadoTurno(turno, fecha = new Date()) {
  if (fecha.getDay() === 0) {
    return {
      clase: "estado-finalizado",
      etiqueta: "SÁBADO",
      detalle: "SIN SORTEO · PRÓXIMO LUNES",
      fechaResultados: ultimoDiaSorteo(fecha)
    };
  }

  if (esFeriadoManual(fecha)) {
    return {
      clase: "estado-finalizado",
      etiqueta: "FERIADO",
      detalle: "SIN SORTEO · PRÓXIMO MAÑANA",
      fechaResultados: ultimoDiaSorteo(fecha)
    };
  }

  const horario = horariosTurnos[turnoHorario(turno, fecha)];
  const minutos = fecha.getHours() * 60 + fecha.getMinutes();
  const inicio = horaAMinutos(horario.inicio);
  const fin = horaAMinutos(horario.fin);

  if (minutos < inicio) {
    const fechaRes = ultimoDiaSorteo(fecha);
    const diffDias = Math.round((fecha - fechaRes) / (1000 * 60 * 60 * 24));
    const etiqueta = diffDias > 1 && fechaRes.getDay() === 6 ? "SÁBADO" : "AYER";
    return {
      clase: "estado-pendiente",
      etiqueta,
      detalle: `PRÓXIMO HOY · INICIA ${horario.inicio}`,
      fechaResultados: fechaRes
    };
  }

  if (minutos >= inicio && minutos <= fin) {
    return {
      clase: "estado-vivo",
      etiqueta: "SORTEANDO",
      detalle: `EN SORTEO · INICIÓ ${horario.inicio}`,
      fechaResultados: fecha
    };
  }

  if (minutos > fin) {
    return {
      clase: "estado-finalizado",
      etiqueta: "HOY",
      detalle: `FINALIZADO · INICIÓ ${horario.inicio}`,
      fechaResultados: fecha
    };
  }
}

function cabezasDesdeResultados(turno, fecha, resultadoTurno) {
  const loteriasCandidatas = [...loteriasBase];

  if ((turno === "MATUTINA" || turno === "NOCTURNA") && resultadoTurno.MONTEVIDEO?.[0]) {
    loteriasCandidatas.push("MONTEVIDEO");
  }

  if (mendozaHabilitado && resultadoTurno.MENDOZA?.[0]) {
    loteriasCandidatas.push("MENDOZA");
  }

  const loteriasDisponibles = loteriasCandidatas.filter((loteria) => {
    const numero = resultadoTurno[loteria]?.[0];
    return numero && numero !== "----";
  });

  const loteriasBloque = loteriasDisponibles.length > 0
    ? loteriasDisponibles
    : getLoteriasTurno(turno, fecha);

  return loteriasBloque.map((loteria) => ({
    loteria,
    numero: resultadoTurno[loteria]?.[0] || "----"
  }));
}

async function cargarUltimasCabezasSupabase() {
  if (ultimasCabezasCache.length > 0 && (Date.now() - ultimasCabezasCacheTiempo) < 30000) {
    return ultimasCabezasCache;
  }

  const hoy = new Date();
  const ayer = ultimoDiaSorteo(hoy);

  // Antes de que abra el primer turno del dia no puede haber resultados de
  // hoy: se evita consultarlos y se muestran directamente los de ayer.
  const minutosAhora = hoy.getHours() * 60 + hoy.getMinutes();
  const hoyYaEmpezo = turnosDelDia(hoy).some((turno) => {
    const horario = horariosTurnos[turnoHorario(turno, hoy)];
    return !horario || minutosAhora >= horaAMinutos(horario.inicio) - 5;
  });

  const bloques = await Promise.all(turnosColumnaCabezas(hoy).map(async (turno) => {
    const resultadoHoy = hoyYaEmpezo && turnosDelDia(hoy).includes(turno) ? await cargarResultadosSupabase(turno, hoy) : null;

    if (tieneResultadosReales(resultadoHoy)) {
      return {
        turno,
        etiqueta: "HOY",
        fecha: hoy,
        cabezas: cabezasDesdeResultados(turno, hoy, resultadoHoy)
      };
    }

    const resultadoAyer = await cargarResultadosSupabase(turno, ayer);

    if (tieneResultadosReales(resultadoAyer)) {
      return {
        turno,
        etiqueta: "AYER",
        fecha: ayer,
        cabezas: cabezasDesdeResultados(turno, ayer, resultadoAyer)
      };
    }

    const fallback = resultados[turno];

    return {
      turno,
      etiqueta: "AYER",
      fecha: ayer,
      cabezas: cabezasDesdeResultados(turno, ayer, fallback)
    };
  }));

  ultimasCabezasCache = bloques;
  ultimasCabezasCacheTiempo = Date.now();
  return bloques;
}

async function cargarCabezasDelDiaSupabase(fecha = new Date()) {
  const entradas = await Promise.all(ordenTurnos.map(async (turno) => {
    const resultadoTurno = await cargarResultadosSupabase(turno, fecha);
    return [turno, resultadoTurno];
  }));

  return Object.fromEntries(entradas);
}

async function cargarFechasHistorialSupabase() {
  await cargarFeriadosManual();
  const hoy = new Date();
  const hoyTxt = fechaISO(hoy);
  const esHoyNoLaborable = hoy.getDay() === 0 || esFeriadoManual(hoy);
  const totalPrevias = esHoyNoLaborable ? 6 : 5;

  if (!supabaseConfigurado()) {
    return fechasHistorialFallback(hoy);
  }

  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  const params = new URLSearchParams({
    select: "fecha",
    fecha: `lte.${hoyTxt}`,
    order: "fecha.desc",
    limit: "1000"
  });

  try {
    const respuesta = await fetch(`${baseUrl}/rest/v1/resultados_quiniela?${params.toString()}`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      }
    });

    if (!respuesta.ok) {
      return fechasHistorialFallback(hoy);
    }

    const filas = await respuesta.json();
    const unicas = [...new Set((Array.isArray(filas) ? filas : []).map(f => f.fecha).filter(Boolean))];
    const anteriores = unicas
      .filter(f => f < hoyTxt && fechaDesdeISO(f).getDay() !== 0 && !esFeriadoManual(fechaDesdeISO(f)))
      .slice(0, totalPrevias)
      .reverse();
    const fechas = anteriores.map(fechaDesdeISO);

    while (fechas.length < totalPrevias) {
      const fecha = fechaAyerSinDomingo(fechas[0] || hoy);
      if (!fechas.some(f => fechaISO(f) === fechaISO(fecha))) {
        fechas.unshift(fecha);
      }
    }

    if (!esHoyNoLaborable) {
      fechas.push(hoy);
    }
    return fechas;
  } catch (error) {
    console.warn("Error cargando fechas de historial", error);
    return fechasHistorialFallback(hoy);
  }
}

function fechasHistorialFallback(hoy = new Date()) {
  const esHoyNoLaborable = hoy.getDay() === 0 || esFeriadoManual(hoy);
  const totalPrevias = esHoyNoLaborable ? 6 : 5;
  const fechas = [];

  let cursor = hoy;
  for (let i = 0; i < totalPrevias; i += 1) {
    cursor = fechaAyerSinDomingo(cursor);
    fechas.unshift(cursor);
  }

  if (!esHoyNoLaborable) {
    fechas.push(hoy);
  }
  return fechas;
}

async function cargarHistorialCabezasSupabase() {
  const fechas = await cargarFechasHistorialSupabase();
  const datos = {};

  await Promise.all(fechas.flatMap((fecha) => (
    ordenTurnos.map(async (turno) => {
      const resultadoTurno = await cargarResultadosSupabase(turno, fecha);
      const fechaTxt = fechaISO(fecha);

      if (!datos[fechaTxt]) {
        datos[fechaTxt] = {};
      }

      datos[fechaTxt][turno] = resultadoTurno;
    })
  )));

  return { fechas, datos };
}

function cabezaPlanillaDia(resultadosDia, turno, loteria) {
  const resultadoTurno = resultadosDia[turno];

  if (tieneResultadosReales(resultadoTurno)) {
    return resultadoTurno[loteria]?.[0] || "—";
  }

  if (!supabaseConfigurado()) {
    return resultados[turno][loteria]?.[0] || "—";
  }

  return "—";
}

function claseLogoLoteria(loteria) {
  return loteria
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-");
}

const logosLoterias = {
  PROVINCIA: "assets/logos/PROVINCIA.png",
  CIUDAD: "assets/logos/CIUDAD.png",
  CORDOBA: "assets/logos/CÓRDOBA.png",
  "SANTA FE": "assets/logos/SANTA FE.png",
  "ENTRE RIOS": "assets/logos/ENTRE RIOS.png",
  MONTEVIDEO: "assets/logos/MONTEVIDEO.png"
};

function logoLoteria(loteria) {
  const clase = claseLogoLoteria(loteria);
  const src = logosLoterias[loteria];

  return `
    <div class="loteria-logo ${clase}">
      ${src ? `<img class="logo-img" src="${src}" alt="" onerror="this.hidden=true; this.nextElementSibling.hidden=false;">` : ""}
      <span class="logo-icon" aria-hidden="true" ${src ? "hidden" : ""}></span>
      <span class="logo-text">${loteria}</span>
    </div>
  `;
}

function cabezaHistorial(datos, fecha, turno, loteria) {
  const fechaTxt = fechaISO(fecha);
  const resultadoTurno = datos[fechaTxt]?.[turno];

  if (tieneResultadosReales(resultadoTurno)) {
    return resultadoTurno[loteria]?.[0] || "-";
  }

  if (!supabaseConfigurado() && fechaISO(fecha) === fechaISO(new Date())) {
    return resultados[turno][loteria]?.[0] || "-";
  }

  return "-";
}

function loteriasHistorialTurno(turno, fechas, datos) {
  const incluirMontevideo =
    (turno === "MATUTINA" || turno === "NOCTURNA") &&
    fechas.some(fecha => datos[fechaISO(fecha)]?.[turno]?.MONTEVIDEO?.[0]);

  const incluirMendoza =
    mendozaHabilitado &&
    fechas.some(fecha => datos[fechaISO(fecha)]?.[turno]?.MENDOZA?.[0]);

  const lista = [...loteriasBase];
  if (incluirMontevideo) lista.push("MONTEVIDEO");
  if (incluirMendoza) lista.push("MENDOZA");
  return lista;
}

function getBloquesCabezasFallback() {
  return turnosColumnaCabezas().map((turno) => {
    const fecha = ultimoDiaSorteo();
    return {
      turno,
      etiqueta: "AYER",
      fecha,
      cabezas: cabezasDesdeResultados(turno, fecha, resultados[turno])
    };
  });
}

function bloqueIzquierdo(turnoActual) {
 const bloques = (ultimasCabezasCache.length ? ultimasCabezasCache : getBloquesCabezasFallback())
   .filter(b => b.turno !== turnoActual);
 return bloques.map(b => {
const lineas = b.cabezas.map(cabeza => `
      <div class="cabeza-linea">
        <div class="cabeza-loteria">${cabeza.loteria}</div>
        <div class="cabeza-numero">${cabeza.numero}</div>
      </div>
    `).join("");

    return `
      <div class="bloque-cabezas ${b.etiqueta.toLowerCase()}">
        <h3>${b.turno} ${b.etiqueta}</h3>
        ${lineas}
      </div>
    `;
  }).join("");
}

async function cargarDatosPantalla(turno, estado) {
  const pedidos = [
    cargarResultadosSupabase(turno, estado.fechaResultados),
    cargarUltimasCabezasSupabase(),
    cargarResultadosPlus(),
    cargarFeriadosManual()
  ];

  await Promise.all(pedidos);
}

function construirResumenQuinielaPlus() {
  const datos = resultadosPlusCache;
  if (!datos || !datos.juegos) return "";

  const juegosOrden = ["PLUS", "SUPER", "CHANCE"];
  const items = juegosOrden.map(juego => {
    const d = datos.juegos[juego];
    if (!d) return "";

    const primerPremio = d.premios[0];
    const esVacanteJuego = !!primerPremio && /vacante/i.test(primerPremio.ganadores || "");
    const pozoTexto = esVacanteJuego
      ? `VACANTE ${formatoPesos(calcularPozoEstimado(juego, d.pozo, d.premios))}`
      : `${primerPremio ? primerPremio.ganadores : "0"}G ${primerPremio ? quitarDecimales(primerPremio.importe) : ""}`;
    const numerosHTML = d.numeros.map(n => `<span class="resumen-plus-num">${n}</span>`).join("");

    return `
      <div class="resumen-plus-item">
        <span class="resumen-plus-juego">${nombreJuegoPlus(juego)}</span>
        <span class="resumen-plus-pozo">${pozoTexto}</span>
        <div class="resumen-plus-numeros">${numerosHTML}</div>
      </div>
    `;
  }).join("");

  return `
    <footer class="resumen-plus">
      <div class="resumen-plus-logo"><img src="assets/logo-plus.png" alt="Quiniela Plus"></div>
      ${items}
    </footer>
  `;
}

function dibujarTurno(turno) {
  const estado = estadoTurno(turno);
  const loteriasDelTurno = getLoteriasTurno(turno, estado.fechaResultados);
  const resultadosRealesTurno = getResultadosRealesTurno(turno, estado.fechaResultados);
  const resultadosTurno = resultadosRealesTurno || (supabaseConfigurado() ? {} : resultados[turno]);

  // La falta de cabeza solo indica demora una vez transcurridos 20 minutos.
  const tieneCabeza = (loteria) => {
    const cabeza = resultadosTurno[loteria]?.[0];
    return !!cabeza && cabeza !== "----";
  };
  const ahora = new Date();
  const minutosDesdeInicio = ahora.getHours() * 60 + ahora.getMinutes()
    - horaAMinutos(horariosTurnos[turnoHorario(turno, ahora)].inicio);
  const demoraAutomatica = fechaISO(estado.fechaResultados) === fechaISO(ahora)
    && ahora.getDay() !== 0 && !esFeriadoManual(ahora)
    && minutosDesdeInicio >= 20;

  const columnas = loteriasDelTurno.map(loteria => {
    const numeros = resultadosTurno[loteria] || [];
    const demorado = demoraAutomatica && !tieneCabeza(loteria);
    const filas = Array.from({ length: 20 }, (_, i) => {
      const num = numeros[i] || "";
      return `
      <div class="fila-premio">
        <div class="posicion">${String(i + 1).padStart(2, "0")}.</div>
        <div class="numero">${num}</div>
      </div>
    `;
    }).join("");

    return `
      <div class="columna-loteria${demorado ? " columna-demorada" : ""}">
        <h2>${loteria}</h2>
        ${filas}
        ${demorado ? `<div class="marca-demorado"><span>DEMORADO</span></div>` : ""}
      </div>
    `;
  }).join("");

  const resumenPlus = construirResumenQuinielaPlus();

  const promoPreservada = capturarPromoLateralPrevia();
  app.innerHTML = `
    <main class="pantalla ${estado.clase}">
      <header class="topbar">
        <div class="topbar-hora" id="topbar-hora">${soloHoraTexto()}</div>
        <div class="titulo-turno">
          <div class="linea-titulo">
            <span>${turno}</span>
            <strong>${estado.etiqueta}</strong>
          </div>
          <small>${estado.detalle}</small>
        </div>
        <div class="topbar-cierre" id="topbar-cierre"></div>
        <div class="fecha">${soloFechaTexto()}</div>
      </header>

      <section class="zona-vivo">
        <aside class="panel-izquierdo">
          ${bloqueIzquierdo(turno)}
        </aside>

        <section class="tabla-sorteos" style="grid-template-columns: repeat(${loteriasDelTurno.length}, minmax(0, 1fr));">
          ${columnas}
        </section>

        <aside class="promo-lateral">
          ${promoLateralHTML()}
        </aside>

        ${resumenPlus}
      </section>
    </main>
  `;
  restaurarPromoLateralPrevia(promoPreservada);
}

async function renderTurno(turno) {
  if (!turnosVisibles().includes(turno)) turno = pantallaPorHora();
  pantallaActual = turno;
  const idRender = ++renderTurnoId;

  dibujarTurno(turno);
  iniciarCierreInterval(turno);

  const estado = estadoTurno(turno);
  await Promise.all([
    cargarDatosPantalla(turno, estado),
    cargarLatImages()
  ]);

  if (pantallaActual === turno && idRender === renderTurnoId) {
    dibujarTurno(turno);
    iniciarCierreInterval(turno);
    iniciarLatRotacion();
  }
}

function construirVistaQuinielaPlus(datos) {
  const juegosOrden = ["PLUS", "SUPER", "CHANCE"];

  let subtitulo = "SIN SORTEOS CARGADOS";
  let columnas = `<div class="qplus-sin-datos">SIN DATOS DE QUINIELA PLUS</div>`;
  let bannerSuperiorHTML = "";
  let bannerInferiorHTML = "";

  if (datos && datos.juegos) {
    const fechaFmt = fechaDesdeISO(datos.fecha).toLocaleDateString("es-AR", {
      day: "2-digit", month: "2-digit", year: "numeric"
    });
    subtitulo = `SORTEO ${datos.sorteo || "--"} · ${fechaFmt}`;

    const proximoSorteo = new Date(fechaDesdeISO(datos.fecha));
    proximoSorteo.setDate(proximoSorteo.getDate() + 1);
    while (proximoSorteo.getDay() === 0) {
      proximoSorteo.setDate(proximoSorteo.getDate() + 1);
    }

    if (datos.proximoSorteoManual) {
      const manual = fechaDesdeISO(datos.proximoSorteoManual);
      if (manual > fechaDesdeISO(datos.fecha)) {
        proximoSorteo.setTime(manual.getTime());
      }
    }

    const proximoSorteoDia = proximoSorteo.toLocaleDateString("es-AR", { weekday: "long" }).toUpperCase();
    const proximoSorteoTexto = `${proximoSorteoDia} ${proximoSorteo.getDate()}/${proximoSorteo.getMonth() + 1}`;

    let pozoEstimadoTotal = 0;

    columnas = juegosOrden.map(juego => {
      const d = datos.juegos[juego];
      if (!d) {
        return `
          <div class="columna-qplus">
            <div class="qplus-titulo">${nombreJuegoPlus(juego)}</div>
            <div class="qplus-sin-datos">SIN DATOS</div>
          </div>
        `;
      }

      const numerosHTML = d.numeros.map(n => `<div class="qplus-num">${n}</div>`).join("");

      const primerPremio = d.premios[0];
      const esVacanteJuego = !!primerPremio && /vacante/i.test(primerPremio.ganadores || "");

      const pozoEstimado = calcularPozoEstimado(juego, d.pozo, d.premios);
      pozoEstimadoTotal += pozoEstimado;

      const premiosHTML = d.premios.map((p, i) => {
        const importe = (i === 0 && esVacanteJuego) ? formatoPesos(pozoEstimado) : quitarDecimales(p.importe);
        return `
          <div class="qplus-premio-fila">
            <span class="qplus-premio-nivel">${p.nivel}</span>
            <span class="qplus-premio-ganadores">${p.ganadores}</span>
            <span class="qplus-premio-importe">${importe}</span>
          </div>
        `;
      }).join("");

      return `
        <div class="columna-qplus">
          <div class="qplus-titulo-fila">
            <div class="qplus-titulo">${nombreJuegoPlus(juego)}</div>
            <div class="qplus-vacante">
              <span class="qplus-vacante-etiqueta">${esVacanteJuego ? "POZO VACANTE" : "POZO"}</span>
              <span class="qplus-vacante-monto">${formatoPesos(pozoEstimado)}</span>
            </div>
          </div>
          <div class="qplus-fila-contenido">
            <div class="qplus-numeros-bloque">
              <div class="qplus-numeros-label">NÚMEROS SORTEADOS</div>
              <div class="qplus-numeros">${numerosHTML}</div>
            </div>
            <div class="qplus-premios">
              <div class="qplus-premio-fila qplus-premio-header">
                <span class="qplus-premio-nivel">ACIERTOS</span><span class="qplus-premio-ganadores">GANADORES</span><span class="qplus-premio-importe">IMPORTE</span>
              </div>
              ${premiosHTML}
            </div>
          </div>
        </div>
      `;
    }).join("");

    bannerSuperiorHTML = `
      <div class="qplus-banner">
        <div class="qplus-banner-top">
          <div class="qplus-banner-logo">
            <img src="assets/logo-plus.png" alt="Quiniela Plus">
          </div>
          <div class="qplus-banner-sorteo">
            <span class="qplus-banner-sorteo-etiqueta">PRÓXIMO SORTEO</span>
            <span class="qplus-banner-sorteo-valor">${proximoSorteoTexto}</span>
          </div>
          <div class="qplus-banner-promo">
            <img src="assets/promo-1000.png" alt="Solo por $1.000">
          </div>
        </div>
      </div>
    `;

    bannerInferiorHTML = `
      <div class="loto-banner-inferior">
        <span class="loto-banner-inferior-etiqueta">POZO ESTIMADO</span>
        <span class="loto-banner-inferior-monto">${formatoPesos(pozoEstimadoTotal)}</span>
      </div>
    `;
  }

  return { subtitulo, bannerSuperiorHTML, bannerInferiorHTML, columnas };
}

function dibujarQuinielaPlus() {
  const { subtitulo, bannerSuperiorHTML, bannerInferiorHTML, columnas } = construirVistaQuinielaPlus(resultadosPlusCache);

  const promoPreservada = capturarPromoLateralPrevia();
  app.innerHTML = `
    <main class="pantalla estado-finalizado">
      <header class="topbar">
        <div class="topbar-hora" id="topbar-hora">${soloHoraTexto()}</div>
        <div class="titulo-turno">
          <div class="linea-titulo">
            <span>QUINIELA</span>
            <strong>PLUS</strong>
          </div>
          <small>${subtitulo}</small>
        </div>
        <div class="topbar-cierre"></div>
        <div class="fecha">${soloFechaTexto()}</div>
      </header>

      <section class="zona-vivo">
        <aside class="panel-izquierdo">
          ${bloqueIzquierdo("QUINIELA_PLUS")}
        </aside>

        <section class="tabla-qplus">
          ${bannerSuperiorHTML}
          ${columnas}
          ${bannerInferiorHTML}
        </section>

        <aside class="promo-lateral">
          ${promoLateralHTML()}
        </aside>
      </section>
    </main>
  `;
  restaurarPromoLateralPrevia(promoPreservada);
}

async function renderQuinielaPlus() {
  pantallaActual = "QUINIELA_PLUS";
  limpiarCierreInterval();
  const idRender = ++renderTurnoId;

  dibujarQuinielaPlus();

  await Promise.all([
    cargarResultadosPlus(),
    cargarUltimasCabezasSupabase(),
    cargarLatImages()
  ]);

  if (pantallaActual === "QUINIELA_PLUS" && idRender === renderTurnoId) {
    dibujarQuinielaPlus();
    iniciarLatRotacion();
  }
}

function construirVistaLotoPlus(datos) {
  let subtitulo = "SIN SORTEOS CARGADOS";
  let columnas = `<div class="qplus-sin-datos">SIN DATOS DE LOTO PLUS</div>`;
  let bannerSuperiorHTML = "";
  let bannerInferiorHTML = "";

  if (datos && datos.subjuegos) {
    const fechaFmt = fechaDesdeISO(datos.fecha).toLocaleDateString("es-AR", {
      day: "2-digit", month: "2-digit", year: "numeric"
    });
    subtitulo = `SORTEO ${datos.sorteo || "--"} · ${fechaFmt}`;

    let proximoSorteo = proximoSorteoLoto(fechaDesdeISO(datos.fecha));

    if (datos.proximoFecha) {
      const guardado = fechaDesdeISO(datos.proximoFecha);
      if (guardado > fechaDesdeISO(datos.fecha)) proximoSorteo = guardado;
    }
    if (datos.proximoSorteoManual) {
      const manual = fechaDesdeISO(datos.proximoSorteoManual);
      if (manual > fechaDesdeISO(datos.fecha)) proximoSorteo = manual;
    }

    const proximoSorteoDia = proximoSorteo.toLocaleDateString("es-AR", { weekday: "long" }).toUpperCase();
    const proximoSorteoTexto = `${proximoSorteoDia} ${proximoSorteo.getDate()}/${proximoSorteo.getMonth() + 1}`;

    columnas = SUBJUEGOS_LOTO.map(subjuego => {
      const d = datos.subjuegos[subjuego];
      if (!d) {
        return `
          <div class="columna-loto">
            <div class="loto-titulo">${nombreSubjuegoLoto(subjuego)}</div>
            <div class="qplus-sin-datos">SIN DATOS</div>
          </div>
        `;
      }

      const numerosHTML = d.numeros.map(n => `<div class="loto-num">${n}</div>`).join("");

      const premiosHTML = d.premios.map(p => `
        <div class="qplus-premio-fila">
          <span class="qplus-premio-nivel">${p.nivel}</span>
          <span class="qplus-premio-ganadores">${p.ganadores}</span>
          <span class="qplus-premio-importe">${quitarDecimales(p.importe)}</span>
        </div>
      `).join("");

      const numeroPlusHTML = subjuego === "TRADICIONAL" && datos.numeroPlus != null
        ? `
          <div class="loto-numero-plus">
            <span class="loto-numero-plus-etiqueta">NÚMERO PLUS</span>
            <span class="loto-numero-plus-valor">${datos.numeroPlus}</span>
          </div>
        `
        : "";

      return `
        <div class="columna-loto">
          <div class="loto-titulo">
            <span>${nombreSubjuegoLoto(subjuego)}</span>
            ${numeroPlusHTML}
          </div>
          <div class="loto-numeros">${numerosHTML}</div>
          <div class="qplus-premios">
            <div class="qplus-premio-fila qplus-premio-header">
              <span class="qplus-premio-nivel">ACIERTOS</span><span class="qplus-premio-ganadores">GANADORES</span><span class="qplus-premio-importe">IMPORTE</span>
            </div>
            ${premiosHTML}
          </div>
        </div>
      `;
    }).join("");

    bannerSuperiorHTML = `
      <div class="qplus-banner">
        <div class="qplus-banner-top loto-banner-top">
          <div class="qplus-banner-logo">
            <img src="assets/logo-lotoplus.png" alt="Loto Plus" onerror="this.replaceWith(document.createTextNode('LOTO PLUS'))">
          </div>
          <div class="qplus-banner-sorteo">
            <span class="qplus-banner-sorteo-etiqueta">PRÓXIMO SORTEO</span>
            <span class="qplus-banner-sorteo-valor">${proximoSorteoTexto}</span>
          </div>
          <div class="qplus-banner-promo">
            <img src="assets/promo-lotoplus-4000.png" alt="Solo por $4.000" onerror="this.parentElement.style.display='none'">
          </div>
        </div>
      </div>
    `;

    bannerInferiorHTML = `
      <div class="loto-banner-inferior">
        <span class="loto-banner-inferior-etiqueta">POZO ESTIMADO</span>
        <span class="loto-banner-inferior-monto">${formatoPesos(datos.proximoPozo)}</span>
      </div>
    `;
  }

  return { subtitulo, bannerSuperiorHTML, bannerInferiorHTML, columnas };
}

function dibujarLotoPlus() {
  if (extractoDisponible("LOTO_PLUS", resultadosLotoPlusCache?.fecha)) return dibujarTelekino("LOTO_PLUS");
  const { subtitulo, bannerSuperiorHTML, bannerInferiorHTML, columnas } = construirVistaLotoPlus(resultadosLotoPlusCache);

  const promoPreservada = capturarPromoLateralPrevia();
  app.innerHTML = `
    <main class="pantalla estado-finalizado pantalla-loto-plus">
      <header class="topbar">
        <div class="topbar-hora" id="topbar-hora">${soloHoraTexto()}</div>
        <div class="titulo-turno">
          <div class="linea-titulo">
            <span>LOTO</span>
            <strong>PLUS</strong>
          </div>
          <small>${subtitulo}</small>
        </div>
        <div class="topbar-cierre"></div>
        <div class="fecha">${soloFechaTexto()}</div>
      </header>

      <section class="zona-vivo">
        <aside class="panel-izquierdo">
          ${bloqueIzquierdo("LOTO_PLUS")}
        </aside>

        <section class="tabla-loto">
          ${bannerSuperiorHTML}
          <div class="columnas-loto">${columnas}</div>
          ${bannerInferiorHTML}
        </section>

        <aside class="promo-lateral">
          ${promoLateralHTML()}
        </aside>
      </section>
    </main>
  `;
  restaurarPromoLateralPrevia(promoPreservada);
}

async function renderLotoPlus() {
  pantallaActual = "LOTO_PLUS";
  limpiarCierreInterval();
  const idRender = ++renderTurnoId;

  dibujarLotoPlus();

  await Promise.all([
    cargarResultadosLotoPlus(),
    cargarUltimasCabezasSupabase(),
    cargarLatImages()
  ]);

  if (pantallaActual === "LOTO_PLUS" && idRender === renderTurnoId) {
    dibujarLotoPlus();
    iniciarLatRotacion();
  }
}

const ACIERTOS_POR_PREMIO_QUINI6 = {
  TRADICIONAL: { "1° PREMIO": "6 ACIERTOS", "2° PREMIO": "5 ACIERTOS", "3° PREMIO": "4 ACIERTOS" },
  SEGUNDA: { "1° PREMIO": "6 ACIERTOS", "2° PREMIO": "5 ACIERTOS", "3° PREMIO": "4 ACIERTOS" },
  REVANCHA: { "1° PREMIO": "6 ACIERTOS" }
};

function nivelPremioQuini6(subjuego, nivel) {
  if (subjuego === "SIEMPRE_SALE") {
    const m = /^ACIERTOS\s*(\d+)$/i.exec(nivel || "");
    if (m) return `${m[1]} ACIERTOS`;
  }
  return ACIERTOS_POR_PREMIO_QUINI6[subjuego]?.[nivel] || nivel;
}

function construirVistaQuini6(datos) {
  let subtitulo = "SIN SORTEOS CARGADOS";
  let columnas = `<div class="qplus-sin-datos">SIN DATOS DE QUINI 6</div>`;
  let bannerSuperiorHTML = "";
  let bannerInferiorHTML = "";

  if (datos && datos.subjuegos) {
    const fechaFmt = fechaDesdeISO(datos.fecha).toLocaleDateString("es-AR", {
      day: "2-digit", month: "2-digit", year: "numeric"
    });
    subtitulo = `CONCURSO ${datos.sorteo || "--"} · ${fechaFmt}`;

    let proximoSorteo = proximoSorteoQuini6(fechaDesdeISO(datos.fecha));

    if (datos.proximoFecha) {
      const guardado = fechaDesdeISO(datos.proximoFecha);
      if (guardado > fechaDesdeISO(datos.fecha)) proximoSorteo = guardado;
    }
    if (datos.proximoSorteoManual) {
      const manual = fechaDesdeISO(datos.proximoSorteoManual);
      if (manual > fechaDesdeISO(datos.fecha)) proximoSorteo = manual;
    }

    const proximoSorteoDia = proximoSorteo.toLocaleDateString("es-AR", { weekday: "long" }).toUpperCase();
    const proximoSorteoTexto = `${proximoSorteoDia} ${proximoSorteo.getDate()}/${proximoSorteo.getMonth() + 1}`;

    columnas = SUBJUEGOS_QUINI6.map(subjuego => {
      const claseColumna = subjuego === "EXTRA" ? "columna-quini6 columna-quini6-extra" : "columna-quini6";
      const d = datos.subjuegos[subjuego];
      if (!d) {
        return `
          <div class="${claseColumna}">
            <div class="quini6-titulo">${nombreSubjuegoQuini6(subjuego)}</div>
            <div class="qplus-sin-datos">SIN DATOS</div>
          </div>
        `;
      }

      const numerosMostrados = subjuego === "EXTRA"
        ? [...new Set([
            ...(datos.subjuegos.TRADICIONAL?.numeros || []),
            ...(datos.subjuegos.SEGUNDA?.numeros || []),
            ...(datos.subjuegos.REVANCHA?.numeros || [])
          ])].sort((a, b) => Number(a) - Number(b))
        : d.numeros;

      const claseNumeros = subjuego === "EXTRA" ? "quini6-numeros quini6-numeros-extra" : "quini6-numeros";
      const claseNum = subjuego === "EXTRA" ? "quini6-num quini6-num-extra" : "quini6-num";
      const numerosHTML = numerosMostrados.length
        ? `<div class="${claseNumeros}">${numerosMostrados.map(n => `<div class="${claseNum}">${n}</div>`).join("")}</div>`
        : "";

      const premiosHTML = d.premios
        .filter(p => !/^ESTÍMULO$/i.test(p.nivel || ""))
        .filter(p => !(subjuego === "SIEMPRE_SALE" && /^ACIERTOS\s*0$/i.test(p.nivel || "")))
        .map(p => `
        <div class="qplus-premio-fila">
          <span class="qplus-premio-nivel">${nivelPremioQuini6(subjuego, p.nivel)}</span>
          <span class="qplus-premio-ganadores">${p.ganadores}</span>
          <span class="qplus-premio-importe">${quitarDecimales(p.importe)}</span>
        </div>
      `).join("");

      return `
        <div class="${claseColumna}">
          <div class="quini6-titulo">${nombreSubjuegoQuini6(subjuego)}</div>
          ${numerosHTML}
          <div class="qplus-premios">
            <div class="qplus-premio-fila qplus-premio-header">
              <span class="qplus-premio-nivel">PREMIO</span><span class="qplus-premio-ganadores">GANADORES</span><span class="qplus-premio-importe">IMPORTE</span>
            </div>
            ${premiosHTML}
          </div>
        </div>
      `;
    }).join("");

    bannerSuperiorHTML = `
      <div class="qplus-banner">
        <div class="qplus-banner-top quini6-banner-top">
          <div class="qplus-banner-logo">
            <img src="assets/logo-quini6.png" alt="Quini 6" onerror="this.replaceWith(document.createTextNode('QUINI 6'))">
          </div>
          <div class="qplus-banner-sorteo">
            <span class="qplus-banner-sorteo-etiqueta">PRÓXIMO SORTEO</span>
            <span class="qplus-banner-sorteo-valor">${proximoSorteoTexto}</span>
          </div>
          <div class="qplus-banner-promo">
            <img src="assets/promo-quini6-4000.png" alt="Solo por $4.000" onerror="this.parentElement.style.display='none'">
          </div>
        </div>
      </div>
    `;

    bannerInferiorHTML = `
      <div class="quini6-banner-inferior">
        <span class="quini6-banner-inferior-etiqueta">POZO ESTIMADO</span>
        <span class="quini6-banner-inferior-monto">${formatoPesos(datos.proximoPozo)}</span>
      </div>
    `;
  }

  return { subtitulo, bannerSuperiorHTML, bannerInferiorHTML, columnas };
}

function dibujarQuini6() {
  if (extractoDisponible("QUINI6", resultadosQuini6Cache?.fecha)) return dibujarTelekino("QUINI6");
  const { subtitulo, bannerSuperiorHTML, bannerInferiorHTML, columnas } = construirVistaQuini6(resultadosQuini6Cache);

  const promoPreservada = capturarPromoLateralPrevia();
  app.innerHTML = `
    <main class="pantalla estado-finalizado pantalla-quini6">
      <header class="topbar">
        <div class="topbar-hora" id="topbar-hora">${soloHoraTexto()}</div>
        <div class="titulo-turno">
          <div class="linea-titulo">
            <span>QUINI</span>
            <strong>6</strong>
          </div>
          <small>${subtitulo}</small>
        </div>
        <div class="topbar-cierre"></div>
        <div class="fecha">${soloFechaTexto()}</div>
      </header>

      <section class="zona-vivo">
        <aside class="panel-izquierdo">
          ${bloqueIzquierdo("QUINI6")}
        </aside>

        <section class="tabla-quini6">
          ${bannerSuperiorHTML}
          <div class="columnas-quini6">${columnas}</div>
          ${bannerInferiorHTML}
        </section>

        <aside class="promo-lateral">
          ${promoLateralHTML()}
        </aside>
      </section>
    </main>
  `;
  restaurarPromoLateralPrevia(promoPreservada);
}

async function renderQuini6() {
  pantallaActual = "QUINI6";
  limpiarCierreInterval();
  const idRender = ++renderTurnoId;

  dibujarQuini6();

  await Promise.all([
    cargarResultadosQuini6(),
    cargarUltimasCabezasSupabase(),
    cargarLatImages()
  ]);

  if (pantallaActual === "QUINI6" && idRender === renderTurnoId) {
    dibujarQuini6();
    iniciarLatRotacion();
  }
}

function fechaCabezasPantalla() {
  const ahora = new Date();
  if (ahora.getDay() === 0 || esFeriadoManual(ahora)) return ultimoDiaSorteo(ahora);
  const minutos = ahora.getHours() * 60 + ahora.getMinutes();
  if (minutos < horaAMinutos(horariosTurnos.PREVIA.inicio)) {
    return ultimoDiaSorteo(ahora);
  }
  return ahora;
}

async function renderCabezas({ mostrarCarga = true } = {}) {
  pantallaActual = "CABEZAS";
  limpiarLatInterval();
  limpiarCierreInterval();
  const idRender = ++renderTurnoId;
  const fecha = fechaCabezasPantalla();

  if (mostrarCarga) {
    app.innerHTML = `
      <main class="pantalla-simple pantalla-cabezas">
        <header class="simple-header cabezas-header">
          <h1>CABEZAS DEL DÍA: <span>${fechaCabezasTexto(fecha)}</span></h1>
        </header>
        <section class="simple-body">
          <div class="cabezas-cargando">CARGANDO CABEZAS</div>
        </section>
        <footer class="footer">Teclas: 1 a 5 sorteos · 7 últimos días · 8 aleatorio · 9 Quini/Loto · 0 publicidades</footer>
      </main>
    `;
  }

  const resultadosDia = await cargarCabezasDelDiaSupabase(fecha);

  if (pantallaActual !== "CABEZAS" || idRender !== renderTurnoId) {
    return;
  }

  const encabezado = `
    <div class="planilla-celda planilla-titulo"></div>
    ${turnosDelDia(fecha).map(t => `<div class="planilla-celda planilla-titulo">${t}</div>`).join("")}
  `;

  const loteriasCabezas = mendozaHabilitado ? [...loterias, "MENDOZA"] : loterias;

  const filas = loteriasCabezas.map(loteria => `
    <div class="planilla-celda planilla-loteria">${logoLoteria(loteria)}</div>
    ${turnosDelDia(fecha).map(turno => `<div class="planilla-celda planilla-numero">${cabezaPlanillaDia(resultadosDia, turno, loteria)}</div>`).join("")}
  `).join("");

  app.innerHTML = `
    <main class="pantalla-simple pantalla-cabezas">
      <header class="simple-header cabezas-header">
        <h1>CABEZAS DEL DÍA: <span>${fechaCabezasTexto(fecha)}</span></h1>
      </header>
      <section class="simple-body">
        <div class="planilla-cabezas" style="${jornadaReducida(fecha) ? "grid-template-columns: repeat(4, 1fr);" : ""}grid-template-rows: 7cqh repeat(${loteriasCabezas.length}, minmax(0, 1fr));">${encabezado}${filas}</div>
      </section>
      <footer class="footer">Teclas: 1 a 5 sorteos · 7 últimos días · 8 aleatorio · 9 Quini/Loto · 0 publicidades</footer>
    </main>
  `;
}

async function renderHistorial({ mostrarCarga = true } = {}) {
  pantallaActual = "HISTORIAL";
  limpiarLatInterval();
  limpiarCierreInterval();
  const idRender = ++renderTurnoId;

  if (mostrarCarga) {
    app.innerHTML = `
      <main class="pantalla-simple pantalla-historial">
        <header class="simple-header historial-header"></header>
        <section class="simple-body">
          <div class="historial-cargando">CARGANDO HISTORIAL</div>
        </section>
      </main>
    `;
  }

  const { fechas, datos } = await cargarHistorialCabezasSupabase();

  if (pantallaActual !== "HISTORIAL" || idRender !== renderTurnoId) {
    return;
  }

  const hoyTxt = fechaISO(new Date());
  const encabezado = `
    <div class="historial-celda historial-esquina">ÚLTIMAS CABEZAS</div>
    ${fechas.map(fecha => `
      <div class="historial-celda historial-dia ${fechaISO(fecha) === hoyTxt ? "hoy" : ""}">
        ${etiquetaDiaHistorial(fecha, fechaISO(fecha) === hoyTxt)}
      </div>
    `).join("")}
  `;

  const filas = ordenTurnos.map((turno) => {
    const loteriasTurno = loteriasHistorialTurno(turno, fechas, datos);
    const turnoClass = turno.toLowerCase();
    const filasTurno = loteriasTurno.map((loteria, index) => `
      ${index === 0 ? `<div class="historial-celda historial-turno ${turnoClass}" style="grid-row: span ${loteriasTurno.length};">${turno}</div>` : ""}
      <div class="historial-celda historial-loteria turno-${turnoClass}${index === 0 ? " historial-turno-inicio" : ""}">${loteria}</div>
      ${fechas.map(fecha => `
        <div class="historial-celda historial-numero turno-${turnoClass} ${fechaISO(fecha) === hoyTxt ? "hoy" : ""}${index === 0 ? " historial-turno-inicio" : ""}">
          ${cabezaHistorial(datos, fecha, turno, loteria)}
        </div>
      `).join("")}
    `).join("");

    return filasTurno;
  }).join("");

  app.innerHTML = `
    <main class="pantalla-simple pantalla-historial">
      <header class="simple-header historial-header"></header>
      <section class="simple-body">
        <div class="historial-cabezas">${encabezado}${filas}</div>
      </section>
    </main>
  `;
}

function numero4() {
  return String(Math.floor(Math.random() * 10000)).padStart(4, "0");
}

function renderAleatorio() {
  pantallaActual = "ALEATORIO";
  limpiarCierreInterval();
  limpiarLatInterval();

  app.innerHTML = `
    <main class="pantalla-simple pantalla-aleatorio">
      <header class="simple-header">
        <h1>NÚMERO ALEATORIO</h1>
        <h1>${fechaTexto()}</h1>
      </header>
      <section class="simple-body">
        <div class="aleatorio-numero">${numero4()}</div>
        <span class="aleatorio-etiqueta">★ 4 CIFRAS ★</span>
      </section>
      <footer class="footer">Presioná 8 para generar otro número</footer>
    </main>
  `;
}

function randomQuini() {
  const nums = [];
  while (nums.length < 6) {
    const n = Math.floor(Math.random() * 46);
    const txt = String(n).padStart(2, "0");
    if (!nums.includes(txt)) nums.push(txt);
  }
  nums.sort((a, b) => Number(a) - Number(b));
  return {
    numeros: nums,
    plus: String(Math.floor(Math.random() * 10)).padStart(2, "0")
  };
}

function renderQuini() {
  pantallaActual = "QUINI";
  limpiarCierreInterval();
  limpiarLatInterval();

  const jugada = randomQuini();

  app.innerHTML = `
    <main class="pantalla-simple">
      <header class="simple-header">
        <h1>QUINI / LOTO ALEATORIO</h1>
        <h1>${fechaTexto()}</h1>
      </header>
      <section class="simple-body">
        <div class="quini-bolas">
          ${jugada.numeros.map(n => `<div class="bola">${n}</div>`).join("")}
          <div class="bola plus">${jugada.plus}</div>
        </div>
        <h1 style="font-size:52px;text-shadow:4px 4px 0 #000;">6 NÚMEROS + PLUS</h1>
      </section>
      <footer class="footer">Presioná 9 para generar otra jugada</footer>
    </main>
  `;
}

function enHorarioDeSorteo(fecha = new Date()) {
  const minutos = fecha.getHours() * 60 + fecha.getMinutes();
  return turnosDelDia(fecha).some(turno => {
    const horario = horariosTurnos[turnoHorario(turno, fecha)];
    return minutos >= horaAMinutos(horario.inicio) && minutos <= horaAMinutos(horario.fin);
  });
}

function dibujarAnuncioFull(src) {
  app.innerHTML = `
    <main class="pantalla-anuncio-full">
      <img src="${src}" alt="Publicidad">
    </main>
  `;
}

async function mostrarAnuncioFull() {
  if (enHorarioDeSorteo()) return;

  const pantallaPrevia = pantallaActual;
  const imagenes = await preloadImages(ANUNCIO_FULL_FILES);
  if (imagenes.length === 0) return;
  if (enHorarioDeSorteo()) return;

  anuncioFullActivo = true;

  const volverAPantallaPrevia = () => {
    anuncioFullActivo = false;
    const pantalla = PANTALLAS_NAVEGABLES.find(p => p.id === pantallaPrevia);
    if (pantalla) pantalla.fn();
    else renderTurno(pantallaPorHora());
  };

  let i = 0;
  const mostrarSiguiente = () => {
    if (i >= imagenes.length) { volverAPantallaPrevia(); return; }
    dibujarAnuncioFull(imagenes[i]);
    i++;
    setTimeout(mostrarSiguiente, 20000);
  };
  mostrarSiguiente();
}

function pantallaPorHora(fecha = new Date()) {
  const minutos = fecha.getHours() * 60 + fecha.getMinutes();
  const iniciados = turnosDelDia(fecha).filter(turno =>
    minutos >= horaAMinutos(horariosTurnos[turnoHorario(turno, fecha)].inicio)
  );
  return iniciados[iniciados.length - 1] || "NOCTURNA";
}

function mostrarTelekinoFaltante(imgEl) {
  if (!imgEl.isConnected) return;
  const juego = imgEl.dataset.automatico;
  if (juego) {
    const nombre = "extracto_" + juego + ".jpg";
    delete mediaVersiones[nombre];
    mediaVersionesTiempo = 0;
    if (juego === "QUINI6") return dibujarQuini6();
    if (juego === "LOTO_PLUS") return dibujarLotoPlus();
    if (juego === "TELEKINO") return dibujarTelekino();
  }
  const contenedor = imgEl.closest(".tabla-telekino");
  if (contenedor) {
    contenedor.innerHTML = `<div class="qplus-sin-datos">TODAVÍA NO SE CARGÓ EL EXTRACTO DE ESTA SEMANA</div>`;
  }
}

const nombresExtractos = {
  TELEKINO: "Telekino", QUINI6: "Quini 6", LOTO_PLUS: "Loto Plus",
  BRINCO: "Brinco", LOTO5: "Loto 5 Plus"
};
function extractoDisponible(juego, fechaManual = "") {
  const version = mediaVersiones["extracto_" + juego + ".jpg"];
  return version && /^\d{4}-\d{2}-\d{2}_/.test(version) && version.slice(0,10) >= fechaManual;
}

function dibujarTelekino(juego = "TELEKINO") {
  const archivo = "extracto_" + juego + ".jpg";
  if (!pantallaDisponible(juego)) return renderQuinielaPlus();
  const automatico = extractoDisponible(juego);
  const src = mediaURL(automatico ? archivo : TELEKINO_FILE);
  const fecha = automatico ? mediaVersiones[archivo].slice(0,10).split("-").reverse().join("/") : "";
  const titulo = nombresExtractos[juego];

  const promoPreservada = capturarPromoLateralPrevia();
  app.innerHTML = `
    <main class="pantalla estado-finalizado pantalla-telekino">
      <header class="topbar">
        <div class="topbar-hora" id="topbar-hora">${soloHoraTexto()}</div>
        <div class="titulo-turno">
          <div class="linea-titulo">
            <span>EXTRACTO</span>
            <strong>${titulo.toUpperCase()} ${fecha}</strong>
          </div>
        </div>
        <div class="topbar-cierre"></div>
        <div class="fecha">${soloFechaTexto()}</div>
      </header>

      <section class="zona-vivo">
        <aside class="panel-izquierdo">
          ${bloqueIzquierdo(juego)}
        </aside>

        <section class="tabla-telekino">
          <img src="${src}" data-automatico="${automatico ? juego : ""}" alt="Extracto ${titulo}" onerror="mostrarTelekinoFaltante(this)">
        </section>

        <aside class="promo-lateral">
          ${promoLateralHTML()}
        </aside>
      </section>
    </main>
  `;
  restaurarPromoLateralPrevia(promoPreservada);
}

async function renderTelekino(juego = "TELEKINO") {
  pantallaActual = juego;
  limpiarCierreInterval();

  dibujarTelekino(juego);

  await Promise.all([
    cargarUltimasCabezasSupabase(),
    cargarLatImages()
  ]);

  if (pantallaActual === juego) {
    dibujarTelekino(juego);
    iniciarLatRotacion();
  }
}

const ORDEN_PLUS_FAMILIA = ["QUINIELA_PLUS", "LOTO_PLUS", "QUINI6", "TELEKINO", "BRINCO", "LOTO5"];
const RENDER_PLUS_FAMILIA = { QUINIELA_PLUS: renderQuinielaPlus, LOTO_PLUS: renderLotoPlus, QUINI6: renderQuini6, TELEKINO: renderTelekino, BRINCO: () => renderTelekino("BRINCO"), LOTO5: () => renderTelekino("LOTO5") };

function pantallaDisponible(id) {
  if (ordenTurnos.includes(id)) return turnosVisibles().includes(id);
  return !["BRINCO", "LOTO5"].includes(id) || extractoDisponible(id);
}

function siguientePantallaPlusFamilia() {
  const actual = ORDEN_PLUS_FAMILIA.includes(pantallaActual) ? pantallaActual : "QUINIELA_PLUS";
  const orden = ORDEN_PLUS_FAMILIA.filter(pantallaDisponible);
  const siguiente = orden[(orden.indexOf(actual) + 1) % orden.length];
  RENDER_PLUS_FAMILIA[siguiente]();
}

const pantallasOrden = [
  { key: "1", fn: () => pantallaActual === "PREVIA" ? renderTurno("PRIMERA") : renderTurno("PREVIA") },
  { key: "2", fn: () => renderTurno("MATUTINA") },
  { key: "3", fn: () => renderTurno("VESPERTINA") },
  { key: "4", fn: () => renderTurno("NOCTURNA") },
  { key: "5", fn: () => siguientePantallaPlusFamilia() },
  { key: "6", fn: () => pantallaActual === "CABEZAS" ? renderHistorial() : renderCabezas() },
  { key: "8", fn: () => renderAleatorio() },
  { key: "9", fn: () => renderQuini() }
];

const PANTALLAS_NAVEGABLES = [
  { id: "PREVIA", fn: () => renderTurno("PREVIA") },
  { id: "PRIMERA", fn: () => renderTurno("PRIMERA") },
  { id: "MATUTINA", fn: () => renderTurno("MATUTINA") },
  { id: "VESPERTINA", fn: () => renderTurno("VESPERTINA") },
  { id: "NOCTURNA", fn: () => renderTurno("NOCTURNA") },
  { id: "QUINIELA_PLUS", fn: () => renderQuinielaPlus() },
  { id: "LOTO_PLUS", fn: () => renderLotoPlus() },
  { id: "QUINI6", fn: () => renderQuini6() },
  { id: "TELEKINO", fn: () => renderTelekino() },
  { id: "BRINCO", fn: RENDER_PLUS_FAMILIA.BRINCO },
  { id: "LOTO5", fn: RENDER_PLUS_FAMILIA.LOTO5 },
  { id: "CABEZAS", fn: () => renderCabezas() },
  { id: "HISTORIAL", fn: () => renderHistorial() },
  { id: "ALEATORIO", fn: () => renderAleatorio() },
  { id: "QUINI", fn: () => renderQuini() }
];

function navegarPantalla(dir) {
  const visibles = PANTALLAS_NAVEGABLES.filter(p => pantallaDisponible(p.id));
  const total = visibles.length;
  const actual = visibles.findIndex(p => p.id === pantallaActual);
  const idx = actual === -1 ? 0 : actual;
  const nuevo = (idx + dir + total) % total;
  visibles[nuevo].fn();
}

let idleTimeoutId = null;

function reiniciarIdleTimeout() {
  clearTimeout(idleTimeoutId);
  idleTimeoutId = setTimeout(() => {
    renderTurno(pantallaPorHora());
  }, 30000);
}

document.addEventListener("keydown", (e) => {
  const tecla = e.key || String.fromCharCode(e.keyCode);

  reiniciarIdleTimeout();

  for (const p of pantallasOrden) {
    if (tecla === p.key) { p.fn(); return; }
  }

  if (tecla === "0") { mostrarAnuncioFull(); return; }

  if (tecla === "ArrowRight" || e.keyCode === 22 || e.keyCode === 166) navegarPantalla(1);
  if (tecla === "ArrowLeft" || e.keyCode === 21 || e.keyCode === 167) navegarPantalla(-1);

  if (PANTALLAS_CON_LATERAL.includes(pantallaActual)) {
    if (tecla === "ArrowUp" || e.keyCode === 19) cambiarLatImagen(-1);
    if (tecla === "ArrowDown" || e.keyCode === 20) cambiarLatImagen(1);
  }

  if (tecla === "c" || tecla === "C") {
    if (pantallaActual === "QUINIELA_PLUS") capturarQuinielaPlus();
    else if (pantallaActual === "LOTO_PLUS") capturarLotoPlus();
    else if (pantallaActual === "QUINI6") capturarQuini6();
    else capturarTurno();
  }

  if (tecla === "p" || tecla === "P") {
    if (pantallaActual === "QUINIELA_PLUS") capturarQuinielaPlus(true);
    else if (pantallaActual === "LOTO_PLUS") capturarLotoPlus(true);
    else if (pantallaActual === "QUINI6") capturarQuini6(true);
    else capturarTurno(undefined, true);
  }

  if (tecla === "w" || tecla === "W") {
    if (ordenTurnos.includes(pantallaActual)) capturarTurnoEstado();
  }
});

renderTurno(pantallaPorHora());

let turnoVivoAnterior = null;

function detectarInicioTurno() {
  const ahora = new Date();
  cargarFeriadosManual();
  if (ahora.getDay() === 0 || esFeriadoManual(ahora)) return;
  const minutos = ahora.getHours() * 60 + ahora.getMinutes();

  let turnoVivo = null;
  for (const turno of turnosDelDia(ahora)) {
    const horario = horariosTurnos[turnoHorario(turno, ahora)];
    const inicio = horaAMinutos(horario.inicio);
    const fin = horaAMinutos(horario.fin);
    if (minutos >= inicio && minutos <= fin) {
      turnoVivo = turno;
      break;
    }
  }

  if (turnoVivo && turnoVivo !== turnoVivoAnterior) {
    const key = cacheKeyResultados(turnoVivo, ahora);
    delete resultadosSupabaseCache[key];
    delete resultadosCacheTiempo[key];
    delete resultadosVacioTiempo[key];
    ultimasCabezasCache = [];
    ultimasCabezasCacheTiempo = 0;
    renderTurno(turnoVivo);
  }

  turnoVivoAnterior = turnoVivo;
}

setInterval(() => {
  mostrarAnuncioFull();
}, 30 * 60 * 1000);

setInterval(() => {
  if (anuncioFullActivo) return;

  detectarInicioTurno();

  if (ordenTurnos.includes(pantallaActual)) {
    renderTurno(pantallaActual);
  }
  if (pantallaActual === "CABEZAS") {
    renderCabezas({ mostrarCarga: false });
  }
  if (pantallaActual === "HISTORIAL") {
    renderHistorial({ mostrarCarga: false });
  }
  if (pantallaActual === "QUINIELA_PLUS") {
    renderQuinielaPlus();
  }
  if (pantallaActual === "LOTO_PLUS") {
    renderLotoPlus();
  }
  if (pantallaActual === "QUINI6") {
    renderQuini6();
  }
  if (["TELEKINO", "BRINCO", "LOTO5"].includes(pantallaActual)) {
    renderTelekino(pantallaActual);
  }
}, 10000);

setInterval(revisarEnviosAutomaticosTelegram, 60000);

async function construirCanvasCapturaTurno(turno, loterias, resultadosTurno, fechaCompleta, temaClase) {
  const columnas = loterias.map(loteria => {
    const numeros = resultadosTurno[loteria] || [];
    const filas = Array.from({ length: 20 }, (_, i) => {
      const num = numeros[i] || "----";
      const sep = (i === 5 || i === 10 || i === 15) ? " captura-sep" : "";
      return `<div class="captura-fila${sep}"><span class="captura-pos">${String(i + 1).padStart(2, "0")}.</span><span class="captura-num">${num}</span></div>`;
    }).join("");
    return `<div class="captura-columna"><h2>${loteria}</h2>${filas}</div>`;
  }).join("");

  const contenedor = document.createElement("div");
  contenedor.className = ["captura-contenedor", temaClase].filter(Boolean).join(" ");
  contenedor.innerHTML = `
    <div class="captura-header">
      <div class="captura-titulo">${turno}</div>
      <div class="captura-fecha">${fechaCompleta}</div>
    </div>
    <div class="captura-grilla captura-cols-${loterias.length}">${columnas}</div>
  `;
  document.body.appendChild(contenedor);

  try {
    return await html2canvas(contenedor, { scale: 2, useCORS: true, backgroundColor: null });
  } finally {
    document.body.removeChild(contenedor);
  }
}

async function descargarCapturaTurno(turno, loterias, resultadosTurno, fechaCompleta, fechaTxt, sufijoArchivo, temaClase) {
  try {
    const canvas = await construirCanvasCapturaTurno(turno, loterias, resultadosTurno, fechaCompleta, temaClase);
    const link = document.createElement("a");
    link.download = `${turno}_${fechaTxt.replace(/\//g, "-")}${sufijoArchivo}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  } catch (err) {
    console.error("Error al capturar:", err);
    alert("Error al generar la captura");
  }
}

// Arma las mismas capturas que genera la tecla "C" (1 o 2 imagenes segun si
// el turno tiene Mendoza habilitado) para mandarlas por Telegram.
async function construirCapturasEnvioTurno(turno, fecha) {
  const resultadosRealesTurno = getResultadosRealesTurno(turno, fecha) || {};
  const loteriasDelTurno = getLoteriasTurno(turno, fecha);
  const fechaTxt = fechaCortaTexto(fecha);
  const diaSemana = fecha.toLocaleDateString("es-AR", { weekday: "long" }).toUpperCase();
  const fechaCompleta = `${diaSemana}, ${fechaTxt.replace(/-/g, "/")}`;

  if (loteriasDelTurno.includes("MENDOZA")) {
    const sinMendoza = loteriasDelTurno.filter(loteria => loteria !== "MENDOZA");
    const canvasSinMendoza = await construirCanvasCapturaTurno(turno, sinMendoza, resultadosRealesTurno, fechaCompleta, "");
    const canvasMendoza = await construirCanvasCapturaTurno(turno, loteriasDelTurno, resultadosRealesTurno, fechaCompleta, "modo-claro");
    return [
      { canvas: canvasSinMendoza, sufijo: "" },
      { canvas: canvasMendoza, sufijo: "_MENDOZA" }
    ];
  }

  const canvas = await construirCanvasCapturaTurno(turno, loteriasDelTurno, resultadosRealesTurno, fechaCompleta, "");
  return [{ canvas, sufijo: "" }];
}

async function capturarTurno(turno, modoImpresion = false) {
  if (!turno) {
    turno = ordenTurnos.includes(pantallaActual) ? pantallaActual : pantallaPorHora();
  }

  const estado = estadoTurno(turno);
  const fecha = estado.fechaResultados;

  await cargarResultadosSupabase(turno, fecha);
  const resultadosRealesTurno = getResultadosRealesTurno(turno, fecha);
  const resultadosTurno = resultadosRealesTurno || (supabaseConfigurado() ? {} : resultados[turno]);

  const loteriasDelTurno = getLoteriasTurno(turno, fecha);
  const fechaTxt = fechaCortaTexto(fecha);
  const diaSemana = fecha.toLocaleDateString("es-AR", { weekday: "long" }).toUpperCase();
  const fechaCompleta = `${diaSemana}, ${fechaTxt.replace(/-/g, "/")}`;

  // En turnos con el sorteo de Mendoza habilitado, la tecla "C" genera 2
  // capturas: la version clasica azul oscuro sin Mendoza (para el uso de
  // siempre) y una segunda version celeste con Mendoza incluido (para las
  // agencias/canales que si muestran ese sorteo).
  if (!modoImpresion && loteriasDelTurno.includes("MENDOZA")) {
    const sinMendoza = loteriasDelTurno.filter(loteria => loteria !== "MENDOZA");
    await descargarCapturaTurno(turno, sinMendoza, resultadosTurno, fechaCompleta, fechaTxt, "", "");
    await new Promise(resolve => setTimeout(resolve, 400));
    await descargarCapturaTurno(turno, loteriasDelTurno, resultadosTurno, fechaCompleta, fechaTxt, "_MENDOZA", "modo-claro");
    return;
  }

  await descargarCapturaTurno(
    turno,
    loteriasDelTurno,
    resultadosTurno,
    fechaCompleta,
    fechaTxt,
    modoImpresion ? "_IMPRESION" : "",
    modoImpresion ? "modo-impresion" : ""
  );
}

const nombresLoteriaEstado = {
  PROVINCIA: "PROVINCIA",
  CIUDAD: "CIUDAD",
  CORDOBA: "CÓRDOBA",
  "SANTA FE": "SANTA FE",
  "ENTRE RIOS": "ENTRE RÍOS",
  MONTEVIDEO: "MONTEVIDEO",
  MENDOZA: "MENDOZA"
};

async function construirCanvasEstado(turno, fechaForzada) {
  const estado = estadoTurno(turno);
  const fecha = fechaForzada || estado.fechaResultados;

  await cargarResultadosSupabase(turno, fecha);
  const resultadosRealesTurno = getResultadosRealesTurno(turno, fecha);
  const resultadosTurno = resultadosRealesTurno || (supabaseConfigurado() ? {} : resultados[turno]);

  const loteriasDelTurno = getLoteriasTurno(turno, fecha);
  const fechaTxt = fechaCortaTexto(fecha);
  const diaSemana = fecha.toLocaleDateString("es-AR", { weekday: "long" }).toUpperCase();

  const filaHTML = (pos, valor) =>
    `<div class="captura-wa-fila"><span class="captura-wa-pos">${String(pos).padStart(2, "0")}.</span><span class="captura-wa-num">${valor}</span></div>`;

  const tarjetas = loteriasDelTurno.map(loteria => {
    const numeros = resultadosTurno[loteria] || [];
    const primero = numeros[0] || "----";
    const col1HTML = Array.from({ length: 10 }, (_, i) => filaHTML(i + 1, numeros[i] || "----")).join("");
    const col2HTML = Array.from({ length: 10 }, (_, i) => filaHTML(i + 11, numeros[i + 10] || "----")).join("");
    const nombre = nombresLoteriaEstado[loteria] || loteria;
    return `
      <div class="captura-wa-card">
        <div class="captura-wa-card-header">${nombre}</div>
        <div class="captura-wa-primer"><span>1º</span><strong>${primero}</strong></div>
        <div class="captura-wa-columnas">
          <div class="captura-wa-col">${col1HTML}</div>
          <div class="captura-wa-col">${col2HTML}</div>
        </div>
      </div>`;
  });

  const filasTarjetas = [];
  for (let i = 0; i < tarjetas.length; i += 3) filasTarjetas.push(tarjetas.slice(i, i + 3));
  const cuerpoHTML = filasTarjetas
    .map(fila => `<div class="captura-wa-fila-tarjetas">${fila.join("")}</div>`)
    .join("");

  const contenedor = document.createElement("div");
  contenedor.className = "captura-wa-contenedor";
  contenedor.innerHTML = `
    <div class="captura-wa-header">
      <div class="captura-wa-titulo">${turno}</div>
      <div class="captura-wa-banner"><span>${diaSemana} ${fechaTxt.replace(/-/g, "/")}</span></div>
    </div>
    <div class="captura-wa-body">${cuerpoHTML}</div>
  `;
  document.body.appendChild(contenedor);

  try {
    const canvas = await html2canvas(contenedor, { scale: 2, useCORS: true, backgroundColor: null });
    return { canvas, fechaTxt };
  } finally {
    document.body.removeChild(contenedor);
  }
}

async function capturarTurnoEstado(turno) {
  if (!turno) {
    turno = ordenTurnos.includes(pantallaActual) ? pantallaActual : pantallaPorHora();
  }

  try {
    const { canvas, fechaTxt } = await construirCanvasEstado(turno);
    const link = document.createElement("a");
    link.download = `${turno}_${fechaTxt.replace(/\//g, "-")}_ESTADO.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  } catch (err) {
    console.error("Error al capturar:", err);
    alert("Error al generar la captura");
  }
}

function turnoEstadoCompleto(turno, fecha) {
  const resultadosRealesTurno = getResultadosRealesTurno(turno, fecha);
  if (!resultadosRealesTurno) return false;

  const loteriasDelTurno = getLoteriasTurno(turno, fecha);
  return loteriasDelTurno.every((loteria) => {
    const numeros = resultadosRealesTurno[loteria];
    if (!Array.isArray(numeros) || numeros.length < 20) return false;
    for (let i = 0; i < 20; i++) {
      if (!numeros[i] || numeros[i] === "----") return false;
    }
    return true;
  });
}

function telegramConfigurado() {
  return (
    TELEGRAM_BOT_TOKEN &&
    TELEGRAM_CHAT_ID &&
    TELEGRAM_BOT_TOKEN !== "PEGAR_TELEGRAM_BOT_TOKEN" &&
    TELEGRAM_CHAT_ID !== "PEGAR_TELEGRAM_CHAT_ID"
  );
}

async function enviarCapturaTelegram(canvas, turno, fechaTxt, sufijo = "") {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("No se pudo generar la imagen para Telegram");

  const formData = new FormData();
  formData.append("chat_id", TELEGRAM_CHAT_ID);
  formData.append("caption", `${turno}${sufijo === "_MENDOZA" ? " (Mendoza)" : ""} · ${fechaTxt}`);
  formData.append("photo", blob, `${turno}_${fechaTxt.replace(/\//g, "-")}${sufijo}.png`);

  const respuesta = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`, {
    method: "POST",
    body: formData
  });

  if (!respuesta.ok) {
    throw new Error(`Telegram respondió ${respuesta.status}`);
  }
}

function claveEnvioTelegram(turno, fecha) {
  return `telegramEstadoEnviado_${fechaISO(fecha)}_${turno}`;
}

// Este mismo tablero corre en varias PCs/agencias a la vez y todas mandan
// al mismo canal de Telegram. El localStorage es por dispositivo, asi que
// no alcanza para evitar que dos dispositivos manden el mismo turno: se
// reclama la fila (fecha, turno) en Supabase y solo el que logra insertarla
// primero termina enviando la captura.
async function reclamarEnvioTelegram(turno, fecha) {
  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  const fechaTxt = fechaISO(fecha);
  try {
    const respuesta = await fetch(`${baseUrl}/rest/v1/telegram_envios?on_conflict=fecha,turno`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=representation,resolution=ignore-duplicates"
      },
      body: JSON.stringify({ fecha: fechaTxt, turno })
    });
    if (!respuesta.ok) return false;
    const filas = await respuesta.json();
    return Array.isArray(filas) && filas.length > 0;
  } catch (error) {
    console.warn(`Error reclamando envio de ${turno} en Supabase`, error);
    return false;
  }
}

async function liberarEnvioTelegram(turno, fecha) {
  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  const fechaTxt = fechaISO(fecha);
  try {
    await fetch(`${baseUrl}/rest/v1/telegram_envios?fecha=eq.${fechaTxt}&turno=eq.${turno}`, {
      method: "DELETE",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      }
    });
  } catch (error) {
    console.warn(`Error liberando reclamo de envio de ${turno} en Supabase`, error);
  }
}

const horariosChequeoTelegram = {
  PREVIA: "10:25",
  PRIMERA: "12:15",
  PRIMERA_13: "13:15",
  MATUTINA: "15:15",
  VESPERTINA: "18:15",
  NOCTURNA: "21:15"
};

const CODIGO_LICENCIA_KEY = "tablero_licencia_codigo";

let autorizadoTelegramCache = { valor: null, ts: 0 };

// Por defecto ningun dispositivo manda captura automatica a Telegram: se
// autoriza por codigo desde el Panel de Licencias (columna "Telegram"),
// asi solo los dispositivos elegidos (no cualquier PC o TV Android con
// una licencia activa) hacen la captura y el envio.
async function dispositivoAutorizadoParaTelegram() {
  const codigo = localStorage.getItem(CODIGO_LICENCIA_KEY);
  if (!codigo) return false;

  if (autorizadoTelegramCache.valor !== null && (Date.now() - autorizadoTelegramCache.ts) < 5 * 60 * 1000) {
    return autorizadoTelegramCache.valor;
  }

  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  try {
    const respuesta = await fetch(`${baseUrl}/rest/v1/rpc/licencia_envia_telegram`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ p_codigo: codigo })
    });
    if (!respuesta.ok) return autorizadoTelegramCache.valor || false;
    const autorizado = await respuesta.json();
    autorizadoTelegramCache = { valor: autorizado === true, ts: Date.now() };
    return autorizadoTelegramCache.valor;
  } catch (error) {
    console.warn("Error consultando autorizacion de Telegram", error);
    return autorizadoTelegramCache.valor || false;
  }
}

// Igual que dispositivoAutorizadoParaTelegram, pero para el sorteo de
// Mendoza (columna "Mendoza" en el Panel de Licencias): actualiza
// mendozaHabilitado en segundo plano, que es lo que lee getLoteriasTurno
// y compania para decidir si suman esa columna en esta agencia.
async function cargarMendozaHabilitado() {
  const codigo = localStorage.getItem(CODIGO_LICENCIA_KEY);
  if (!codigo) return;

  const baseUrl = SUPABASE_URL.replace(/\/$/, "");
  try {
    const respuesta = await fetch(`${baseUrl}/rest/v1/rpc/licencia_muestra_mendoza`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ p_codigo: codigo })
    });
    if (!respuesta.ok) return;
    mendozaHabilitado = (await respuesta.json()) === true;
  } catch (error) {
    console.warn("Error consultando habilitacion del sorteo de Mendoza", error);
  }
}

if (supabaseConfigurado()) {
  cargarMendozaHabilitado();
  setInterval(cargarMendozaHabilitado, 30 * 60 * 1000);
}

let revisandoEnviosTelegram = false;
const ultimoChequeoTelegram = {};

async function revisarEnviosAutomaticosTelegram() {
  if (revisandoEnviosTelegram) return;
  if (!supabaseConfigurado() || !telegramConfigurado()) return;
  if (!(await dispositivoAutorizadoParaTelegram())) return;

  const ahora = new Date();
  if (ahora.getDay() === 0 || esFeriadoManual(ahora)) return;

  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();

  revisandoEnviosTelegram = true;
  try {
    for (const turno of turnosDelDia(ahora)) {
      const inicioChequeo = horaAMinutos(horariosChequeoTelegram[turnoHorario(turno, ahora)]);
      if (minutosAhora < inicioChequeo) continue;

      const clave = claveEnvioTelegram(turno, ahora);
      if (localStorage.getItem(clave)) continue;

      // Turnos incompletos: reconsultar como maximo cada 5 min (antes, cada minuto).
      if (Date.now() - (ultimoChequeoTelegram[clave] || 0) < 5 * 60 * 1000) continue;
      ultimoChequeoTelegram[clave] = Date.now();

      await cargarResultadosSupabase(turno, ahora);
      if (!turnoEstadoCompleto(turno, ahora)) continue;

      const reclamado = await reclamarEnvioTelegram(turno, ahora);
      if (!reclamado) {
        // Otro dispositivo ya reclamo (o ya mando) este turno hoy.
        localStorage.setItem(clave, "1");
        continue;
      }

      try {
        const fechaTxt = fechaCortaTexto(ahora);
        const capturas = await construirCapturasEnvioTurno(turno, ahora);
        for (const { canvas, sufijo } of capturas) {
          await enviarCapturaTelegram(canvas, turno, fechaTxt, sufijo);
        }
        localStorage.setItem(clave, "1");
      } catch (err) {
        await liberarEnvioTelegram(turno, ahora);
        console.error(`Error enviando captura de ${turno} a Telegram:`, err);
      }
    }
  } finally {
    revisandoEnviosTelegram = false;
  }
}

async function capturarQuinielaPlus(modoImpresion = false) {
  const datos = resultadosPlusCache;
  if (!datos || !datos.juegos) {
    alert("No hay datos de Quiniela Plus para capturar");
    return;
  }

  const { subtitulo, bannerSuperiorHTML, bannerInferiorHTML, columnas } = construirVistaQuinielaPlus(datos);
  const fechaArchivo = fechaDesdeISO(datos.fecha).toLocaleDateString("es-AR").replace(/\//g, "-");

  const escala = document.createElement("div");
  escala.className = "captura-qplus-escala";

  const contenedor = document.createElement("div");
  contenedor.className = modoImpresion ? "captura-qplus-pantalla modo-impresion" : "captura-qplus-pantalla";
  contenedor.innerHTML = `
    <header class="captura-qplus-header">
      <div class="captura-qplus-titulo"><span>QUINIELA</span><strong>PLUS</strong></div>
      <div class="captura-qplus-subtitulo">${subtitulo}</div>
    </header>
    <div class="captura-qplus-body">
      <div class="tabla-qplus">
        ${bannerSuperiorHTML}
        ${columnas}
        ${bannerInferiorHTML}
      </div>
    </div>
  `;
  escala.appendChild(contenedor);
  document.body.appendChild(escala);

  try {
    const canvas = await html2canvas(contenedor, { scale: 2, useCORS: true, backgroundColor: null });
    const link = document.createElement("a");
    link.download = `QUINIELA_PLUS_${fechaArchivo}${modoImpresion ? "_IMPRESION" : ""}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  } catch (err) {
    console.error("Error al capturar:", err);
    alert("Error al generar la captura");
  } finally {
    document.body.removeChild(escala);
  }
}

async function capturarLotoPlus(modoImpresion = false) {
  const datos = resultadosLotoPlusCache;
  if (!datos || !datos.subjuegos) {
    alert("No hay datos de Loto Plus para capturar");
    return;
  }

  const { subtitulo, bannerSuperiorHTML, bannerInferiorHTML, columnas } = construirVistaLotoPlus(datos);
  const fechaArchivo = fechaDesdeISO(datos.fecha).toLocaleDateString("es-AR").replace(/\//g, "-");

  const escala = document.createElement("div");
  escala.className = "captura-loto-escala";

  const contenedor = document.createElement("div");
  contenedor.className = modoImpresion ? "captura-loto-pantalla modo-impresion" : "captura-loto-pantalla";
  contenedor.innerHTML = `
    <header class="captura-loto-header">
      <div class="captura-loto-titulo"><span>LOTO</span><strong>PLUS</strong></div>
      <div class="captura-loto-subtitulo">${subtitulo}</div>
    </header>
    <div class="captura-loto-body">
      <div class="tabla-loto">
        ${bannerSuperiorHTML}
        <div class="columnas-loto">${columnas}</div>
        ${bannerInferiorHTML}
      </div>
    </div>
  `;
  escala.appendChild(contenedor);
  document.body.appendChild(escala);

  try {
    const canvas = await html2canvas(contenedor, { scale: 2, useCORS: true, backgroundColor: null });
    const link = document.createElement("a");
    link.download = `LOTO_PLUS_${fechaArchivo}${modoImpresion ? "_IMPRESION" : ""}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  } catch (err) {
    console.error("Error al capturar:", err);
    alert("Error al generar la captura");
  } finally {
    document.body.removeChild(escala);
  }
}

async function capturarQuini6(modoImpresion = false) {
  const datos = resultadosQuini6Cache;
  if (!datos || !datos.subjuegos) {
    alert("No hay datos de Quini 6 para capturar");
    return;
  }

  const { subtitulo, bannerSuperiorHTML, bannerInferiorHTML, columnas } = construirVistaQuini6(datos);
  const fechaArchivo = fechaDesdeISO(datos.fecha).toLocaleDateString("es-AR").replace(/\//g, "-");

  const escala = document.createElement("div");
  escala.className = "captura-quini6-escala";

  const contenedor = document.createElement("div");
  contenedor.className = modoImpresion ? "captura-quini6-pantalla modo-impresion" : "captura-quini6-pantalla";
  contenedor.innerHTML = `
    <header class="captura-quini6-header">
      <div class="captura-quini6-titulo"><span>QUINI</span><strong>6</strong></div>
      <div class="captura-quini6-subtitulo">${subtitulo}</div>
    </header>
    <div class="captura-quini6-body">
      <div class="tabla-quini6">
        ${bannerSuperiorHTML}
        <div class="columnas-quini6">${columnas}</div>
        ${bannerInferiorHTML}
      </div>
    </div>
  `;
  escala.appendChild(contenedor);
  document.body.appendChild(escala);

  try {
    const canvas = await html2canvas(contenedor, { scale: 2, useCORS: true, backgroundColor: null });
    const link = document.createElement("a");
    link.download = `QUINI6_${fechaArchivo}${modoImpresion ? "_IMPRESION" : ""}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  } catch (err) {
    console.error("Error al capturar:", err);
    alert("Error al generar la captura");
  } finally {
    document.body.removeChild(escala);
  }
}

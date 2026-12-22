function fechaAfiches(ahora = new Date()) {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "2-digit", month: "2-digit", year: "numeric"
  }).format(ahora).replaceAll("/", "-");
}

async function buscarAfiches(raiz, fecha, patrones) {
  let carpeta;
  const archivos = {};
  for await (const entrada of raiz.values()) {
    if (entrada.kind === "file" && patrones.favoritos?.test(entrada.name)) {
      const archivo = await entrada.getFile();
      if (fechaAfiches(new Date(archivo.lastModified)) === fecha) {
        seleccionar("favoritos", archivo);
      }
    }
    if (entrada.kind === "directory" && entrada.name.startsWith(fecha + " ")) {
      if (carpeta) throw new Error("Hay dos carpetas para el " + fecha);
      carpeta = entrada;
    }
  }
  function seleccionar(clave, archivo) {
    const previo = archivos[clave];
    if (archivo.size && (!previo || archivo.lastModified > previo.lastModified ||
        (archivo.lastModified === previo.lastModified && archivo.name > previo.name))) {
      archivos[clave] = archivo;
    }
  }
  if (!carpeta) return archivos;
  for await (const entrada of carpeta.values()) {
    if (entrada.kind !== "file") continue;
    for (const [clave, patron] of Object.entries(patrones)) {
      if (!patron.test(entrada.name)) continue;
      seleccionar(clave, await entrada.getFile());
    }
  }
  return archivos;
}

const patronesAfiches = {
  los_tres: /^LOS_TRES_\d{2}_\d{2}_\d{2}\.png$/i,
  favoritos: /^FAVORITOS(?:[ _-].*)?\.(png|jpe?g)$/i,
  mandrakazo: /^MANDRAKAZO_\d{2}\.png$/i
};

function afichesDelDia(fecha, versiones) {
  const tarjetas = [];
  for (const tipo of [...Object.keys(patronesAfiches), "efemerides_1", "efemerides_2", "efemerides_3", "numerazo"]) {
    const manual = "diario_manual_" + tipo + ".jpg";
    const corregido = versiones[manual]?.startsWith(fecha + "_");
    const nombre = corregido ? manual : "diario_" + tipo + ".jpg";
    if (versiones[nombre]?.startsWith(fecha + "_")) {
      tarjetas.push({tipo, nombre, corregido, oculto: corregido && versiones[nombre] === fecha + "_oculto"});
    }
  }
  return tarjetas;
}

function archivosAfiches(fecha, versiones) {
  return afichesDelDia(fecha, versiones).filter(t => !t.oculto).map(t => t.nombre);
}

// Solo se guarda el permiso de lectura en este navegador.
function carpetaAfiches(valor) {
  return new Promise((resolve, reject) => {
    const solicitud = indexedDB.open("afiches", 1);
    solicitud.onupgradeneeded = () => solicitud.result.createObjectStore("config");
    solicitud.onerror = () => reject(solicitud.error);
    solicitud.onsuccess = () => {
      const db = solicitud.result;
      const tx = db.transaction("config", valor === undefined ? "readonly" : "readwrite");
      const tabla = tx.objectStore("config");
      const op = valor === undefined ? tabla.get("raiz") : tabla.put(valor, "raiz");
      tx.oncomplete = () => resolve(op.result);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}

async function iniciarAfiches(subir) {
  const boton = document.getElementById("conectar-afiches");
  const detener = document.getElementById("detener-afiches");
  const extra = document.getElementById("incluir-mandrakazo");
  const estado = document.getElementById("estado-afiches");
  const informar = (texto, error = false) => {
    estado.className = error ? "estado err" : "estado ok";
    estado.textContent = texto;
  };
  if (!window.showDirectoryPicker) {
    boton.disabled = true;
    informar("Para vincular OneDrive usá Chrome o Edge en la PC con HTTPS.", true);
    return;
  }
  let raiz;
  async function revisar() {
    if (!raiz || boton.disabled) return;
    boton.disabled = detener.disabled = extra.disabled = true;
    try {
      if (await raiz.queryPermission() !== "granted") {
        informar("Volvé a autorizar la lectura de la carpeta.", true);
        return;
      }
      const fecha = fechaAfiches();
      const patrones = { ...patronesAfiches };
      if (!extra.checked) delete patrones.mandrakazo;
      const archivos = await buscarAfiches(raiz, fecha, patrones);
      const mensajes = [];
      let error = false;
      for (const tipo of Object.keys(patrones)) {
        const archivo = archivos[tipo];
        if (!archivo) {
          mensajes.push("Esperando " + tipo.toUpperCase());
          continue;
        }
        try {
          const destino = "diario_" + tipo + ".jpg";
          const version = [fecha, archivo.lastModified, archivo.size, archivo.name].join("_");
          if (localStorage.getItem(destino) !== version) {
            await subir(archivo, destino, version);
            localStorage.setItem(destino, version);
          }
          mensajes.push(archivo.name + " cargado");
        } catch (e) {
          mensajes.push(tipo + " — " + e.message);
          error = true;
        }
      }
      informar(fecha + " · " + mensajes.join(" · "), error);
    } catch (e) {
      informar(e.message, true);
    } finally {
      boton.disabled = detener.disabled = extra.disabled = false;
    }
  }
  boton.disabled = true;
  try {
    raiz = await carpetaAfiches();
    extra.checked = localStorage.getItem("incluirMandrakazo") === "1";
  } catch (e) {
    informar(e.message, true);
  }
  boton.disabled = false;
  function actualizar() {
    detener.hidden = !raiz;
    boton.textContent = raiz ? "AUTORIZAR Y REVISAR AHORA" : "VINCULAR CARPETA";
    revisar();
  }
  boton.onclick = async () => {
    try {
      if (raiz) {
        await raiz.requestPermission();
      } else {
        const carpeta = await window.showDirectoryPicker({ mode: "read" });
        await carpetaAfiches(carpeta);
        raiz = carpeta;
      }
      actualizar();
    } catch (e) {
      if (e.name !== "AbortError") informar(e.message, true);
    }
  };
  detener.onclick = async () => {
    raiz = null;
    actualizar();
    informar("Carga detenida. Los afiches ya publicados vencen a medianoche.");
    try { await carpetaAfiches(null); } catch (e) { informar(e.message, true); }
  };
  extra.onchange = () => {
    localStorage.setItem("incluirMandrakazo", extra.checked ? "1" : "0");
    revisar();
  };
  actualizar();
  setInterval(revisar, 300000);
}

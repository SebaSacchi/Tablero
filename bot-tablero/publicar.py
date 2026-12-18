import hashlib
import io
import json
import logging
from logging.handlers import RotatingFileHandler
import os
import re
import time
from datetime import datetime, timezone, timedelta
from getpass import getpass
from pathlib import Path
from urllib.request import Request, urlopen
from PIL import Image, ImageOps
from calendario import aprobados, preparar, carpeta_vigente, registro

URL = "https://ldjwkwfkiqqfypftdeqa.supabase.co"
KEY = "sb_publishable_birytOVhIQ0AoBY6f0yT-g_HpV01OhE"
ARG = timezone(timedelta(hours=-3))
PATRONES = {"los_tres": r"LOS_TRES_\d\d_\d\d_\d\d\.png",
            "mandrakazo": r"MANDRAKAZO_\d\d\.png"}


def hoy():
    return datetime.now(ARG).strftime("%d-%m-%Y")


def post(ruta, datos, token=None, **headers):
    headers["apikey"] = KEY
    if token:
        headers["Authorization"] = "Bearer " + token
    if not isinstance(datos, bytes):
        headers["Content-Type"] = "application/json"
        datos = json.dumps(datos).encode()
    req = Request(URL + ruta, data=datos, headers=headers)
    with urlopen(req, timeout=25) as respuesta:
        return respuesta.read()


def publicar(archivo, tipo, fecha, sesion, enviados):
    raw = archivo.read_bytes()
    version = fecha + "_" + hashlib.sha256(raw).hexdigest()
    if enviados.get(tipo) == version:
        return
    with Image.open(io.BytesIO(raw)) as imagen:
        imagen.thumbnail((1280, 1280))
        salida = io.BytesIO()
        imagen.convert("RGB").save(salida, "JPEG", quality=85)
    if fecha != hoy():
        return
    if time.time() >= sesion["vence"]:
        renovar(sesion, "refresh_token", {"refresh_token": sesion["refresh_token"]})
    nombre = "diario_" + tipo + ".jpg"
    token = sesion["access_token"]
    post("/storage/v1/object/media/" + nombre, salida.getvalue(), token,
         **{"Content-Type": "image/jpeg", "x-upsert": "true"})
    post("/rest/v1/config_tablero?on_conflict=clave",
         [{"clave": "media_version_" + nombre, "valor": version,
           "actualizado_en": datetime.now(ARG).isoformat()}], token,
         Prefer="resolution=merge-duplicates,return=minimal")
    enviados[tipo] = version
    print("Publicado:", archivo.name, flush=True)


def jpg_aprobado(archivo):
    with Image.open(archivo, formats=["JPEG"]) as original:
        imagen = ImageOps.exif_transpose(original).convert("RGB")
        imagen.thumbnail((1280, 1280))
        # Rechaza también impresiones en escala de grises guardadas como RGB.
        if imagen.convert("HSV").getchannel("S").getextrema()[1] < 20:
            raise ValueError("imagen sin color")
        salida = io.BytesIO()
        imagen.save(salida, "JPEG", quality=90)
        return salida.getvalue()


def configurar_registro(directorio):
    directorio.mkdir(parents=True, exist_ok=True)
    destino = directorio / "afiches.log"
    salida = RotatingFileHandler(destino, maxBytes=1000000, backupCount=3, encoding="utf-8")
    salida.setFormatter(logging.Formatter("%(asctime)s %(message)s"))
    recientes = {}

    def filtrar(evento):
        mensaje = evento.getMessage()
        if evento.created - recientes.get(mensaje, 0) < 3600:
            return False
        if len(recientes) >= 500:
            recientes.clear()
        recientes[mensaje] = evento.created
        return True

    salida.addFilter(filtrar)
    registro.addHandler(salida)
    print("Registro:", destino)
    return salida


def publicar_jpg(carpeta, fecha, sesion, enviados):
    def vigente():
        actual = hoy()
        if actual != fecha:
            registro.warning("Carga cancelada para %s. Hoy en Argentina: %s", carpeta.name, actual)
            return False
        return True

    dia = datetime.strptime(fecha, "%d-%m-%Y").date()
    if not vigente() or not carpeta_vigente(carpeta, dia):
        return
    grupos = aprobados(carpeta, dia)
    versiones = {}
    datos = {}
    vistos = set()
    for archivos, tipos in zip(grupos, (("efemerides_1", "efemerides_2", "efemerides_3"), ("numerazo",))):
        pendientes = iter(tipos)
        for archivo in archivos:
            try:
                contenido = jpg_aprobado(archivo)
            except (OSError, ValueError) as error:
                registro.warning("Omitido %s. %s", archivo.name, error)
                continue
            huella = hashlib.sha256(contenido).hexdigest()
            if huella in vistos:
                continue
            tipo = next(pendientes, None)
            if not tipo:
                break
            vistos.add(huella)
            nombre = "diario_" + tipo + ".jpg"
            versiones[nombre] = fecha + "_" + huella
            datos[nombre] = contenido
        for tipo in tipos:
            versiones.setdefault("diario_" + tipo + ".jpg", "")
    previas = enviados.get("aprobados")
    if versiones == previas or not vigente():
        return
    if time.time() >= sesion["vence"]:
        renovar(sesion, "refresh_token", {"refresh_token": sesion["refresh_token"]})
    token = sesion["access_token"]
    enviados.pop("aprobados", None)
    for nombre, contenido in datos.items():
        if previas and previas.get(nombre) == versiones[nombre]:
            continue
        if not vigente():
            return
        post("/storage/v1/object/media/" + nombre, contenido, token,
             **{"Content-Type": "image/jpeg", "x-upsert": "true"})
    if not vigente():
        return
    # Las cuatro versiones se confirman juntas. Un reintento reutiliza las mismas claves.
    filas = [{"clave": "media_version_" + nombre, "valor": version,
              "actualizado_en": datetime.now(ARG).isoformat()} for nombre, version in versiones.items()]
    post("/rest/v1/config_tablero?on_conflict=clave", filas, token,
         Prefer="resolution=merge-duplicates,return=minimal")
    enviados["aprobados"] = versiones
    print(fecha, "JPG publicados:", len(datos), flush=True)


def renovar(sesion, modo, datos):
    respuesta = post("/auth/v1/token?grant_type=" + modo, datos)
    sesion.update(json.loads(respuesta))
    sesion["vence"] = time.time() + sesion["expires_in"] - 120


def revisar(raiz, sesion, enviados):
    fecha = hoy()
    carpetas = [p for p in raiz.glob(fecha + " *") if p.is_dir()]
    if not carpetas:
        return
    if len(carpetas) > 1:
        raise ValueError("Hay dos carpetas para " + fecha)
    archivos = list(carpetas[0].iterdir())
    for tipo, patron in PATRONES.items():
        try:
            candidatos = [p for p in archivos if re.fullmatch(patron, p.name, re.I) and p.is_file()]
            if candidatos:
                ultimo = max(candidatos, key=lambda p: (p.stat().st_mtime_ns, p.name))
                publicar(ultimo, tipo, fecha, sesion, enviados)
        except Exception as error:
            print(tipo, error, "- Reintento en 30 segundos", flush=True)
    publicar_jpg(carpetas[0], fecha, sesion, enviados)


def main():
    try:
        configurar_registro(Path(os.getenv("LOCALAPPDATA") or Path.home()) / "TableroAgencia")
    except OSError as error:
        print("Registro disponible solo en consola:", error)
    base = Path(os.getenv("OneDriveConsumer") or os.getenv("OneDrive") or Path.home() / "OneDrive")
    raiz = base / "002 SISTEMA" / "Favoritos y Oraculos"
    if not raiz.is_dir():
        raiz = Path(input("Ruta de Favoritos y Oraculos: ").strip().strip('"'))
        if not raiz.is_dir():
            raise SystemExit("Carpeta inexistente")
    print("Carpeta:", raiz)
    sesion, enviados = {}, {}
    preparado = None
    acceso = {"email": input("Correo del administrador del tablero: ").strip(),
              "password": getpass("Clave del tablero: ")}
    print("Activo. Para detener, presiona Ctrl+C.")
    while True:
        dia = datetime.now(ARG).date()
        if preparado != dia:
            try:
                preparar(raiz, dia)
                preparado = dia
            except OSError as error:
                print("Preparación pendiente:", error)
        try:
            if acceso:
                renovar(sesion, "password", acceso)
                acceso.clear()
            revisar(raiz, sesion, enviados)
        except Exception as error:
            print(error, flush=True)
        time.sleep(30)


if __name__ == "__main__":
    main()

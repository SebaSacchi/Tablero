from calendar import monthrange
from datetime import datetime, timedelta
import logging
from pathlib import Path
import re
import unicodedata

DIAS = "LUNES MARTES MIÉRCOLES JUEVES VIERNES SÁBADO DOMINGO".split()
DESTINO = Path("Afiches diarios", "Para tablero")
registro = logging.getLogger("tablero.afiches")


def carpeta_vigente(carpeta, fecha):
    esperada = fecha.strftime("%d-%m-%Y ") + DIAS[fecha.weekday()]
    if normalizar(carpeta.name) != normalizar(esperada):
        registro.warning("Carpeta omitida %s. Fecha o día incorrecto. Hoy en Argentina: %s",
                         carpeta.name, esperada)
        return False
    return True


def preparar(raiz, fecha):
    """Recupera el mes vigente y desde el 25 prepara también el siguiente."""
    if not raiz.is_dir():
        raise FileNotFoundError(raiz)
    inicio = fecha.replace(day=1)
    meses = [inicio]
    if fecha.day >= 25:
        meses.append(inicio + timedelta(days=monthrange(inicio.year, inicio.month)[1]))
    existentes = {}
    for entrada in raiz.iterdir():
        if entrada.is_dir() and re.match(r"\d\d-\d\d-\d{4} ", entrada.name):
            existentes.setdefault(entrada.name[:10], []).append(entrada)
    for mes in meses:
        for n in range(1, monthrange(mes.year, mes.month)[1] + 1):
            dia = mes.replace(day=n)
            clave = dia.strftime("%d-%m-%Y")
            opciones = existentes.get(clave, [])
            if len(opciones) > 1:
                print("Fecha ambigua, se omite", clave)
                continue
            carpeta = opciones[0] if opciones else raiz / (clave + " " + DIAS[dia.weekday()])
            (carpeta / DESTINO).mkdir(parents=True, exist_ok=True)


def normalizar(texto):
    return "".join(c for c in unicodedata.normalize("NFD", texto.upper())
                   if not unicodedata.combining(c))


def aprobados(carpeta, fecha):
    destino = carpeta / DESTINO
    if not carpeta_vigente(carpeta, fecha) or not destino.is_dir():
        return [], []
    prefijo = normalizar(DIAS[fecha.weekday()]) + fecha.strftime("_%d-%m-%Y_")
    efemerides, numerazos = [], []
    for archivo in sorted(destino.iterdir()):
        if archivo.suffix.lower() != ".jpg" or archivo.is_symlink() or not archivo.is_file():
            continue
        nombre = normalizar(archivo.stem)
        marca = re.search(r"(?<!\d)(?:\d{4}-\d{2}-\d{2}|\d{2}-\d{2}-\d{4})(?!\d)", nombre)
        if not marca:
            registro.warning("Omitido %s. Falta fecha en el nombre", archivo.name)
            continue
        texto = marca.group()
        try:
            dia = datetime.strptime(texto, "%Y-%m-%d" if texto[4] == "-" else "%d-%m-%Y").date()
        except ValueError:
            registro.warning("Omitido %s. Fecha inválida: %s", archivo.name, texto)
            continue
        if dia != fecha:
            registro.warning("Omitido %s. Fecha del nombre %s distinta de carpeta %s y hoy en Argentina %s",
                             archivo.name, texto, carpeta.name, fecha.strftime("%d-%m-%Y"))
            continue
        if nombre in {"NUMERAZO_COLOR_" + fecha.isoformat(),
                      prefijo + "NUMERAZO_COLOR"}:
            numerazos.append(archivo)
            continue
        if not nombre.startswith(prefijo):
            registro.warning("Omitido %s. Día incorrecto o formato no admitido", archivo.name)
            continue
        tema = nombre[len(prefijo):]
        if not re.fullmatch(r"[A-Z0-9]+(?:_[A-Z0-9]+)*", tema):
            registro.warning("Omitido %s. Formato no admitido", archivo.name)
            continue
        if re.search(r"NUMERAZO|BORRADOR|PRUEBA|DRAFT|IMPR|BLANCO_Y_NEGRO|GRISES|MONOCROM|PREVIA|PREVIEW|(?:^|_)(BN|B_N|BYN|BW|A4|COPIA)(_|$)", tema):
            registro.warning("Omitido %s. Borrador, impresión o Numerazo sin identificar como COLOR", archivo.name)
            continue
        efemerides.append(archivo)
    return efemerides, numerazos


if __name__ == "__main__":
    import os
    from datetime import datetime, timezone

    base = Path(os.getenv("OneDriveConsumer") or os.getenv("OneDrive") or Path.home() / "OneDrive")
    raiz = base / "002 SISTEMA" / "Favoritos y Oraculos"
    preparar(raiz, datetime.now(timezone(timedelta(hours=-3))).date())

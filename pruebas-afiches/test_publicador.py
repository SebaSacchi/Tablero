import sys
from pathlib import Path
from datetime import date
from tempfile import TemporaryDirectory
from unittest.mock import patch
import unittest
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "bot-tablero"))
import publicar as p
from calendario import preparar, DESTINO


class Prueba(unittest.TestCase):
    def setUp(self):
        temporal = TemporaryDirectory()
        self.addCleanup(temporal.cleanup)
        self.raiz = Path(temporal.name)
        self.dia = self.raiz / "18-12-2026 VIERNES"
        self.a = self.dia / DESTINO
        self.b = self.raiz / "19-12-2026 SÁBADO" / DESTINO
        self.dia.mkdir()
        self.png = self.dia / "LOS_TRES_37_56_68.png"
        Image.new("RGB", (20, 20), "yellow").save(self.png)
        preparar(self.raiz, date(2026, 12, 18))

    def test_calendario(self):
        previo = self.png.read_bytes()
        (self.a / "aprobado.jpg").write_bytes(b"sin cambios")
        preparar(self.raiz, date(2026, 12, 24))
        self.assertFalse(list(self.raiz.glob("*-01-2027 *")))
        for dia in [25, 25, 27]:
            preparar(self.raiz, date(2026, 12, dia))
        self.assertEqual(len(list(self.raiz.glob("*-01-2027 */Afiches diarios/Para tablero"))), 31)
        self.assertEqual(self.png.read_bytes(), previo)
        self.assertEqual((self.a / "aprobado.jpg").read_bytes(), b"sin cambios")
        preparar(self.raiz, date(2028, 1, 25))
        self.assertTrue((self.raiz / "29-02-2028 MARTES" / DESTINO).is_dir())

    def test_fechas_y_registro(self):
        salida = p.configurar_registro(self.raiz)
        self.addCleanup(salida.close)
        self.addCleanup(p.registro.removeHandler, salida)
        carpeta16 = self.raiz / "16-12-2026 MIÉRCOLES"
        numerazo = "NUMERAZO_COLOR_2026-12-16.jpg"
        luis = "SABADO_19-12-2026_LUIS_LANDRISCINA.jpg"
        for archivo in [carpeta16 / DESTINO / numerazo, self.b / numerazo, self.b / luis,
                        self.b / "SABADO_19-12-2026_NUMERAZO_BN_A4.jpg",
                        self.b / "NUMERAZO_COLOR_2026-02-30.jpg",
                        self.b / "VIERNES_18-12-2026_BRAD_PITT.jpg"]:
            Image.new("RGB", (24,24), "blue").save(archivo)
        Image.new("RGB", (24,24), "gray").save(self.b / "NUMERAZO_COLOR_2026-12-19.jpg")
        sesion = {"vence":float("inf"), "access_token":"fake"}
        with patch.object(p, "post") as post, patch.object(p, "hoy", return_value="19-12-2026") as reloj:
            p.publicar_jpg(carpeta16, "19-12-2026", sesion, {})
            p.publicar_jpg(carpeta16, "16-12-2026", sesion, {})
            post.assert_not_called()
            enviados = {}
            p.publicar_jpg(self.b.parent.parent, "19-12-2026", sesion, enviados)
            self.assertEqual(post.call_count, 2)
            self.assertTrue(post.call_args_list[0].args[0].endswith("diario_efemerides_1.jpg"))
            reloj.return_value = "16-12-2026"
            post.reset_mock()
            p.publicar_jpg(carpeta16, "16-12-2026", sesion, enviados)
            self.assertEqual(post.call_count, 2)
            self.assertTrue(post.call_args_list[0].args[0].endswith("diario_numerazo.jpg"))
        log = (self.raiz / "afiches.log").read_text(encoding="utf-8")
        for texto in ["Carpeta omitida", "Carga cancelada", "Fecha inválida", "imagen sin color",
                      "Fecha del nombre 2026-12-16", "Fecha del nombre 18-12-2026", "BN_A4"]:
            self.assertIn(texto, log)

    def test_rotacion(self):
        storage, versiones, enviados = {}, {}, {}
        fecha = "18-12-2026"
        corte = True
        def post(ruta, datos, token, **headers):
            nonlocal corte
            if "storage" in ruta:
                storage[ruta.split("/")[-1]] = datos
            else:
                if corte and len(datos) == 4:
                    corte = False
                    raise ConnectionError("corte simulado")
                versiones.update({r["clave"].removeprefix("media_version_"):r["valor"] for r in datos})
        def activos():
            return {k for k,v in versiones.items() if v.startswith(fecha + "_")}
        def revisar():
            p.revisar(self.raiz, {"vence":float("inf"), "access_token":"fake"}, enviados)
        def jpg(ruta, color):
            Image.new("RGB",(24,24),color).save(ruta)
        nombre = self.a / "VIERNES_18-12-2026_BRAD_PITT.jpg"
        jpg(nombre, "blue")
        jpg(self.a / "VIERNES_18-12-2026_NUMERAZO_COLOR.jpg", "red")
        jpg(self.b / "SABADO_19-12-2026_KARIM_BENZEMA.JPG", "green")
        for archivo in ["VIERNES_18-12-2026_NUMERAZO_BN_A4.jpg", "VIERNES_18-12-2026_BORRADOR.jpg",
                        "SABADO_19-12-2026_ALEXIS.jpg", "copia.jpg"]:
            jpg(self.a / archivo, "orange")
        jpg(self.a.parent / "VIERNES_18-12-2026_OTRO.jpg", "purple")
        jpg(self.a / "VIERNES_18-12-2026_LAURITA_FERNANDEZ.jpg", "gray")
        with patch.object(p, "post", side_effect=post) as mock, patch.object(p, "hoy", side_effect=lambda: fecha):
            with self.assertRaises(ConnectionError):
                revisar()
            self.assertEqual(activos(), {"diario_los_tres.jpg"})
            revisar()
            self.assertEqual(activos(), {"diario_los_tres.jpg","diario_efemerides_1.jpg","diario_numerazo.jpg"})
            self.assertEqual(len(storage),3)
            mock.reset_mock()
            revisar()
            mock.assert_not_called()
            clave = "diario_efemerides_1.jpg"
            original = versiones[clave]
            jpg(nombre, "magenta")
            revisar()
            self.assertNotEqual(versiones[clave], original)
            self.assertEqual(len(storage),3)
            jpg(self.a / "VIERNES_18-12-2026_ARGENTINA_CAMPEON.jpg", "purple")
            jpg(self.a / "VIERNES_18-12-2026_LAURITA_FERNANDEZ.jpg", "cyan")
            revisar()
            self.assertEqual(len(activos()),5)
            fecha = "19-12-2026"
            self.assertFalse(activos())
            revisar()
            self.assertEqual(activos(), {clave})
            self.assertEqual(storage[clave],p.jpg_aprobado(next(self.b.iterdir())))
            next(self.b.iterdir()).unlink()
            revisar()
            self.assertFalse(activos())


if __name__ == "__main__":
    unittest.main()

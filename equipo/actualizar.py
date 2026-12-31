"""Consulta Moodle desde este equipo, cifra los datos y los publica en GitHub.

La primera vez pide los datos de conexión y los guarda en el Administrador de
credenciales de Windows; no quedan en ningún archivo. Con --cambiar los vuelve a pedir.
"""
import base64
import getpass
import json
import os
import ssl
import subprocess
import sys
from datetime import datetime
from pathlib import Path

import keyring
import pymysql
from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.hashes import SHA256
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

RAIZ = Path(__file__).resolve().parent.parent
DATOS = RAIZ / "public" / "datos.json"
SERVICIO = "tablero-moodle"
CAMPOS = {
    "servidor": "Servidor MySQL",
    "base": "Base de datos",
    "usuario": "Usuario",
    "contrasena": "Contraseña (no se ve al escribir)",
    "clave": "Clave del tablero (no se ve al escribir)",
}


class Fallo(Exception):
    """Error que se le puede explicar al usuario."""


def credenciales(cambiar):
    datos = {campo: keyring.get_password(SERVICIO, campo) for campo in CAMPOS}
    if all(datos.values()) and not cambiar:
        return datos, False
    if not sys.stdin.isatty():
        raise Fallo("Faltan los datos de conexión. Abre actualizar.bat con doble clic y escríbelos.")
    for campo, etiqueta in CAMPOS.items():
        leer = getpass.getpass if campo in ("contrasena", "clave") else input
        while not (valor := leer(f"{etiqueta}: ").strip()):
            pass
        datos[campo] = valor
    return datos, True


def consultar(c):
    # Cifra siempre; no valida el certificado porque MySQL suele usar uno propio.
    contexto = ssl.create_default_context()
    contexto.check_hostname = False
    contexto.verify_mode = ssl.CERT_NONE
    servidor, _, puerto = c["servidor"].partition(":")
    sql = (RAIZ / "scripts" / "consulta.sql").read_text(encoding="utf-8")
    try:
        conexion = pymysql.connect(
            host=servidor, port=int(puerto or 3306), user=c["usuario"], password=c["contrasena"],
            database=c["base"], charset="utf8mb4", ssl=contexto, connect_timeout=20, read_timeout=120,
            cursorclass=pymysql.cursors.DictCursor,
        )
        with conexion, conexion.cursor() as cursor:
            cursor.execute(sql)
            return cursor.fetchall()
    except pymysql.MySQLError as e:
        raise Fallo(f"No se pudo consultar Moodle: {e}") from e


def agrupar(filas):
    """Igual que agrupar() en src/models/importacion.js."""
    if not filas:
        raise Fallo("La consulta no devolvió filas. No se publicó nada.")
    personas, tests, registros, corte = {}, {}, [], ""
    for f in filas:
        nombre, cedula, test = (str(f[c] or "").strip() for c in ("Nombre_Completo", "Cedula", "nombre_del_test"))
        if not nombre or not test or f["nota_obtenida"] is None:
            raise Fallo("Hay una fila sin nombre, test o nota. No se publicó nada.")
        nota = float(f["nota_obtenida"])
        d, m, a = f["fecha_realizacion"].split("/")
        fecha = f"{a}-{m}-{d}"
        corte = max(corte, fecha)
        p, _ = personas.setdefault(nombre, (len(personas), [nombre, cedula]))
        registros.append([p, tests.setdefault(test, len(tests)), int(nota) if nota.is_integer() else nota, fecha])
    return corte, {"personas": [v for _, v in personas.values()], "tests": list(tests), "filas": registros}


def resumir(detalle):
    def totales(filas):
        return {"registros": len(filas), "personas": len({f[0] for f in filas}), "sumaNotas": round(sum(f[2] for f in filas), 2)}

    por_test = [[] for _ in detalle["tests"]]
    for fila in detalle["filas"]:
        por_test[fila[1]].append(fila)
    return {
        **totales(detalle["filas"]),
        "tests": [{"nombre": n, **totales(f)} for n, f in zip(detalle["tests"], por_test)],
    }


def derivar(clave, sal, iteraciones):
    return AESGCM(PBKDF2HMAC(SHA256(), 32, sal, iteraciones).derive(clave.encode()))


def cifrar(detalle, clave, iteraciones=600_000):
    sal, iv = os.urandom(16), os.urandom(12)
    plano = json.dumps(detalle, ensure_ascii=False, separators=(",", ":")).encode()
    b64 = lambda b: base64.b64encode(b).decode()
    return {"iteraciones": iteraciones, "sal": b64(sal), "iv": b64(iv), "datos": b64(derivar(clave, sal, iteraciones).encrypt(iv, plano, None))}


def descifrar(c, clave):
    sal, iv, datos = (base64.b64decode(c[k]) for k in ("sal", "iv", "datos"))
    try:
        return json.loads(derivar(clave, sal, c["iteraciones"]).decrypt(iv, datos, None))
    except InvalidTag:
        raise Fallo("La clave no es la que usa el tablero. Ejecuta: actualizar.bat --cambiar") from None


def git(*orden):
    r = subprocess.run(["git", *orden], cwd=RAIZ, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        raise Fallo(f"Falló git {orden[0]}: {r.stderr.strip() or r.stdout.strip()}")
    return r.stdout.strip()


def comparable(detalle):
    """Contenido sin depender del orden en que Moodle devuelve las filas."""
    return sorted((*detalle["personas"][p], detalle["tests"][t], *resto) for p, t, *resto in detalle["filas"])


def main():
    c, nuevas = credenciales("--cambiar" in sys.argv)
    version = git("rev-parse", "HEAD")
    git("pull", "--ff-only", "--quiet")
    if git("diff", "--name-only", version, "HEAD", "--", "equipo/actualizar.py"):
        # Llegó una versión nueva de este programa: sigue con ella.
        sys.exit(subprocess.run([sys.executable, *sys.argv]).returncode)
    publicado = json.loads(DATOS.read_text(encoding="utf-8"))
    anterior = descifrar(publicado["detalle"], c["clave"])
    corte, detalle = agrupar(consultar(c))
    if nuevas:
        for campo, valor in c.items():
            keyring.set_password(SERVICIO, campo, valor)

    if corte != publicado["corte"] or comparable(detalle) != comparable(anterior):
        resumen = resumir(detalle)
        DATOS.write_text(json.dumps({"corte": corte, "resumen": resumen, "detalle": cifrar(detalle, c["clave"])}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        git("commit", "--quiet", "-m", f"Datos de Moodle al {corte}", "--", "public/datos.json")
        mensaje = f"Publicado: {resumen['registros']} registros, {resumen['personas']} personas y {len(resumen['tests'])} tests, hasta {corte}."
    else:
        mensaje = "Moodle no tiene resultados nuevos."
    git("push", "--quiet")  # también sube un envío anterior que haya quedado pendiente
    return mensaje


if __name__ == "__main__":
    try:
        mensaje, codigo = main(), 0
    except Fallo as e:
        mensaje, codigo = str(e), 1
    except Exception as e:  # la tarea programada no tiene pantalla: todo debe quedar en el registro
        mensaje, codigo = f"Error inesperado: {type(e).__name__}: {e}", 1
    print(mensaje)
    with open(RAIZ / "equipo" / "actualizar.log", "a", encoding="utf-8") as registro:
        registro.write(f"{datetime.now():%Y-%m-%d %H:%M} {mensaje}\n")
    sys.exit(codigo)

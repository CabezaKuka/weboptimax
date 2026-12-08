#!/usr/bin/env python3
"""Convierte las miniaturas de SignForge (repo CabezaKuka/imagenes, carpeta signforge/) a webp
y arma las dos galerías de signforge/index.html (entre los marcadores GALERIA-SF).

Uso:  python _herramientas/armar_miniaturas_signforge.py RUTA/imagenes/signforge
"""
import html, re, sys
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
PAG = RAIZ / "signforge" / "index.html"
IMG = RAIZ / "signforge" / "img"

PLANTILLAS = {  # número -> (nombre visible)
 1:"Rectangular con perforaciones",2:"Cafetería",3:"Familiar con marco clásico",4:"Numeración con nombre",5:"Monograma",
 6:"Marcador de jardín",7:"Taller mecánico",8:"Estancia",9:"Rancho",10:"Apellido en óvalo",11:"Número vertical",
 12:"Bienvenida",13:"Bodega",14:"Panadería",15:"Parrilla",16:"Marcador de huerta",17:"Nombre con subrayado",
 18:"Club de golf",19:"Placa conmemorativa",20:"Mascota",21:"Nombre con barra",22:"Número en rombo",
 23:"Horario comercial",24:"Abierto",25:"Almacén",26:"Cervecería",27:"Dirección a la derecha",
 28:"Dirección a la izquierda",29:"Estacionamiento",30:"Información",31:"Finca",32:"Sendero",
 33:"Plantas aromáticas",34:"Club de ciclismo",35:"Banderín deportivo",36:"Bienvenida de evento",
 37:"Mesa de evento",38:"Número horizontal",39:"Placa de buzón",40:"Barbería",41:"Librería colgante",
 42:"Entrada de estancia",43:"Puesto de miel",44:"Garaje vintage",45:"Identificación de depósito",
 46:"Directorio de destinos",47:"Placa de puerta",48:"Nombre de mesa principal",49:"Placa de aniversario"}

CATS = [  # (carpeta, texto del botón)
 ("Baños y accesibilidad","Baños y accesibilidad"),("Comercio y servicios","Comercio y servicios"),
 ("Dirección y seguridad","Dirección y seguridad"),("Transporte y prohibiciones","Transporte y prohibiciones"),
 ("Decoración","Decoración")]
PICTOS = {
 1:"Hombre",2:"Mujer",3:"Baño",4:"Accesible",5:"Cambiador",6:"Salida",7:"Flecha",8:"Flecha a 45°",9:"Flecha curva",
 10:"Extintor",11:"Primeros auxilios",12:"Punto de reunión",13:"Riesgo eléctrico",14:"Atención",15:"Fuego",
 16:"Cámara",17:"Frío",18:"Café",19:"Restaurante",20:"Bar",21:"Cerveza",22:"Parrilla",23:"WiFi",24:"Tarjeta",
 25:"Información",26:"Residuos",27:"Regalo",28:"Bolsa",29:"Etiqueta",30:"Sobre",31:"Poste de barbería",32:"Libro",
 33:"Estacionamiento",34:"Auto",35:"Bicicleta",36:"Escalera",37:"Escalera mecánica",38:"Colectivo",
 39:"Combustible",40:"Ascensor",41:"No estacionar",42:"No fumar",43:"No pasar",44:"No mascotas",45:"Mascotas",
 46:"Parque",47:"Golfista",48:"Estrella",49:"Caballo",50:"Panal"}

def num(p): return int(re.match(r"(\d+)_", p.name).group(1))

def webp(src, dst, ancho):
    im = Image.open(src).convert("RGBA")
    h = round(im.height * ancho / im.width)
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.resize((ancho, h), Image.LANCZOS).save(dst, "WEBP", quality=82, method=6)
    return ancho, h

def main(origen):
    o = Path(origen)
    # ---- plantillas: miniatura 360 + grande 1000
    figs = []
    for p in sorted((o / "miniaturas_signforge").glob("*.png"), key=num):
        n = num(p); nombre = PLANTILLAS[n]; base = p.stem
        w, h = webp(p, IMG / "plantillas" / "m" / f"{base}.webp", 360)
        webp(p, IMG / "plantillas" / "g" / f"{base}.webp", 1000)
        figs.append(f'<button type="button" class="sf-plan" data-g="img/plantillas/g/{base}.webp" data-t="{html.escape(nombre)}">'
                    f'<img src="img/plantillas/m/{base}.webp" width="{w}" height="{h}" loading="lazy" '
                    f'alt="Cartel de ejemplo: {html.escape(nombre.lower())}"><span>{html.escape(nombre)}</span></button>')
    # ---- pictogramas: 192 px
    botones, items = [], []
    for i, (carp, texto) in enumerate(CATS):
        clave = f"c{i+1}"
        for p in sorted((o / "miniaturas_pictogramas" / carp).glob("*.png"), key=num):
            nombre = PICTOS[num(p)]
            webp(p, IMG / "pictos" / f"{p.stem}.webp", 192)
            items.append(f'<li data-c="{clave}"><img src="img/pictos/{p.stem}.webp" width="192" height="192" loading="lazy" '
                         f'alt="Pictograma: {html.escape(nombre.lower())}" title="{html.escape(nombre)}"><span>{html.escape(nombre)}</span></li>')
        botones.append(f'<button type="button" data-c="{clave}">{html.escape(texto)}</button>')
    bloque = f'''<!--GALERIA-SF-->
  <section class="seccion" id="plantillas">
    <div class="envoltura">
      <div class="intro">
        <h2>Diseños de muestra para empezar</h2>
        <p>Carteles de casa, de comercio, de campo y de eventos. Elegí uno, cambiá el texto y las medidas, y exportalo al archivo de corte. Tocá una miniatura para verla más grande.</p>
      </div>
      <div class="sf-planes">
        {chr(10).join("        " + f for f in figs).strip()}
      </div>
    </div>
  </section>

  <section class="seccion" id="pictogramas">
    <div class="envoltura">
      <div class="intro">
        <h2>Pictogramas vectoriales</h2>
        <p>Señalética lista para insertar en tus carteles, organizada por categoría.</p>
      </div>
      <div class="sf-cats" role="group" aria-label="Categorías de pictogramas">
        <button type="button" data-c="todos" aria-pressed="true">Todos</button>
        {chr(10).join("        " + b for b in botones).strip()}
      </div>
      <ul class="sf-pictos">
        {chr(10).join("        " + it for it in items).strip()}
      </ul>
    </div>
  </section>

  <dialog id="sf-visor" class="sf-visor" aria-label="Vista ampliada del diseño">
    <form method="dialog"><button class="sf-cerrar" aria-label="Cerrar">×</button></form>
    <img alt="" width="1000" height="667"><p></p>
  </dialog>
  <!--/GALERIA-SF-->'''
    t = PAG.read_text(encoding="utf-8")
    if "<!--GALERIA-SF-->" in t:
        t = re.sub(r"<!--GALERIA-SF-->.*?<!--/GALERIA-SF-->", lambda m: bloque, t, flags=re.S)
    else:
        marca = '  <section class="seccion" id="revision">'
        assert t.count(marca) == 1
        t = t.replace(marca, bloque + "\n\n" + marca)
    PAG.write_text(t, encoding="utf-8")
    print(len(figs), "plantillas,", len(items), "pictogramas")

if __name__ == "__main__":
    main(sys.argv[1])

# Selector de idioma (ES / PT / EN) de index.html, pt/index.html y en/index.html.
# armar_pt.py y armar_en.py reemplazan con esto el selector de index.html.
import re

_SVG = '<svg class="bandera" viewBox="0 0 30 20" aria-hidden="true">{}</svg>'
BANDERAS = {
    "es": _SVG.format('<rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/>'),
    "pt": _SVG.format('<rect width="30" height="20" fill="#009c3b"/><path d="M15 2.6 27.4 10 15 17.4 2.6 10z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.1" fill="#002776"/>'),
    "en": _SVG.format('<rect width="30" height="20" fill="#fff"/><path d="M0 1.5h30M0 4.6h30M0 7.7h30M0 10.8h30M0 13.9h30M0 17h30M0 19.6h30" stroke="#b22234" stroke-width="1.5"/><rect width="13" height="11.5" fill="#3c3b6e"/>'),
}
IDIOMAS = [("es", "es", "ES", "Español"), ("pt", "pt-BR", "PT", "Português"), ("en", "en", "EN", "English")]
ROTULO = {"es": "Idioma", "pt": "Idioma", "en": "Language"}


def selector(actual, largo):
    """largo=False: la barra (ES · PT · EN); largo=True: el pie (nombres completos)."""
    sube = "" if actual == "es" else "../"
    partes = []
    for cod, lang, corto, nombre in IDIOMAS:
        dentro = BANDERAS[cod] + (nombre if largo else corto)
        if cod == actual:
            partes.append(f'<span class="idioma actual" title="{nombre}">{dentro}</span>')
        else:
            ruta = sube + ("" if cod == "es" else cod + "/") + "index.html"
            partes.append(f'<a class="idioma js-idioma" href="{ruta}" hreflang="{lang}" lang="{lang}" data-idioma="{cod}" title="{nombre}">{dentro}</a>')
    return f'<span class="idiomas" role="group" aria-label="{ROTULO[actual]}">' + "".join(partes) + "</span>"


def poner(s, actual):
    """Reemplaza los dos selectores de la página (barra y pie, en ese orden)."""
    largos = iter((False, True))
    s, n = re.subn(r'<span class="idiomas".*?</span>(?=\n)', lambda m: selector(actual, next(largos)), s)
    if n != 2:
        raise SystemExit(f"ERROR: selectores de idioma encontrados: {n}")
    return s

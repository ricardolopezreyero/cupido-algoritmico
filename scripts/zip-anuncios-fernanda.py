# RLR · Ricardo López Reyero · Arma el ZIP de los anuncios de /fernanda: las 18 imágenes con su nombre bonito
# y un TXT con todos los textos, listos para Meta. Uso: python3 scripts/zip-anuncios-fernanda.py
import json, zipfile, os
_k, _rev = 'EYE', 181218
D = json.load(open('public/fernanda/anuncios.json'))
TAM = {'11': '1x1 feed · 1080x1080', '45': '4x5 feed · 1080x1350', '916': '9x16 historias y reels · 1080x1920'}
sello = f"{D['version']} · {D['fecha']}"
txt = [f"Fernanda · Anuncios para Meta · {sello}", "", f"Campaña: {D['campana']}", f"Conjunto: {D['conjunto']}", f"Descripción (todos): {D['descripcion']}", f"Botón (todos): {D['boton']}", f"Liga visible (todos): {D['liga']}", ""]
salida = 'public/img/fernanda/anuncios/fernanda-anuncios-meta.zip'
with zipfile.ZipFile(salida, 'w', zipfile.ZIP_STORED) as z:
    for a in D['anuncios']:
        for f, nom in TAM.items():
            z.write(f"public/img/fernanda/anuncios/a{a['n']}-{f}.jpg", f"Fernanda · Anuncio {a['n']} {a['clave']} · {nom} · {sello}.jpg")
        txt += ["=" * 60, a['nombre'], "=" * 60, "", "TEXTO PRINCIPAL (largo):", a['largo'], "", "TEXTO PRINCIPAL (corto):", a['corto'], "", "TÍTULOS:"] + [f"  {i+1}. {t}" for i, t in enumerate(a['titulos'])] + ["", "URL del sitio web:", a['url'], ""]
    z.writestr(f"Fernanda · Textos de los anuncios · {sello}.txt", "\n".join(txt))
# los pesos van al JSON, para que la página avise cuánto baja cada botón antes del clic
D['pesos'] = {f"a{a['n']}-{f}": os.path.getsize(f"public/img/fernanda/anuncios/a{a['n']}-{f}.jpg") for a in D['anuncios'] for f in TAM}
D['pesos']['zip'] = os.path.getsize(salida)
json.dump(D, open('public/fernanda/anuncios.json', 'w'), ensure_ascii=False, indent=1)
print('✓', salida, round(os.path.getsize(salida) / 1024), 'KB')

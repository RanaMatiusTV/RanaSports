#!/usr/bin/env python3
"""Keep social preview routes in sync with new football clubs, tournaments and youth teams."""
import html,json,re
from pathlib import Path
S=Path('assets/share-sections-20261223.js')
M=Path('assets/football-directory.json')
if not S.exists() or not M.exists():raise SystemExit(0)
text=S.read_text(encoding='utf-8')
match=re.search(r'const routes=(\{[^\n]*\}), f1=',text)
if not match:raise SystemExit('Missing share route map')
routes=json.loads(match[1]);directory=json.loads(M.read_text(encoding='utf-8'))
groups=[('clubs','club:', 'clubes','club'),('tournaments','torneo:', 'torneos','torneo'),('youth','seleccion-', 'seleccion','seleccion')]
changed=[]
for group,prefix,image,folder in groups:
    for slug,label in directory.get(group,[]):
        if not re.fullmatch(r'[a-z0-9-]+',slug):continue
        k=prefix+slug
        if k in routes:continue
        label=('Selección Argentina '+label) if group=='youth' else label
        path='/seccion/'+(folder+'/'+slug if group!='youth' else k)+'/'
        url='https://ranasports.com.ar'+path;img='https://ranasports.com.ar/assets/share-cards/'+image+'.jpg'
        title=label+' | RanaSports';desc=f'Toda la actualidad de {label}: noticias y novedades en RanaSports.'
        target='/#'+k;e=lambda x:html.escape(x,quote=True)
        routes[k]={'path':path,'target':target,'title':title,'desc':desc,'image':img}
        markup=f'''<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)}</title><meta name="description" content="{e(desc)}"><meta name="robots" content="noindex,follow"><link rel="canonical" href="{url}"><meta property="og:type" content="website"><meta property="og:site_name" content="RanaSports"><meta property="og:locale" content="es_AR"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{img}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title)}"><meta name="twitter:description" content="{e(desc)}"><meta name="twitter:image" content="{img}"></head><body><main><h1>{e(label)}</h1><p>{e(desc)}</p><a href="{e(target)}">Abrir en RanaSports</a></main><script>location.replace({json.dumps(target)});</script></body></html>'''
        file=Path(path.lstrip('/'))/'index.html';file.parent.mkdir(parents=True,exist_ok=True);file.write_text(markup,encoding='utf-8');changed.append(str(file))
if changed:
    S.write_text(text[:match.start(1)]+json.dumps(routes,ensure_ascii=False,separators=(',',':'))+text[match.end(1):],encoding='utf-8')
print(f'{len(changed)} nuevas secciones compartibles.')

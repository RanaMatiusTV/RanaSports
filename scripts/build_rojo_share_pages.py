#!/usr/bin/env python3
"""Build real social metadata for each public RanaRojo article and readable legacy aliases."""
import base64,csv,datetime as dt,html,json,re,sys
from pathlib import Path
from urllib.parse import quote
from build_f1_share_pages import norm,token,format_date,valid_url,refresh_archive_index
BASE='https://rojo.ranasports.com.ar'
MARKER='<!-- RanaRojo social preview v1; generated from published news -->'
REVOKED={'WyJpbmRlcGVuZGllbnRlIiwxNzkwMzY0OTAwMDAwLCJEVVJPIEdPTFBFIFBBUkEgSU5ERVBFTkRJRU5URTogRkVSUk8gTEUgR0FOw5MgRU4gVklMTEEgRE9Nw41OSUNPIFBPUiBFTCBDTEFVU1VSQSBGRU1FTklOTyJd'}
STOP={'a','al','de','del','el','en','es','la','las','los','por','un','una','y'}
def read_map(p):
    s=p.read_text(encoding='utf-8').strip()
    if '||{},' in s:s=s.split('||{},',1)[1]
    return json.loads(s[s.index('{'):s.rindex('}')+1])
def fnv(t):
    h=0xcbf29ce484222325
    for c in t:h=((h^ord(c))*0x100000001b3)&((1<<64)-1)
    return format(h,'016x')
def compact_alias(identity):
    try:
        category,stamp,title=json.loads(base64.urlsafe_b64decode(identity+'='*(-len(identity)%4)))
        if norm(category)!='independiente':return ''
        when=dt.datetime.fromtimestamp(stamp/1000,dt.timezone(dt.timedelta(hours=-3)))
        slug=re.sub(r'[^a-z0-9]+','-',norm(title)).strip('-')
        readable='-'.join([w for w in slug.split('-') if w and w not in STOP][:4])[:36].rstrip('-') or 'noticia'
        return '/futbol/'+readable+'-s'+when.strftime('%Y%m%d')+'-'+fnv(identity)+'/'
    except (ValueError,TypeError,OverflowError,OSError):return ''
def main():
    source,archive,dest=map(Path,sys.argv[1:4])
    routes=read_map(source);old_path=dest/'assets/rojo-routes.js'
    try: aliases=json.loads(source.with_name('article-route-aliases.json').read_text(encoding='utf-8'))
    except (OSError,ValueError): aliases={}
    if old_path.exists():routes={**read_map(old_path),**routes}
    # Several historical identities can point to the same published article after edits.
    # Keep their compact URLs usable and redirect each alias to the current version.
    route_identities={}
    for identity,path in routes.items():
        if identity not in REVOKED and re.fullmatch(r'/futbol/[a-z0-9-]+/',path):route_identities.setdefault(path,[]).append(identity)
    e=lambda x:html.escape(str(x),quote=True)
    count=0;existing=0;seen=set();articles=0;entries=[]
    with archive.open(encoding='utf-8-sig',newline='') as f:
        for row in csv.DictReader(f):
            get=lambda k:str(row.get(k) or '').strip()
            if norm(get('Publicar'))!='si' or norm(get('Categoría'))!='independiente':continue
            title=get('Título');summary=get('Resumen');when=format_date(get('Fecha'),get('Hora'))
            if not title or not summary or not when or title=='ELECCIONES EN INDEPENDIENTE 2026: INFORME ESPECIAL':continue
            stamp=int(when.timestamp()*1000); identity=token('independiente',stamp,title)
            if identity in REVOKED:continue
            route=routes.get(identity,'')
            alias=compact_alias(identity)
            valid_route=bool(re.fullmatch(r'/futbol/[a-z0-9-]+/',route))
            # Do not cut off a readable URL after 41 characters.
            actual_route=route if valid_route else alias
            if not actual_route:continue
            canonical='https://ranasports.com.ar'+route if valid_route else BASE+actual_route
            entries.append((when,title,canonical))
            legacy=[compact_alias(i) for i in route_identities.get(route,[])] if valid_route else []
            paths=[actual_route,alias,*legacy,*[p for p in aliases.get(route,[]) if re.fullmatch(r'/futbol/[a-z0-9-]+/',p)]]
            paths=[p for p in paths if p]
            # Preserve every previously shared /nota form, including old compact identifiers.
            paths+= [p.replace('/futbol/','/nota/',1) for p in paths]
            articles+=1
            for p in dict.fromkeys(paths):
                if p in seen:continue
                seen.add(p);path=dest/p.strip('/')/'index.html'
                if path.exists() and MARKER not in path.read_text(encoding='utf-8'):
                    existing+=1;continue
                image=valid_url(get('URL imagen')) or BASE+'/assets/share-cards/independiente.jpg'
                desc=' '.join(summary.split())[:180];title_full=title+' | RanaRojo';url=BASE+actual_route
                target='/noticia.html?n='+quote(identity,safe='')+('&p='+quote(actual_route,safe='') if valid_route else '')
                paragraphs=''.join('<p>'+e(x)+'</p>' for x in re.split(r'\r?\n\s*\r?\n',summary) if x.strip())
                content=f'''<!doctype html>{MARKER}<html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title_full)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{e(canonical)}"><meta property="og:type" content="article"><meta property="og:site_name" content="RanaRojo"><meta property="og:locale" content="es_AR"><meta property="og:title" content="{e(title_full)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{e(url)}"><meta property="og:image" content="{e(image)}"><meta property="og:image:alt" content="{e(title)}"><meta property="article:published_time" content="{when.isoformat()}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title_full)}"><meta name="twitter:description" content="{e(desc)}"><meta name="twitter:image" content="{e(image)}"><link rel="icon" href="/assets/icon-192.png"><style>body{{background:#210c14;color:#eee;font:16px/1.6 Arial,sans-serif;margin:0}}main{{max-width:800px;margin:auto;padding:24px}}img{{width:100%;height:auto}}a{{color:#ff6684}}</style></head><body><main><a href="/">RanaRojo</a><article><h1>{e(title)}</h1><time datetime="{when.isoformat()}">{when.strftime('%d/%m/%Y %H:%M')} (ARG)</time><img src="{e(image)}" alt="{e(title)}">{paragraphs}<p><a href="{e(target)}">Abrir noticia completa en RanaRojo</a></p></article></main><script>location.replace({json.dumps(target)});</script></body></html>'''
                if not path.exists() or path.read_text(encoding='utf-8')!=content:
                    path.parent.mkdir(parents=True,exist_ok=True);path.write_text(content,encoding='utf-8');count+=1
    refresh_archive_index(dest,entries)
    print(f'RanaRojo: {articles} artículos / {len(seen)} URLs; {count} actualizadas; {existing} páginas históricas conservadas.')
if __name__=='__main__':main()

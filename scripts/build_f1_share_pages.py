#!/usr/bin/env python3
"""Generate crawler-readable RanaF1 article entry points from the published editorial archive.
The live app still renders the article (including embeds). No feed rows are altered.
"""
import base64, csv, datetime as dt, html, json, re, sys, unicodedata
from pathlib import Path
from urllib.parse import quote, urlparse
BASE='https://f1.ranasports.com.ar'
MARKER='<!-- RanaF1 social preview v1; generated from published news -->'
SERIES={'f1':'F1','formula 1':'F1','formula uno':'F1','f2':'F2','formula 2':'F2','formula dos':'F2','f3':'F3','formula 3':'F3','formula tres':'F3'}
def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFD',str(s or '')) if not '\u0300'<=c<='\u036f').strip().lower()
def token(category,stamp,title):
    return base64.urlsafe_b64encode(json.dumps([category,stamp,title],ensure_ascii=False,separators=(',',':')).encode()).decode().rstrip('=')
def b36(n):
    s='';chars='0123456789abcdefghijklmnopqrstuvwxyz'
    while n:s=chars[n%36]+s;n//=36
    return s or '0'
def valid_url(url):
    try:return url if urlparse(url).scheme in ('http','https') and urlparse(url).netloc else ''
    except ValueError:return ''
def format_date(day,hour):
    for fmt in ('%d/%m/%Y %H:%M:%S','%d/%m/%Y %H:%M','%Y-%m-%d %H:%M:%S','%Y-%m-%d %H:%M'):
        try:return dt.datetime.strptime(day+' '+hour,fmt).replace(tzinfo=dt.timezone(dt.timedelta(hours=-3)))
        except ValueError:pass
    return None
# Keep the existing crawlable thematic archive in sync with the published feed.
# Only canonical article links are listed; generated social/legacy aliases stay intact.
MONTHS_ES=('enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre')
def refresh_archive_index(dest, entries):
    index=dest/'noticias'/'index.html'
    if not index.is_file() or not entries:
        print('::warning::Missing thematic archive index or no published articles; archive unchanged')
        return
    old=index.read_text(encoding='utf-8')
    match=re.search(r'(<main\b[^>]*>.*?)<section\b[^>]*>.*?(</main>)',old,re.S|re.I)
    if not match:
        print('::warning::Unexpected thematic archive markup; archive unchanged')
        return
    grouped={}
    for when,title,url in sorted(entries,key=lambda item:(item[0],item[1]),reverse=True):
        if url not in grouped: grouped[url]=(when,title)
    # Never replace a large historical index with an unexpectedly tiny partial feed.
    old_count=len(set(re.findall(r'<li><time[^>]*>[^<]*</time>\s*<a[^>]*>([^<]*)</a>',match.group(0))))
    if old_count>=100 and len(grouped)<old_count*0.9:
        print(f'::warning::Archive looks partial ({len(grouped)} versus {old_count}); archive unchanged')
        return
    sections=[]
    previous=None
    escape=lambda value:html.escape(str(value),quote=True)
    for url,(when,title) in grouped.items():
        month=(when.year,when.month)
        if month!=previous:
            if previous is not None:sections.append('</ul></section>')
            sections.append(f'<section><h2>{MONTHS_ES[when.month-1]} de {when.year}</h2><ul>')
            previous=month
        sections.append(f'<li><time datetime="{when.date().isoformat()}">{when.strftime("%d/%m/%Y")}</time> <a href="{escape(url)}">{escape(title)}</a></li>')
    if previous is not None:sections.append('</ul></section>')
    new=old[:match.start()]+match.group(1)+''.join(sections)+match.group(2)+old[match.end():]
    if 'google-adsense-account' not in new:
        new=new.replace('</head>','<meta name="google-adsense-account" content="ca-pub-5023403337037198"></head>',1)
    if '/legal/privacidad.html' not in new:
        new=new.replace('</footer>',' · <a href="https://ranasports.com.ar/legal/privacidad.html">Privacidad</a> · <a href="https://ranasports.com.ar/legal/politica-editorial.html">Política editorial</a> · <a href="https://ranasports.com.ar/legal/contacto.html">Contacto</a> · <a href="https://ranasports.com.ar/legal/acerca-de.html">Acerca de</a></footer>',1)
    if new!=old:index.write_text(new,encoding='utf-8')
    print(f'Thematic archive: {len(grouped)} canonical links')
def main():
    source,archive,dest=map(Path,sys.argv[1:4])
    payload=source.read_text(encoding='utf-8').strip()
    routes=json.loads(payload[payload.index('{'):payload.rindex('}')+1])
    try: aliases=json.loads(source.with_name('article-route-aliases.json').read_text(encoding='utf-8'))
    except (OSError,ValueError): aliases={}
    e=lambda x:html.escape(str(x),quote=True)
    count=0;existing=0;seen=set();entries=[]
    with archive.open(encoding='utf-8-sig',newline='') as f:
        for row in csv.DictReader(f):
            get=lambda k:str(row.get(k) or '').strip()
            category=get('Categoría');s=SERIES.get(norm(category))
            if norm(get('Publicar'))!='si' or not s:continue
            title=get('Título');summary=get('Resumen');when=format_date(get('Fecha'),get('Hora'))
            if not title or not summary or not when:continue
            stamp=int(when.timestamp()*1000)
            route=next((routes.get(token(c,stamp,title)) for c in [s.lower(),norm(category),'formula '+s[-1]] if isinstance(routes.get(token(c,stamp,title)),str) and re.fullmatch(r'/[a-z0-9-]+/[a-z0-9-]+/',routes[token(c,stamp,title)])),None)
            main_canonical='https://ranasports.com.ar'+route if route else None
            # Match the route selection used by assets/f1-20261223-fast-home-v1.js.
            if not route or not re.fullmatch(r'/f1/[a-z0-9-]+/',route):
                slug=re.sub(r'[^a-z0-9]+','-',norm(title)).strip('-')[:72]+'-'+b36(stamp)
                route='/f1/'+('' if s=='F1' else s.lower()+'-')+slug+'/'
                canonical=BASE+route
            else:canonical='https://ranasports.com.ar'+route
            if route in seen:continue
            seen.add(route)
            entries.append((when,title,main_canonical or canonical))
            path=dest/route.strip('/')/'index.html'
            if path.is_file() and MARKER not in path.read_text(encoding='utf-8'):
                existing+=1;continue
            url=BASE+route;image=valid_url(get('URL imagen')) or BASE+'/assets/share-cards/todas.jpg'
            desc=' '.join(summary.split())[:180];title_full=title+' | RanaF1'
            target='/?nota='+quote(route,safe='')
            paragraphs=''.join('<p>'+e(p)+'</p>' for p in re.split(r'\r?\n\s*\r?\n',summary) if p.strip())
            content=f'''<!doctype html>{MARKER}<html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title_full)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{e(canonical)}"><meta property="og:type" content="article"><meta property="og:site_name" content="RanaF1"><meta property="og:locale" content="es_AR"><meta property="og:title" content="{e(title_full)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{e(url)}"><meta property="og:image" content="{e(image)}"><meta property="og:image:alt" content="{e(title)}"><meta property="article:published_time" content="{when.isoformat()}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title_full)}"><meta name="twitter:description" content="{e(desc)}"><meta name="twitter:image" content="{e(image)}"><link rel="icon" href="/assets/icon-192.png"><style>body{{background:#171717;color:#eee;font:16px/1.6 Arial,sans-serif;margin:0}}main{{max-width:800px;margin:auto;padding:24px}}img{{width:100%;height:auto}}a{{color:#e4bd66}}</style></head><body><main><a href="/">RanaF1</a><article><h1>{e(title)}</h1><time datetime="{when.isoformat()}">{when.strftime('%d/%m/%Y %H:%M')} (ARG)</time><img src="{e(image)}" alt="{e(title)}">{paragraphs}<p><a href="{e(target)}">Abrir noticia completa en RanaF1</a></p></article></main><script>location.replace({json.dumps(target)});</script></body></html>'''
            for out in [route]+aliases.get(route,[]):
                if not re.fullmatch(r'/f1/[a-z0-9-]+/',out):continue
                output=dest/out.strip('/')/'index.html'
                if output.exists() and MARKER not in output.read_text(encoding='utf-8'):continue
                if not output.exists() or output.read_text(encoding='utf-8')!=content:
                    output.parent.mkdir(parents=True,exist_ok=True);output.write_text(content,encoding='utf-8');count+=1
    refresh_archive_index(dest,entries)
    print(f'RanaF1: {len(seen)} URLs, {count} actualizadas, {existing} páginas históricas conservadas.')
if __name__=='__main__':main()

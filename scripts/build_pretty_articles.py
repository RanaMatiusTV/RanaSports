#!/usr/bin/env python3
"""Create real static sport/title article pages, without touching the news radar."""
import base64
import csv
import datetime as dt
import html
import hashlib
import io
import json
from pathlib import Path
import re
from build_sitemaps import normalized, timestamp, CATEGORY_ALIASES, write_if_different

BASE = "https://ranasports.com.ar"
# Always include at least the previous local day: X distributes news up to 12 hours old.
# Keep earlier links/pages through the persistent URL map.
ARGENTINA_TZ = dt.timezone(dt.timedelta(hours=-3))
CUTOFF = dt.datetime.now(ARGENTINA_TZ).date() - dt.timedelta(days=2)
MAP = Path("assets/article-routes.js")
OUTPUT = Path("/tmp/ranasports-pretty-pages.txt")
FOLDERS = {"independiente": "futbol", "seleccion": "futbol",
           "otros": "mas-deportes", "juegos suramericanos": "juegos-suramericanos"}

FOOTBALL_CATEGORIES = {
    "boca juniors", "river plate", "racing club", "san lorenzo",
    "huracan", "velez", "estudiantes", "gimnasia", "newells",
    "rosario central", "talleres", "belgrano", "argentinos juniors",
    "copa sudamericana", "copa libertadores", "copa argentina",
    "liga profesional", "primera division", "primera nacional",
    "futbol argentino", "futbol internacional", "seleccion argentina",
    "ascenso", "eliminatorias", "mundial 2026", "champions league",
    "europa league", "premier league", "la liga", "serie a", "bundesliga",
}


def folder_for(category):
    if category in FOLDERS:
        return FOLDERS[category]
    if category in FOOTBALL_CATEGORIES or "futbol" in category:
        return "futbol"
    if category.startswith(("boca ", "river ", "racing ", "san lorenzo ", "copa sudamericana")):
        return "futbol"
    return re.sub(r"[^a-z0-9-]+", "-", category).strip("-") or "mas-deportes"


def redirect_html(destination):
    url = BASE + destination
    return ('<!doctype html><html lang="es-AR"><head><meta charset="utf-8">'
            '<meta name="robots" content="noindex,follow">'
            '<link rel="canonical" href="' + url + '">'
            '<meta http-equiv="refresh" content="0;url=' + url + '">'
            '<title>Noticia trasladada | RanaSports</title></head><body>'
            '<p>Esta noticia cambió de dirección: <a href="' + url + '">abrir noticia</a>.</p>'
            '</body></html>\n').encode("utf-8")

def slugify(title):
    first = normalized(title).split(":", 1)[0].split(" | ", 1)[0]
    first = re.sub(r"\s+a\s+los\s+\d+\s+anos\b.*$", "", first)
    slug = re.sub(r"[^a-z0-9]+", "-", first).strip("-") or "noticia"
    return (slug[:32].rsplit("-", 1)[0] or slug[:32]) if len(slug) > 32 else slug

def articles():
    with Path("assets/news-archive.csv").open(encoding="utf-8-sig", newline="") as f:
        reader = csv.reader(f)
        header = [normalized(v) for v in next(reader)]
        for record in reader:
            if len(record) != len(header):
                continue
            row = dict(zip(header, (v.strip() for v in record)))
            if normalized(row.get("publicar", "")) != "si":
                continue
            category = normalized(row.get("categoria", ""))
            category = CATEGORY_ALIASES.get(category, category)
            when = timestamp(row) if row.get("fecha") and row.get("hora") else None
            if not when or not category or not row.get("titulo") or not row.get("resumen"):
                continue
            millis = int(when.timestamp() * 1000)
            identity = json.dumps([category, millis, row["titulo"]], ensure_ascii=False, separators=(",", ":"))
            token = base64.urlsafe_b64encode(identity.encode()).decode().rstrip("=")
            yield when, token, row, category

def load_map():
    if not MAP.exists():
        return {}
    raw = MAP.read_text(encoding="utf-8")
    prefix = "window.RS_ARTICLE_ROUTES="
    data = json.loads(raw[len(prefix):].strip().rstrip(";")) if raw.startswith(prefix) else {}
    return {key: val for key, val in data.items() if isinstance(val, str)
            and re.fullmatch(r"/[a-z0-9-]+/[a-z0-9-]+/", val)}

def page_markup(template, token, row, when, path):
    link = BASE + path
    title = html.escape(row["titulo"] + " | RanaSports", quote=True)
    desc = html.escape(" ".join(row["resumen"].split())[:170], quote=True)
    image_url = row.get("url imagen", "").strip()
    image_url = image_url if image_url.startswith(("https://", "http://")) else BASE + "/assets/icon-512.png"
    picture = html.escape(image_url, quote=True)
    # Embed the exact editorial row: a detail page no longer needs to download 600 news rows.
    inline_stream = io.StringIO()
    inline_writer = csv.writer(inline_stream, lineterminator="\n")
    inline_writer.writerow(list(row.keys()))
    inline_writer.writerow(list(row.values()))
    safe_article_csv = json.dumps(inline_stream.getvalue(), ensure_ascii=False).replace("<", "\\u003c")
    added = ('\n<base href="/">'
             '\n<meta name="robots" content="index,follow">'
             '\n<link rel="canonical" href="' + link + '">'
             '\n<meta property="article:published_time" content="' + when.isoformat() + '">'
             '\n<meta name="twitter:image" content="' + picture + '">'
             '\n<script>window.RS_ARTICLE_ID=' + json.dumps(token) +
             ';window.RS_ARTICLE_CSV=' + safe_article_csv + ';</script>')
    content = template.replace("<head>", "<head>" + added, 1)
    content = content.replace("<title>Noticia | RanaSports</title>", "<title>" + title + "</title>", 1)
    content = content.replace('name="description" content="Noticias de RanaSports. Creado por @RanaMatiusTV."',
                              'name="description" content="' + desc + '"', 1)
    content = content.replace('property="og:title" content="Noticia | RanaSports"',
                              'property="og:title" content="' + title + '"', 1)
    content = content.replace('property="og:description" content="Noticias de RanaSports."',
                              'property="og:description" content="' + desc + '"', 1)
    content = content.replace('property="og:url" content="https://ranasports.com.ar/noticia.html"',
                              'property="og:url" content="' + link + '"', 1)
    content = re.sub(r'property="og:image" content="[^"]*"',
                     lambda _: 'property="og:image" content="' + picture + '"', content, count=1)
    content = content.replace('content="summary"', 'content="summary_large_image"', 1)
    # One static canonical is authoritative; legacy query handling must not add a second.
    content = content.replace("if (!id || !/^[A-Za-z0-9_-]{12,1500}$/.test(id)) return;",
                              "if (document.querySelector('link[rel=canonical]') || !id || !/^[A-Za-z0-9_-]{12,1500}$/.test(id)) return;", 1)
    content = content.replace('<meta name="robots" content="index,follow">', '', 1)
    # Preserve the existing editorial text in initial HTML; the regular client renderer
    # replaces this markup when it starts, with its normal images, embeds and controls.
    paragraphs = [p.strip() for p in re.split(r"\r?\n\s*\r?\n", row["resumen"]) if p.strip()]
    body = "".join('<p class="' + ('article-summary' if i == 0 else 'article-paragraph') +
                   '">' + html.escape(p) + '</p>' for i, p in enumerate(paragraphs))
    static_article = ('<article id="newsDetail" aria-label="Noticia"><header class="article-header">'
                      '<h1 id="articleTitle">' + html.escape(row["titulo"]) + '</h1>'
                      '<time datetime="' + when.isoformat() + '">' + when.strftime("%d/%m/%Y %H:%M") +
                      ' (ARG)</time><p class="article-meta">Por <a href="https://www.youtube.com/@RanaMatiusTV" target="_blank" rel="noopener noreferrer" title="RanaGol en YouTube">@RanaMatiusTV</a></p></header><div class="article-body">' + body + '</div></article>')
    content = content.replace('<article id="newsDetail" aria-label="Noticia"></article>', static_article, 1)
    content = content.replace('<noscript><p>Activá JavaScript para leer esta noticia desde la planilla pública.</p></noscript>', '', 1)
    # These two pre-election stories link to the published final results.
    election_guide = normalized(row["titulo"])
    if path in {"/futbol/elecciones-de-independiente/", "/futbol/nakis-detallo-sus-prioridades-y-el-proyecto-deportivo-antes-de-las-elecciones/"} or (
        normalized(row["categoria"]) == "independiente" and when.strftime("%Y-%m-%d") in {"2026-12-10", "2026-12-11", "2026-12-12"}
        and election_guide.startswith(("elecciones de independiente:", "nakis detallo sus prioridades y el proyecto deportivo antes de las elecciones"))
    ):
        content = content.replace('  <div class="article-cta">', '  <aside class="article-cta" aria-label="Resultado electoral" id="rs-election-result-link"><a class="ghost-btn" href="/futbol/independiente-oficializo-el-ee0a3154/">Ver resultados finales: votos y Asamblea →</a></aside>\n  <div class="article-cta">', 1)
    # This article links to Rana Gol's original Tagliafico tribute.
    if path == "/futbol/nakis-confirmo-las-gestiones-a373a7d1/":
        content = content.replace("  <div class=\"article-cta\">", "  <aside class=\"article-cta\" aria-label=\"Archivo de Rana Gol\" id=\"rs-tagliafico-archive-link\"><a class=\"ghost-btn\" href=\"https://www.youtube.com/watch?v=6bm_PNiUoxU\">Del archivo de Rana Gol: el homenaje a Tagliafico en 2017 →</a></aside>\n  <div class=\"article-cta\">", 1)
    schema = {"@context": "https://schema.org", "@type": "NewsArticle",
              "headline": row["titulo"], "description": " ".join(row["resumen"].split())[:170],
              "datePublished": when.isoformat(), "articleBody": row["resumen"],
              "articleSection": row["categoria"], "inLanguage": "es-AR", "url": link,
              "mainEntityOfPage": {"@type": "WebPage", "@id": link},
              "author": {"@type": "Organization", "name": "RanaSports", "url": BASE + "/legal/acerca-de.html"},
              "publisher": {"@type": "Organization", "name": "RanaSports"}}
    if image_url != BASE + "/assets/icon-512.png":
        schema["image"] = image_url
    if row.get("url fuente"):
        schema["citation"] = row["url fuente"]
    safe_schema = json.dumps(schema, ensure_ascii=False).replace("<", "\\u003c")
    content = content.replace("</head>", '<script id="articleSchema" type="application/ld+json">' +
                              safe_schema + '</script>\n</head>', 1)
    return content.encode("utf-8")

def main():
    template = Path("noticia.html").read_text(encoding="utf-8")
    mapping = load_map()
    used = set(mapping.values())
    touched = []
    for when, token, row, category in sorted(articles(), key=lambda item: (item[0], item[1])):
        sport = folder_for(category)
        # Preserve the shared URL after correcting this published F1 headline.
        if (sport == "f1" and when.strftime("%Y-%m-%d %H:%M") == "2026-12-16 18:36"
                and row.get("url nota") == "https://tn.com.ar/deportes/formula-1/2026/12/16/la-formula-1-recopilo-las-mejores-maniobras-de-franco-colapinto-en-la-temporada-y-lo-bautizo-como-el-maestro-de-la-salvacion/"
                and row["titulo"] == "COLAPINTO, EL “MAESTRO DE LAS SALVADAS” PARA LA FÓRMULA 1"):
            mapping[token] = "/f1/la-formula-1-destaco-las-3c7b8fec/"
            used.add(mapping[token])
        # The confirmation updates the same published article and its original URL.
        if (sport == "futbol" and category == "independiente"
                and when.strftime("%Y-%m-%d %H:%M") == "2026-12-17 12:33"
                and row.get("url fuente") == "https://x.com/Independiente/status/2133586351761068253"
                and row["titulo"] == "LUCIANO NAKIS ASUMIÓ COMO PRESIDENTE DE INDEPENDIENTE"):
            previous = "WyJpbmRlcGVuZGllbnRlIiwxNzk3NTE3NzQwMDAwLCJVUkdFTlRFOiBFTCBUUkFTUEFTTyBERSBNQU5ETyBFTiBJTkRFUEVORElFTlRFLCBBIFBVRVJUQVMgQ0VSUkFEQVMiXQ"
            mapping.pop(previous, None)
            mapping[token] = "/futbol/urgente-e213ed3a/"
            used.add(mapping[token])
        old_path = mapping.get(token)
        # Historical SEO repair: preserve existing URLs and editorial HTML.\n        if when.date() < CUTOFF:\n            if not old_path:\n                continue\n            dest = Path(old_path.lstrip("/")) / "index.html"\n            if not dest.is_file():\n                continue\n            existing = dest.read_text(encoding="utf-8")\n            if re.search(r'"@type"\s*:\s*"NewsArticle"', existing):\n                continue\n            canonical = BASE + old_path\n            if ('rel="canonical" href="' + canonical + '"') not in existing or "</head>" not in existing:\n                continue\n            generated = page_markup(template, token, row, when, old_path).decode("utf-8")\n            schema = re.search(r'<script id="articleSchema" type="application/ld\+json">.*?</script>', generated, re.S)\n            if schema and write_if_different(dest, existing.replace("</head>", schema.group(0) + "\\n</head>", 1).encode("utf-8")):\n                touched.append(str(dest))\n            continue
        if not old_path or old_path.split("/")[1] != sport or len(old_path.strip("/").split("/", 1)[1]) > 41:
            slug = slugify(row["titulo"])
            digest = hashlib.sha256(token.encode("ascii")).hexdigest()
            # Avoid recycling even older paths that now contain redirects.
            path = f"/{sport}/{slug}-{digest[:8]}/"
            width = 8
            while path in used or (Path(path.lstrip("/")) / "index.html").exists():
                width += 2
                if width > len(digest):
                    raise RuntimeError("Unable to allocate a unique article path")
                path = f"/{sport}/{slug}-{digest[:width]}/"
            mapping[token] = path
            used.add(path)
            if old_path:
                legacy = Path(old_path.lstrip("/")) / "index.html"
                legacy.parent.mkdir(parents=True, exist_ok=True)
                if write_if_different(legacy, redirect_html(path)):
                    touched.append(str(legacy))
        path = mapping[token]
        dest = Path(path.lstrip("/")) / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        if write_if_different(dest, page_markup(template, token, row, when, path)):
            touched.append(str(dest))
    payload = ("window.RS_ARTICLE_ROUTES=" + json.dumps(mapping, ensure_ascii=False,
               sort_keys=True, separators=(",", ":")) + ";\n").encode("utf-8")
    write_if_different(MAP, payload)
    OUTPUT.write_text("\n".join(touched) + ("\n" if touched else ""), encoding="utf-8")
    print(f"Short URLs ready: {len(mapping)}, pages written: {len(touched)}")

if __name__ == "__main__":
    main()

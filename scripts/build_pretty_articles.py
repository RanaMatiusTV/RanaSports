#!/usr/bin/env python3
"""Create real static sport/title article pages, without touching the news radar."""
import base64
import csv
import datetime as dt
import html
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
ALIASES = Path("assets/article-route-aliases.json")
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


def slugify(title):
    # Keep the entire editorial title; normalize accents and punctuation for URLs.
    return re.sub(r"[^a-z0-9]+", "-", normalized(title)).strip("-") or "noticia"


def allocate_path(sport, title, used):
    slug = slugify(title)
    path = f"/{sport}/{slug}/"
    # An exact title collision cannot use the same address. Use a readable
    # edition label only in that exception, never a hash or a generated number.
    edition = 0
    while path in used or (Path(path.lstrip("/")) / "index.html").exists():
        edition += 1
        letters = ""
        serial = edition
        while serial:
            serial, letter = divmod(serial - 1, 26)
            letters = chr(97 + letter) + letters
        path = f"/{sport}/{slug}-edicion-{letters}/"
    return path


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

def decode_identity(token):
    try:
        c, stamp, title = json.loads(base64.urlsafe_b64decode(token + "=" * (-len(token) % 4)))
        return c, int(stamp), title
    except (ValueError, TypeError, UnicodeDecodeError):
        return None

def editorial_route_reuse(records, mapping, aliases):
    """Reuse the original URL when an editorial row changes timestamp.
    Exact duplicate titles that still coexist in the Sheet remain separate."""
    live = {token for _, token, _, _ in records}
    current = {}
    former = {}
    for when, token, row, category in records:
        current.setdefault((category, row["titulo"]), []).append(token)
    for token, path in mapping.items():
        k = decode_identity(token)
        if k and token not in live:
            former.setdefault((k[0], k[2]), []).append((k[1], path))
    live_paths = {mapping[t] for t in live if t in mapping}
    for when, token, row, category in records:
        key = (category, row["titulo"])
        if when.date() < CUTOFF or len(current[key]) != 1:
            continue
        stamp = int(when.timestamp() * 1000)
        choices = sorted((ms, path) for ms, path in former.get(key, [])
                         if abs(ms-stamp) <= 7*86400000 and
                         (path not in live_paths or mapping.get(token) == path))
        if not choices:
            continue
        old = mapping.get(token)
        canonical = choices[0][1]
        paths = {p for _, p in choices}
        if old:
            paths.add(old)
        paths.update(aliases.get(canonical, []))
        for p in list(paths):
            paths.update(aliases.get(p, []))
        aliases[canonical] = sorted(p for p in paths if p != canonical and p not in live_paths-{old})
        for p in paths-{canonical}:
            aliases.pop(p, None)
        mapping[token] = canonical
    return aliases

def main():
    template = Path("noticia.html").read_text(encoding="utf-8")
    mapping = load_map()
    records = list(articles())
    try: aliases = json.loads(ALIASES.read_text(encoding="utf-8"))
    except (OSError, ValueError): aliases = {}
    aliases = editorial_route_reuse(records, mapping, aliases)
    used = set(mapping.values())
    touched = []
    for when, token, row, category in sorted(records, key=lambda item: (item[0], item[1])):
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
        # Preserve the published slug when the original fight time is restored.
        if (sport == "boxeo" and when.strftime("%Y-%m-%d %H:%M") == "2026-12-18 21:57"
                and row.get("url nota", "").endswith("-id775593.html")
                and row["titulo"] == "VECCHIO VENCIÓ A SARMIENTO Y EL FINAL DE PÁRENSE DE MANOS TERMINÓ CON UN CRUCE"):
            previous = "WyJib3hlbyIsMTc5NzY4NTIwMDAwMCwiVkVDQ0hJTyBWRU5DScOTIEEgU0FSTUlFTlRPIFkgRUwgRklOQUwgREUgUMOBUkVOU0UgREUgTUFOT1MgVEVSTUlOw5MgQ09OIFVOIENSVUNFIl0"
            if previous in mapping:
                mapping[token] = mapping[previous]
                used.add(mapping[token])
        # Editorial updates retain their original public URLs.
        editorial_paths = {
            ("2026-12-29 20:17", "BUSCAN AL ARQUERO DEL SANTOS DIÓGENES VINICIUS TRAS UN ACCIDENTE EN BÚZIOS"): "/futbol/buscan-al-arquero-del-santos-diogenes-tras-un-accidente-en-buzios/",
            ("2026-12-30 09:37", "ENCONTRARON SIN VIDA A DIÓGENES VINICIUS, EL ARQUERO DEL SANTOS, EN BÚZIOS"): "/futbol/encontraron-sin-vida-a-diogenes-el-arquero-del-santos-en-buzios/",
            ("2026-12-27 13:19", "RACING SE REUNIÓ CON SAN LORENZO PARA NEGOCIAR POR ALEXIS CUELLO"): "/racing/racing-prepara-una-segunda-oferta-por-alexis-cuello/",
            ("2026-12-27 13:20", "DEPORTIVO MADRYN OFICIALIZÓ LA INCORPORACIÓN DE FERNANDO VALENZUELA"): "/deportivo-madryn/carlos-valenzuela-se-acerca-a-deportivo-madryn-tras-un-ano-sin-club/",
            ("2026-12-23 15:00", "FRANCO PAREDES VOLVIÓ A ENTRENARSE CON INDEPENDIENTE"): "/futbol/franco-paredes-volveria-a-independiente-tras-su-prestamo-en-argentinos-juniors/",
            ("2026-12-24 19:05", "ÁLVAREZ NO CUENTA CON FEDORCO, CALDERÓN Y EL TATA MARTÍNEZ"): "/futbol/informan-que-alvarez-no-cuenta-con-fedorco-calderon-y-el-tata-martinez/",
            ("2026-12-25 20:47", "RIVER Y OSASUNA ALCANZARON UN PRINCIPIO DE ACUERDO POR MAURO ARAMBARRI"): "/futbol/osasuna-avanza-por-mauro-arambarri-y-river-evalua-su-salida/",
            ("2026-12-26 12:58", "AGUSTÍN MARCHESÍN TIENE ACORDADA SU LLEGADA A ESTUDIANTES POR DOS AÑOS"): "/estudiantes-de-la-plata/trascendio-un-acuerdo-de-palabra-entre-estudiantes-y-agustin-marchesin/",
            ("2026-12-25 15:18", "JAKE PAUL ANUNCIÓ QUE VOLVERÁ AL RING TRAS CAER POR NOCAUT ANTE DOUMBÉ"): "/boxeo/jake-paul-regresa-al-ring-frente-a-cedric-doumbe-en-nochebuena/",
            ("2026-12-26 14:19", "ALIANZA LIMA NEGOCIA POR FEDORCO E INDEPENDIENTE SONDEA A CANTERO"): "/futbol/informan-que-alianza-lima-negocia-por-fedorco-y-que-independiente-sondeo-a-cantero/",
            ("2026-12-26 12:11", "NAHUEL BANEGAS QUIERE SEGUIR EN INDEPENDIENTE PESE A UNA OFERTA DE RUSIA"): "/futbol/trascendio-que-nahuel-banegas-rechazo-una-oferta-de-rusia-para-seguir-en-independiente/",
            ("2026-12-26 01:28", "JHONNY QUIÑÓNEZ ESTÁ EN LA MIRA DE DEPORTIVO CALI"): "/futbol/informan-un-sondeo-de-deportivo-cali-por-jhonny-quinonez/",
            ("2026-12-25 20:25", "INDEPENDIENTE ABRIÓ CONTACTOS CON BRAGANTINO POR LA DEUDA DE LOMÓNACO"): "/futbol/informan-un-primer-contacto-de-independiente-con-bragantino-por-la-deuda-de-lomonaco/",
            ("2026-12-26 13:33", "SIMÓN BODNAR FUE CITADO AL SEGUNDO TURNO DE LA PRETEMPORADA DE INDEPENDIENTE"): "/futbol/informan-que-simon-bodnar-fue-citado-al-segundo-turno-de-la-pretemporada-de-independiente/",
            ("2026-12-26 13:33", "LEANDRO ARVILY SE SUMA AL CUERPO TÉCNICO DE GUSTAVO ÁLVAREZ EN INDEPENDIENTE"): "/futbol/informan-que-leandro-arvily-se-suma-como-ayudante-de-gustavo-alvarez-en-independiente/",
            ("2026-12-25 23:25", "GODOY CRUZ Y ELDENSE ALCANZARON UN ACUERDO DE PALABRA POR MARTÍN PINO"): "/godoy-cruz/informan-un-acuerdo-de-palabra-entre-godoy-cruz-y-eldense-por-martin-pino/",
            ("2026-12-26 11:42", "FERRO ACORDÓ LA LLEGADA DE MATÍAS ESQUIVEL DESDE EL FÚTBOL EUROPEO"): "/ferro/informan-que-ferro-acordo-la-llegada-de-matias-esquivel-desde-el-futbol-europeo/",
            ("2026-12-26 13:55", "ATLÉTICO TUCUMÁN ACORDÓ DE PALABRA EL PRÉSTAMO DE MAXIMILIANO ZALAZAR"): "/atletico-tucuman/informan-que-atletico-tucuman-acordo-con-boca-el-prestamo-de-maximiliano-zalazar/",
            ("2026-12-25 19:50", "AGROPECUARIO AVANZÓ POR EL PRÉSTAMO DE FEDERICO TÉVEZ"): "/agropecuario/informan-que-agropecuario-avanzo-por-el-prestamo-de-federico-tevez/",
            ("2026-12-26 10:21", "RACING AVISÓ A ATLÉTICO TUCUMÁN QUE BUSCA REPESCAR A IGNACIO GALVÁN"): "/racing/informan-que-racing-aviso-a-atletico-tucuman-que-repescara-a-ignacio-galvan/",
            ("2026-12-25 18:13", "NEWELL’S AVANZA POR GONZALO RÍOS Y WALTER MAZZANTTI"): "/newell-s/trascendieron-gestiones-de-newell-s-por-gonzalo-rios-y-walter-mazzantti/",
            ("2026-12-24 12:03", "GUSTAVO ÁLVAREZ FIRMÓ Y FUE PRESENTADO COMO NUEVO DT DE INDEPENDIENTE"): "/futbol/la-presentacion-de-gustavo-alvarez-en-independiente-esta-prevista-para-las-11-30/",
            ("2026-12-24 09:52", "INDEPENDIENTE PAGÓ EL AGUINALDO A SUS EMPLEADOS"): "/futbol/independiente-habria-pagado-el-aguinaldo-a-sus-empleados/",
            ("2026-12-23 12:13", "INDEPENDIENTE ACORDÓ LA VENTA DE DIEGO TARZIA AL VITÓRIA"): "/futbol/principio-de-acuerdo-entre-independiente-y-vitoria-por-diego-tarzia/",
            ("2026-12-24 18:48", "INDEPENDIENTE ACORDÓ LA VENTA DEL 50% DE DIEGO TARZIA AL VITÓRIA"): "/futbol/principio-de-acuerdo-entre-independiente-y-vitoria-por-diego-tarzia/",
            ("2026-12-19 22:05", "OTAMENDI NO SALUDÓ A TAPIA AL RECIBIR LA COPA"): "/trofeo-de-campeones/el-video-de-otamendi-y-tapia-en-la-premiacion-de-river-ante-belgrano/",
            ("2026-12-17 10:10", "MATÍAS ABALDO SE ACERCA AL ARIS SALÓNICA: QUÉ FALTA PARA SU SALIDA DE INDEPENDIENTE"): "/futbol/matias-abaldo-dejara-cb1168a4/",
            ("2026-12-17 16:27", "EDUARDO BERIZZO ACORDÓ SU LLEGADA A NEWELL’S Y FALTA EL ANUNCIO"): "/newell-s/eduardo-berizzo-quedo-como-af95637b/",
            ("2026-12-25 11:06", "LEANDRO BOLMARO RECIBIÓ EL ALTA TRAS SUFRIR UNA CONMOCIÓN CEREBRAL EN LA EUROLIGA"): "/basquet/leandro-bolmaro-sufrio-una-conmocion-cerebral-en-la-euroliga/",
            ("2026-12-25 11:06", "CÉDRIC DOUMBÉ NOQUEÓ A JAKE PAUL EN EL SEXTO ASALTO EN DUBÁI"): "/boxeo/jake-paul-regresa-al-ring-frente-a-cedric-doumbe-en-nochebuena/",
            ("2026-12-25 11:06", "INFORMAN UN ACUERDO DE PALABRA ENTRE RACING Y ENZO DÍAZ"): "/futbol/racing-avanza-en-las-negociaciones-por-enzo-diaz/",
        }
        editorial_path = editorial_paths.get((when.strftime("%Y-%m-%d %H:%M"), row["titulo"]))
        if editorial_path:
            prior_path = mapping.get(token)
            if prior_path and prior_path != editorial_path:
                # The corrected headline may already have been shared under its new slug.
                # Keep both URLs serving the current article, with the original canonical.
                alternatives = set(aliases.get(editorial_path, []))
                alternatives.add(prior_path)
                alternatives.update(aliases.pop(prior_path, []))
                alternatives.discard(editorial_path)
                aliases[editorial_path] = sorted(alternatives)
            mapping[token] = editorial_path
            used.add(editorial_path)
        old_path = mapping.get(token)
        # Historical SEO repair: preserve existing URLs and editorial HTML.\n        if when.date() < CUTOFF:\n            if not old_path:\n                continue\n            dest = Path(old_path.lstrip("/")) / "index.html"\n            if not dest.is_file():\n                continue\n            existing = dest.read_text(encoding="utf-8")\n            if re.search(r'"@type"\s*:\s*"NewsArticle"', existing):\n                continue\n            canonical = BASE + old_path\n            if ('rel="canonical" href="' + canonical + '"') not in existing or "</head>" not in existing:\n                continue\n            generated = page_markup(template, token, row, when, old_path).decode("utf-8")\n            schema = re.search(r'<script id="articleSchema" type="application/ld\+json">.*?</script>', generated, re.S)\n            if schema and write_if_different(dest, existing.replace("</head>", schema.group(0) + "\\n</head>", 1).encode("utf-8")):\n                touched.append(str(dest))\n            continue
        if not old_path:
            path = allocate_path(sport, row["titulo"], used)
            mapping[token] = path
            used.add(path)
        path = mapping[token]
        dest = Path(path.lstrip("/")) / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        payload = page_markup(template, token, row, when, path)
        if write_if_different(dest, payload):
            touched.append(str(dest))
        for alias in aliases.get(path, []):
            if not re.fullmatch(r"/[a-z0-9-]+/[a-z0-9-]+/", alias):
                continue
            alias_dest = Path(alias.lstrip("/")) / "index.html"
            alias_dest.parent.mkdir(parents=True, exist_ok=True)
            if write_if_different(alias_dest, payload):
                touched.append(str(alias_dest))
    payload = ("window.RS_ARTICLE_ROUTES=" + json.dumps(mapping, ensure_ascii=False,
               sort_keys=True, separators=(",", ":")) + ";\n").encode("utf-8")
    write_if_different(MAP, payload)
    write_if_different(ALIASES, (json.dumps(aliases, ensure_ascii=False, sort_keys=True, indent=2)+"\n").encode("utf-8"))
    OUTPUT.write_text("\n".join(touched) + ("\n" if touched else ""), encoding="utf-8")
    print(f"Short URLs ready: {len(mapping)}, pages written: {len(touched)}")

if __name__ == "__main__":
    main()

"""check-regles.py — les règles automatiques de l'éditeur (RECETTE §6.6), avant publication.

Même calcul et mêmes seuils que l'onglet « Environnement Google » de seo-platform
(src/lib/audit-regles.ts), mais sur le build local, pour qu'un site soit conforme AVANT
d'être en ligne :
  - trame       : structure de l'accueil (suites de 4 blocs h1/h2/h3/section/form/table…)
                  comparée aux accueils en ligne du portefeuille. ≥ 80 % = KO, ≥ 60 % = à revoir.
  - chiffres    : date de mise à jour visible + au moins un lien vers une source officielle
                  (motif de la plateforme, ou domaines de scripts/sources-primaires.txt).
  - credibilite : l'accueil lie une page À propos ET une page de méthode.
  - reseau      : aucun lien de l'accueil ou de l'À propos vers un autre domaine du portefeuille.
  - publicite   : au plus 3 emplacements publicitaires sur l'accueil.
La copie entre sites est contrôlée par check-portefeuille.py.

Usage : python3 check-regles.py <dossier-site>        (code 1 si une règle est KO)
"""
import concurrent.futures as cf, glob, html, os, re, sys, time, urllib.request, json

site = sys.argv[1] if len(sys.argv) > 1 else '.'
ROOT = os.path.expanduser('~/Documents/GitHub')
DOMAINES = [l.strip() for l in open(os.path.join(ROOT, '_trame/domaines-ovh.txt')) if l.strip() and not l.startswith('#')]
# Sources officielles : liste partagée avec check-seo.py (sources_officielles.py, RECETTE §26 du 2026-10-16).
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sources_officielles
RE_A_PROPOS = re.compile(r"/(about|about-us|a-propos|qui-sommes-nous|ueber-uns|uber-uns|sobre|sobre-nosotros|sobre-nos|chi-siamo|over-ons|om-oss|om-os|om|quem-somos|tietoa|meista|o-nas|sxetika|chi-siamo|despre|hakkimizda|tentang-kami)\b", re.I)
RE_METHODE = re.compile(r"(method|methodo|méthodo|methodik|metodolog|metode|berekening|calcul-|how-we-calculate|comment-calcul|sources|laskentatapa|menetelma|metod|yontem)", re.I)
# 2026-11-25 : coréen ajouté (beopgyesan.com : date jamais reconnue), et les mots des dates de lecture des sources
# (« read on », « abgerufen am », « geraadpleegd op », « consultada el », « letta il ») en en, de, nl, es, it.
RE_MAJ = re.compile(r"(mis à jour|mise à jour|vérifié le|updated|last updated|checked on|last checked|geprüft am|verificato il|comprobado el|verificado em|gecontroleerd op|aktualisiert|stand:|actualizad[oa]s?|aggiornat|bijgewerkt|oppdatert|uppdaterad|atualizad|opdateret|päivitetty|zaktualizowano|aktualizacja|ενημερώθηκε|ενημέρωση|aggiornato|güncellendi|güncelleme|diperbarui|pembaruan|read on|lue? le|consultée?s? le|abgerufen am|geraadpleegd op|laatst gecontroleerd|consultad[oa]s? el|consultat[oe] il|lett[ae] il|업데이트|갱신|최종 수정|수정일|기준일|확인일)", re.I)
SLOTS = re.compile(r"<ins\b[^>]*adsbygoogle|data-ad-slot|class=[\"'][^\"']*\bad-slot", re.I)

def lire(p):
    try: return open(p, encoding='utf-8').read()
    except Exception: return ''

def accueil_local(d):
    out = os.path.join(d, 'dist') if os.path.isdir(os.path.join(d, 'dist')) else d
    h = lire(os.path.join(out, 'index.html'))
    m = re.search(r'http-equiv=["\']refresh["\'][^>]*url=([^"\'>]+)', h, re.I)
    if m:  # racine qui redirige vers /fr/ ou /en/ : on lit la vraie page
        h = lire(os.path.join(out, m.group(1).strip('/').split('?')[0], 'index.html')) or h
    return out, h

def structure(h):
    h = re.sub(r"<(script|style|svg|noscript)[\s\S]*?</\1>", "", h, flags=re.I)
    blocs = [m.group(1).lower() for m in re.finditer(r"<(h1|h2|h3|section|article|form|table|ul|ol|details|figure|input|select|button|aside)\b", h, re.I)]
    return {'>'.join(blocs[i:i + 4]) for i in range(len(blocs) - 3)}

def jaccard(a, b):
    return len(a & b) / len(a | b) if a and b else 0

def liens(h):
    return re.findall(r'href=["\']([^"\']+)', h)

CACHE = '/tmp/check-regles-accueils.json'
# Cache partagé entre agents (2026-11-27, défaut 38, 3e signalement : JSONDecodeError en lisant un cache en cours
# d'écriture) : écrit dans un fichier temporaire puis renommé (atomique) ; un cache illisible vaut un cache vide.
def lire_cache(chemin=CACHE):
    try:
        if time.time() - os.path.getmtime(chemin) < 86400:
            with open(chemin) as f: return json.load(f)
    except (OSError, ValueError): pass
    return {}

def ecrire_cache(cache, chemin=CACHE):
    import tempfile
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(chemin), suffix='.tmp')
    with os.fdopen(fd, 'w') as f: json.dump(cache, f)
    os.replace(tmp, chemin)

def accueils_portefeuille(moi):
    cache = lire_cache()
    def get(dom):
        if dom in cache: return dom, cache[dom]
        try:
            req = urllib.request.Request(f'https://{dom}/', headers={'User-Agent': 'Mozilla/5.0 (check-regles)'})
            h = urllib.request.urlopen(req, timeout=15).read().decode('utf-8', 'ignore')
            m = re.search(r'http-equiv=["\']refresh["\'][^>]*url=([^"\'>]+)', h, re.I)
            if m:
                u = m.group(1) if m.group(1).startswith('http') else f'https://{dom}/' + m.group(1).lstrip('/')
                h = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=15).read().decode('utf-8', 'ignore')
            return dom, h
        except Exception:
            return dom, ''
    with cf.ThreadPoolExecutor(12) as ex:
        res = dict(ex.map(get, [d for d in DOMAINES if d != moi]))
    cache.update(res)
    try: ecrire_cache(cache)
    except OSError: pass
    return {d: h for d, h in res.items() if h}

out, h = accueil_local(site)
if not h:
    sys.exit(f'{site} : accueil introuvable (build absent ?)')
moi = ''
for f in ('src/data/site-config.ts', 'src/lib/site-config.ts'):
    m = re.search(r"SITE_URL\s*=\s*['\"]https?://([^'\"/]+)", lire(os.path.join(site, f)))
    if m: moi = m.group(1); break
# Repli (sites hors trame Astro, config ailleurs) : sinon le site se compare à sa propre version en ligne.
if not moi:
    for f in ('public/CNAME', 'static/CNAME', 'CNAME', os.path.join(out, 'CNAME')):
        c = lire(os.path.join(site, f)).strip()
        if c: moi = c.splitlines()[0].strip(); break
if not moi:
    m = re.search(r"site\s*:\s*['\"]https?://([^'\"/]+)", lire(os.path.join(site, 'astro.config.mjs')))
    if m: moi = m.group(1)
moi = re.sub(r'^www\.', '', moi)

res = {}
# Trame
s = structure(h)
autres = accueils_portefeuille(moi)
# Jumeaux du même lot (RECETTE §26, 2026-11-14) : les sites construits le même jour depuis le même gabarit ne sont
# pas encore en ligne au moment du contrôle ; sans cette comparaison, chacun passe seul puis les deux tombent à
# « à revoir » une fois publiés (4 paires du lot du 2026-11-14 à 61-68 %). On compare donc aussi l'accueil construit
# (dist/) de chaque dossier voisin.
# 2026-11-27 (défaut 24) : un jumeau local à 60-79 % ne fait plus échouer (il ne compte que s'il est déjà construit :
# le même site passait puis échouait selon l'ordre des builds voisins) ; il est affiché. ≥ 80 % reste KO.
locaux = {}
_parent = os.path.dirname(os.path.abspath(site))
for _d in sorted(os.listdir(_parent)):
    _p = os.path.join(_parent, _d)
    if _d == moi or os.path.abspath(_p) == os.path.abspath(site) or not os.path.isfile(os.path.join(_p, 'dist', 'index.html')):
        continue
    _o, _h = accueil_local(_p)
    if _h and _d not in autres:
        locaux[_d + ' (build local)'] = _h
proche = max(((d, jaccard(s, structure(x))) for d, x in autres.items()), key=lambda t: t[1], default=('', 0))
pct = round(proche[1] * 100)
jumeau = max(((d, jaccard(s, structure(x))) for d, x in locaux.items()), key=lambda t: t[1], default=('', 0))
pj = round(jumeau[1] * 100)
if pj >= 80 and pj > pct: proche, pct = jumeau, pj
res['trame'] = ('inconnu' if len(s) < 5 else 'ko' if pct >= 80 else 'a-verifier' if pct >= 60 else 'ok', f'site le plus proche : {proche[0]} ({pct} % de blocs en commun)')
if 60 <= pj < 80: print(f'   (avertissement) jumeau local : {jumeau[0]} ({pj} % de blocs en commun) — à différencier avant la mise en ligne des deux')
# Chiffres
visible = re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)[\s\S]*?</\1>", " ", h, flags=re.I))
prim = sources_officielles.primaires_du_site(site, strict=False)
offi = {re.sub(r'^https?://([^/]+).*', r'\1', u) for u in liens(h) if sources_officielles.est_officielle(u, prim)}
maj = bool(RE_MAJ.search(html.unescape(visible)))
res['chiffres'] = ('ok' if maj and offi else 'a-verifier' if maj or offi else 'ko', f"{'date de mise à jour visible' if maj else 'PAS de date de mise à jour visible'} · {len(offi)} source(s) officielle(s) liée(s)")
# Crédibilité
internes = [u for u in liens(h) if u.startswith('/') and not u.startswith('//')]
ap = any(RE_A_PROPOS.search(u) for u in internes); me = any(RE_METHODE.search(u) for u in internes)
res['credibilite'] = ('ok' if ap and me else 'a-verifier' if ap or me else 'ko', f"À propos {'lié' if ap else 'NON lié'} · méthode {'liée' if me else 'NON liée'}")
# Réseau
apropos = next((lire(p) for p in glob.glob(os.path.join(out, '**', 'index.html'), recursive=True) if RE_A_PROPOS.search('/' + os.path.relpath(os.path.dirname(p), out).replace(os.sep, '/'))), '')
hotes = {re.sub(r'^https?://(www\.)?([^/]+).*', r'\2', u) for u in liens(h) + liens(apropos) if u.startswith('http')}
reseau = sorted(x for x in hotes if x in DOMAINES and x != moi)
res['reseau'] = ('ko' if len(reseau) >= 2 else 'a-verifier' if reseau else 'ok', f"liens vers : {', '.join(reseau) or 'aucun site du portefeuille'}")
# Publicité
n = len(SLOTS.findall(h))
res['publicite'] = ('ko' if n > 6 else 'a-verifier' if n > 3 else 'ok', f'{n} emplacement(s) publicitaire(s) sur l’accueil')

ko = 0
for r, (st, msg) in res.items():
    mark = {'ok': '  ', 'a-verifier': '? ', 'ko': '✗ ', 'inconnu': '~ '}[st]
    print(f'{mark}{r:12s} {st:10s} {msg}')
    ko += st in ('ko', 'a-verifier')
print(f'check-regles : {len(autres) + len(locaux)} accueils comparés, {ko} règle(s) KO ou à revoir')
sys.exit(1 if ko else 0)

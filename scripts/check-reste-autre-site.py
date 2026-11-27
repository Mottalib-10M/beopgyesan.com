#!/usr/bin/env python3
"""check-reste-autre-site.py — pages de service et légales sans reste d'un autre site (2026-11-27, défaut 31).

Les pages légales et de service étaient recopiées d'un site voisin et gardaient son texte (serrurier, « rate », LSSI-CE
sur un site américain, sites 16, 20, 26) ; aucun contrôle ne le voyait. Dans le <main> de chaque page de service
construite (à propos, méthode, contact, mentions, confidentialité, cookies…), sont des défauts :
  - le nom d'un AUTRE site du portefeuille (domaine, ou son nom d'un seul mot de 8 lettres et plus : « PrixSerrurier ») ;
    portefeuille = _trame/domaines-ovh.txt + url des _trame/_cfg-*.json ;
  - une loi ou une autorité propre à un pays qui n'est pas celui du site (régions de LANG_TAGS) : LSSI-CE hors
    d'Espagne, TMG/DDG hors d'Allemagne, ICO hors du Royaume-Uni… Le droit français est celui de l'éditeur : admis ;
  - un métier (serrurier, plombier, locksmith…) qui n'apparaît nulle part sur l'accueil du site.
Usage : python3 check-reste-autre-site.py <site> [--trame=<dossier _trame>]   → code 1 s'il y a un reste.
"""
import glob, html, importlib.util, json, os, re, sys

ICI = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location('motcle', os.path.join(ICI, 'check-motcle.py'))
_m = importlib.util.module_from_spec(_s); _s.loader.exec_module(_m)
SERVICE = _m.SERVICE

LOIS = {  # pays → marqueurs qui n'ont de sens que pour lui
    'ES': r'LSSI|Ley 34/2002|LOPDGDD|Agencia Española de Protección de Datos|AEPD',
    'DE': r'\bTMG\b|Telemediengesetz|\bDDG\b|Digitale-Dienste-Gesetz|\bBDSG\b|§ ?18 MStV',
    'AT': r'E-Commerce-Gesetz|\bECG\b|Mediengesetz|österreichische Datenschutzbehörde|\bDSG\b',
    'CH': r'\bnLPD\b|revDSG|revFADP|\bPFPDT\b|\bEDÖB\b|\bFDPIC\b|\bUWG\b',
    'IT': r'Garante per la protezione|d\.lgs\.? ?(?:n\. )?196/2003|d\.lgs\.? 70/2003',
    'NL': r'Autoriteit Persoonsgegevens|Uitvoeringswet AVG',
    'BE': r'Gegevensbeschermingsautoriteit|Autorité de protection des données|loi (belge )?du 30 juillet 2018',
    'GB': r'\bICO\b|Information Commissioner’s Office|UK GDPR|Data Protection Act 2018',  # pas « Information Commissioner » seul : l'OAIC australien
    'IE': r'Data Protection Commission|Irish Data Protection Act',
    'CA': r'\bPIPEDA\b|\bLPRPDE\b|Commission d’accès à l’information',
    'AU': r'Privacy Act 1988|\bOAIC\b|Australian Privacy Principles',
    'NZ': r'Privacy Act 2020',  # pas « Privacy Commissioner » seul : le Canada a le sien
    'SG': r'\bPDPA\b|\bPDPC\b',
    'US': r'\bCCPA\b|\bCPRA\b',
    'KR': r'개인정보 보호법|개인정보보호위원회',
    'SE': r'\bIMY\b|Integritetsskyddsmyndigheten|2018:218',
    'NO': r'personopplysningsloven',
    'DK': r'databeskyttelsesloven',
    'FI': r'tietosuojalaki|tietosuojavaltuutet',
    'PT': r'\bCNPD\b|Lei n\.º 58/2019',
}
METIERS = re.compile(r'\b(serruri\w*|plombi\w*|chauffagist\w*|électricien\w*|dépanneu\w*|locksmith\w*|plumber\w*|electrician\w*|'
                     r'schlüsseldienst\w*|klempner\w*|installateur\w*|cerrajer\w*|fontaner\w*|idraulic\w*|fabbr[oi]\b|loodgieter\w*|slotenmaker\w*)', re.I)


def lire(p):
    try: return open(p, encoding='utf-8').read()
    except OSError: return ''


def texte(h):
    m = re.search(r'<main\b.*?</main>', h, re.S)
    h = re.sub(r'<(script|style|nav|footer)\b[\s\S]*?</\1>', ' ', m.group(0) if m else h)
    return html.unescape(re.sub(r'<[^>]+>', ' ', h))


def portefeuille(trame):
    doms = {l.strip().lower() for l in lire(os.path.join(trame, 'domaines-ovh.txt')).splitlines() if l.strip() and not l.startswith('#')}
    for f in glob.glob(os.path.join(trame, '_cfg-*.json')):
        try: u = json.load(open(f)).get('url', '')
        except Exception: continue
        if u: doms.add(re.sub(r'^https?://(www\.)?', '', u).strip('/').lower())
    return doms


def restes(t, moi, doms, pays, accueil):
    out = []
    for d in sorted(doms):
        if not d or moi in d or d in moi or d.endswith('.example'): continue
        tige = d.split('.')[0]
        # Nom collé seulement (« PrixSerrurier ») : « salaire net » en deux mots n'est pas salairenet.ch.
        if d in t.lower() or (len(tige) >= 8 and re.search(r'(?<![\w-])' + re.escape(tige) + r'(?![\w-])', t, re.I)):
            out.append(f'nom d’un autre site du portefeuille : {d}')
    for p, motif in LOIS.items():
        if not pays or p in pays: continue  # pays inconnu (site sans LANG_TAGS) : rien à comparer
        m = re.search(motif, t)
        if m: out.append(f'« {m.group(0)} » : loi ou autorité de {p}, pays étranger au site ({", ".join(sorted(pays)) or "?"})')
    for m in sorted({x.lower() for x in METIERS.findall(t)}):
        if not re.search(re.escape(m[:6]), accueil, re.I): out.append(f'métier « {m} » absent de l’accueil du site')
    return out


def main(site, trame):
    cfg = lire(os.path.join(site, 'src/data/site-config.ts'))
    mu = re.search(r"SITE_URL\s*=\s*['\"]https?://(?:www\.)?([^'\"/]+)", cfg)
    moi = (mu.group(1) if mu else lire(os.path.join(site, 'public/CNAME')).strip() or os.path.basename(os.path.abspath(site))).lower()
    tags = re.search(r'LANG_TAGS[^=]*=\s*(\{[^}]*\})', cfg)
    # Pays du site : région de chaque étiquette (« es-US » → US) ; sans région, le pays de la langue (« sv » → SE).
    PAYS = {'de': 'DE', 'es': 'ES', 'it': 'IT', 'nl': 'NL', 'sv': 'SE', 'nb': 'NO', 'da': 'DK', 'fi': 'FI', 'ko': 'KR', 'pt': 'PT', 'fr': 'FR'}
    pays = {(t.split('-')[1] if '-' in t else PAYS.get(t, '')).upper() for t in re.findall(r":\s*['\"]([a-z]{2}(?:-[A-Za-z]{2})?)['\"]", tags.group(1) if tags else '')} - {''}
    dist = os.path.join(site, 'dist')
    accueil = ' '.join(texte(lire(f)) for f in glob.glob(os.path.join(dist, '*/index.html')) + [os.path.join(dist, 'index.html')])
    doms = portefeuille(trame); n = 0; bad = []
    for f in sorted(glob.glob(os.path.join(dist, '**/index.html'), recursive=True)):
        url = '/' + os.path.relpath(f, dist).replace('index.html', '')
        if not SERVICE.search(url): continue
        n += 1
        bad += [f'{url} — {r}' for r in restes(texte(lire(f)), moi, doms, pays, accueil)]
    print(f'check-reste-autre-site : {n} page(s) de service et légales, {len(bad)} reste(s) d’un autre site')
    for b in bad: print('  ✗ ' + b)
    if n == 0: print('  (aucune page de service lue : build absent ?)')
    return 1 if bad else 0


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    t = next((x.split('=', 1)[1] for x in sys.argv if x.startswith('--trame=')), os.path.expanduser('~/Documents/GitHub/_trame'))
    sys.exit(main(a[0] if a else '.', t))

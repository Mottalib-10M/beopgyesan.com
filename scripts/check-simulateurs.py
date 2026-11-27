#!/usr/bin/env python3
"""Chaque page de contenu contient au moins un simulateur (RECETTE §9.3).

Une page « de contenu » est toute page indexable qui n'est ni une page de service (à propos,
contact, politique éditoriale, confidentialité, mentions, cookies, widget, glossaire,
méthodologie) ni la racine de redirection. Un simulateur est un champ que le visiteur peut
manipuler dans le <main> : <input> numérique ou texte décimal, <select>, ou groupe de gros
boutons de choix (<button aria-pressed>, le « 3 séances / 45 min » qui se touche du doigt),
rendu dans le HTML du build (île hydratée). Un lien vers un calculateur ne compte pas.

2026-11-26 (demande de l'éditeur : corriger la factory à la source, audit points 2 et 5) :
- doublon : deux pages qui portent le même outil (même `data-mini`/`data-calc`, mêmes champs visibles, même valeur
  donnée par la page) = défaut. Un mini-outil répond à une question que l'outil principal ne traite pas ; sinon, un
  lien vers l'outil avec la valeur de la page dans l'adresse (§9.3) ;
- citation de loi (« § 85.001 », « Art. 5 », « Fla. Stat. ») dans les lignes du résultat = défaut : elle va dans
  `out.sources`, replié (§17.3) ;
- avertissement : choix décisif de 2 à 5 options en liste réglée d'avance (métier, statut) : des boutons, sans valeur
  d'avance (`choisir`, §17.1).

Usage : check-simulateurs.py <site>   → code de sortie 1 s'il manque au moins un simulateur, ou sur un défaut ci-dessus.
"""
from html.parser import HTMLParser
import glob, re, sys

# « conditions », « cgu », « cgv » : la page des conditions d'utilisation est une
# page légale au même titre que « terms », déjà reconnue ici, et que check-seo et
# check-trame rangeaient déjà parmi les pages de service. Seul ce contrôle lui
# réclamait un simulateur (valuablecircle.com, /conditions/, 2026-10-01).

# Turc et indonésien (tr-bayram, id-kalender, 2026-10-28) : /tr/hakkimizda/ et /tr/yontem/
# étaient prises pour des pages de contenu sans simulateur.
SERVICE = re.compile(r'/(?:tietoa|laskentatapa|yhteystiedot|toimitusperiaatteet|tietosuoja|kayttoehdot|evasteet|upota-laskuri|about|a-propos|om-oss|over-ons|uber-uns|ueber-uns|chi-siamo|sobre|quienes-somos|acerca|contact|contacto|contatti|kontakt|editorial|politique-editoriale|charte|politica-editorial|redaksjonell|redaktionel|redactie|redaktion|privacy|privacidad|privacidade|personvern|privatliv|datenschutz|confidentialite|conditions|cgu|cgv|terms|vilkar|vilkaar|villkor|integritet|mentions-legales|legal|disclaimer|privacidade|sobre|glossario|metodologia|impressum|aviso-legal|termos|cookies|cookie|politica-cookies|politica-privacidad|terminos|informasjonskapsler|widget|embed|glossary|glossaire|glosario|glossario|glossar|woordenlijst|ordliste|ordbog|ordlista|method|metod|metode|methode|domande-frequenti|o-nas|regulamin|polityka-prywatnosci|polityka-redakcyjna|slownik|nota-prawna|yasal-bilgiler|gizlilik|cerezler|hakkimizda|yontem|iletisim|yayin-ilkeleri|kullanim-kosullari|tentang-kami|privasi|kebijakan-privasi|ketentuan|syarat-ketentuan|kontak|kebijakan-redaksi)[^/]*/')
# 2026-11-26 (§9.3) : un lien vers l'outil qui porte la valeur de la page dans l'adresse (`data-lien-outil`,
# « /tool/?debt=30000 ») vaut simulateur : il remplace un mini-outil qui referait le calcul de l'outil principal.
INPUT = re.compile(r'<input\b(?![^>]*type="(?:hidden|search|checkbox|radio|submit|button)")[^>]*>|<select\b|<button\b[^>]*\baria-pressed='
                   r'|<a\b(?=[^>]*\bdata-lien-outil\b)[^>]*\bhref="[^"]*\?[^"]*=', re.I)

# 2026-11-26 (défauts de la vague de portage, point 9) : « art. 26 » en minuscules, « §§ », « s. 117 » / « ss. 117 »
# (loi britannique, sans parenthèse) n'étaient pas vus. Insensible à la casse pour les mots d'article seulement
# (« 5 ao » est du portugais, pas l'Abgabenordnung).
CITATION = re.compile(r'§+\s*\d|\b(?i:art\.|artikel|article|artículo|articolo|artigo|artykuł)\s*\d|\bU\.S\.C\.|\b[A-Z][a-z]{1,4}\.\s*(?:Stat|Code|Fam\.\s*Code)\.?\s|\bs{1,2}\.\s*\d+|\b\d+\s*(?:BGB|EStG|SGB|AO)\b|제\s*\d+\s*조')
# 2026-11-27 (défauts 22, 28) : une liste d'années ou de nombres (2025, 2026 ; 1, 2, 3 personnes) n'est pas un choix
# décisif à mettre en boutons ; un Oui / Non codé 0 / 1 en est un (la valeur « 0 » ne veut plus dire « vide ») ; seule
# une option sans valeur, désactivée ou au libellé d'invite (« — », « Choisir… ») marque une liste sans valeur d'avance.
NOMBRE = re.compile(r'[\d\s.,+–-]+')
PLACEHOLDER = re.compile(r'^\s*$|^[\s—–-]+$|^(choisi|choose|select|sélection|seleccion|wähle|bitte wähl|kies|scegli|selezion|wybierz|velg|välj|vælg|valitse|seç|pilih|선택)', re.I)
VIDES = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}


class Outils(HTMLParser):
    """Outils d'une page (data-mini, data-calc) : champs visibles, valeur fixée par la page, texte du résultat hors
    replis « Sources » ; listes courtes réglées d'avance."""
    def __init__(self):
        super().__init__(); self.pile = []; self.outils = []; self.select = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in VIDES:
            if tag == 'input' and self.outils and self.pile and any(o['prof'] <= len(self.pile) for o in self.ouverts()):
                for o in self.ouverts(): o['champs'].append(a.get('id', '').split('-')[-1]); o['valeurs'].append(a.get('value', ''))
            return
        marque = 'outil' if ('data-mini' in a or 'data-calc' in a) else 'sources' if 'data-sources' in a else 'fixe' if 'data-fixe' in a else 'resultat' if 'aria-live' in a or 'data-resultat' in a else ''
        if marque == 'outil':
            self.outils.append({'nom': a.get('data-mini') or a.get('data-calc'), 'prof': len(self.pile) + 1, 'champs': [], 'valeurs': [], 'fixe': '', 'texte': '', 'fin': False})
        if tag == 'select':
            self.select = {'id': a.get('id', ''), 'options': [], 'choisi': None, 'vide': False}
            for o in self.ouverts(): o['champs'].append(a.get('id', '').split('-')[-1])
        if tag == 'option' and self.select is not None:
            self.select['options'].append([a.get('value', ''), ''])
            if a.get('value') == '' or 'disabled' in a: self.select['vide'] = True
            if 'selected' in a: self.select['choisi'] = a.get('value', '')
        if tag == 'button' and 'aria-pressed' in a:
            for o in self.ouverts(): o['champs'].append('bouton'); o['valeurs'].append(a.get('data-choix', '') if a.get('aria-pressed') == 'true' else '')
        self.pile.append((tag, marque))

    def handle_endtag(self, tag):
        if tag in VIDES: return
        while self.pile:
            t, _ = self.pile.pop()
            for o in self.outils:
                if not o['fin'] and o['prof'] > len(self.pile): o['fin'] = True
            if tag == 'select' and self.select is not None:
                opts = self.select['options']
                vide = self.select['vide'] or any(PLACEHOLDER.match(t) for _, t in opts)
                if 2 <= len(opts) <= 5 and not vide and not all(NOMBRE.fullmatch(t) for _, t in opts):
                    for o in self.ouverts(): o.setdefault('listes', []).append(self.select['id'])
                for o in self.ouverts(): o['valeurs'].append(self.select['choisi'] if self.select['choisi'] is not None else (opts[0][0] if opts else ''))
                self.select = None
            if t == tag: break

    def ouverts(self):
        return [o for o in self.outils if not o['fin']]

    def handle_data(self, d):
        if self.select is not None and self.select['options'] and self.pile and self.pile[-1][0] == 'option':
            self.select['options'][-1][1] += d.strip()
        marques = [m for _, m in self.pile]
        for o in self.ouverts():
            if 'fixe' in marques: o['fixe'] += d
            if 'resultat' in marques and 'sources' not in marques: o['texte'] += d + ' '


site = sys.argv[1].rstrip('/')
out = 'dist' if glob.glob(f'{site}/dist/**/index.html', recursive=True) else 'out'
pages = missing = 0
bad = []
vus = {}          # signature d'outil → première page qui le porte
defauts = []      # doublons et citations
avert = []
for p in sorted(glob.glob(f'{site}/{out}/**/index.html', recursive=True)):
    t = open(p, encoding='utf-8', errors='replace').read()
    if re.search(r'<meta[^>]+name="robots"[^>]+noindex', t) or 'http-equiv="refresh"' in t: continue
    url = p[len(site) + len(out) + 1:-len('index.html')] or '/'
    if SERVICE.search(url): continue
    m = re.search(r'<main\b.*?</main>', t, re.S)
    pages += 1
    if not INPUT.search(m.group(0) if m else t):
        missing += 1; bad.append(url)
    p_ = Outils(); p_.feed(m.group(0) if m else t)
    sigs = set()
    for o in p_.outils:
        # Par langue : la même page dans une autre langue porte le même outil, à bon droit.
        langue = url.strip('/').split('/')[0] if re.fullmatch(r'[a-z]{2}', url.strip('/').split('/')[0]) else ''
        # Valeurs de départ comprises (2026-11-27, défaut 34) : deux pages qui donnent à l'outil des `defaults` différents
        # (l'État, le montant de la page) ne portent pas le même outil ; 14 outils principaux étaient pris pour des doublons.
        sig = (langue, o['nom'], tuple(sorted(set(o['champs']))), ' '.join(o['fixe'].split()), tuple(o['valeurs']))
        if sig in sigs: continue
        sigs.add(sig)
        if sig in vus and vus[sig] != url:
            defauts.append(f'{url} : même outil « {o["nom"]} » (mêmes champs) que {vus[sig]} — un mini-outil seulement s\'il répond à une autre question, sinon un lien vers l\'outil avec la valeur de la page (§9.3)')
        vus.setdefault(sig, url)
        c = CITATION.search(o['texte'])
        if c:
            defauts.append(f'{url} : citation de loi « {c.group(0).strip()} » dans le résultat de « {o["nom"]} » — elle va dans out.sources, replié (§17.3)')
        for l in o.get('listes', []):
            avert.append(f'{url} : liste courte réglée d\'avance ({l}) dans « {o["nom"]} » — si le choix est décisif : des boutons, sans valeur d\'avance (`choisir`, §17.1)')
for u in bad: print(f'!! {u}')
for d in defauts: print(f'!! {d}')
for a in sorted(set(avert)): print(f'   (avertissement) {a}')  # tous (2026-11-27, défaut 28 : coupés à 20)
print(f'{site} : {pages} page(s) de contenu, {missing} sans simulateur, {len(defauts)} défaut(s) d\'outil (doublon, citation)')
if pages == 0: sys.exit('0 page examinée : le contrôle a échoué (RECETTE §0).')
sys.exit(1 if missing or defauts else 0)

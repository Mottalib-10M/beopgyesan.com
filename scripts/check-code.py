#!/usr/bin/env python3
"""Contrôles du CODE source (pas du build) : défauts relevés par les testeurs naïfs du 2026-11-14 sur 32 sites
(MASTERFACTORY §17.9). Usage : python3 scripts/check-code.py .   ·   python3 scripts/check-code.py --test

1. Barre fixée ou collante en bas d'écran (`fixed`/`sticky` + `bottom-0`, `bottom: 0`) dans src/ : elle recouvrait
   des champs et coupait le verdict (vorlagenrechner.de, ztlorari.it…). Rappel du résultat = ligne en tête de
   l'outil (`components/calc/kit.tsx`). Admis : le bandeau de consentement, ou une ligne qui porte `bas-ecran-admis`.
2. `Math.abs` dans un formateur (src/lib/fmt*.ts, format*.ts) qui ne remet pas le signe sur la même ligne : un écart
   signé perdait son signe (sapetrolprice.com). Un montant volontairement sans signe porte `sans signe :` et la raison.
3. Test qui lit dist/ sans passer par `tests/_dist.ts` : lancé avant le build, il cassait la CI (btpnetto.it,
   `describe.skipIf` ne protège pas le corps du describe, qui s'exécute quand même).
4. Champ mot de passe (`type="password"`) dans src/ : un compte se crée et s'ouvre par code e-mail, jamais par
   mot de passe (§15.10, 2026-11-17). Un secret d'API saisi par l'utilisateur porte `secret-admis`.
Sortie 1 au moindre écart.
"""
import os, re, sys

BAS = re.compile(r'\b(fixed|sticky)\b[^\n]*\bbottom-0\b|\bbottom-0\b[^\n]*\b(fixed|sticky)\b|position:\s*(fixed|sticky)[^\n]*bottom:\s*0|bottom:\s*0[^\n]*position:\s*(fixed|sticky)')
SIGNE = re.compile(r"""['"`](\+|-|−|\\u2212)['"`]|signDisplay|sans signe :|\bsigne?\b|\bsign\w*|\$\{s\}""")
# Math.abs passé tel quel à un formateur ou dans un gabarit ; ailleurs (comparaison, calcul de centimes) aucun signe
# n'est perdu à l'affichage. shortcut: lecture ligne à ligne, une valeur absolue rangée dans une variable puis formatée
# plus bas échappe au contrôle ; passer à une analyse du code si un site retombe dans le défaut ainsi.
ABS = re.compile(r'(?:\b(?:format\w*|fmt\w*|nf\w*|\.format|toFixed|toLocaleString)\(\s*|\$\{\s*)Math\.abs\(')


def abs_affiche(l: str) -> bool:
    """Vrai si un Math.abs passé à un formateur n'est pas suivi d'une comparaison (« Math.abs(x) < 10 ? … »)."""
    for m in ABS.finditer(l):
        i, prof = m.end(), 1
        while i < len(l) and prof:
            prof += {'(': 1, ')': -1}.get(l[i], 0); i += 1
        if not re.match(r'\s*(?:[<>]=?|[=!]==?)', l[i:]): return True
    return False


DIST = re.compile(r"""['"`/]dist['"`/]|join\(\s*['"`]dist""")
ADMIS_BAS = {'ConsentBanner.astro'}


def defauts_fichier(chemin: str, texte: str) -> list[str]:
    nom = os.path.basename(chemin); out = []
    lignes = texte.split('\n')
    if '/src/' in '/' + chemin.replace(os.sep, '/') and nom not in ADMIS_BAS and re.search(r'\.(tsx|ts|astro|css|jsx|js|mjs)$', nom):
        for i, l in enumerate(lignes, 1):
            if BAS.search(l) and not l.lstrip().startswith(('*', '//', '/*')) and 'bas-ecran-admis' not in l and not re.search(r'\blg:(fixed|sticky)\b', l):
                out.append(f'{chemin}:{i} barre fixée en bas d’écran (recouvre les champs) → ligne de rappel en tête de l’outil, kit.tsx (§17.9)')
    if '/src/' in '/' + chemin.replace(os.sep, '/') and re.search(r'\.(tsx|ts|astro|jsx|js|html)$', nom):
        for i, l in enumerate(lignes, 1):
            if re.search(r'''type=["'{]*password''', l) and 'secret-admis' not in l and not l.lstrip().startswith(('*', '//', '/*')):
                out.append(f'{chemin}:{i} champ mot de passe → connexion par code e-mail, sans mot de passe (§15.10)')
    if re.search(r'/src/lib/(fmt|format)[^/]*\.ts$', '/' + chemin.replace(os.sep, '/')):
        for i, l in enumerate(lignes, 1):
            if abs_affiche(l) and not l.lstrip().startswith(('*', '//', '/*')) and not SIGNE.search(l):
                out.append(f'{chemin}:{i} Math.abs dans un formateur sans remettre le signe → formatEcart (signDisplay), ou « sans signe : raison » (§17.9)')
    if re.search(r'/tests?/.*\.test\.[jt]sx?$', '/' + chemin.replace(os.sep, '/')) and DIST.search(texte) and not re.search(r"""from\s+['"]\.{1,2}/(tests/)?_dist['"]""", texte):
        out.append(f'{chemin} lit dist/ sans tests/_dist.ts (pagesDist, lireDist, itDist) : casse la CI quand les tests passent avant le build (§17.9)')
    return out


def parcourir(racine: str) -> list[str]:
    out = []
    for base in ('src', 'tests', 'test'):
        for d, sous, fichiers in os.walk(os.path.join(racine, base)):
            sous[:] = [s for s in sous if s not in ('node_modules', 'dist', '.astro', 'fixtures')]
            for f in fichiers:
                p = os.path.join(d, f)
                try: out += defauts_fichier(os.path.relpath(p, racine), open(p, encoding='utf-8').read())
                except (UnicodeDecodeError, OSError): pass
    return out


def test() -> int:
    cas = [
        ('src/components/calc/kit.tsx', '<div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">', 1),
        ('src/components/calc/kit.tsx', '<div className="sticky bottom-0 bg-white">', 1),
        ('src/components/calc/kit.tsx', '<div className="lg:sticky lg:top-20">', 0),
        ('src/components/calc/kit.tsx', '<div className="fixed bottom-0 bas-ecran-admis">', 0),
        ('src/components/calc/kit.tsx', ' * `scripts/check-code.py` refuse `fixed`/`sticky` + `bottom-0` dans src/.', 0),
        ('src/components/ConsentBanner.astro', 'class="fixed inset-x-0 bottom-0"', 0),
        ('src/styles/global.css', '.barre { position: fixed; bottom: 0; }', 1),
        ('src/lib/fmt.ts', "export const dc = (c: number) => `${formatNumber(Math.abs(c), 0)}c`;", 1),
        ('src/lib/fmt.ts', "export const dc = (c: number) => `${c < 0 ? '-' : '+'}${formatNumber(Math.abs(c), 0)}c`;", 0),
        ('src/lib/fmt.ts', "export const prix = (c: number) => formatNumber(Math.abs(c)); // sans signe : un prix n'est jamais négatif", 0),
        ('src/lib/format.ts', '  const v = Math.abs(value) < 0.5 && decimals === 0 ? 0 : value;', 0),
        ('src/lib/fmt.ts', 'export const r = (x: number) => fmt(Math.abs(Math.round(x)), 0);', 1),
        ('src/lib/format-l.ts', '  const cents = Math.round(Math.abs(v) * 100) % 100 !== 0;', 0),
        ('src/lib/format.ts', "  return `${s}${formatNumber(Math.abs(x), d, lang)} ${Math.abs(x) === 1 ? w[0] : w[1]}`;", 0),
        ('src/lib/fmt.ts', "export const money = (x: number) => formatMoney(Math.abs(x) < 10 && x !== 0 ? x : Math.round(x));", 0),
        ('src/lib/format-l.ts', "export const plural = (n: number, one: string) => `${formatNumberL(n)} ${Math.abs(n) === 1 ? one : one + 's'}`;", 0),
        ('src/lib/engine/calc.ts', 'const x = Math.abs(a - b);', 0),
        ('tests/coerenza.test.ts', "import { readdirSync } from 'node:fs';\ndescribe.skipIf(!existsSync('dist'))('x', () => { const p = readdirSync('dist/it'); });", 1),
        ('tests/coerenza.test.ts', "import { pagesDist, itDist } from './_dist';\nconst p = pagesDist('dist/it');", 0),
        ('tests/moteur.test.ts', "import { calc } from '../src/lib/engine';", 0),
        ('src/pages/login.astro', '<input id="pw" type="password" name="password">', 1),
        ('src/app/login/page.tsx', "<Input id=\"key\" type={'password'} />", 1),
        ('src/app/connect/page.tsx', '<Input id="api-secret" type="password" /> {/* secret-admis */}', 0),
        ('src/app/login/page.tsx', '<Input id="code" inputMode="numeric" autoComplete="one-time-code" />', 0),
    ]
    ko = 0
    for chemin, texte, attendu in cas:
        n = len(defauts_fichier(chemin, texte))
        if n != attendu: ko += 1; print(f'ÉCHEC {chemin} : {n} défaut(s) au lieu de {attendu} — {texte[:70]}')
    print(f'check-code --test : {len(cas) - ko}/{len(cas)} cas justes')
    return 1 if ko else 0


if __name__ == '__main__':
    if '--test' in sys.argv: sys.exit(test())
    racine = sys.argv[1] if len(sys.argv) > 1 else '.'
    d = parcourir(racine)
    for x in d: print('!!', x)
    print(f'check-code : {len(d)} défaut(s)' if d else 'check-code : 0 défaut (barre en bas, formateurs, tests sur dist/)')
    sys.exit(1 if d else 0)

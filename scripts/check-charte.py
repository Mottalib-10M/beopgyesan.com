#!/usr/bin/env python3
"""check-charte.py — contraste des couples fond / texte de la charte, sans navigateur (2026-11-27, site 24).

La pastille d'accent du logo (`bg-flag-red … text-white` dans BaseLayout.astro) n'était vue qu'au check-contraste, sous
le verrou Playwright, après tout le statique (blanc sur #C96A0A : 3,78:1, 18 pages). Ici : chaque élément du code
(.astro, .tsx, .jsx) qui pose À LA FOIS un fond `bg-<couleur>` et un texte `text-<couleur>` de la charte (variables
`--color-*` de src/styles/global.css, plus white et black) doit atteindre 4,5:1 (3:1 pour un gros texte : text-2xl et
plus, ou text-xl en gras). Les variantes (hover:, sm:…) et les opacités (/80) ne sont pas lues. Un élément sans couleur
de texte propre hérite de son parent : non lu ici, check-contraste le voit au navigateur.
Usage : python3 check-charte.py <site>   → code 1 si un couple est trop pâle.  --test : cas bons et mauvais.
"""
import glob, os, re, sys

def lum(h):
    h = h.lstrip('#'); h = ''.join(c * 2 for c in h) if len(h) == 3 else h[:6]
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)

def couleurs(css):
    c = {'white': '#ffffff', 'black': '#000000'}
    c.update({k: v for k, v in re.findall(r'--color-([\w-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\b', css)})
    return c

CLASSE = re.compile(r'\bclass(?:Name)?=(?:"([^"]*)"|\'([^\']*)\'|\{`([^`]*)`\})')

def couple(liste, coul, ligne):
    t = [x for x in liste.split() if ':' not in x and '/' not in x]
    bg = [x[3:] for x in t if x.startswith('bg-') and x[3:] in coul]
    fg = [x[5:] for x in t if x.startswith('text-') and x[5:] in coul]
    if not bg or not fg: return []
    gros = any(re.fullmatch(r'text-[2-9]xl', x) for x in t) or ('text-xl' in t and any(x in t for x in ('font-bold', 'font-extrabold', 'font-black')))
    seuil = 3 if gros else 4.5
    r = ratio(coul[bg[-1]], coul[fg[-1]])
    return [(ligne, f'bg-{bg[-1]} / text-{fg[-1]} : {r:.2f}:1 < {seuil}:1 ({coul[bg[-1]]} / {coul[fg[-1]]})')] if r < seuil else []

def fautes(code, coul):
    out = []
    for m in CLASSE.finditer(code):
        brut = m.group(1) or m.group(2) or m.group(3) or ''
        # Gabarit `… ${on ? 'bg-x text-white' : 'text-y'}` : chaque branche avec la partie fixe, jamais les deux mêlées.
        fixe = re.sub(r'\$\{[^}]*\}', ' ', brut)
        branches = [a or b for e in re.findall(r'\$\{([^}]*)\}', brut) for a, b in re.findall(r"'([^']*)'|\"([^\"]*)\"", e)]
        for liste in [fixe] + [fixe + ' ' + b for b in branches]:
            out += couple(liste, coul, code.count('\n', 0, m.start()) + 1)
    return list(dict.fromkeys(out))

def main(site):
    css = ''.join(open(f, encoding='utf-8').read() for f in glob.glob(os.path.join(site, 'src/styles/*.css')))
    coul = couleurs(css); n = 0; bad = []
    for f in sorted(glob.glob(os.path.join(site, 'src/**/*.*'), recursive=True)):
        if not f.endswith(('.astro', '.tsx', '.jsx')): continue
        n += 1
        bad += [f'{os.path.relpath(f, site)}:{l} — {msg}' for l, msg in fautes(open(f, encoding='utf-8').read(), coul)]
    print(f'check-charte : {n} fichier(s), {len(coul) - 2} couleur(s) de la charte, {len(bad)} couple(s) fond / texte trop pâle(s)')
    for b in bad: print('  ✗ ' + b)
    return 1 if bad else 0

def test():
    c = couleurs('--color-flag-red: #C96A0A; --color-flag-red-dark: #9A4F06; --color-navy-900: #0f172a;')
    assert fautes('<span class="rounded bg-flag-red px-1 text-sm text-white">Cost</span>', c), 'pastille pâle non vue'
    assert not fautes('<span class="bg-flag-red-dark text-white">Cost</span>', c)
    assert not fautes('<h1 class="bg-flag-red text-3xl text-white">Gros</h1>', c)       # gros texte : 3:1 suffit
    assert not fautes('<a class="hover:bg-flag-red text-white bg-navy-900">x</a>', c)    # variante ignorée
    assert not fautes('<p class="bg-flag-red">hérite</p>', c)                           # sans couleur propre
    assert fautes('<b className={`x bg-flag-red text-white`}>y</b>', c)
    assert not fautes("<b className={`p-1 ${on ? 'bg-flag-red-dark text-white' : 'text-navy-900 bg-white'}`}>y</b>", c)  # branches séparées
    assert fautes("<b className={`p-1 ${on ? 'bg-flag-red text-white' : 'x'}`}>y</b>", c)
    assert abs(ratio('#ffffff', '#C96A0A') - 3.78) < 0.02
    print('check-charte --test : ok')

if __name__ == '__main__':
    if '--test' in sys.argv: test(); sys.exit(0)
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else '.'))

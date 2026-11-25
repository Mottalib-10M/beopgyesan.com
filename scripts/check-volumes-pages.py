#!/usr/bin/env python3
"""§2.0.2 (2026-11-14) : somme des volumes exacts des requêtes-cibles des pages d'un site >= 100 000.
Usage : check-volumes-pages.py <fichier site\trequête\ttranche> <site> [--test]"""
import sys, math, re
G = {'1M':(1e6,1e7),'100k':(1e5,1e6),'10k':(1e4,1e5),'1k':(1e3,1e4),'100':(100,1e3),'10':(10,100)}
def val(t):
    t = re.sub(r'\s', '', t)
    for k in ['1M','100k','10k','1k','100','10']:
        if t.startswith(k): a,b = G[k]; return math.sqrt(a*b)
    return 0.0
def total(lines, site):
    vu, s = set(), 0.0
    for l in lines:
        c = l.rstrip('\n').split('\t')
        if len(c) >= 3 and c[0] == site and c[1].lower() not in vu:
            vu.add(c[1].lower()); s += val(c[2])
    return s, len(vu)
if '--test' in sys.argv:
    assert round(total(['a\tx\t10k-100k','a\tx\t10k-100k','a\ty\t1k-10k','b\tz\t1M-10M'],'a')[0]) == 31623+3162
    print('OK test'); sys.exit(0)
f, site = sys.argv[1], sys.argv[2]
s, n = total(open(f, encoding='utf-8'), site)
print(f'{site} : {round(s):,} recherches/mois sur {n} requêtes'.replace(',', ' '))
if s < 100000: print('ÉCHEC §2.0.2 : sous 100 000 — ajouter des pages sur des têtes mesurées'); sys.exit(1)

# Passage d'un site Astro 6 à Astro 7 (alertes Dependabot)

Testé sur kalendercuti.com le 2026-11-14 : astro 6.4.8 → 7.4.12, @astrojs/react 5.0.7 → 7.1.9,
@astrojs/sitemap 3.7.4 → 3.7.5, sharp 0.34.5 → 0.35.5 (Vite 7 → 8). `npm audit` à 0, Dependabot à 0,
site identique pour le visiteur. Environ 10 min par site, surtout `npm run check`.

## Étapes

```bash
cd <site>
git status --short            # propre, sinon on s'arrête
git pull --rebase
npm ci
T=$(mktemp -d)
npm run build && cp -R dist "$T/dist-before"

# Mettre à jour astro et SEULEMENT les intégrations présentes (npm ls --depth=0 | grep @astrojs)
npm install astro@^7.4.12 @astrojs/react@^7.1.9 @astrojs/sitemap@^3.7.5
npm install -D sharp@^0.35.5
```

Si le site utilise `@tailwindcss/typography` (sa dernière version, 0.5.20, fige encore postcss-selector-parser 6.0.10,
vulnérable), ajouter dans `package.json`, puis `npm install` :

```json
"overrides": {
  "@tailwindcss/typography": { "postcss-selector-parser": "^6.1.6" }
}
```

Dans `astro.config.mjs`, ajouter les deux réglages (dans `defineConfig({ ... })`, `cssTarget` dans le bloc `vite`
existant) :

```js
  // Astro 7 : le défaut passe à 'jsx' (blancs retirés selon les règles JSX). true = rendu d'Astro 6.
  compressHTML: true,
  // Astro 7 (Vite 8) : la CSS est minifiée par lightningcss avec la cible « esnext » d'Astro, ce qui retire les
  // préfixes encore utiles (-webkit-backdrop-filter, Safari < 18). safari16 garde aussi les @media en min-width.
  vite: { build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16', 'ios16'] }, /* plugins, define… */ },
```

Puis :

```bash
npm audit                      # 0 attendu
npm run build && cp -R dist "$T/dist-after"
bash ~/Documents/GitHub/_trame/_template/scripts/astro7/compare.sh "$T/dist-before" "$T/dist-after"
~/Documents/GitHub/_trame/avec-verrou-playwright.sh npm run check; rc=$?; echo rc=$rc
python3 ~/Documents/GitHub/_trame/_template/scripts/check-motcle.py dist
git add astro.config.mjs package.json package-lock.json
git -c user.name="Radif Partners" -c user.email="amradif@gmail.com" commit -m "Dépendances : Astro 7 …" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

## Résultat attendu de compare.sh

- `pages N N identiques` et `champs differents: aucun` (titres, descriptions, H1, liens, meta, JSON-LD, texte
  visible ; un blanc à côté d'une balise de bloc ou d'un `<br>` est ignoré, il ne se voit pas).
- Aucun fichier non HTML différent hors `_astro` (sitemaps, robots.txt identiques à l'octet).
- HTML normalisé : les pages différentes le sont « par des blancs seulement » ; aucune ligne `AUTRE QUE DES BLANCS`.
- CSS : aucun préfixe `-webkit-` retiré, aucune `@media` en syntaxe de plage (`width>=`).

Différences normales, à ignorer : noms hachés et découpage des JS (`rolldown-runtime`, `jsx-runtime`), script
interne `astro-island`, `uid` des îlots, scripts en ligne minifiés autrement, CSS sérialisée autrement
(`calc(1.5 / 1)`, espaces dans `color-mix`, `rounded-full` à 2147483647px), quelques préfixes `-webkit-` en plus.

## Pièges

- **Oublier `cssTarget`** : `-webkit-backdrop-filter` disparaît (flou cassé sur Safari < 18) et les `@media`
  passent en `(width>=640px)`, ignorées avant iOS 16.4. Ne pas descendre à `safari15` : toutes les couleurs oklch
  sont réécrites en lab().
- **`compressHTML`** : sans le réglage, le HTML perd les blancs entre balises. Sur kalendercuti aucun mot visible ne
  s'est collé, mais un site avec `<span>a</span> <em>b</em>` afficherait « ab ». On garde `true` partout.
- **Node ≥ 22.23.4** exigé par astro 7.4 et @astrojs/react 7.1. Le workflow `node-version: 22` prend la dernière
  22.x ; un workflow figé plus bas cassera au déploiement.
- **`.npmrc` avec `legacy-peer-deps=true`** : le workflow fait `npm ci --legacy-peer-deps` ; vérifier qu'il passe
  sur le nouveau lockfile.
- Code à chercher avant de lancer (rien sur kalendercuti) : `src/fetch.ts` (nom réservé par Astro 7) ; plugins
  remark/rehype (installer `@astrojs/markdown-remark` et `markdown.processor: unified()`) ; option `babel` de
  `react()` (supprimée) ; `getContainerRenderer` ; constantes de `astro:transitions` ; clés `experimental`.
- Le nouveau compilateur (Rust) refuse les balises non fermées et ne corrige plus le HTML mal imbriqué
  (`<div>` dans `<p>`) : erreur au build ou HTML différent, à corriger dans la source.
- Sites avec Preact, Svelte, Vue ou MDX : passer aussi leur intégration à la version compatible Vite 8.
- Sites qui optimisent des images (`astro:assets`, sharp) : comparer aussi les images du dist.
- Ne pas mettre vitest à jour (4.x non signalé ; 5.x est une autre migration).

## Fichiers

- `compare.sh <avant> <apres>` : lance tout ce qui précède.
- `cmp.py` : champs SEO et texte visible, page par page.
- `norm2.py` : HTML normalisé pour diff (`diff <(python3 norm2.py a.html) <(python3 norm2.py b.html)`).
- `txt.py` : texte visible d'une page, une phrase par ligne, pour regarder une différence de près.

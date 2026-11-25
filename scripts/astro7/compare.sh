#!/usr/bin/env bash
# Compare deux dist Astro (avant/après mise à jour). Usage : compare.sh <dist-avant> <dist-apres>
set -u
H="$(cd "$(dirname "$0")" && pwd)"; A="$1"; B="$2"
echo "== Champs SEO et texte visible (toutes les pages)"
python3 "$H/cmp.py" "$A" "$B"
echo "== Fichiers non HTML (hors _astro)"
for f in $(cd "$A" && find . -type f ! -name '*.html' ! -path './_astro/*'); do cmp -s "$A/$f" "$B/$f" || echo "  DIFF $f"; done
echo "== HTML normalisé (hachages, scripts, uid des îlots retirés)"
n=0; ws=0
for f in $(cd "$A" && find . -name '*.html'); do
  [ -f "$B/$f" ] || { echo "  ABSENTE $f"; continue; }
  if ! diff -q <(python3 "$H/norm2.py" "$A/$f") <(python3 "$H/norm2.py" "$B/$f") >/dev/null; then
    n=$((n+1))
    if [ "$(python3 "$H/norm2.py" "$A/$f" | tr -d ' \n\t' | shasum)" = "$(python3 "$H/norm2.py" "$B/$f" | tr -d ' \n\t' | shasum)" ]; then ws=$((ws+1)); else echo "  AUTRE QUE DES BLANCS : $f  (diff <(python3 $H/norm2.py $A/$f) <(python3 $H/norm2.py $B/$f))"; fi
  fi
done
echo "  $n page(s) différente(s), dont $ws par des blancs seulement"
echo "== CSS : préfixes -webkit- retirés (doit être vide)"
X=$(mktemp -d)
for s in A B; do d=${!s}; cat "$d"/_astro/*.css 2>/dev/null | sed 's/}/}\n/g; s/;/;\n/g' > "$X/$s.css"; done
diff "$X/A.css" "$X/B.css" | grep '^<' | grep -- '-webkit-' | grep -v '@media' || true
echo "== CSS : @media en syntaxe de plage (doit être vide avec cssTarget safari16)"
grep -E '@media ?\((width|height) ?[<>]' "$X/B.css" | head -5 || true
rm -rf "$X"

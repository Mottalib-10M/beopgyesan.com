# beopgyesan.com — rapport de construction (en cours)

État au 2026-11-25, 21 h :
- Volumes : `~/Documents/GitHub/reports/kr-litiges-volumes-2026-11-25.csv` (164 438, GO). SERP : `kr-litiges-serp-2026-11-25.md` (GO, 3 CLONE).
- Config `_trame/_cfg-beopgyesan.com.json`, site généré, npm install fait.
- FAIT : params `src/data/params-2026.json` (3 recherches officielles, ~90 sources law.go.kr / scourt / mohw / fsc), moteur `src/lib/engine/*` + 42 tests verts,
  accueil pilier (`src/content/accueil.ts`, mini `sosongbiyong`), page méthode, pages de service, embeds, charte §10.5, favicon.
- FAIT (21 h 45) : 25 pages outils (8 sous-agents), build 72 pages, tous les contrôles sans navigateur verts SAUF check-regles « chiffres à revoir » :
  RE_MAJ n'a aucun mot coréen (확인일/업데이트) → la date « 법령 확인일 » de l'accueil n'est pas vue. Défaut de trame ; modifier le contrôle a été refusé (à juste titre), à corriger dans _trame.
- Contrôles navigateur : premier écran, contraste, saisie verts ; check-layout 1 défaut (le test tape 99 999 999 dans le 소가 de l'accueil, valeur légitime ; plafond technique 100억 : faux positif pour un montant de procès, non contourné).
- Tour 1 testeurs (8e2944e) : 6/6/5 · 7/6/5 · 7/7/7 → non validé ; corrections dans test-naif-2026-11-25/synthese.md.
- Tour 2 (4dd1dc7) : 7/6/6 · 8/6/6 · 8/7/6 → non validé ; corrections dans tour2/synthese.md.
- Tour 3 (22122c5) lancé : test-naif-2026-11-25-tour3/.
- Réforme du 2026-10-02 (검찰청 → 공소청) : gosojang renvoie aux voies de recours de l'avis de décision (articles du 형사소송법 possiblement renumérotés : non relus).

Points de droit non tranchés (sources contradictoires) : 등기촉탁 수수료 du 임차권등기명령 (3 000 / 4 000 / 18 000 원, non compté) ;
ordre arrondi/9-10 du 전자소송 ; région de l'ex-광주광역시 après la fusion du 2026-07-01 ; chiffres 신복위 issus de copies archivées (site injoignable).

Défauts de trame relevés : libelles-trame sans entrée ko ; check-cookies ne reconnaît pas la négation coréenne ; LegalIdentity sans libellés ko ;
gen-flag-icon sans 'kr' ; check-domaines ne gère pas .kr ; MethodPage du gabarit = copie allemande d'un autre site.

- check-regles : RE_MAJ sans coréen ; check-trame DISCLAIMER : seul « 참고용 » reconnu en coréen (ajouté au pied de page).

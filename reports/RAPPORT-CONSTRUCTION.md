# beopgyesan.com — rapport de construction

## État au 2026-11-26 (portage de la trame 2026-11-25 fait ; tours 6 à 8 testés, NON VALIDÉ)

| Tour | Commit | Testeur 1 | Testeur 2 | Testeur 3 |
|---|---|---|---|---|
| 6 | 6483c4d | 7/7/7 | 7/7/8 | 6/6/8 |
| 7 | 1556c61 | 7/7/8 | 7/7/8 | 6/6/7 |
| 8 | 3717963 | 7/7/7 | 7/7/8 | 6/6/7 |

Corrections du tour 8 faites dans b906d8e (npm run check = 0), NON testées (prochain tour : dossier `reports/test-naif-2026-11-26-tour09`, mêmes gestes : `/ko/ /ko/apryu/ '/ko/beomchikgeum/|choisir=#p-beomchikgeum-beomchik-inf=5' /ko/imgeum-chebul/ /ko/minsa-sosong/ --langue=ko-KR`).
Ce qui bloque le senior (6/6/7 trois tours de suite) : le chemin du débiteur (papier du tribunal reçu) et le texte de fond chargé d'articles de loi, à replier en `<details>` sous le résultat (§3 de la recette de portage, non fait sur les 25 pages) ; deux calculateurs de frais de procès qui se recoupent (accueil et 민사소송), à arbitrer.

Verrou Playwright saturé (30 à 40 processus en attente, délais dépassés) : check et captures lancés hors verrou après échec de `lockf -t 600`, en vérifiant qu'aucun captures.mjs ne tournait.
Dates : listes 연/월/일 (« 2026년 ») au lieu d'un champ de nombre qui affichait « 2,026 » (5 calculateurs).
Pension : « 국민연금 안심통장 » insaisissable (국민연금법 제54조의2, 제58조 제3항).

- Trame portée (commits c13337f et 9419d25) : mini-etat, MentionExemple, NumberField, Toggle, Sources, scripts de contrôle, tests trame copiés ; libelles-trame, mini-types, format (formatWon/formatMan gardés), MiniSim (couleurs du site gardées), MiniSimAutonome, BaseLayout (charte gardée, `sub`, `navChoix`, `details name="menu"`) fusionnés. Libellés ko du repli gardés (« ▸ 더 입력하기 », « 현재 입력값 »).
- Menu par situation : 5 rubriques (« 빚을 갚기 어려워요 », « 돈을 받거나 지켜야 해요 », « 고소하거나 고소당했어요 », « 교통 벌금·사고 », « 해고됐거나 월급을 못 받았어요 »), chacune avec une ligne `sub`. Pas de choix de pays/État (site d'un seul pays).
- 임금체불 : la date (연/월/일) remplace le nombre de jours ; jours comptés jusqu'à aujourd'hui (Séoul). Lignes secondaires en « 자세히 ».
- 1심 : glosé « 첫 재판(1심) » dans les calculateurs et à la première occurrence des pages.
- 범칙금 au-delà de 80 km/h : ce n'est pas un 범칙행위. 80-100 km/h : 30만 원 이하 벌금 ou 구류 (도로교통법 제154조 제9호) ; > 100 km/h : 100만 원 이하 (제153조 제2항 제2호) ; 3 fois > 100 km/h : 1 an de prison ou 500만 원 (제151조의2). Montant de 범칙금 retiré du tableau et du calculateur (params `traffic.criminalSpeed`, source `doro154`). Sources : texte des articles (korea.legal, à jour au 2025-04-01) et korea.kr (정책브리핑, 2020-12-10) ; law.go.kr indisponible pendant la vérification : à relire sur law.go.kr.
- Calculateurs secondaires des pages : `client:load` au lieu de `client:visible` (check-saisie : une saisie avant hydratation était écrasée).
- Non vérifié : points (벌점) en zone école au-delà de 80 km/h (params : 120, peut-être 160/200 si le doublement du 별표28 s'applique).

## Historique (2026-11-25, pause)

État au 2026-11-25, fin de session. Pause demandée par le coordinateur : une refonte de la trame doit être portée dans ce site avant tout nouveau tour.

## Validation testeurs naïfs : NON VALIDÉ
Notes Clarté / Facilité / Utilité, testeurs 1 / 2 / 3, seuil 7 :

| Tour | Commit | Testeur 1 | Testeur 2 | Testeur 3 |
|---|---|---|---|---|
| 1 | 8e2944e | 6/6/5 | 7/6/5 | 7/7/7 |
| 2 | 4dd1dc7 | 7/6/6 | 8/6/6 | 8/7/6 |
| 3 | 22122c5 | 7/7/6 | 8/7/6 | 7/7/6 |
| 4 (dernier testé) | d1212bf | 8/7/8 | 7/6/8 | 6/6/8 |

- Les corrections du tour 4 sont faites et commitées. Le dossier `reports/test-naif-2026-11-25-tour5/` contient version.txt et les captures, mais AUCUN testeur n'y a été lancé (pause).
- Conséquence : `check-test-naif.py` lit le dossier tour5, qui n'a pas de rapport, et échoue. Avant de relancer : refaire les captures après le portage de la trame, puis lancer 3 testeurs dans un nouveau dossier.

## Ce que les testeurs reprochent encore (tour 4)
1. **Accueil.** Le haut de page « 소송비용 » parle à celui qui réclame de l'argent, ce qui fait fuir le débiteur et le pressé. → Corrigé après le tour, mais pas retesté : intro « 못 받은 월급, 벌금, 압류, 빚… », débiteur rassuré.
2. **Champs repliés.** « ▸ 더 자세히 … 지금: » se lisait comme un bug. → Devenu « 더 입력하기 / 현재 입력값 ». Pas retesté ; la refonte de la trame touchera probablement ce point.
3. **임금체불.** Le 퇴직금 était caché ; le plafond 700 + 700 / 1 000만 se lisait comme une erreur ; on ne savait pas qui paie les intérêts. → Corrigé. Reste à faire : le nombre de jours se saisit à la main, une date de départ avec calcul automatique serait mieux.
4. **압류.**
   - « 월급 250 + 통장 250 » se lisait comme 500 protégés.
   - L'angle créancier était mélangé à celui du débiteur.
   - La colonne 185만 était répétée sous chaque montant.
   - Rien n'expliquait le délai de 2 semaines du 지급명령.
   → Les quatre points sont corrigés.
5. **Liste des 25 calculateurs.** Le jargon n'était pas expliqué (개인워크아웃, 신속채무조정, 임차권등기명령…). → Une ligne en mots simples sous chaque lien (ko).
6. **범칙금.**
   - Le lien vers 과태료 était trop bas ; c'est désormais un bouton dans le résultat.
   - La phrase sur le 즉결심판 se lisait à l'envers ; elle est réécrite.
   - Non traité : pour plus de 80 km/h, le tableau affiche un montant alors que l'alerte parle de voie pénale (à revérifier sur 시행령 별표8).
7. **Mots non expliqués.** 1심, 공동인증서 : une aide a été ajoutée sur 공동인증서 (« 잘 모르면 '아니요' »), mais 1심 n'est toujours pas expliqué.

## Contrôles (`npm run check`)
- Tous verts, sauf trois points :
  - **check-regles** : « pas de date de mise à jour visible ». RE_MAJ ne connaît aucun mot coréen, c'est un défaut de trame. Modifier la copie du contrôle a été refusé, à juste titre.
  - **check-layout** : 1 faux positif. Le test tape 99 999 999 dans le 소가 de l'accueil, une valeur légitime pour un procès ; le plafond technique est de 100억. Non contourné.
  - **check-premier-ecran** : vert (0 page fautive), après réduction des marges du héros de l'accueil.
- vitest : 92 tests verts. Build : 72 pages, avec 0 lien mort.

## Domaines (rien acheté)
- Préféré : **beopgyesan.com**.
- Libres : sosongbi.com, korealegalcost.com, sosonggyesan.com, sosongbiyong.com, apryugyesan.com.
- Pris : beopbiyong.com. Le .kr n'a pas été vérifié, car check-domaines ne le gère pas. Détail dans `reports/DOMAINES.md`.

## Contenu
- Paramètres : `src/data/params-2026.json`, avec environ 90 sources officielles (law.go.kr, scourt, mohw, fsc, moel…).
- Moteur : `src/lib/engine/*`. Bug d'arrondi du 인지대 corrigé : 5천만 donne bien 230 000.
- 25 pages outils ko/en, une page méthode, un accueil pilier.
- Réforme du 2026-10-02 (검찰청 → 공소청) : prise en compte dans gosojang et eumju, avec renvois prudents aux articles.

## Points de droit à faire relire
- 등기촉탁 수수료 (임차권등기명령) non compté.
- Ordre arrondi / -10 % du 전자소송.
- Région de l'ex-광주 après la fusion du 2026-07-01.
- Chiffres 신복위 tirés de copies archivées.
- Échéance du 새출발기금 au 2026-12-31.
- Articles et arrêts cités de mémoire : 채무자회생법 556/557/567, 2006도346, 2016다35833, 2017다16778, 2023다302838.
- Numérotation du 형사소송법 après la réforme 공소청.
- Amendes moto, bus et camion non paramétrées.
- Cas des années bissextiles dans `sursis`.
- Formule d'annuité codée dans minis/sinsok.ts.

## Défauts de trame relevés
- libelles-trame : pas d'entrée ko.
- check-cookies : ne reconnaît pas la négation coréenne.
- check-trame : DISCLAIMER ne reconnaît que « 참고용 » en coréen.
- check-regles : RE_MAJ n'a pas de coréen.
- check-layout : faux positif « valeur trop grande » sur les montants.
- LegalIdentity : pas de libellés ko.
- gen-flag-icon : pas de 'kr'.
- check-domaines : ne gère pas le .kr.
- MethodPage du gabarit : copie allemande d'un autre site.
- captures.mjs : ne capture aucune page du sitemap, seulement l'accueil et les pages passées en `--aussi`.

## Icône (à copier par l'éditeur, non copiée)
`public/favicon.svg` : « 법 » sur bleu #0047A0, coin rouge.

## Git
Dépôt local uniquement, sans remote ni push. Dernier commit : d7ed57b (prêt pour le tour 5 ; captures du tour 5 faites sur ce commit, aucun testeur lancé).

# beopgyesan.com — rapport de construction

## 2026-11-27 (soir) : correction de fond + factory D7, D8, D9 — VALIDÉ au tour 12 (7,7 / 8,0 / 7,3)

Correction de fond (commit ac25a61) :
- Faux : le bandeau du 지급명령 disait « 1,000만 원… 72,680원 » en dur, même quand le lecteur tapait 1 500만 (résultat 74,880원).
  Maintenant : « 청구 원금을 넣으면 신청 비용과, 채무자가 이의했을 때 더 낼 돈이 바로 나옵니다. » puis le chiffre dans
  « 예시: … » (`<!--ex-->`, `exempleEnLigne`, `data-exemple-texte="jigeup"`), caché à la première saisie. Même défaut corrigé
  de la même façon sur 민사소송, 해고예고수당, 변호사비 (ko + en). Rendu fait une fois dans ContentPage.astro. Test :
  `tests/site-2026-11-27-bandeau.test.ts`. Vu au navigateur (tour 12, cas 09) : bandeau sans chiffre, 74,880원.
- Accueil : « 사람 수 (나 + 상대방) » devient « 돈을 갚을 사람 수 (나는 빼고) » (champ `debiteurs`, même libellé et aide qu'au
  지급명령 ; parties = debiteurs + 1 ; ligne du 송달료 « × N명, 나 포함 »).
- 범칙금 : le gros chiffre nomme l'infraction (« 운전 중 휴대전화 사용: 경찰이 직접 준 딱지(범칙금) »). Étape suivante :
  « …10일 안에 은행이나 우체국에서 냅니다 ». Source lue le 2026-11-27 : law.go.kr, 도로교통법 (lsiSeq 291133, en vigueur
  2026-10-13), https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291133 , 제164조 ① : « 범칙금 납부통고서를 받은 사람은 10일
  이내에 경찰청장이 지정하는 국고은행, 지점, 대리점, 우체국 또는 제주특별자치도지사가 지정하는 금융회사 등이나 그
  지점에 범칙금을 내야 한다. » La carte (제164조의2 → 제161조의2, plafond fixé par décret) n'est PAS écrite : plafond non lu.
  Effacement des points : rien écrit.
- Factory : D7, D8, D9 portés par fusion trois voies (base banc-D f317f9e, trame _trame 32a0731). Seul conflit : MiniSim.tsx
  (jour du lecteur du site gardé + `reprises`). `git rm --cached scripts/__pycache__` + `.gitignore`. Pas d'assouplissement
  l. 84 ni d'appel conditionnel de `exempleEnLigne` dans le site (aucun à retirer). Aucune spec n'a `reponse` ni `verdict` :
  pas de `ton` à poser.
- Test 27d : le contournement « 원 » en suffixe (DEVISE, l. 11) RESTE nécessaire : la DEVISE de la factory à jour ne connaît
  toujours pas « 원 » (défaut de factory : `_trame/_template/tests/trame-2026-11-27d.test.ts` l. 11).
- Contrôles : build 0, tsc 0, vitest 228/228, check:statique 0 ; chaîne check-puis-captures (verrou, port auto, ko-KR) rc 0,
  check:navigateur 0, erreurs JS 0 (console.error compris).
- Tour 12 (commit testé ac25a61, 3 testeurs neufs opus, un par un, en coréen) : 7/8/7 · 8/8/7 · 8/8/8 → 7,7 / 8,0 / 7,3
  (tour 11 : 7,0 / 7,3 / 7,7). `check-test-naif.py` : 0 défaut → VALIDÉ. Aucune correction après le tour.
  Reproches restants : 지급명령 « 소송해야 하나? » replié ; 범칙금 paiement en ligne et date exacte ; 압류 생계비계좌 et prochain
  salaire (à sourcer).

## 2026-11-27 : factory du 27/11 portée (C, D, D3, D4, D5, D6) — VALIDÉ au tour 11 (7,0 / 7,3 / 7,7)

Portage (commit 27a7215), fusion trois voies, base = `banc-C/_trame` 27e6d4e (le site était à ce gabarit, sans C),
trame = `_trame` eb57ea2 :
- copiés (site = base) : scripts de contrôle, mini-etat, mini-types, MiniSimAutonome, kit, NumberField, tests ; nouveaux :
  Exemple.astro, exemple-page.ts, onglet-neuf, check-charte, check-reste-autre-site, tests 26c, 27, 27b, 27c, 27d, 27e ;
- refaits à la main : MiniSim (couleurs du site : carte sans bordure, résultat bg-accent-50, gros chiffre accent-600),
  PageLayout (contrastes navy-700 du site), libelles-trame (trame D6), mini-specs (registre du site + cache DEJA, KINDS,
  table ENSUITE) ; package.json : tsc, check-charte, check-reste-autre-site, relever-statique ; 8 fautes tsc corrigées
  (lastmod en chaîne, casts params, type `offence`).
- Étape suivante : 22 outils, texte repris des pages du site (déjà sourcées) ; `sansEnsuite` motivé pour eumju, sago,
  sosongbiyong (accueil), yego, yuye. 부당해고 < 5 personnes : étape propre (« 노동위원회에 먼저 문의 »).
- Argent d'abord (D5) : 임금체불 (3 lignes d'argent ; jours, plafond dans 자세히 ; « 받는 순서 » devenu l'étape suivante),
  신속채무조정 (taux et durée dans 자세히), 압류 (« 통장이 막혔다면 » → étape suivante, note allégée), 범칙금 (montants avant
  les points) ; `lignesLibres` : 신복위 (orientation), 부당해고, 명예훼손, 집행유예.
- Dates (5 outils) : `decisif` + `dateExemple`. « 오늘 » : `__BUILD_TODAY__` figé au build (vite.define), puis jour du
  lecteur après hydratation (`passerAuJourDuLecteur` dans MiniSim) : corrige l'erreur React #418 du tour 10.
- Reproches du tour 10 traités : 범칙금 date limite (étape suivante : 10 jours, puis +20 % 20 jours, puis 즉결심판 ;
  le LIEU de paiement n'est pas écrit : 도로교통법 제164조 ① non lisible sur law.go.kr, page dynamique), libellé
  « 카메라에 찍혔다면 » → « 딱지가 아니라 카메라 단속 우편 고지서였다면 », « 채무자 수 » → « 돈을 갚을 사람 수 (나는 빼고) »,
  aide du 소가 (« 이자는 함께 청구해도 여기에 넣지 않습니다 », repris de la page 지급명령). Points d'effacement : rien écrit.
- params.exemple : clés `byeonhosa.soga`, `sosong.soga`, `jigeup.soga` (exemples propres de ces pages, test 26c).
- Confidentialité ko/en : encadré « 입력하신 금액과 날짜는 어떤 서버로도 전송되지 않습니다 » entre site-tete. Les pages
  légales n'ont PAS été régénérées (gen-legal-pages récrivait le texte relu par des traductions non relues : annulé).
- `<Exemple>` : non utilisé. Les pages n'ont pas de texte d'exemple sous l'outil (le bloc citable est une définition).
- Défaut de factory : `tests/trame-2026-11-27d.test.ts` l. 11, `DEVISE` ignore « 원 » en suffixe (« 72,680원 »,
  « 5,500만 원 ») : chaque montant coréen était lu comme un code ; contourné dans la copie du site (commentaire).
- Contrôles : build 0, tsc 0, vitest 197/197, check:statique rc 0.
- Chaîne `check-puis-captures.sh` (verrou, port auto, ko-KR) : rc 0 ; check:navigateur 0 (premier-écran 0/52, saisie 0,
  nombres 0) ; erreurs JS 0 (plus de #418). Vu à l'écran : valeurs tapées, bon résultat, mention d'exemple qui
  disparaît, étape suivante sous le résultat, boutons Oui/Non, dates en listes. D6 porté avant les captures.
- Tour 11 (commit testé 27a7215, 3 testeurs neufs opus, un par un) : 8/7/8 · 6/7/7 · 7/8/8 → 7,0 / 7,3 / 7,7
  (tour 10 : 7,3 / 7,7 / 7,7). `check-test-naif.py` : 0 défaut → VALIDÉ. Aucune correction après le tour.


## 2026-11-26 (après-midi) : factory 2026-11-26 portée — VALIDÉ au tour 10 (7,3 / 7,7 / 7,7)

Portage (REPORT-SITES.md §2026-11-26), fusion trois voies (base banc-A c78775f) :
- copiés tels quels (site = base) : mini-etat, mini-types, MiniSimAutonome, MentionExemple, NumberField, Clamp, Sources,
  LegalIdentity, GuideLayout, Fond (nouveau), tests 11-25 et 11-26 (nouveau), check-trame, check-simulateurs,
  check-cookies, gen-flag-icon, check-layout ;
- fusionnés : libelles-trame (ligne ko de la trame + « 현재 입력값 », « 더 입력하기 (선택) », sans « ▸ » : le bouton a
  déjà un chevron), MiniSim (verdict de la trame, gros chiffre accent du site), kit (rappel masqué en exemple),
  PageLayout (sources en <details> de la trame, date en navy-700 pour le contraste), BaseLayout (charte du site gardée ;
  `data-nav-liens text-white`, boutons de rubrique sans couleur en dur), tests testeurs-naifs et 11-14 (signe selon la locale).
- params-2026.json : `exemple` (2 000만 원 à récupérer, 300만 원 par mois) ; lu par sosongbiyong (soga) et apryu (salaire).
- package.json : `check` = `check:statique` + `check:navigateur` (sous verrou) ; `preview --host 127.0.0.1`.
- check-simulateurs (règles nouvelles) : 2 minis en doublon remplacés par un lien `data-lien-outil` (beomchik sur
  과태료 → /ko/beomchikgeum/, hoesaeng sur 파산 → /ko/chaemu-jojeong/) ; 23 citations « 제N조 » dans les résultats :
  sorties une fois pour toutes par `src/lib/minis/_loi.ts` (appliqué dans getSpec) vers `out.sources` (replié
  « 출처 »), test `tests/citations-hors-resultat.test.ts`. Aucun fait de droit changé (seule la place des articles).
- `--fuseau` : plus passé ; captures.mjs le déduit de `--langue=ko-KR` (KR → Asia/Seoul).
- Le texte de fond restait déjà replié par le `<details data-fond>` du site (ContentPage, HomePage) : gardé.

Pré-contrôle navigateur sous verrou (avant la chaîne) : premier-écran /en/ bon, /ko/ à 465 px pour 461 sur ordinateur
→ rangées du héros `lg:mt-1` ; check-layout (règle nouvelle) « en-tête trop plein » de 61 à 261 px → rubriques du menu
raccourcies (ko : 빚 문제 · 법원 서류·압류 · 고소·형사 · 교통 벌금·사고 · 해고·월급 ; en : Debt trouble · Court papers,
seizure · Criminal cases · Traffic · Fired or unpaid), la ligne d'explication sous chaque rubrique reste. Contraste,
nombres, saisie, url-propre : 0.

Chaîne `check-puis-captures.sh` (tour 09) : rc 0 (check:statique 0, check:navigateur 0 dont premier-écran 0 sur
/ko/ et /en/, layout 0), ko-KR Asia/Seoul sans --fuseau. Commit d4e22da.
Tour 09 (3 testeurs neufs, un cas tapé chacun) : 7/7/7 · 6/7/7 · 6/7/8 → 6,3 / 7,0 / 7,3. Non validé (Clarté).
Corrections (commit cb41ca4) : voir `reports/test-naif-2026-11-26-tour09/synthese.md`. Tour 10 lancé sur cb41ca4.

Tour 10 (commit cb41ca4, chaîne rc 0, 3 testeurs neufs, mêmes cas) : 8/8/7 · 7/8/8 · 7/7/8 → 7,3 / 7,7 / 7,7.
`check-test-naif.py` : 0 défaut → **VALIDÉ**. Aucune correction après le tour 10 (pistes « non retenu » dans sa synthèse).
Avant / après : tour 08 6,7 / 6,7 / 7,3 → tour 10 7,3 / 7,7 / 7,7.
Note : 1 erreur React #418 (hydratation, texte) aux captures du tour 10, vue après minuit à Séoul (16 h à Paris) :
probablement la date « 오늘 » calculée au build (26/11) contre le navigateur à Séoul (27/11) ; sans effet visible.

Contrôles hors navigateur avant la chaîne : build 0, vitest 131/131, check-simulateurs 0 défaut, check-trame,
check-seo, check-unique, check-regles et les autres scripts Python à 0. check-premier-ecran /ko/ et /en/ : vérifié par
la chaîne `check-puis-captures.sh` (tour 09).

## État au 2026-11-26, après le tour 8 (ARRÊT demandé par l'éditeur ; tour 9 NON lancé ; NON VALIDÉ)

Stop de l'éditeur : la factory sera corrigée à la source (résultat d'exemple, libellés « au-dessus », pages longues, captures du menu). Aucun tour n'est en cours. Le dossier `reports/test-naif-2026-11-26-tour09` n'existe pas : les captures faites ont été effacées, car elles portaient sur un commit déjà dépassé. Aucun serveur ne tourne. Dernier commit : 8e6e0ac.

Fait sur cette session (commits f75fbad → 8e6e0ac) :
- **§3 de la recette** (25 pages et accueil) : le texte de fond passe sous l'outil et le bloc citable, dans un `<details data-fond>` fermé intitulé « 자세히 · 근거 법령 (설명, 표, 법 조문) » (en : « More detail · legal basis »). Il est fait une fois, dans `ContentPage.astro` et `HomePage.astro`. Les mini-simulateurs secondaires (과태료, 파산) sont dans le repli.
- **Parcours du débiteur dès l'accueil** :
  - Les boutons du héros sont rangés en deux rangées, « 갚아야 하는 쪽 » d'abord, puis « 받아야 하는 쪽 · 그 밖의 일 ».
  - « 법원 서류를 받았어요 » mène à `#debtor`. Sous l'outil, l'encadré « 돈을 갚아야 하는 쪽이세요? 법원 종이 맨 위 제목을 보세요 » associe chaque papier reçu à son délai et à sa page :
    - 지급명령 / 이행권고결정 : 2 semaines (민소법 470조 ; 소액사건심판법 5조의4) ;
    - 소장 : 30 jours pour le 답변서 (민소법 256조) ;
    - 압류 및 추심명령 : montant protégé depuis les params ;
    - pas de papier : 채무조정.
  - Renvoi au 대한법률구조공단 (132).
- **Rubrique du menu** : « 돈을 받거나 지켜야 해요 » devient « 법원 서류·소송·압류 ».
- **Deux calculateurs de frais différenciés** :
  - Accueil (`minis/sosongbiyong.ts`), qui sert à l'orientation. Titre : « 돈 받는 방법 고르기: 지급명령·소송·조정 비용 비교 ». La question « 지금 상황은? » propose : 인정 → 지급명령, 다툼 → 소송, 조정, 항소, 상고. Il affiche l'avance au tribunal et la comparaison des trois voies, et renvoie vers 지급명령 ou 민사소송. Les lignes « 이기면 / 지면 » ont été retirées.
  - 민사소송 (`minis/sosong.ts`), qui sert au calcul détaillé. Titre : « 소송 총비용 상세 계산기: 이기면 받을 돈 · 지면 낼 돈 (변호사비·이자 포함) ». Nav « 소송 총비용 (이기면·지면) ».
- **Exactitude** : « 지급명령이 가장 싸다 » était faux, car le 민사조정 coûte moins à 2 000만 entre deux parties. C'est corrigé en « 소송보다 싸다 » dans l'accueil (ko, en) et sur 임금체불 (en).
- **Droit** : 도로교통법 154조 9호, 153조 2항 2호 et 151조의2 ont été relus sur law.go.kr (texte en vigueur au 2026-10-13, lsiSeq 291133). Ils sont conformes à ce que dit le site, et la source `doro154` pointe déjà sur law.go.kr.

État de `npm run check` sur le dernier commit 8e6e0ac : **non relancé** (stop). Sur d09aeba, tout était vert sauf **check-premier-ecran**, avec 2 pages fautives :
- `/ko/` : premier champ à 514 px sur ordinateur, pour une limite de 461 ;
- `/en/` : 484 px sur ordinateur, et 798 px sur téléphone (hors du premier écran).

Le commit 8e6e0ac retire la ligne « 어떤 일이세요? » et la note au-dessus de l'outil pour remonter le champ, sans vérification. Les deux rangées de boutons du héros sont la cause : si cela ne suffit pas, il faut les raccourcir (ou mettre la rangée « 받아야 하는 쪽 » sous l'outil).

Prochain tour, quand la factory le permettra : `reports/test-naif-2026-11-26-tour09`, avec les gestes `/ko/ /ko/apryu/ '/ko/beomchikgeum/|choisir=#p-beomchikgeum-beomchik-inf=5' /ko/imgeum-chebul/ /ko/minsa-sosong/ /ko/jigeup-myeongnyeong/ --langue=ko-KR --fuseau=Asia/Seoul` (captures.mjs n'a pas de fuseau pour KR).

## État précédent (tours 6 à 8)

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

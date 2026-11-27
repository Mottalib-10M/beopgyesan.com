# Tour 11 — synthèse (commit testé 27a7215, factory du 27/11 portée : C, D, D3, D4, D5, D6)

Notes Clarté / Facilité / Utilité : testeur 1 8/7/8 · testeur 2 6/7/7 · testeur 3 7/8/8.
Moyennes 7,0 / 7,3 / 7,7 (tour 10 : 7,3 / 7,7 / 7,7). Aucune note sous 6 : seuil atteint.

Cas tapés (téléphone neuf) : 09 지급명령 avec 1 500만 원 (testeur 1), 10 범칙금 « 운전 중 휴대전화 사용 » (testeur 2),
11 압류 avec 월급 160만 et 통장 250만 (testeur 3).

Aucune correction après ce tour (consigne : un seul tour, arrêt). Les lignes « non retenu » sont des pistes pour l'éditeur.

| Difficulté | Testeurs | Suite |
|---|---|---|
| 지급명령 : le bandeau du haut garde « 1,000만 원… 72,680원 » quand on tape 1 500만 | 1 | non retenu : arrêt après le tour ; piste : intro sans chiffre ou dans `<Exemple enLigne>` |
| « 사람 수 (나 + 상대방) » à l'accueil contre « 돈을 갚을 사람 수 (나는 빼고) » au 지급명령 | 1 | non retenu : arrêt ; piste : même libellé aux deux endroits (celui du 지급명령) |
| 지급명령 : pas de « cette voie est-elle pour moi ? » dans le résultat | 1 | non retenu : arrêt ; piste : ligne « 왜 이 방법 » de l'accueil reprise |
| Accueil : résultat d'exemple (2 000만) pris pour le sien | 1 | non retenu : la mention d'exemple est là ; dessin du bouton d'exemple non validé (AVANT-APRES-2 §1) |
| Libellés techniques du résultat (인지액의 10분의 1, 보정) | 1 | non retenu : arrêt ; piste : mots simples en tête de chaque ligne |
| Comparaison : 민사조정 moins cher sans explication | 1 | non retenu : déjà vu aux tours 09-10 ; piste « 조정은 상대가 나와야 합니다 » |
| Étape suivante 지급명령 : « 관할하는 지방법원 » flou | 1 | non retenu : arrêt ; piste « 상대가 사는 곳의 법원 » (déjà dit par la page) |
| Menu : « 빌려준 돈 » rangé sous « 법원 서류·압류 » | 1 | non retenu : en-tête mesuré par check-layout ; décision de l'éditeur |
| 범칙금 : où payer (lieu, moyen) toujours absent | 2 | non retenu : 도로교통법 제164조 ① non lu sur law.go.kr (page dynamique) ; rien écrit sans source |
| 범칙금 : boutons d'exemple non enfoncés (« 예시: 일반 도로 ») | 2, 3 | non retenu : dessin du bouton d'exemple gardé tel quel (décision de l'éditeur, AVANT-APRES-2 §1) |
| 범칙금 : le résultat ne nomme pas l'infraction choisie | 2 | non retenu : arrêt ; piste : nom de l'infraction dans le libellé du gros chiffre |
| 범칙금 : pas de date exacte (champ « 딱지 받은 날 ») | 2 | non retenu : à étudier (champ date + `decisif`) ; l'étape suivante donne 10 jours puis 20 jours |
| Accueil / titre Google orientés procès, « 벌금 » pour un 범칙금 | 2, 3 | non retenu : titre = SEO, décision de l'éditeur (déjà au tour 10) |
| 범칙금 : texte de fond sans l'exemple du téléphone | 2 | non retenu : texte de fond replié ; piste : phrase selon l'infraction |
| 범칙금 : libellé du 즉결심판 lourd | 2 | non retenu : arrêt ; piste de réécriture dans testeur-2.md |
| 범칙금 : durée des points | 2 | non retenu : règle d'effacement à sourcer (시행규칙 별표28) avant d'écrire |
| 압류 : le prochain salaire versé sur le compte déjà à 250만 | 3 | non retenu : règle de droit à sourcer avant d'écrire (생계비계좌) |
| 압류 : alerte 지급명령 au-dessus du résultat rassurant | 3 | non retenu : demandé aux tours 7-8, un seul testeur contre (déjà tour 10) |
| 압류 : étape suivante ne vise que « 통장이 막혔다면 », mot 범위변경 | 3 | non retenu : arrêt ; piste : deux cas (pas encore / déjà bloqué), mot simple d'abord |
| 압류 : bloc de texte juridique sous le résultat | 3 | non retenu : texte de fond déjà replié |
| 압류 : sources du résultat (국민연금법, 민사소송법 469/474) ≠ 민사집행법 246 | 3 | non retenu : arrêt ; piste : ajouter 민사집행법 제246조 aux sources du résultat (`_loi.ts`) |
| Noms différents pour la page 압류 (menu, accueil, titre) | 3 | non retenu : arrêt ; piste : sous-titre au menu |

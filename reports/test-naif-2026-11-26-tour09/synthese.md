# Tour 09 — synthèse (commit testé d4e22da, factory 2026-11-26 portée)

Notes Clarté / Facilité / Utilité : testeur 1 7/7/7 · testeur 2 6/7/7 · testeur 3 6/7/8.
Moyennes 6,3 / 7,0 / 7,3 (tour 08 : 6,7 / 6,7 / 7,3). Non validé : Clarté sous 7.

Cas tapés (téléphone neuf) : 09-10 accueil et 지급명령 avec 1 500만 원 (testeur 1), 11 범칙금 « 운전 중 휴대전화 사용 »
(testeur 2), 12 압류 avec 월급 160만 et 통장 250만 (testeur 3).

| Difficulté | Testeurs | Suite |
|---|---|---|
| Accueil : le titre « 소송비용 계산기 2026: 인지대와 송달료 » fait croire à un site de procès seulement | 2, 3 | **corrigé** : h1 « 소송비용 계산기 2026: 압류·벌금·체불 월급까지 » (en : « lawsuits, seizure, fines, wages ») |
| Même montant, frais différents entre l'accueil et 지급명령 (74 880 / 74 180) ; intro à 72 180 contre outil à 72 680 | 1, 2 | **corrigé** : 전자소송 « 아니요 » par défaut des deux côtés ; intro de 지급명령 au même réglage (« 전자소송이면 72,180원 ») |
| « 2,000만 원은 예시입니다 » reste affiché après la saisie | 1, 2 | **corrigé** : aide remplacée par « 이자는 빼고 원금만 넣습니다 » |
| Bouton « 교통 벌금 » rangé avec « 받아야 하는 쪽 » | 2 | **corrigé** : « 교통 딱지를 받았어요 » dans la rangée « 갚거나 내야 하는 쪽 » |
| 범칙금 : « 언제 내나요? » mal compris | 2 | **corrigé** : « 딱지 받고 며칠째에 내나요? » |
| 범칙금 : jargon « 즉결심판 », articles dans le résultat | 2 | **corrigé** : « 경찰이 잡은 간단한 재판(즉결심판) » ; les articles sont déjà repliés dans « 출처 » depuis le portage |
| 압류 : aide du champ 월급 trop longue (안심통장, articles) | 3 | **corrigé** : « 통장에 실제로 들어오는 월급… 0 » ; l'안심통장 passe dans la note sous le résultat |
| 압류 : « 압류명령 신청 접수일 » bloque | 3 | **corrigé** : « 압류가 들어온 때 (법원 접수일 기준) » |
| 압류 : « 250만 원 이하라 전액 » maladroit | 3 | **corrigé** : « 월급이 250만 원 이하라 월급 전부가 지켜집니다 » |
| 압류 : pas de numéro à appeler sur la page | 3 | **corrigé** : 대한법률구조공단 132 dans la note du résultat |
| 압류 : salaire versé sur le compte, que devient le total ? | 3 | **corrigé** : aide du champ 잔액 « 이미 들어온 월급도 이 잔액에 넣습니다 » (règle déjà écrite sur la page : « 월급이 통장에 들어온 뒤에는 통장 기준 ») |
| Accueil : le calculateur créancier passe avant l'encadré débiteur | 3 | non retenu : la rangée « 갚거나 내야 하는 쪽 » mène à `#debtor` dès le premier écran ; remonter l'encadré ferait échouer check-premier-ecran |
| Accueil : rangée débiteur en premier, encadré rouge long pour le créancier | 1 | non retenu : contraire à la demande du testeur 3 ; un seul testeur |
| 범칙금 : pas de date limite exacte ni moyen de paiement | 2 | non retenu : l'outil ne demande pas la date du 통고 ; à étudier (champ date) |
| 범칙금 : exemples du texte de fond non adaptés à l'infraction choisie | 2 | non retenu : texte de fond statique |
| 범칙금 : effacement des points non expliqué | 2 | non retenu : règle à sourcer (도로교통법 시행규칙 별표28) avant d'écrire |
| 지급명령 : « faut-il un procès ? » caché dans le repli ; critère de choix entre 조정 et 지급명령 | 1 | non retenu : un seul testeur ; piste pour un tour suivant |
| 지급명령 : pas d'étapes de dépôt à l'écran | 1 | non retenu : étapes présentes dans le texte de fond replié |
| Lignes de détail du résultat jargonneuses (« 10분의 1 », « 6회분 × 2명 ») | 1 | non retenu : un seul testeur ; le libellé dit le calcul exact |
| « Et si le débiteur n'a pas d'argent ? » absent de 지급명령 | 1 | non retenu : un seul testeur, traité sur 민사소송 |
| « English », « Radif Partners » en latin | 3 | non retenu : bouton de langue et nom légal |

# Tour 1 (commit 8e2944e) — Clarté 6/6/5, Facilité 7/6/5, Utilité 7/7/7 : NON VALIDÉ

| Difficulté | Suite |
|---|---|
| HTML brut `<a href…>` dans le bloc résumé (pages 범칙금, 과태료, 음주운전) | **corrigé** : le résumé est rendu en texte, balises retirées (ContentPage, HomePage) |
| Tableau 인지대 de l'accueil : « 0.5% » affiché pour 0,45 % (arrondi) | **corrigé** : taux affichés à 3 décimales (0.45%, 0.35%) |
| Fautes « 원를 » | **corrigé** partout (원을/원은/원이/원과/원으로) |
| Accueil réservé au procès, autres situations trop bas | **corrigé** : 5 boutons de situation dans le bandeau (압류, 빌려준 돈, 월급, 빚, 교통 벌금) |
| « 다른 항목 바꾸기 / 우리가 가정한 값 » ambigu | **corrigé** : « ▸ 더 바꾸기 (눌러서 열기, 안 바꿔도 됩니다) » / « 지금 넣어 둔 값 » |
| 압류 : grand chiffre = salaire + comptes additionnés | **corrigé** : grand chiffre = salaire protégé par mois ; comptes en ligne séparée ; que faire si le compte est bloqué (범위변경, tribunal) |
| 범칙금 : ligne « 두 기한을 넘기면 » inversée ; « 누산 40점부터 » | **corrigé** : montant +50 % calculé, libellé clair ; « 벌점이 모여 40점이 되면 정지 » |
| 과태료 « 해당 없음: 별표39 » | **corrigé** : « 이 위반은 미리 내도 할인이 없습니다 » |
| Accueil : bénéfice si on gagne absent ; 지급명령 enfoui | **corrigé** : « 이기면 이 비용은 상대방 부담… » ; lien « 지급명령은 X원 » sous le résultat |
| 임금체불 : que faire ensuite | **corrigé** : ligne « 받는 순서 ① 진정 ② 확인서 ③ 간이대지급금 » + lien 지급명령 |
| Libellés de menu (임금체불, 민사소송, 지급명령) | **corrigé** : « 못 받은 월급 (임금체불) », « 소송 총비용 (변호사비 포함) », « 빌려준 돈: 지급명령 » |
| Mention éditeur inquiétante | **corrigé** : « 법률사무소가 아닌 회사(Radif Partners)가 만든 무료 계산 사이트입니다. 이름이나 전화번호는 묻지 않습니다. » |
| Champ « jours écoulés » au lieu d'une date | **non retenu** : une date exige `new Date()` au rendu (§17.5) ; libellé clarifié |
| Jargon et numéros d'articles partout | **partiel** : exigence de rigueur juridique (sources citées) ; mots simples ajoutés dans les résultats |

/**
 * Libellés des composants communs de la trame, par langue (testeurs naïfs du 2026-11-08,
 * RECETTE §15.8). Ils ne dépendent pas de `i18n/ui.ts` du site : un composant de la trame
 * recopié dans un site existant parle aussitôt la langue de la page. Langue inconnue → anglais.
 *
 * - `exemple` : mention posée sur le résultat d'un calculateur tant que le lecteur n'a modifié
 *   aucun champ. Sans elle, trois testeurs sur trois ont lu le résultat pré-rempli comme leur
 *   verdict (« je suis éligible ») alors qu'il venait des valeurs d'exemple (financecertcost.com).
 * - `exempleAide` : la suite de la mention, qui dit quoi faire.
 * - `faqAide` : aide posée au-dessus des questions repliées (« Touchez une question pour voir la réponse ») :
 *   plusieurs testeurs ne voyaient pas que les questions s'ouvraient (goldbycarat.co.uk, dumpfeesbystate.com).
 * - `plusDeReglages`, `actuellement` : repli des champs facultatifs d'un calculateur ; son titre montre la
 *   valeur actuelle de chaque champ caché, car elle change le résultat (calculobeca.com : « d'où sort ce seuil 2 ? »).
 *   Depuis le 2026-11-15 : le titre dit qu'on peut changer et que les valeurs sont des exemples (« already filled in »
 *   était lu comme figé ou « deviné », testeurs naïfs du 2026-11-14 sur 5 sites).
 *   Depuis le 2026-11-09 : « Ce que nous avons supposé », une ligne « libellé : valeur » par champ (« Now: Age 40 »
 *   restait en anglais sur des sites espagnols et collait le libellé à la valeur).
 * - `lireTout` : lien du résumé replié (Clamp.astro). « Read more » laissait croire qu'il ouvrait
 *   une autre page, « Read the rest of this summary » qu'il existait un résumé ailleurs
 *   (dumpfeesbystate.com, goldbycarat.co.uk).
 */
export interface LibellesTrame {
  exemple: string; exempleAide: string; lireTout: string; faqAide: string; plusDeReglages: string; actuellement: string;
  /** 2026-11-25 (demande de l'éditeur : corrige la trame) : la mention d'exemple dépend des champs. `exemple` +
   *  `exempleAide` : au moins un chiffre à taper ; `exempleListes` + `exempleListesAide` : rien que des listes (« change
   *  any figure » sur un outil sans chiffre, « Zahl » pour une question Oui/Non) ; `exempleMixteAide` : listes et chiffres. */
  exempleListes: string; exempleListesAide: string; exempleMixteAide: string;
  /** Résultat en attente d'un choix obligatoire encore vide (« Choose your state »). */
  invite: string;
  /** Champ donné par la page (page d'un État ou d'un pays) : « Showing Texas on this page. » ({x} = valeur), bouton
   *  pour en changer, retour au choix mémorisé. Remplace « Set by this page: … », jugé robotique. */
  surCettePage: string; changer: string; retourA: string;
  /** Choix retenu d'une page à l'autre (localStorage) : la mémoire se dit et s'efface. */
  memoire: string; oublier: string;
  /** Repli sous le résultat : texte de fond et sources datées, fermés par défaut. */
  details: string; sources: string;
  /** Titre du pied de page replié sur téléphone (BaseLayout, < 768 px). */
  piedDePage: string;
}

// 2026-11-25 : libellés en langage simple (« Example figures. Type your own figures above… », « Showing Texas on this
// page. »), coréen ajouté (beopgyesan.com).
// 2026-11-09 (testeurs naïfs de 11 sites) : « Example, not your result yet » faisait douter du chiffre ;
// la mention dit maintenant que ce sont des chiffres courants, et une spec peut dire ce que l'exemple suppose
// (`exemple` de MiniSpec). « Now: » devient « We assumed: » (ce qu'on a supposé), une ligne par champ.
export const LIBELLES_TRAME: Record<string, LibellesTrame> = {
  en: { exemple: 'Example figures', exempleAide: 'Type your own figures above to see your result.', exempleListes: 'Example answers', exempleListesAide: 'Pick your own answers above to see your result.', exempleMixteAide: 'Change the answers above to see your own result.', invite: 'Choose above to see your result.', surCettePage: 'Showing {x} on this page.', changer: 'Change', retourA: 'Back to {x}', memoire: 'This device remembers your choice for the other pages.', oublier: 'Forget it', details: 'Details', sources: 'Sources', lireTout: 'Show the whole paragraph', faqAide: 'Tap a question to see the answer.', plusDeReglages: 'Change other details (optional, example values filled in)', actuellement: 'We assumed', piedDePage: 'About this site, legal notices and all pages' },
  fr: { exemple: 'Exemple chiffré', exempleAide: 'Tapez vos propres chiffres ci-dessus pour voir votre résultat.', exempleListes: 'Exemple de réponses', exempleListesAide: 'Choisissez vos réponses ci-dessus pour voir votre résultat.', exempleMixteAide: 'Modifiez les réponses ci-dessus pour voir votre résultat.', invite: 'Faites votre choix ci-dessus pour voir le résultat.', surCettePage: 'Résultat pour {x} sur cette page.', changer: 'Changer', retourA: 'Revenir à {x}', memoire: 'Cet appareil retient votre choix pour les autres pages.', oublier: 'L’oublier', details: 'Détails', sources: 'Sources', lireTout: 'Lire tout le paragraphe', faqAide: 'Touchez une question pour voir la réponse.', plusDeReglages: 'Modifier les autres données (facultatif, valeurs d’exemple déjà mises)', actuellement: 'Ce que nous avons supposé', piedDePage: 'À propos, mentions légales et toutes les pages' },
  es: { exemple: 'Cifras de ejemplo', exempleAide: 'Escriba sus propias cifras arriba para ver su resultado.', exempleListes: 'Respuestas de ejemplo', exempleListesAide: 'Elija sus respuestas arriba para ver su resultado.', exempleMixteAide: 'Cambie las respuestas de arriba para ver su resultado.', invite: 'Elija arriba para ver el resultado.', surCettePage: 'Resultado para {x} en esta página.', changer: 'Cambiar', retourA: 'Volver a {x}', memoire: 'Este dispositivo recuerda su elección para las demás páginas.', oublier: 'Olvidarla', details: 'Detalles', sources: 'Fuentes', lireTout: 'Leer todo el párrafo', faqAide: 'Toque una pregunta para ver la respuesta.', plusDeReglages: 'Cambiar otros datos (opcional, rellenos con valores de ejemplo)', actuellement: 'Lo que hemos supuesto', piedDePage: 'Sobre este sitio, aviso legal y todas las páginas' },
  de: { exemple: 'Beispielzahlen', exempleAide: 'Geben Sie oben Ihre eigenen Zahlen ein, um Ihr Ergebnis zu sehen.', exempleListes: 'Beispielantworten', exempleListesAide: 'Wählen Sie oben Ihre Antworten, um Ihr Ergebnis zu sehen.', exempleMixteAide: 'Ändern Sie oben die Angaben, um Ihr Ergebnis zu sehen.', invite: 'Wählen Sie oben, um das Ergebnis zu sehen.', surCettePage: 'Ergebnis für {x} auf dieser Seite.', changer: 'Ändern', retourA: 'Zurück zu {x}', memoire: 'Dieses Gerät merkt sich Ihre Wahl für die anderen Seiten.', oublier: 'Vergessen', details: 'Details', sources: 'Quellen', lireTout: 'Ganzen Absatz lesen', faqAide: 'Tippen Sie auf eine Frage, um die Antwort zu sehen.', plusDeReglages: 'Weitere Angaben ändern (freiwillig, mit Beispielwerten vorbelegt)', actuellement: 'Angenommen haben wir', piedDePage: 'Über diese Website, Impressum und alle Seiten' },
  it: { exemple: 'Cifre di esempio', exempleAide: 'Inserisca le sue cifre qui sopra per vedere il suo risultato.', exempleListes: 'Risposte di esempio', exempleListesAide: 'Scelga le sue risposte qui sopra per vedere il suo risultato.', exempleMixteAide: 'Cambi le risposte qui sopra per vedere il suo risultato.', invite: 'Scelga qui sopra per vedere il risultato.', surCettePage: 'Risultato per {x} in questa pagina.', changer: 'Cambia', retourA: 'Torna a {x}', memoire: 'Questo dispositivo ricorda la sua scelta per le altre pagine.', oublier: 'Dimentica', details: 'Dettagli', sources: 'Fonti', lireTout: 'Leggi tutto il paragrafo', faqAide: 'Tocchi una domanda per vedere la risposta.', plusDeReglages: 'Cambia gli altri dati (facoltativi, compilati con valori di esempio)', actuellement: 'Cosa abbiamo ipotizzato', piedDePage: 'Chi siamo, note legali e tutte le pagine' },
  pt: { exemple: 'Valores de exemplo', exempleAide: 'Escreva os seus valores acima para ver o seu resultado.', exempleListes: 'Respostas de exemplo', exempleListesAide: 'Escolha as suas respostas acima para ver o seu resultado.', exempleMixteAide: 'Altere as respostas acima para ver o seu resultado.', invite: 'Escolha acima para ver o resultado.', surCettePage: 'Resultado para {x} nesta página.', changer: 'Alterar', retourA: 'Voltar a {x}', memoire: 'Este dispositivo lembra a sua escolha nas outras páginas.', oublier: 'Esquecer', details: 'Detalhes', sources: 'Fontes', lireTout: 'Ler o parágrafo inteiro', faqAide: 'Toque numa pergunta para ver a resposta.', plusDeReglages: 'Alterar outros dados (opcional, preenchidos com valores de exemplo)', actuellement: 'O que supusemos', piedDePage: 'Sobre o site, aviso legal e todas as páginas' },
  nl: { exemple: 'Voorbeeldbedragen', exempleAide: 'Vul hierboven uw eigen getallen in om uw resultaat te zien.', exempleListes: 'Voorbeeldantwoorden', exempleListesAide: 'Kies hierboven uw antwoorden om uw resultaat te zien.', exempleMixteAide: 'Wijzig de antwoorden hierboven om uw resultaat te zien.', invite: 'Kies hierboven om het resultaat te zien.', surCettePage: 'Resultaat voor {x} op deze pagina.', changer: 'Wijzigen', retourA: 'Terug naar {x}', memoire: 'Dit apparaat onthoudt uw keuze voor de andere pagina’s.', oublier: 'Vergeten', details: 'Details', sources: 'Bronnen', lireTout: 'Hele alinea lezen', faqAide: 'Tik op een vraag om het antwoord te zien.', plusDeReglages: 'Andere gegevens wijzigen (optioneel, ingevuld met voorbeeldwaarden)', actuellement: 'Waar we van uitgingen', piedDePage: 'Over deze site, juridische informatie en alle pagina’s' },
  pl: { exemple: 'Przykładowe liczby', exempleAide: 'Wpisz powyżej własne liczby, aby zobaczyć swój wynik.', exempleListes: 'Przykładowe odpowiedzi', exempleListesAide: 'Wybierz powyżej swoje odpowiedzi, aby zobaczyć wynik.', exempleMixteAide: 'Zmień odpowiedzi powyżej, aby zobaczyć swój wynik.', invite: 'Wybierz powyżej, aby zobaczyć wynik.', surCettePage: 'Wynik dla: {x} na tej stronie.', changer: 'Zmień', retourA: 'Wróć do: {x}', memoire: 'To urządzenie zapamięta Twój wybór na innych stronach.', oublier: 'Zapomnij', details: 'Szczegóły', sources: 'Źródła', lireTout: 'Pokaż cały akapit', faqAide: 'Dotknij pytania, aby zobaczyć odpowiedź.', plusDeReglages: 'Zmień pozostałe dane (opcjonalnie, wpisane wartości przykładowe)', actuellement: 'Co przyjęliśmy', piedDePage: 'O serwisie, informacje prawne i wszystkie strony' },
  sv: { exemple: 'Exempelsiffror', exempleAide: 'Skriv in dina egna siffror ovan för att se ditt resultat.', exempleListes: 'Exempelsvar', exempleListesAide: 'Välj dina svar ovan för att se ditt resultat.', exempleMixteAide: 'Ändra svaren ovan för att se ditt eget resultat.', invite: 'Välj ovan för att se resultatet.', surCettePage: 'Resultat för {x} på den här sidan.', changer: 'Ändra', retourA: 'Tillbaka till {x}', memoire: 'Den här enheten kommer ihåg ditt val på de andra sidorna.', oublier: 'Glöm det', details: 'Detaljer', sources: 'Källor', lireTout: 'Visa hela stycket', faqAide: 'Tryck på en fråga för att se svaret.', plusDeReglages: 'Ändra andra uppgifter (frivilligt, ifyllda med exempelvärden)', actuellement: 'Det här antog vi', piedDePage: 'Om webbplatsen, juridisk information och alla sidor' },
  da: { exemple: 'Eksempeltal', exempleAide: 'Skriv dine egne tal ovenfor for at se dit resultat.', exempleListes: 'Eksempelsvar', exempleListesAide: 'Vælg dine svar ovenfor for at se dit resultat.', exempleMixteAide: 'Ret svarene ovenfor for at se dit eget resultat.', invite: 'Vælg ovenfor for at se resultatet.', surCettePage: 'Resultat for {x} på denne side.', changer: 'Skift', retourA: 'Tilbage til {x}', memoire: 'Denne enhed husker dit valg på de andre sider.', oublier: 'Glem det', details: 'Detaljer', sources: 'Kilder', lireTout: 'Vis hele afsnittet', faqAide: 'Tryk på et spørgsmål for at se svaret.', plusDeReglages: 'Ret andre oplysninger (valgfrit, udfyldt med eksempelværdier)', actuellement: 'Det har vi antaget', piedDePage: 'Om siden, juridiske oplysninger og alle sider' },
  nb: { exemple: 'Eksempeltall', exempleAide: 'Skriv inn dine egne tall ovenfor for å se resultatet ditt.', exempleListes: 'Eksempelsvar', exempleListesAide: 'Velg svarene dine ovenfor for å se resultatet ditt.', exempleMixteAide: 'Endre svarene ovenfor for å se ditt eget resultat.', invite: 'Velg ovenfor for å se resultatet.', surCettePage: 'Resultat for {x} på denne siden.', changer: 'Endre', retourA: 'Tilbake til {x}', memoire: 'Denne enheten husker valget ditt på de andre sidene.', oublier: 'Glem det', details: 'Detaljer', sources: 'Kilder', lireTout: 'Vis hele avsnittet', faqAide: 'Trykk på et spørsmål for å se svaret.', plusDeReglages: 'Endre andre opplysninger (valgfritt, fylt ut med eksempelverdier)', actuellement: 'Dette har vi antatt', piedDePage: 'Om nettstedet, juridisk informasjon og alle sider' },
  fi: { exemple: 'Esimerkkiluvut', exempleAide: 'Kirjoita omat lukusi yllä nähdäksesi tuloksesi.', exempleListes: 'Esimerkkivastaukset', exempleListesAide: 'Valitse vastauksesi yllä nähdäksesi tuloksesi.', exempleMixteAide: 'Muuta vastauksia yllä nähdäksesi oman tuloksesi.', invite: 'Valitse yllä nähdäksesi tuloksen.', surCettePage: 'Tulos: {x} tällä sivulla.', changer: 'Vaihda', retourA: 'Takaisin: {x}', memoire: 'Tämä laite muistaa valintasi muilla sivuilla.', oublier: 'Unohda', details: 'Lisätiedot', sources: 'Lähteet', lireTout: 'Näytä koko kappale', faqAide: 'Napauta kysymystä nähdäksesi vastauksen.', plusDeReglages: 'Muuta muita tietoja (valinnainen, täytetty esimerkkiarvoilla)', actuellement: 'Oletimme', piedDePage: 'Tietoa sivustosta, oikeudelliset tiedot ja kaikki sivut' },
  tr: { exemple: 'Örnek rakamlar', exempleAide: 'Sonucunuzu görmek için yukarıya kendi rakamlarınızı yazın.', exempleListes: 'Örnek cevaplar', exempleListesAide: 'Sonucunuzu görmek için yukarıdan cevaplarınızı seçin.', exempleMixteAide: 'Kendi sonucunuzu görmek için yukarıdaki cevapları değiştirin.', invite: 'Sonucu görmek için yukarıdan seçin.', surCettePage: 'Bu sayfada {x} için sonuç.', changer: 'Değiştir', retourA: '{x} seçimine dön', memoire: 'Bu cihaz diğer sayfalar için seçiminizi hatırlar.', oublier: 'Unut', details: 'Ayrıntılar', sources: 'Kaynaklar', lireTout: 'Paragrafın tamamını göster', faqAide: 'Cevabı görmek için bir soruya dokunun.', plusDeReglages: 'Diğer bilgileri değiştirin (isteğe bağlı, örnek değerlerle dolduruldu)', actuellement: 'Varsaydıklarımız', piedDePage: 'Site hakkında, yasal bilgiler ve tüm sayfalar' },
  id: { exemple: 'Angka contoh', exempleAide: 'Ketik angka Anda sendiri di atas untuk melihat hasil Anda.', exempleListes: 'Jawaban contoh', exempleListesAide: 'Pilih jawaban Anda di atas untuk melihat hasil Anda.', exempleMixteAide: 'Ubah jawaban di atas untuk melihat hasil Anda sendiri.', invite: 'Pilih di atas untuk melihat hasilnya.', surCettePage: 'Hasil untuk {x} di halaman ini.', changer: 'Ubah', retourA: 'Kembali ke {x}', memoire: 'Perangkat ini mengingat pilihan Anda untuk halaman lain.', oublier: 'Lupakan', details: 'Rincian', sources: 'Sumber', lireTout: 'Tampilkan seluruh paragraf', faqAide: 'Ketuk pertanyaan untuk melihat jawabannya.', plusDeReglages: 'Ubah data lain (opsional, diisi dengan nilai contoh)', actuellement: 'Yang kami asumsikan', piedDePage: 'Tentang situs, informasi hukum, dan semua halaman' },
  el: { exemple: 'Ποσά παραδείγματος', exempleAide: 'Γράψτε παραπάνω τους δικούς σας αριθμούς για να δείτε το αποτέλεσμά σας.', exempleListes: 'Απαντήσεις παραδείγματος', exempleListesAide: 'Επιλέξτε παραπάνω τις απαντήσεις σας για να δείτε το αποτέλεσμά σας.', exempleMixteAide: 'Αλλάξτε τις απαντήσεις παραπάνω για να δείτε το δικό σας αποτέλεσμα.', invite: 'Επιλέξτε παραπάνω για να δείτε το αποτέλεσμα.', surCettePage: 'Αποτέλεσμα για {x} σε αυτή τη σελίδα.', changer: 'Αλλαγή', retourA: 'Επιστροφή σε {x}', memoire: 'Αυτή η συσκευή θυμάται την επιλογή σας για τις άλλες σελίδες.', oublier: 'Διαγραφή', details: 'Λεπτομέρειες', sources: 'Πηγές', lireTout: 'Εμφάνιση ολόκληρης της παραγράφου', faqAide: 'Πατήστε μια ερώτηση για να δείτε την απάντηση.', plusDeReglages: 'Αλλάξτε τα υπόλοιπα στοιχεία (προαιρετικά, με τιμές παραδείγματος)', actuellement: 'Τι υποθέσαμε', piedDePage: 'Σχετικά, νομικές πληροφορίες και όλες οι σελίδες' },
  zh: { exemple: '示例数字', exempleAide: '在上方输入您自己的数字即可看到结果。', exempleListes: '示例答案', exempleListesAide: '在上方选择您的答案即可看到结果。', exempleMixteAide: '修改上方的答案即可看到您自己的结果。', invite: '请在上方选择以查看结果。', surCettePage: '本页显示：{x}。', changer: '更改', retourA: '返回{x}', memoire: '本设备会在其他页面记住您的选择。', oublier: '清除', details: '详情', sources: '来源', lireTout: '显示整段', faqAide: '点击问题即可查看答案。', plusDeReglages: '修改其他信息（可选，已填入示例值）', actuellement: '我们的假设', piedDePage: '关于本站、法律信息和全部页面' },
  ja: { exemple: '例の数値', exempleAide: '上にご自身の数値を入力すると結果が表示されます。', exempleListes: '例の回答', exempleListesAide: '上でご自身の回答を選ぶと結果が表示されます。', exempleMixteAide: '上の回答を変えるとご自身の結果になります。', invite: '上で選ぶと結果が表示されます。', surCettePage: 'このページの表示：{x}。', changer: '変更', retourA: '{x}に戻る', memoire: 'この端末は他のページでも選択を記憶します。', oublier: '消去', details: '詳細', sources: '出典', lireTout: '段落をすべて表示', faqAide: '質問をタップすると答えが表示されます。', plusDeReglages: 'その他の項目を変更（任意・例の値を入力済み）', actuellement: '仮定した値', piedDePage: 'このサイトについて・法的情報・全ページ' },
  ar: { exemple: 'أرقام مثال', exempleAide: 'اكتب أرقامك أعلاه لترى نتيجتك.', exempleListes: 'إجابات مثال', exempleListesAide: 'اختر إجاباتك أعلاه لترى نتيجتك.', exempleMixteAide: 'غيّر الإجابات أعلاه لترى نتيجتك.', invite: 'اختر أعلاه لترى النتيجة.', surCettePage: 'النتيجة لـ {x} في هذه الصفحة.', changer: 'تغيير', retourA: 'العودة إلى {x}', memoire: 'يتذكر هذا الجهاز اختيارك في الصفحات الأخرى.', oublier: 'انسَه', details: 'التفاصيل', sources: 'المصادر', lireTout: 'عرض الفقرة كاملة', faqAide: 'المس سؤالاً لترى الإجابة.', plusDeReglages: 'غيّر بيانات أخرى (اختياري، معبأة بقيم مثال)', actuellement: 'ما افترضناه', piedDePage: 'عن الموقع والمعلومات القانونية وجميع الصفحات' },
  ko: { exemple: '예시 숫자', exempleAide: '위에 직접 숫자를 입력하면 결과가 나옵니다.', exempleListes: '예시 답변', exempleListesAide: '위에서 답을 고르면 결과가 나옵니다.', exempleMixteAide: '위의 답을 바꾸면 내 결과가 나옵니다.', invite: '위에서 선택하면 결과가 나옵니다.', surCettePage: '이 페이지의 결과: {x}.', changer: '변경', retourA: '{x}(으)로 돌아가기', memoire: '이 기기는 다른 페이지에서도 선택을 기억합니다.', oublier: '지우기', details: '자세히', sources: '출처', lireTout: '문단 전체 보기', faqAide: '질문을 누르면 답이 보입니다.', plusDeReglages: '▸ 더 입력하기 (선택, 눌러서 열기)', actuellement: '현재 입력값', piedDePage: '사이트 소개, 법적 고지 및 전체 페이지' },
};
// Variantes de code (« no » pour le norvégien, « fr-BE », « pt_BR ») ramenées à la langue.
const ALIAS: Record<string, string> = { no: 'nb', nn: 'nb' };

export function libellesTrame(lang?: string): LibellesTrame {
  const base = String(lang ?? 'en').toLowerCase().split(/[-_]/)[0];
  return LIBELLES_TRAME[ALIAS[base] ?? base] ?? LIBELLES_TRAME.en;
}

/** Vrai tant qu'aucun champ n'a été modifié par le lecteur : le résultat montré est l'exemple. */
export function resultatExemple(touched: Record<string, boolean> | undefined): boolean {
  return !touched || !Object.values(touched).some(Boolean);
}

/** Deux-points de la langue : espace insécable avant en français, deux-points pleine chasse en chinois et japonais. */
export function deuxPoints(lang?: string): string {
  const b = String(lang ?? 'en').toLowerCase().split(/[-_]/)[0];
  return b === 'fr' ? '\u00a0:' : b === 'zh' || b === 'ja' ? '：' : ':';
}

/** Ligne « Ce que nous avons supposé : … » d'un repli, en texte (lecteur d'écran, tests, sites qui l'affichent
 *  en une ligne) : chaque champ est « libellé : valeur », séparés par « · ». `titre` remplace le libellé de la
 *  langue (libellés propres au site). À l'écran, MiniSim affiche plutôt une ligne par champ (`ListeSupposee`). */
export function resumeRepli(lang: string | undefined, champs: Array<{ label: string; valeur: string }>, titre?: string): string {
  const dp = deuxPoints(lang);
  return `${titre ?? libellesTrame(lang).actuellement}${dp} ${champs.map((c) => `${c.label}${dp} ${c.valeur}`).join(' · ')}`;
}

/** Ce que suppose l'exemple, dit par la spec (`exemple`, texte ou fonction des valeurs) ou par la page. */
export function exempleSuppose(exemple: string | ((v: Record<string, number>) => string) | undefined, v: Record<string, number>): string | undefined {
  const t = typeof exemple === 'function' ? exemple(v) : exemple;
  return t && t.trim() ? t.trim() : undefined;
}

/** Mention d'exemple selon les champs que le lecteur peut changer (2026-11-25) : rien que des listes → « Example
 *  answers. Pick your own answers above… » ; rien que des chiffres → « Example figures. Type your own figures… » ;
 *  les deux → « Change the answers above… ». `suppose` (« Example for a couple in Texas ») remplace le titre. */
export function mentionExemple(lang: string | undefined, champs: Array<{ options?: unknown }>, suppose?: string): { titre: string; aide: string } {
  const l = libellesTrame(lang);
  const listes = champs.filter((c) => c.options).length;
  const tout = listes === champs.length, aucun = listes === 0;
  return {
    titre: suppose?.trim() || (tout ? l.exempleListes : l.exemple),
    aide: tout ? l.exempleListesAide : aucun ? l.exempleAide : l.exempleMixteAide,
  };
}

/** Libellé à trou « {x} » rempli (« Showing Texas on this page. »). */
export const avecValeur = (gabarit: string, x: string) => gabarit.replace('{x}', x);

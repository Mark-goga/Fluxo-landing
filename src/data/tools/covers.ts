// Texts of the tool-page OG covers, drawn by src/pages/og/[cover].astro.
import { officialTests, officialYears } from "@site/data/nmt-official";
import { NMT_SUBJECTS, SUBJECT_NAMES } from "@site/data/nmt-official/subjects";

export type Visual = "weeks" | "history" | "year" | "persons" | "stress" | "generator" | "cards" | "official" | "grades";
// "official" draws the first task of the subject's latest test with УЦОЯО's real key.
export type CoverQuiz = { kicker: string; question: string; options: string[]; right: number };
// The "cards" visual in another language: the notes card and three small cards (question, answer).
export type CoverCards = { kicker: string; note: string; minis: [[string, string], [string, string], [string, string]] };
// The "grades" visual: the grades in, one big result, and a line about what comes next.
export type CoverGrades = { kicker: string; chips: string[]; label: string; result: string; next: string };
export type Cover = { id: string; lang: "uk" | "en" | "fr" | "pl" | "es" | "de" | "cs" | "nl" | "pt" | "sv" | "nb"; eyebrow: string; title: string; footnote: string; visual: Visual; quiz?: CoverQuiz; cards?: CoverCards; grades?: CoverGrades };

const UK_FOOT = "Безкоштовно · без реєстрації";

export const covers: Cover[] = [
  { id: "tool-nmt", lang: "uk", eyebrow: "НМТ-2027", title: "Скільки днів до НМТ і як усе встигнути", footnote: UK_FOOT, visual: "weeks" },
  { id: "tool-nmt-history", lang: "uk", eyebrow: "НМТ · Історія України", title: "Дати, персоналії і тести з історії України", footnote: UK_FOOT, visual: "history" },
  { id: "tool-nmt-history-dates", lang: "uk", eyebrow: "НМТ · Історія України", title: "Усі дати історії України для НМТ", footnote: "Картки · тест · таблиця", visual: "year" },
  { id: "tool-nmt-history-persons", lang: "uk", eyebrow: "НМТ · Історія України", title: "Персоналії: хто є хто до НМТ", footnote: "Картки · тест · таблиця", visual: "persons" },
  { id: "tool-nmt-stress", lang: "uk", eyebrow: "НМТ · Українська мова", title: "Наголоси НМТ: тренажер з картками", footnote: "Картки · тест · увесь список", visual: "stress" },
  { id: "tool-test-generator", lang: "uk", eyebrow: "Інструмент · ШІ", title: "Генератор тестів з конспекту", footnote: UK_FOOT, visual: "generator" },
  { id: "tool-notes-to-flashcards", lang: "en", eyebrow: "Free tool · AI", title: "Turn your notes into flashcards", footnote: "Free · no sign-up", visual: "cards" },
  {
    id: "tool-generator-fr",
    lang: "fr",
    eyebrow: "Outil gratuit · IA",
    title: "Tes fiches de révision avec l’IA, à partir de ton cours",
    footnote: "Gratuit · sans inscription",
    visual: "cards",
    cards: {
      kicker: "Ton cours",
      note: "Le cycle de Calvin se déroule dans le stroma. Il utilise l’ATP et le NADPH…",
      minis: [
        ["Où se déroule le cycle de Calvin\u00a0?", "Dans le stroma"],
        ["Quel pigment absorbe la lumière\u00a0?", "La chlorophylle"],
        ["RuBisCO", "Fixe le dioxyde de carbone"],
      ],
    },
  },
  {
    id: "tool-generator-pl",
    lang: "pl",
    eyebrow: "Darmowe narzędzie · AI",
    title: "Fiszki z notatek w kilka sekund",
    footnote: "Za darmo · bez rejestracji",
    visual: "cards",
    cards: {
      kicker: "Twoje notatki",
      note: "Cykl Calvina zachodzi w stromie chloroplastu. Wykorzystuje ATP i NADPH…",
      minis: [
        ["Gdzie zachodzi cykl Calvina?", "W stromie"],
        ["Który barwnik pochłania światło?", "Chlorofil"],
        ["RuBisCO", "Wiąże dwutlenek węgla"],
      ],
    },
  },
  {
    id: "tool-verbs-fr",
    lang: "fr",
    eyebrow: "Anglais · Fiches gratuites",
    title: "Verbes irréguliers anglais\u00a0: liste, fiches et quiz",
    footnote: "102 verbes · avec traduction",
    visual: "cards",
    cards: {
      kicker: "Verbes irréguliers",
      note: "be — was/were — been · begin — began — begun · bring — brought — brought…",
      minis: [
        ["go", "went — gone · aller"],
        ["take", "took — taken · prendre"],
        ["write", "wrote — written · écrire"],
      ],
    },
  },
  {
    id: "tool-verbs-pl",
    lang: "pl",
    eyebrow: "Angielski · Darmowe fiszki",
    title: "Czasowniki nieregularne: tabela, fiszki i test",
    footnote: "102 czasowniki · z tłumaczeniem",
    visual: "cards",
    cards: {
      kicker: "Czasowniki nieregularne",
      note: "be — was/were — been · begin — began — begun · bring — brought — brought…",
      minis: [
        ["go", "went — gone · iść"],
        ["take", "took — taken · brać"],
        ["write", "wrote — written · pisać"],
      ],
    },
  },
  {
    id: "tool-generator-cs",
    lang: "cs",
    eyebrow: "Nástroj zdarma · AI",
    title: "Kartičky na učení z tvých poznámek pomocí AI",
    footnote: "Zdarma · bez registrace",
    visual: "cards",
    cards: {
      kicker: "Tvoje poznámky",
      note: "Calvinův cyklus probíhá ve stromatu. Využívá ATP a NADPH…",
      minis: [
        ["Kde probíhá Calvinův cyklus?", "Ve stromatu"],
        ["Který pigment pohlcuje světlo?", "Chlorofyl"],
        ["RuBisCO", "Fixuje oxid uhličitý"],
      ],
    },
  },
  {
    id: "tool-verbs-es",
    lang: "es",
    eyebrow: "Inglés · Fichas gratis",
    title: "Verbos irregulares inglés: lista, fichas y test",
    footnote: "102 verbos · con traducción",
    visual: "cards",
    cards: {
      kicker: "Verbos irregulares",
      note: "be — was/were — been · begin — began — begun · bring — brought — brought…",
      minis: [
        ["go", "went — gone · ir"],
        ["take", "took — taken · tomar"],
        ["write", "wrote — written · escribir"],
      ],
    },
  },
  {
    id: "tool-verbs-de",
    lang: "de",
    eyebrow: "Englisch · Kostenlose Karteikarten",
    title: "Unregelmäßige Verben Englisch: Liste und Quiz",
    footnote: "102 Verben · mit Übersetzung",
    visual: "cards",
    cards: {
      kicker: "Unregelmäßige Verben",
      note: "be — was/were — been · begin — began — begun · bring — brought — brought…",
      minis: [
        ["go", "went — gone · gehen"],
        ["take", "took — taken · nehmen"],
        ["write", "wrote — written · schreiben"],
      ],
    },
  },
  {
    id: "tool-verbs-cs",
    lang: "cs",
    eyebrow: "Angličtina · Kartičky zdarma",
    title: "Nepravidelná slovesa: tabulka, kartičky a\u00a0test",
    footnote: "102 sloves · s\u00a0překladem",
    visual: "cards",
    cards: {
      kicker: "Nepravidelná slovesa",
      note: "be — was/were — been · begin — began — begun · bring — brought — brought…",
      minis: [
        ["go", "went — gone · jít"],
        ["take", "took — taken · brát"],
        ["write", "wrote — written · psát"],
      ],
    },
  },
  {
    id: "tool-generator-nl",
    lang: "nl",
    eyebrow: "Gratis tool · AI",
    title: "Flashcards maken van je notities met AI",
    footnote: "Gratis · zonder account",
    visual: "cards",
    cards: {
      kicker: "Je notities",
      note: "De lichtreacties vinden plaats in de thylakoïdmembranen…",
      minis: [
        ["Waar verloopt de Calvincyclus?", "In het stroma"],
        ["Waar komt de zuurstof vandaan?", "Uit water"],
        ["RuBisCO", "Legt CO2 vast"],
      ],
    },
  },
  {
    id: "tool-verbs-nl",
    lang: "nl",
    eyebrow: "Engels · Gratis flashcards",
    title: "Onregelmatige werkwoorden Engels: lijst en quiz",
    footnote: "102 werkwoorden · met vertaling",
    visual: "cards",
    cards: {
      kicker: "Onregelmatige werkwoorden",
      note: "be — was/were — been · begin — began — begun · bring — brought — brought…",
      minis: [
        ["go", "went — gone · gaan"],
        ["take", "took — taken · nemen"],
        ["write", "wrote — written · schrijven"],
      ],
    },
  },
  {
    id: "tool-generator-pt",
    lang: "pt",
    eyebrow: "Ferramenta grátis · IA",
    title: "Criar flashcards a partir das suas notas com IA",
    footnote: "Grátis · sem registo",
    visual: "cards",
    cards: {
      kicker: "As suas notas",
      note: "A fase fotoquímica decorre nas membranas dos tilacoides…",
      minis: [
        ["Onde decorre o ciclo de Calvin?", "No estroma"],
        ["De onde vem o oxigénio?", "Da água"],
        ["RuBisCO", "Fixa o CO2"],
      ],
    },
  },
  {
    id: "tool-verbs-pt",
    lang: "pt",
    eyebrow: "Inglês · Flashcards grátis",
    title: "Verbos irregulares em inglês: lista e quiz",
    footnote: "102 verbos · com tradução",
    visual: "cards",
    cards: {
      kicker: "Verbos irregulares",
      note: "be — was/were — been · begin — began — begun · bring — brought — brought…",
      minis: [
        ["go", "went — gone · ir"],
        ["take", "took — taken · levar, tomar"],
        ["write", "wrote — written · escrever"],
      ],
    },
  },
  {
    id: "tool-generator-sv",
    lang: "sv",
    eyebrow: "Gratis verktyg · AI",
    title: "Skapa flashcards från dina anteckningar med AI",
    footnote: "Gratis · inget konto",
    visual: "cards",
    cards: {
      kicker: "Dina anteckningar",
      note: "Ljusreaktionerna sker i tylakoidmembranen…",
      minis: [
        ["Var sker Calvincykeln?", "I stroma"],
        ["Varifrån kommer syrgasen?", "Från vattnet"],
        ["RuBisCO", "Fixerar CO2"],
      ],
    },
  },
  {
    id: "tool-verbs-sv",
    lang: "sv",
    eyebrow: "Engelska · Gratis flashcards",
    title: "Oregelbundna verb på engelska: lista och quiz",
    footnote: "102 verb · med översättning",
    visual: "cards",
    cards: {
      kicker: "Oregelbundna verb",
      note: "be — was/were — been · begin — began — begun · bring — brought — brought…",
      minis: [
        ["go", "went — gone · gå, åka"],
        ["take", "took — taken · ta"],
        ["write", "wrote — written · skriva"],
      ],
    },
  },
  {
    id: "tool-generator-nb",
    lang: "nb",
    eyebrow: "Gratis verktøy · KI",
    title: "Lag flashcards av notatene dine med KI",
    footnote: "Gratis · uten konto",
    visual: "cards",
    cards: {
      kicker: "Notatene dine",
      note: "Lysreaksjonene skjer i tylakoidmembranene…",
      minis: [
        ["Hvor går calvinsyklusen?", "I stroma"],
        ["Kilden til oksygenet?", "Vann"],
        ["Rubisko", "Binder CO2"],
      ],
    },
  },
  {
    id: "tool-verbs-nb",
    lang: "nb",
    eyebrow: "Engelsk · Gratis flashcards",
    title: "Uregelrette verb på engelsk: liste og quiz",
    footnote: "102 verb · med oversettelse",
    visual: "cards",
    cards: {
      kicker: "Uregelrette verb",
      note: "be — was/were — been · begin — began — begun · bring — brought — brought…",
      minis: [
        ["go", "went — gone · gå, dra"],
        ["take", "took — taken · ta"],
        ["write", "wrote — written · skrive"],
      ],
    },
  },
  {
    id: "tool-words-de",
    lang: "de",
    eyebrow: "Englisch · Kostenlose Karteikarten",
    title: "Englisch-Vokabeln: 200 Wörter nach Themen",
    footnote: "A1–B2 · mit Übersetzung",
    visual: "cards",
    cards: {
      kicker: "Englisch-Vokabeln",
      note: "kitchen — Küche · bread — Brot · suitcase — Koffer…",
      minis: [
        ["island", "Insel"],
        ["umbrella", "Regenschirm"],
        ["knowledge", "Wissen"],
      ],
    },
  },
  {
    id: "tool-words-pl",
    lang: "pl",
    eyebrow: "Angielski · Darmowe fiszki",
    title: "Słówka angielskie: 200\u00a0słów według tematów",
    footnote: "A1–B2 · z tłumaczeniem",
    visual: "cards",
    cards: {
      kicker: "Słówka angielskie",
      note: "kitchen — kuchnia · bread — chleb · suitcase — walizka…",
      minis: [
        ["island", "wyspa"],
        ["umbrella", "parasol"],
        ["knowledge", "wiedza"],
      ],
    },
  },
  {
    id: "tool-words-es",
    lang: "es",
    eyebrow: "Inglés · Fichas gratis",
    title: "Vocabulario inglés: 200 palabras por temas",
    footnote: "A1–B2 · con traducción",
    visual: "cards",
    cards: {
      kicker: "Vocabulario inglés",
      note: "kitchen — cocina · bread — pan · suitcase — maleta…",
      minis: [
        ["island", "isla"],
        ["umbrella", "paraguas"],
        ["knowledge", "conocimiento"],
      ],
    },
  },
  {
    id: "tool-words-sv",
    lang: "sv",
    eyebrow: "Engelska · Gratis flashcards",
    title: "Engelska glosor: 200 ord efter tema",
    footnote: "A1–B2 · med översättning",
    visual: "cards",
    cards: {
      kicker: "Engelska glosor",
      note: "kitchen — kök · bread — bröd · suitcase — resväska…",
      minis: [
        ["island", "ö"],
        ["umbrella", "paraply"],
        ["knowledge", "kunskap"],
      ],
    },
  },
  {
    id: "tool-words-fr",
    lang: "fr",
    eyebrow: "Anglais · Flashcards gratuites",
    title: "Vocabulaire anglais\u00a0: 200 mots par thème",
    footnote: "A1–B2 · avec traduction",
    visual: "cards",
    cards: {
      kicker: "Vocabulaire anglais",
      note: "kitchen — cuisine · bread — pain · suitcase — valise…",
      minis: [
        ["island", "île"],
        ["umbrella", "parapluie"],
        ["knowledge", "connaissances"],
      ],
    },
  },
  {
    id: "tool-words-pt",
    lang: "pt",
    eyebrow: "Inglês · Flashcards grátis",
    title: "Vocabulário inglês: 200 palavras por temas",
    footnote: "A1–B2 · com tradução",
    visual: "cards",
    cards: {
      kicker: "Vocabulário inglês",
      note: "kitchen — cozinha · bread — pão · suitcase — mala…",
      minis: [
        ["island", "ilha"],
        ["umbrella", "guarda-chuva"],
        ["knowledge", "conhecimento"],
      ],
    },
  },
  {
    id: "tool-words-cs",
    lang: "cs",
    eyebrow: "Angličtina · Kartičky zdarma",
    title: "Anglická slovíčka: 200\u00a0slov podle témat",
    footnote: "A1–B2 · s\u00a0překladem",
    visual: "cards",
    cards: {
      kicker: "Anglická slovíčka",
      note: "kitchen — kuchyně · bread — chléb · suitcase — kufr…",
      minis: [
        ["island", "ostrov"],
        ["umbrella", "deštník"],
        ["knowledge", "znalosti"],
      ],
    },
  },
  {
    id: "tool-words-nl",
    lang: "nl",
    eyebrow: "Engels · Gratis flashcards",
    title: "Engelse woordjes: 200 woorden per onderwerp",
    footnote: "A1–B2 · met vertaling",
    visual: "cards",
    cards: {
      kicker: "Engelse woordjes",
      note: "kitchen — keuken · bread — brood · suitcase — koffer…",
      minis: [
        ["island", "eiland"],
        ["umbrella", "paraplu"],
        ["knowledge", "kennis"],
      ],
    },
  },
  {
    id: "tool-calc-de",
    lang: "de",
    eyebrow: "Schule · Kostenloser Rechner",
    title: "Notenrechner: Schnitt und Wunschnote",
    footnote: "Kostenlos · ohne Anmeldung",
    visual: "grades",
    grades: { kicker: "Deine Noten", chips: ["3", "2\u2212", "3+"], label: "Schnitt", result: "2,68", next: "Für eine 2 brauchst du eine 1\u2212" },
  },
  {
    id: "tool-points-de",
    lang: "de",
    eyebrow: "Oberstufe · Kostenloser Rechner",
    title: "Notenpunkte in Noten umrechnen",
    footnote: "0–15 Punkte · Prozent · Tabelle",
    visual: "grades",
    grades: { kicker: "Notenpunkte", chips: ["12", "11", "10"], label: "11 Punkte sind eine", result: "2", next: "Im Abitur ab 75 %" },
  },
  ...NMT_SUBJECTS.filter((subject) => subject !== "history").map((subject): Cover => {
    const years = officialYears(subject);
    const test = officialTests.find((candidate) => candidate.subject === subject && candidate.year === years[0] && candidate.variant !== "demo");
    const task = test?.tasks.find((candidate) => candidate.kind === "single");
    return {
      id: `tool-nmt-${subject}`,
      lang: "uk",
      eyebrow: `НМТ · ${SUBJECT_NAMES[subject].name}`,
      // Word joiners keep "2024–2026" on one line.
      title: `Тести НМТ ${SUBJECT_NAMES[subject].of} ${years.at(-1)}\u2060–\u2060${years[0]} з відповідями`,
      footnote: UK_FOOT,
      visual: "official",
      ...(test && task
        ? (() => {
            const right = task.key[0] ?? 0;
            const shown = right > 3 ? [0, 1, 2, right] : [0, 1, 2, 3];
            return { quiz: { kicker: test.title, question: `Завдання ${task.number} з ${test.tasks.length}`, options: shown.map((index) => task.options[index]?.label ?? ""), right: shown.indexOf(right) } };
          })()
        : {}),
    };
  }),
];

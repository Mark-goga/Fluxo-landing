import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishWords: StudyDeckContent = {
  locale: "es",
  group: "englishWords",
  deck: "englishWordsEs",
  path: localeConfig.es.englishWords,
  updated: "2026-12-25",
  subjectName: "Inglés",
  cardKind: "word",
  metaTitle: "Vocabulario inglés: 200 palabras por temas, fichas y test",
  metaDescription: "Vocabulario inglés español por temas: 200 palabras de A1 a B2 con pronunciación, tabla, fichas y un test de 20 preguntas. Gratis y sin registro.",
  breadcrumb: "Vocabulario inglés",
  eyebrow: "Inglés · Fichas gratis",
  titleHtml: "Vocabulario inglés por temas: <em>200 palabras con fichas y test</em>",
  lead: "Palabras de diez temas cotidianos, del A1 al B2, cada una con su traducción, pronunciación y nivel. Apréndelas con fichas, ponte a prueba con un test y busca cualquier palabra en la tabla.",
  facts: ["200 palabras, 10 temas", "Niveles A1–B2", "Gratis, sin registro"],
  primaryCta: "Hacer el test de 20 palabras",
  secondaryCta: "Fichas con tus propios apuntes",
  ask: {
    card: "¿Qué significa?",
    which: "{x}: ¿qué significa esta palabra?",
    what: "{x}: ¿cómo se dice en inglés?",
  },
  table: {
    title: "Vocabulario inglés español por temas",
    text: "Cada tema empieza por las palabras fáciles (A1) y termina con las más difíciles. La última columna indica la pronunciación británica y el nivel. Escribe un nivel en el buscador, por ejemplo B1, para ver solo sus palabras.",
    columns: ["Inglés", "Traducción", "Fonética y nivel"],
    searchLabel: "Buscar una palabra",
    searchPlaceholder: "Escribe una palabra o un nivel: kitchen, B1…",
    searchEmpty: "Ninguna palabra coincide con «{x}».",
    keyStyle: "word",
  },
  test: {
    title: "Vocabulario inglés: ejercicios y test",
    text: "Una serie nueva de 20 preguntas cada vez, en los dos sentidos: del inglés al español y del español al inglés. Las opciones incorrectas salen del mismo tema, así que adivinar no sirve de nada.",
    quizTitle: "Test · vocabulario inglés",
  },
  save: {
    eyebrow: "También vale tu propia lista",
    title: "Las palabras que se te olvidan <em>vuelven más a menudo</em>",
    text: "Pega la lista de vocabulario de la unidad que estés dando y tendrás un test y fichas en medio minuto. Guárdalos en Fluxo: te avisa para repasar justo antes de que se te olviden.",
    cta: "Crear fichas con mis apuntes",
  },
  tips: {
    title: "Cómo aprender vocabulario en inglés sin olvidarlo",
    text: "Cuatro hábitos que funcionan, con Fluxo o sin él.",
    items: [
      {
        title: "Ve tema por tema",
        text: "Veinte palabras sobre la cocina o el aeropuerto se relacionan entre sí mejor que veinte elegidas al azar. Escoge un tema encima de la ficha y quédate con él uno o dos días.",
      },
      {
        title: "Practica del español al inglés",
        text: "Reconocer una palabra es la mitad fácil. Mira la traducción y di la palabra en inglés antes de comprobarla: es la dirección que necesitas para hablar y escribir.",
      },
      {
        title: "Di cada palabra en voz alta",
        text: "Palabras como cupboard, knife o island no suenan como se escriben. Dilas una vez con la pronunciación delante y evitarás aprenderlas mal.",
      },
      {
        title: "Vuelve pasados unos días",
        text: "Un test justo después de leer mide tu memoria a corto plazo. El mismo test de tres a seis días después muestra qué palabras ya son tuyas de verdad.",
      },
    ],
  },
  faqTitle: "Preguntas sobre el vocabulario en inglés",
  faq: [
    {
      question: "¿Cuántas palabras en inglés corresponden al A1, A2, B1 y B2?",
      answer: "No existe una única lista oficial. El CEFR-J Vocabulary Profile, que es el que usa esta página, sitúa unas 1160 palabras en el A1, 1410 en el A2, 2450 en el B1 y 2780 en el B2. Las 200 palabras que ves aquí son una selección de diez temas cotidianos, no la lista completa.",
    },
    {
      question: "¿De dónde salen los niveles, las traducciones y la pronunciación?",
      answer: "El nivel es el que asigna a cada palabra el CEFR-J Vocabulary Profile de la Universidad de Estudios Extranjeros de Tokio. Cada traducción está comprobada en el Wiktionary en inglés: figura entre las traducciones de la palabra inglesa o su propia entrada la explica con esa palabra. De allí procede también la pronunciación, escrita con una misma notación en toda la tabla.",
    },
    {
      question: "¿Cómo se lee la pronunciación?",
      answer: "Es el alfabeto fonético internacional aplicado al inglés británico. El signo ˈ va delante de la sílaba acentuada, ː indica una vocal larga y un sonido entre paréntesis puede omitirse: garden /ˈɡɑːd(ə)n/.",
    },
    {
      question: "¿Puedo estudiar sin registrarme?",
      answer: "Sí. Las fichas, el test y la tabla funcionan en el navegador, sin cuenta y sin límites. Solo tienes que iniciar sesión para guardar el mazo en Fluxo.",
    },
  ],
  relatedTitle: "Sigue aprendiendo",
  related: [
    {
      kind: "Fichas gratis",
      title: "Verbos irregulares en inglés",
      text: "102 verbos con sus tres formas y traducción, fichas y un test.",
      go: "Ver los verbos",
      target: "englishVerbs",
    },
    {
      kind: "Herramienta gratis",
      title: "Fichas a partir de tus apuntes",
      text: "Pega cualquier texto y obtén fichas o un test con IA.",
      go: "Abrir la herramienta",
      target: "generator",
    },
    {
      kind: "App",
      title: "Fluxo en tu móvil",
      text: "Tus mazos de fichas con recordatorios de repaso espaciado en iPhone y Android.",
      go: "Descargar",
      target: "download",
    },
  ],
};

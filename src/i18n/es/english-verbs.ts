import type { StudyDeckContent } from "@site/data/tools/study-decks/types";
import { localeConfig } from "@site/config/locales";

export const englishVerbs: StudyDeckContent = {
  locale: "es",
  group: "englishVerbs",
  deck: "englishVerbsEs",
  path: localeConfig.es.englishVerbs,
  subjectName: "Inglés",
  cardKind: "word",
  metaTitle: "Verbos irregulares inglés: lista con traducción y test",
  metaDescription: "Verbos irregulares inglés con traducción: tabla de las tres formas para imprimir, fichas y ejercicios con un test de 20 preguntas. Gratis, sin registro.",
  breadcrumb: "Verbos irregulares",
  eyebrow: "Inglés · Fichas gratis",
  titleHtml: "Verbos irregulares inglés: <em>lista, fichas y ejercicios</em>",
  lead: "Más de cien verbos irregulares en inglés con su traducción, agrupados según cómo cambian sus formas. Apréndelos con fichas, ponte a prueba con un test y imprime la tabla.",
  facts: ["102 verbos", "Con traducción", "Gratis, sin registro"],
  primaryCta: "Hacer el test de 20 verbos",
  secondaryCta: "Fichas con tus propios apuntes",
  ask: {
    card: "¿Pasado simple y participio pasado?",
    which: "{x}: ¿cuáles son el pasado simple y el participio pasado?",
    what: "{x}: ¿de qué verbo se trata?",
  },
  table: {
    title: "Lista de verbos irregulares inglés con traducción",
    text: "Infinitivo, pasado simple y participio pasado con su traducción. Cuando el inglés británico y el americano no coinciden, se dan las dos formas separadas por una barra.",
    columns: ["Infinitivo", "Pasado simple — Participio pasado", "Traducción"],
    searchLabel: "Buscar un verbo",
    searchPlaceholder: "Escribe un verbo: go, went, gone…",
    searchEmpty: "Ningún verbo coincide con «{x}».",
    keyStyle: "word",
  },
  test: {
    title: "Verbos irregulares inglés: ejercicios y test",
    text: "Una serie nueva de 20 preguntas cada vez: busca las formas de un verbo o el verbo que se esconde tras sus formas. Las opciones incorrectas salen del mismo grupo, así que adivinar no sirve de nada.",
    quizTitle: "Test · verbos irregulares",
  },
  save: {
    eyebrow: "También vale tu propia lista",
    title: "Los verbos que se te olvidan <em>vuelven más a menudo</em>",
    text: "Pega una lista de palabras de clase o del libro y tendrás un test y fichas en medio minuto. Guárdalos en Fluxo: te avisa para repasar justo antes de que los olvides.",
    cta: "Crear fichas con mis apuntes",
  },
  tips: {
    title: "Cómo aprender los verbos irregulares en inglés",
    text: "Cuatro hábitos que funcionan, con Fluxo o sin él.",
    items: [
      {
        title: "Apréndelos por grupos, no por orden alfabético",
        text: "cut — cut — cut, put — put — put: en cuanto ves que las formas son iguales, diez verbos cuestan lo mismo que uno. La tabla de arriba está ordenada justo así.",
      },
      {
        title: "Di las tres formas en voz alta",
        text: "begin — began — begun tiene su ritmo. Lo que dices en voz alta se queda mejor que lo que solo lees.",
      },
      {
        title: "Búscalos en textos reales",
        text: "Canciones, series, artículos: cuando notes un pasado, acuérdate de las otras dos formas.",
      },
      {
        title: "Vuelve a ellos pasados unos días",
        text: "Un test justo después de leer la lista mide tu memoria a corto plazo. El mismo test de tres a seis días después te enseña qué aguantará hasta el examen.",
      },
    ],
  },
  faqTitle: "Preguntas sobre los verbos irregulares en inglés",
  faq: [
    {
      question: "¿Cuántos verbos irregulares hay en inglés y cuáles son los más usados?",
      answer: "Unos doscientos, aunque muchos se usan muy poco. Los 102 de esta lista son de los más habituales, los que aparecen una y otra vez en textos, ejercicios y exámenes de clase.",
    },
    {
      question: "¿Por qué algunos verbos tienen dos formas?",
      answer: "El inglés británico y el americano a veces no coinciden: learnt y learned, dreamt y dreamed. Las dos son correctas, por eso la tabla recoge ambas.",
    },
    {
      question: "¿Puedo estudiar sin registrarme?",
      answer: "Sí. Las fichas, el test y la tabla funcionan en el navegador, sin cuenta y sin límites.",
    },
    {
      question: "¿De dónde salen las formas y las traducciones?",
      answer: "Las formas de cada verbo se han comprobado con el Wiktionary, y cada traducción figura entre las traducciones al español de ese verbo inglés en el Wiktionary en inglés. El enlace a la fuente está debajo de la tabla.",
    },
  ],
  relatedTitle: "Sigue aprendiendo",
  related: [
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

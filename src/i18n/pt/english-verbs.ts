import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishVerbs: StudyDeckContent = {
  locale: "pt",
  group: "englishVerbs",
  deck: "englishVerbsPt",
  path: localeConfig.pt.englishVerbs,
  subjectName: "Inglês",
  cardKind: "word",
  metaTitle: "Verbos irregulares em inglês: lista, flashcards e quiz",
  metaDescription: "Lista de verbos irregulares em inglês com tradução: tabela para imprimir, flashcards e um quiz de 20 perguntas. Grátis e sem registo.",
  breadcrumb: "Verbos irregulares",
  eyebrow: "Inglês · Flashcards grátis",
  titleHtml: "Verbos irregulares em inglês: <em>lista, flashcards e quiz</em>",
  lead: "Mais de cem verbos irregulares em inglês com tradução, agrupados pela forma como mudam. Estude-os com flashcards, teste-se com um quiz e imprima a tabela.",
  facts: ["102 verbos", "Com tradução", "Grátis e sem registo"],
  primaryCta: "Fazer o quiz de 20 verbos",
  secondaryCta: "Flashcards das suas notas",
  ask: {
    card: "Past simple e past participle?",
    which: "{x}: quais são o past simple e o past participle?",
    what: "{x}: que verbo é este?",
  },
  table: {
    title: "Lista de verbos irregulares em inglês com tradução",
    text: "Infinitivo, past simple (pretérito simples) e past participle (particípio passado) com a tradução em português. Quando o inglês britânico e o americano diferem, as duas formas aparecem separadas por uma barra.",
    columns: ["Infinitivo", "Past simple — Past participle", "Tradução"],
    searchLabel: "Procurar um verbo",
    searchPlaceholder: "Escreva um verbo: go, went, gone…",
    searchEmpty: "Nenhum verbo corresponde a «{x}».",
    keyStyle: "word",
  },
  test: {
    title: "Quiz de verbos irregulares",
    text: "Um conjunto novo de 20 perguntas de cada vez: descubra as formas de um verbo ou o verbo que está por trás delas. As opções erradas vêm do mesmo grupo, por isso adivinhar não ajuda.",
    quizTitle: "Quiz · verbos irregulares",
  },
  save: {
    eyebrow: "Também funciona com a sua própria lista",
    title: "Os verbos que esquece <em>voltam com mais frequência</em>",
    text: "Cole uma lista de palavras da aula ou do manual e obtenha um quiz e flashcards em meio minuto. Guarde-os no Fluxo: ele lembra-o de rever pouco antes de se esquecer.",
    cta: "Criar flashcards das minhas notas",
  },
  tips: {
    title: "Como aprender os verbos irregulares",
    text: "Quatro hábitos que funcionam com ou sem o Fluxo.",
    items: [
      {
        title: "Aprenda-os por grupos, não por ordem alfabética",
        text: "cut — cut — cut, put — put — put: quando vê que as formas são iguais, dez verbos custam tanto como um. A tabela acima está ordenada exatamente assim.",
      },
      {
        title: "Diga as três formas em voz alta",
        text: "begin — began — begun tem ritmo. O que diz em voz alta fixa-se melhor do que aquilo que apenas lê.",
      },
      {
        title: "Reconheça-os em textos reais",
        text: "Canções, séries, artigos: quando reparar numa forma do passado, recorde as outras duas.",
      },
      {
        title: "Volte passados alguns dias",
        text: "Um quiz logo a seguir à leitura testa a memória de curto prazo. O mesmo quiz três a seis dias depois mostra o que vai durar até ao teste.",
      },
    ],
  },
  faqTitle: "Perguntas sobre os verbos irregulares em inglês",
  faq: [
    {
      question: "Quantos verbos irregulares existem em inglês?",
      answer: "Cerca de duzentos, mas a maioria é rara. Os cerca de cem desta lista cobrem quase todos os verbos irregulares que encontra em textos, exercícios e testes na escola.",
    },
    {
      question: "Porque é que alguns verbos têm duas formas?",
      answer: "O inglês britânico e o americano por vezes diferem: learnt e learned, dreamt e dreamed. Ambas estão corretas, por isso a tabela apresenta as duas.",
    },
    {
      question: "Posso estudar sem criar conta?",
      answer: "Sim. Os flashcards, o quiz e a tabela funcionam no navegador, sem conta e sem limites.",
    },
    {
      question: "De onde vêm as formas e as traduções?",
      answer: "Cada forma e cada significado em português foi verificado no Wiktionary antes de o cartão ser publicado: o significado tem de constar entre as traduções para português na página inglesa do Wiktionary desse verbo. A fonte está ligada por baixo da lista.",
    },
  ],
  relatedTitle: "Continue a aprender",
  related: [
    {
      kind: "Ferramenta grátis",
      title: "Flashcards das suas notas",
      text: "Cole um texto qualquer e obtenha flashcards ou um quiz com IA.",
      go: "Abrir a ferramenta",
      target: "generator",
    },
    {
      kind: "Aplicação",
      title: "O Fluxo no telemóvel",
      text: "Os seus baralhos com lembretes de repetição espaçada no iPhone e no Android.",
      go: "Transferir",
      target: "download",
    },
  ],
};

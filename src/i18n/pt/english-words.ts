import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishWords: StudyDeckContent = {
  locale: "pt",
  group: "englishWords",
  deck: "englishWordsPt",
  path: localeConfig.pt.englishWords,
  updated: "2026-12-26",
  subjectName: "Inglês",
  cardKind: "word",
  metaTitle: "Vocabulário inglês: 200 palavras, flashcards e quiz",
  metaDescription: "Vocabulário em inglês por temas, de A1 a B2: 200 palavras com tradução e pronúncia, flashcards e um quiz de 20 perguntas. Grátis e sem registo.",
  breadcrumb: "Vocabulário inglês",
  eyebrow: "Inglês · Flashcards grátis",
  titleHtml: "Vocabulário inglês: <em>200 palavras com flashcards e quiz</em>",
  lead: "Palavras em inglês de dez temas do dia a dia, do vocabulário básico (A1) ao B2, cada uma com tradução, pronúncia e nível. Aprenda-as com flashcards, teste-se com um quiz e encontre qualquer palavra na tabela.",
  facts: ["200 palavras, 10 temas", "Níveis A1–B2", "Grátis e sem registo"],
  primaryCta: "Fazer o quiz de 20 palavras",
  secondaryCta: "Flashcards das suas notas",
  ask: {
    card: "O que significa?",
    which: "{x}: o que significa esta palavra?",
    what: "{x}: como se diz em inglês?",
  },
  table: {
    title: "Vocabulário em inglês por temas, com tradução",
    text: "Cada tema começa pelas palavras fáceis (A1) e termina nas mais difíceis. A última coluna indica a pronúncia britânica e o nível. Escreva um nível na pesquisa, por exemplo B1, para ver apenas essas palavras.",
    columns: ["Inglês", "Tradução", "Pronúncia e nível"],
    searchLabel: "Procurar uma palavra",
    searchPlaceholder: "Escreva uma palavra ou um nível: kitchen, B1…",
    searchEmpty: "Nenhuma palavra corresponde a «{x}».",
    keyStyle: "word",
  },
  test: {
    title: "Quiz de vocabulário inglês",
    text: "Um conjunto novo de 20 perguntas de cada vez, nos dois sentidos: do inglês e para o inglês. As opções erradas vêm do mesmo tema, por isso adivinhar não ajuda.",
    quizTitle: "Quiz · vocabulário inglês",
  },
  save: {
    eyebrow: "Também funciona com a sua própria lista",
    title: "As palavras que esquece <em>voltam com mais frequência</em>",
    text: "Cole a lista de palavras da unidade que está a estudar e obtenha um quiz e flashcards em meio minuto. Guarde-os no Fluxo: ele lembra-o de rever pouco antes de se esquecer.",
    cta: "Criar flashcards das minhas notas",
  },
  tips: {
    title: "Como aprender palavras em inglês e não as esquecer",
    text: "Quatro hábitos que funcionam com ou sem o Fluxo.",
    items: [
      {
        title: "Estude um tema de cada vez",
        text: "Vinte palavras sobre a cozinha ou o aeroporto ligam-se melhor entre si do que vinte palavras ao acaso. Escolha um tema por cima do cartão e fique nele um ou dois dias.",
      },
      {
        title: "Passe do português para o inglês",
        text: "Reconhecer uma palavra é a parte fácil. Olhe para a tradução e diga a palavra em inglês antes de verificar: é esse o sentido de que precisa quando fala e escreve.",
      },
      {
        title: "Diga a palavra em voz alta",
        text: "Palavras como cupboard, knife ou island não soam como se escrevem. Diga-as uma vez com a pronúncia à frente e não as vai aprender mal.",
      },
      {
        title: "Volte passados alguns dias",
        text: "Um quiz logo a seguir à leitura testa a memória de curto prazo. O mesmo quiz três a seis dias depois mostra que palavras são mesmo suas.",
      },
    ],
  },
  faqTitle: "Perguntas sobre o vocabulário inglês",
  faq: [
    {
      question: "Quantas palavras em inglês pertencem aos níveis A1, A2, B1 e B2?",
      answer: "Não existe uma lista oficial única. O CEFR-J Vocabulary Profile, usado nesta página, coloca cerca de 1 160 palavras no A1, 1 410 no A2, 2 450 no B1 e 2 780 no B2. As 200 palavras aqui reunidas são uma seleção de dez temas do dia a dia, não a lista completa.",
    },
    {
      question: "De onde vêm os níveis, as traduções e a pronúncia?",
      answer: "O nível é o que o CEFR-J Vocabulary Profile, da Universidade de Estudos Estrangeiros de Tóquio, atribui à palavra. Cada tradução é comprovada pelo Wiktionary em inglês: ou consta entre as traduções da palavra inglesa, ou a entrada da própria tradução nesse dicionário explica-a com essa palavra inglesa. A única exceção é dishwasher, confirmada pelo título do artigo na Wikipédia em português. A pronúncia vem do Wiktionary, escrita com uma só notação em toda a tabela.",
    },
    {
      question: "Como se lê a pronúncia?",
      answer: "É o alfabeto fonético internacional para o inglês britânico. O sinal ˈ aparece antes da sílaba tónica, ː indica uma vogal longa e um som entre parênteses pode não ser pronunciado: garden /ˈɡɑːd(ə)n/.",
    },
    {
      question: "Posso estudar sem criar conta?",
      answer: "Sim. Os flashcards, o quiz e a tabela funcionam no navegador, sem conta e sem limites. Só precisa de iniciar sessão para guardar o baralho no Fluxo.",
    },
  ],
  relatedTitle: "Continue a aprender",
  related: [
    {
      kind: "Flashcards grátis",
      title: "Verbos irregulares em inglês",
      text: "102 verbos com as três formas e tradução, flashcards e um quiz.",
      go: "Abrir os verbos",
      target: "englishVerbs",
    },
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

import type { GeneratorPageContent } from "@site/components/tools/GeneratorPage.astro";
import { localeConfig } from "@site/config/locales";

export const generator: GeneratorPageContent = {
  locale: "pt",
  routePath: localeConfig.pt.generator,
  metaTitle: "Criar flashcards grátis com IA a partir das suas notas",
  metaDescription: "Criar flashcards grátis com IA: cole os seus apontamentos e receba flashcards ou um quiz com explicações. Sem registo. Guarde no Fluxo e reveja a tempo.",
  breadcrumbs: [
    { label: "Fluxo", href: "/pt/" },
    { label: "Criar flashcards" },
  ],
  eyebrow: "Ferramenta grátis · IA",
  titleHtml: "Criar flashcards a partir das suas notas: <em>gerador grátis com IA</em>",
  lead: "Cole apontamentos de aulas, um capítulo do manual ou o seu próprio resumo e receba flashcards ou um quiz para estudar aqui mesmo. Sem registo, e o Fluxo pode trazer os cartões de volta antes de os esquecer.",
  facts: ["Sem registo", "Em qualquer idioma", "Flashcards ou quiz"],
  tool: {
    page: "pt/criar-flashcards",
    defaultKind: "flashcards",
    letters: ["A", "B", "C", "D", "E"],
    sample: {
      text: "Fotossíntese\nA fotossíntese transforma energia luminosa em energia química, armazenada na glicose. Ocorre nos cloroplastos, sobretudo nas células do mesofilo da folha.\n\nA fase fotoquímica decorre nas membranas dos tilacoides. A clorofila absorve a luz, a água é decomposta e o oxigénio é libertado como subproduto. Nesta fase formam-se ATP e NADPH.\n\nO ciclo de Calvin decorre no estroma. Usa o ATP e o NADPH para fixar o dióxido de carbono em açúcar. A enzima RuBisCO catalisa o primeiro passo da fixação do carbono.\n\nEquação global: 6CO2 + 6H2O + energia luminosa → C6H12O6 + 6O2.",
      quiz: {
        questions: [
          {
            type: "single",
            question: "Onde decorre a fase fotoquímica?",
            options: ["No estroma", "Nas membranas dos tilacoides", "Nas mitocôndrias", "Na parede celular"],
            correct: [1],
            explanation: "Nas membranas dos tilacoides. É o ciclo de Calvin que decorre no estroma.",
          },
          {
            type: "single",
            question: "De onde vem o oxigénio libertado na fotossíntese?",
            options: ["Do dióxido de carbono", "Da glicose", "Da água", "Da RuBisCO"],
            correct: [2],
            explanation: "A água é decomposta na fase fotoquímica e o oxigénio é libertado como subproduto.",
          },
          {
            type: "multiple",
            question: "Que moléculas levam a energia da fase fotoquímica para o ciclo de Calvin? Escolha todas as certas.",
            options: ["ATP", "NADPH", "Glicose", "Oxigénio"],
            correct: [0, 1],
            explanation: "ATP e NADPH. A glicose é o que o ciclo de Calvin ajuda a produzir; o oxigénio é um subproduto.",
          },
          {
            type: "trueFalse",
            question: "A RuBisCO catalisa o primeiro passo da fixação do carbono.",
            options: ["Verdadeiro", "Falso"],
            correct: [0],
            explanation: "Verdadeiro: a RuBisCO fixa o dióxido de carbono no início do ciclo de Calvin.",
          },
        ],
      },
      flashcards: {
        cards: [
          {
            front: "Em que transforma a fotossíntese a energia luminosa?",
            back: "Em energia química, armazenada na glicose",
          },
          {
            front: "Onde ocorre a fotossíntese?",
            back: "Nos cloroplastos, sobretudo nas células do mesofilo da folha",
          },
          { front: "Onde decorre a fase fotoquímica?", back: "Nas membranas dos tilacoides" },
          {
            front: "De onde vem o oxigénio libertado?",
            back: "Da água, decomposta durante a fase fotoquímica",
          },
          { front: "O que se forma na fase fotoquímica?", back: "ATP e NADPH" },
          {
            front: "Onde decorre o ciclo de Calvin e o que faz?",
            back: "No estroma; fixa o dióxido de carbono em açúcar, usando ATP e NADPH",
          },
          { front: "RuBisCO", back: "A enzima que catalisa o primeiro passo da fixação do carbono" },
        ],
      },
    },
    copy: {
      notesLabel: "As suas notas",
      clear: "Limpar",
      counter: "carateres",
      numberLocale: "pt-PT",
      modeLabel: "Criar",
      modeQuiz: "Quiz",
      modeCards: "Flashcards",
      privacy: "O seu texto é processado por IA e apagado ao fim de 7 dias. Mais ninguém o vê.",
      cardLabel: "Cartão",
      emptyQuiz: "Ainda não há quiz para estas notas.",
      emptyCards: "Ainda não há flashcards para estas notas.",
      makeQuiz: "Criar também um quiz",
      makeCards: "Criar também flashcards",
      aiWarning: "A IA pode enganar-se em números e nomes. Confirme os cartões no manual antes do exame.",
      saveCta: "Guardar e rever no Fluxo",
      saveNote: "O Fluxo guarda as suas notas junto com os cartões e o quiz, e traz-os de volta mesmo quando começa a esquecer.",
      regenerate: "Usar outras notas",
      cardLabels: {
        flip: "Virar o cartão",
        forgot: "Repetir",
        remember: "Já sei",
        of: "de",
        done: "Lembrou-se de todos os cartões nesta ronda. Mais uma ronda faz com que fiquem mais tempo na memória.",
        restart: "Outra ronda",
      },
      runtime: {
        placeholder: {
          quiz: "Cole aqui as suas notas: um parágrafo do manual, uma aula ou o seu resumo. Um tema de cada vez funciona melhor.",
          flashcards: "Cole palavras com tradução ou termos com significado:\nachieve — alcançar\nosmose — passagem da água por uma membrana\nOu simplesmente as suas notas.",
        },
        submit: { quiz: "Criar quiz", flashcards: "Criar flashcards" },
        generating: "A criar… 10 a 20 segundos",
        sample: "Como será o resultado",
        sampleText: "Este exemplo foi criado a partir de notas de biologia sobre a fotossíntese.",
        ready: "O seu resultado está pronto",
        readyText: "Criado a partir das suas notas.",
        cardHint: "Toque para ver a resposta",
        used: "{used}/{limit} usadas",
        quota: "Sem conta: {limit} gerações por dia.",
        quotaLeft: "Restam {left}.",
        quotaEmpty: "As gerações grátis de hoje acabaram. O Fluxo dá-lhe créditos grátis para fazer mais.",
        tooShortHint: "Acrescente mais algumas frases — uma linha não chega para criar cartões.",
        signInCta: "Entrar no Fluxo",
        failures: {
          tooShort: "Estas notas são demasiado curtas. Acrescente algumas frases com factos, termos ou datas.",
          tooLong: "Estas notas são demasiado longas para uma só vez. Divida-as em partes de até 6000 carateres.",
          limit: "Sem conta tem 3 gerações por dia e as de hoje já foram usadas. Entre no Fluxo para continuar com créditos grátis.",
          busy: "A ferramenta grátis está muito procurada hoje. Tente amanhã, ou entre no Fluxo, onde este limite não se aplica.",
          unavailable: "A IA não está a responder neste momento. Tente outra vez daqui a um minuto — esta tentativa não foi contada.",
          off: "A ferramenta está desligada por agora. Tente mais tarde.",
          captcha: "Não conseguimos confirmar que não é um robô. Recarregue a página e tente de novo.",
          network: "Não é possível contactar o servidor. Verifique a ligação e tente de novo.",
          generic: "Algo correu mal. Tente de novo.",
        },
        quizLabels: {
          question: "Pergunta",
          of: "de",
          next: "Pergunta seguinte",
          check: "Verificar",
          finish: "Ver resultado",
          right: "Certo",
          wrong: "Não é bem assim",
          score: "Certas",
          multiple: "Há mais do que uma resposta certa",
          result: "{ok} de {all} certas",
          again: "Repetir o quiz",
          mistakesAgain: "Repetir os erros",
          statQuestions: "Perguntas",
          statAccuracy: "Precisão",
          statTime: "Tempo",
          mistakesTitle: "Vale a pena rever",
          perfect: "Sem erros. Repita daqui a alguns dias — é assim que vê o que fica na memória.",
        },
      },
    },
  },
  save: {
    eyebrow: "Guarde o que criou",
    title: "Aprenda melhor com o <em>Fluxo</em>",
    text: "Guarde quizzes, flashcards e notas num só lugar. O Fluxo avisa quando é altura de voltar à matéria e rever, para que o que aprendeu fique consigo por muito tempo.",
    cta: "Guardar na aplicação",
    fineprint: "Disponível na web, Android e iPhone.",
    curve: {
      labels: ["hoje", "+2 dias", "+6 dias", "+2 semanas", "+1 mês"],
      withLabel: "com revisões no Fluxo",
      withoutLabel: "lido uma vez",
      ariaLabel: "Gráfico da memória: depois de uma única leitura quase nada resta ao fim de duas semanas; com revisões no Fluxo a recordação volta a 100% de cada vez e desvanece-se mais devagar.",
    },
  },
  steps: {
    title: "Como transformar notas em flashcards",
    items: [
      {
        title: "Cole as suas notas",
        text: "Um parágrafo ou algumas páginas: apontamentos de aulas, um capítulo do manual, o seu resumo. Até 6000 carateres de cada vez.",
      },
      {
        title: "Receba cartões ou um quiz",
        text: "Em 10 a 20 segundos: um facto por cartão, ou perguntas com explicações tiradas do seu próprio texto.",
      },
      {
        title: "O Fluxo traz-os de volta",
        text: "Guarde o conjunto e cada cartão regressa ao seu ritmo até o saber de vez, muito depois do teste de amanhã.",
      },
    ],
  },
  tips: {
    title: "Como criar melhores flashcards",
    text: "Um cartão só é tão bom como as notas que o originam. Estas dicas servem para qualquer ferramenta de flashcards.",
    items: [
      {
        title: "Um tema de cada vez",
        text: "Notas sobre um só processo dão cartões certeiros. Três capítulos de uma vez dão cartões vagos.",
      },
      {
        title: "Mantenha os termos e os números",
        text: "Nomes, definições, datas e fórmulas dão os melhores cartões. Não os corte para poupar espaço.",
      },
      {
        title: "Escreva frases completas",
        text: "«Ciclo de Calvin → estroma» é mais difícil de transformar num bom cartão do que «O ciclo de Calvin decorre no estroma.»",
      },
      {
        title: "Um facto por cartão",
        text: "Se a resposta de um cartão tem três partes, divida-o. Fica a saber exatamente qual das partes continua a esquecer.",
      },
      {
        title: "Teste-se outra vez daqui a uns dias",
        text: "Um quiz logo depois de ler mede a memória de hoje. O mesmo quiz, três a seis dias depois, mostra o que vai durar até ao exame.",
      },
    ],
  },
  limits: {
    title: "Limites da ferramenta grátis",
    items: [
      {
        value: "3",
        title: "gerações por dia sem conta",
        text: "Entre no Fluxo para ter créditos grátis e mais gerações.",
      },
      {
        value: "7 dias",
        title: "guardamos o seu texto",
        text: "Depois é apagado. É processado por um fornecedor de IA e nunca é publicado no site.",
      },
      {
        value: "IA",
        title: "pode errar",
        text: "Sobretudo em números e nomes. Cada cartão é curto, por isso confirmar leva segundos.",
      },
    ],
  },
  faqTitle: "Perguntas frequentes sobre criar flashcards com IA",
  faq: [
    {
      question: "É grátis e preciso de me registar?",
      answer: "É grátis e não precisa de conta: sem ela tem 3 gerações por dia. Uma conta Fluxo gratuita dá-lhe mais e guarda tudo o que criar.",
    },
    {
      question: "Quantos cartões vou receber?",
      answer: "Depende das suas notas: um parágrafo curto dá 2 a 4 cartões, algumas páginas dão até 15 cartões ou 8 perguntas de quiz. A IA não inventa factos que não estejam no seu texto.",
    },
    {
      question: "Posso criar flashcards a partir de um PDF?",
      answer: "Nesta página, só com texto. A app Fluxo importa PDF, documentos Word e fotos de apontamentos.",
    },
    {
      question: "Que idiomas são suportados?",
      answer: "Os cartões saem no idioma das suas notas — português, inglês, ucraniano, espanhol, alemão e outros.",
    },
    {
      question: "Em que é diferente de outros criadores de flashcards com IA?",
      answer: "A maioria fica pelos cartões. O Fluxo agenda cada cartão para voltar mesmo antes de o esquecer e só o avisa quando há algo para rever.",
    },
    {
      question: "Alguém vê as minhas notas?",
      answer: "Não. O seu texto é processado por IA, nunca é publicado e é apagado ao fim de 7 dias.",
    },
  ],
  relatedTitle: "Continue a ler",
  related: [
    {
      kind: "Flashcards grátis",
      title: "Verbos irregulares em inglês",
      text: "A lista completa com tradução, flashcards e um quiz.",
      go: "Aprender os verbos",
      href: localeConfig.pt.englishVerbs,
    },
    {
      kind: "App",
      title: "Fluxo para iPhone, Android e web",
      text: "Notas, flashcards e repetição espaçada num só lugar.",
      href: "/pt/download/",
      go: "Obter o Fluxo",
    },
  ],
};

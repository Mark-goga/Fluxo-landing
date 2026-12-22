import type { DownloadContent } from "@kit/lib/download";

export const download: DownloadContent = {
  metaTitle: "Transferir a app de flashcards: iPhone, Android, web",
  metaDescription: "Obtenha o Fluxo grátis na App Store e no Google Play, ou abra-o no navegador. Transforme notas em quizzes e flashcards e fixe-os com repetição espaçada.",
  breadcrumb: "Transferir",
  titleHtml: "Transfira o <span class=\"hero-keyword\">Fluxo</span> para iPhone, Android e web",
  lead: "Transforme notas em quizzes e flashcards e fixe-os com repetição espaçada. Grátis em todos os dispositivos, com uma só conta em todo o lado.",
  yourDevice: "O seu dispositivo",
  platforms: {
    ios: {
      name: "iPhone e iPad",
      desc: "Para iPhone e iPad com iOS 16.4 ou posterior.",
      cta: "Transferir na App Store",
    },
    android: { name: "Android", desc: "Grátis no Google Play.", cta: "Obter no Google Play" },
    web: { name: "Web", desc: "Nada para instalar. Abra o Fluxo no navegador.", cta: "Abrir no navegador" },
  },
  faqTitle: "Perguntas sobre a transferência do Fluxo",
  faq: [
    {
      question: "O Fluxo é grátis?",
      answer: "Sim. O Fluxo é grátis para transferir e usar. O Fluxo Boost é uma subscrição mensal ou anual opcional com espaços e notas ilimitados, mais ficheiros nas notas e mais IA do Fluxo.",
    },
    {
      question: "Existe uma app do Fluxo para iPad?",
      answer: "Sim. A versão da App Store funciona em iPhone e iPad com iOS 16.4 ou posterior.",
    },
    {
      question: "Posso usar o Fluxo no computador?",
      answer: "Sim. Abra app.fluxo.today no navegador e inicie sessão. Não há nada para instalar.",
    },
    {
      question: "As minhas notas sincronizam entre o telemóvel e a web?",
      answer: "Sim. Inicie sessão com a mesma conta em cada dispositivo e as notas sincronizam entre todos.",
    },
  ],
};

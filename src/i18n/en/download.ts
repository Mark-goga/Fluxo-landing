import type { DownloadContent } from "@kit/lib/download";

export const download: DownloadContent = {
  metaTitle: "Download the flashcard app: iPhone, Android, web",
  metaDescription:
    "Get Fluxo free on the App Store and Google Play, or open it in your browser. Turn notes into quizzes and flashcards and remember them with spaced repetition.",
  breadcrumb: "Download",
  titleHtml: `Download <span class="hero-keyword">Fluxo</span> for iPhone, Android and web`,
  lead: "Turn notes into quizzes and flashcards and remember them with spaced repetition. Free on every device, with one account everywhere.",
  yourDevice: "Your device",
  platforms: {
    ios: {
      name: "iPhone & iPad",
      desc: "For iPhone and iPad with iOS 16.4 or later.",
      cta: "Download on the App Store",
    },
    android: {
      name: "Android",
      desc: "Free on Google Play.",
      cta: "Get it on Google Play",
    },
    web: {
      name: "Web",
      desc: "Nothing to install. Open Fluxo in your browser.",
      cta: "Open in browser",
    },
  },
  faqTitle: "Questions about downloading Fluxo",
  faq: [
    {
      question: "Is Fluxo free?",
      answer:
        "Yes. Fluxo is free to download and use. Fluxo Boost is an optional monthly or yearly subscription that unlocks unlimited Spaces and notes, more files in your notes and more Fluxo AI.",
    },
    {
      question: "Is there a Fluxo app for iPad?",
      answer: "Yes. The App Store version runs on iPhone and iPad with iOS 16.4 or later.",
    },
    {
      question: "Can I use Fluxo on my computer?",
      answer: "Yes. Open app.fluxo.today in your browser and sign in. There is nothing to install.",
    },
    {
      question: "Do my notes sync between my phone and the web?",
      answer: "Yes. Sign in with the same account on each device and your notes sync across them.",
    },
  ],
};

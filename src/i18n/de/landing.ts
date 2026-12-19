import type { LandingContent } from "@site/data/locales";
import { brandProfiles, footerSocials } from "@site/config/brand-profiles";
import { siteConfig } from "@kit/config/site";
import { localeConfig } from "@site/config/locales";
import { storeLinks, webAppLinks } from "@site/config/stores";

export const landing: LandingContent = {
  key: "de",
  lang: "de",
  path: "/de/",
  ogLocale: "de_DE",
  ogLocaleAlternate: "en_US",
  meta: {
    title: `${siteConfig.name} — Notizen zu Karteikarten mit Spaced Repetition`,
    description:
      "Fluxo macht aus passivem Lesen Langzeitwissen: Wissensräume, KI-Zusammenfassungen und verteiltes Wiederholen. Schnell lernen, dauerhaft behalten.",
    ogTitle: `${siteConfig.name} — Schnell lernen, für immer behalten`,
    ogDescription:
      "Halte fest, was du lernst, baue eigene Wissensknoten auf und lass verteiltes Wiederholen die Ideen in deinem Kopf verankern.",
    twitterTitle: `${siteConfig.name} — Schnell lernen, für immer behalten`,
    twitterDescription:
      "Wissensräume, KI-Zusammenfassungen und verteiltes Wiederholen – sie machen aus Lesen bleibende Erinnerung.",
  },
  header: {
    homeAria: `${siteConfig.name} Startseite`,
    nav: [
      { label: "Funktionen", href: "#features" },
      { label: "Preise", href: "#pricing" },
      { label: "Blog", href: "/de/blog/" },
      { label: "Über uns", href: "/de/about/" },
    ],
    languageAria: "Sprache wechseln",
    cta: { label: "Loslegen", href: "#cta", clarityEvent: "header_cta_click" },
    signIn: { label: "Anmelden", href: webAppLinks.signIn, clarityEvent: "header_sign_in_click" },
  },
  hero: {
    titleHtml: `Schnell lernen. <span class="hero-keyword">Wissen</span> für immer frisch halten`,
    text:
      "Hör auf, nur durch fremde Zusammenfassungen zu scrollen. Fluxo erfasst, was du lernst, strukturiert deine eigenen Wissensknoten und plant aktive Wiederholungen, damit sich Ideen wirklich in deinem Kopf verankern.",
    primaryCta: { label: "Kostenlos starten", href: "#cta", clarityEvent: "hero_primary_click" },
    secondaryCta: { label: "So funktioniert's", href: "#features", clarityEvent: "hero_how_it_works" },
    imageAlt: "Fluxo in Aktion",
  },
  why: {
    titleHtml: `KI kann alles für dich lesen, doch Lernen passiert in deinem <span class="hero-keyword">Kopf</span>`,
    cards: [
      {
        title: "Alles gespeichert, nichts behalten?",
        desc:
          "Notizen und Lesezeichen – aber ohne strukturiertes Wiederholen kehrst du selten zu ihnen zurück. Wissen braucht Wiederholung, um zu Erinnerung zu werden.",
        image: "assets/card-1.png",
        imageAlt: "Alles gespeichert, nichts behalten?",
      },
      {
        title: "KI ist schnell. Dein Gedächtnis nicht?",
        desc:
          "Sofortiger Zugriff auf Informationen heißt nicht, sie zu verstehen. Lernen braucht Zeit, Wiederholung und kontinuierliche Auseinandersetzung.",
        image: "assets/card-2.png",
        imageAlt: "KI ist schnell. Dein Gedächtnis nicht?",
      },
      {
        title: "Endlose Zusammenfassungen, kein Behalten?",
        desc:
          "Du fasst alles zusammen und weißt nach einer Woche nichts mehr. Echtes Lernen braucht aktives Frage-und-Antwort.",
        image: "assets/card-3.png",
        imageAlt: "Endlose Zusammenfassungen, kein Behalten?",
      },
    ],
  },
  features: {
    titleHtml: `<span class="hero-keyword">Fluxo</span> ersetzt dein Gehirn nicht. Es trainiert es`,
    aiBadge: "KI-Unterstützung",
    streakHtml: `4 Tage<br/>in Folge`,
    catAlt: "Fluxo-Katze",
    leftCards: [
      {
        title: "Lernräume",
        desc:
          "Erstelle einen Raum für jedes Thema – Englisch, Design, Geschichte, Code. Dein Wissen, so organisiert, wie dein Gehirn arbeitet.",
        bg: "#E0E1FF",
        imageBg: "#F1F1FF",
        sticker: "purple",
        icon: "assets/tree-structure.svg",
        iconAlt: "Lernräume",
        image: "assets/Learning_spaces.png",
        imageAlt: "Oberfläche der Lernräume",
      },
      {
        title: "Zusammenfassungen nach deinem Stil",
        desc:
          "Schreibe sie selbst oder nutze eine KI-Vorlage. So oder so hältst du fest, was wichtig ist – mit deinen Worten, zu deinen Bedingungen.",
        bg: "#FEFFC2",
        imageBg: "#FFFEE0",
        sticker: "yellow",
        icon: "assets/pencil-line.svg",
        iconAlt: "Zusammenfassungen",
        image: "assets/summaries _your_way.png",
        imageAlt: "Oberfläche für Zusammenfassungen",
      },
    ],
    rightCards: [
      {
        title: "Smartes Wiederholen & Fortschritt",
        desc:
          "Fluxo erinnert dich genau im richtigen Moment ans Wiederholen. Sieh deine Serien, deine Behaltensquote und echtes Wachstum – Lernen fühlt sich weniger nach Arbeit an, wenn du siehst, wie es wirkt.",
        bg: "#D5FFB7",
        imageBg: "#EAFFDA",
        sticker: "green",
        icon: "assets/trend-up.svg",
        iconAlt: "Smartes Wiederholen",
        image: "assets/smart_repetition.png",
        imageAlt: "Oberfläche für Wiederholungen",
      },
      {
        title: "Funktioniert überall",
        desc:
          "iOS, Android, Web, Desktop. Voll synchronisiert, immer aktuell. Funktioniert offline – lerne überall weiter, alle Updates synchronisieren sich automatisch, sobald die Verbindung wieder da ist.",
        bg: "#E0F2FF",
        imageBg: "#F0F8FF",
        sticker: "blue",
        icon: "assets/arrows-clockwise.svg",
        iconAlt: "Funktioniert überall",
        image: "assets/works_everywhere.png",
        imageAlt: "Oberfläche für Synchronisierung",
      },
    ],
    cta: { label: "Kostenlos starten", href: "#cta", clarityEvent: "features_cta_click" },
  },
  pricing: {
    titleHtml: `Einfache Preispläne<br/>Finde dein Tempo`,
    cards: [
      {
        name: "Kostenlos",
        amount: "0 $",
        period: "",
        description: "Perfekt, um mit Fluxo zu starten",
        featured: false,
        features: [
          { text: "3 Wissensräume & 300 Notizen", included: true },
          { text: "50 Fotos & Dateien in deinen Notizen", included: true },
          { text: "Sprache zu Text", included: true },
          { text: "Import von PDF, Word, Excel, Markdown & HTML (bis 10 MB)", included: true },
          { text: "400 KI-Credits pro Monat", included: true },
          { text: "Übungseinheiten & Quizze", included: true },
          { text: "Synchronisation auf allen Geräten", included: true },
        ],
        cta: { label: "Kostenlos starten", href: "#cta", clarityEvent: "pricing_free_click", variant: "secondary" },
      },
      {
        name: "Boost",
        amount: "9,99 $",
        period: "/ Monat",
        description: "Schöpfe dein volles Lernpotenzial aus",
        featured: true,
        tag: { src: "assets/boost-tag.png", alt: "Boost" },
        mascot: { src: "assets/cat-boost.png", alt: "Fluxo-Katze mit Boost-Sternbrille" },
        billing: {
          ariaLabel: "Abrechnungszeitraum",
          defaultPlan: "monthly",
          monthly: { label: "Monatlich", amount: "9,99 $", period: "/ Monat", note: "Monatliche Abrechnung" },
          yearly: { label: "Jährlich", amount: "95,99 $", period: "/ Jahr", note: "Nur 8,00 $/Monat", saveLabel: "−20 %" },
        },
        features: [
          { text: "Unbegrenzte Wissensräume und Notizen", included: true },
          { text: "Bis zu 10.000 Fotos & Dateien", included: true },
          { text: "25× mehr KI: 10.000 Credits pro Monat für Quizze, Karteikarten, Zusammenfassungen & Ask Fluxo", included: true },
          { text: "Mach Fluxo zu deinem: neue Maskottchen-Accessoires & Styles", included: true },
        ],
        cta: { label: "7 Tage kostenlos starten", href: "#cta", clarityEvent: "pricing_boost_click", variant: "primary" },
        footnote: "7 Tage kostenlos, danach kostenpflichtig. Jederzeit kündbar.",
      },
    ],
  },
  faq: {
    titleHtml: "Fragen, die du dir vielleicht stellst",
    items: [
      {
        question: "Was genau ist Fluxo?",
        answer:
          "Fluxo ist eine Lern-App, die dir hilft, das Gelernte wirklich zu behalten. Sie verbindet strukturierte Wissensräume, KI-gestützte Zusammenfassungen und verteiltes Wiederholen, um passives Lesen in aktives Langzeitgedächtnis zu verwandeln.",
      },
      {
        question: "Ist Fluxo nur für Studierende?",
        answer:
          "Nein. Fluxo ist für alle, die etwas Neues lernen wollen – ob du dich auf Prüfungen vorbereitest, eine neue Fähigkeit im Job aufbaust oder ein Hobby vertiefst. Wenn du behalten willst, was du liest, ist Fluxo für dich.",
      },
      {
        question: "Wie hilft mir Fluxo, schneller zu lernen und dranzubleiben?",
        answer:
          `Du legst deinen Rhythmus selbst fest – wie viel Zeit pro Woche und welche Themen dir wichtig sind. Den Rest übernimmt Fluxo: Es erinnert dich, wenn es Zeit zum Wiederholen ist, und gibt dir den kürzesten Weg von „App auf“ bis „fertig“. Kein Entscheiden, was du lernen sollst, kein Planen. Je nach Thema erstellt Fluxo automatisch ein Quiz, Karteikarten oder eine Zusammenfassung zum erneuten Lesen – so fühlt sich jede Sitzung anders an und du wiederholst nie zweimal dasselbe Format.`,
      },
      {
        question: "Kann ich es offline oder auf dem Smartphone nutzen?",
        answer:
          "Ja. Fluxo bietet Offline-Zugriff in den mobilen Apps für iOS und Android. Egal ob unterwegs oder ohne WLAN – deine Notizen und Wiederholungen sind immer verfügbar. Sobald du wieder online bist, synchronisiert sich alles automatisch.",
      },
      {
        question: "Ist Fluxo kostenlos?",
        answer:
          "Ja. Der Gratis-Tarif umfasst 3 Wissensräume, den Notiz-Editor, verteilte Wiederholungen und Sync zwischen Geräten. Du brauchst mehr? Boost schaltet unbegrenzte Räume und Notizen, bis zu 10.000 Fotos & Dateien und 25× mehr KI frei.",
      },
    ],
  },
  cta: {
    titleHtml: `Bereit, das Gelernte<br/>wirklich zu <strong>behalten</strong>?`,
    placeholder: "Gib deine E-Mail ein",
    submit: { label: "App herunterladen", href: "#", clarityEvent: "signup_submit" },
  },
  modal: {
    title: "Hole dir Fluxo auf dein Handy",
    description: "Wähle deine Plattform, um die App herunterzuladen.",
    closeAria: "Schließen",
    downloadOn: "Lade es im",
    appStoreLabel: "App Store",
    googlePlayLabel: "Google Play",
  },
  webAppAuth: {
    signIn: {
      title: "Willkommen zurück",
      subtitle: "Deine Notizen sind genau da, wo du sie gelassen hast",
      submit: "Anmelden",
      apple: "Mit Apple anmelden",
      google: "Mit Google anmelden",
      switchPrompt: "Noch kein Konto?",
      switchAction: "Registrieren",
    },
    signUp: {
      title: "Konto erstellen",
      subtitle: "Deine Notizen sind sicher und auf jedem Gerät dabei",
      submit: "Konto erstellen",
      apple: "Weiter mit Apple",
      google: "Weiter mit Google",
      switchPrompt: "Schon ein Konto?",
      switchAction: "Anmelden",
    },
    saveSubtitle: "Behalte dieses Ergebnis in Fluxo – es erinnert dich morgen ans Wiederholen",
    or: "oder",
    email: "E-Mail",
    password: "Passwort",
    showPassword: "Passwort anzeigen",
    hidePassword: "Passwort verbergen",
    close: "Schließen",
    legal: "Mit dem Fortfahren stimmst du unseren {terms} und unserer {privacy} zu.",
    terms: "Nutzungsbedingungen",
    privacy: "Datenschutzerklärung",
    problems: {
      emailInvalid: "Gib eine gültige E-Mail ein",
      passwordShort: "Mindestens 8 Zeichen",
    },
    failures: {
      invalidCredentials: "E-Mail oder Passwort ist falsch",
      emailTaken: "Für diese E-Mail gibt es schon ein Konto. Melde dich an.",
      otherSignIn: "Diese E-Mail meldet sich mit Apple oder Google an. Nutze den Button oben.",
      rateLimited: "Zu viele Versuche. Warte eine Minute und versuche es erneut.",
      unavailable: "Diese Anmeldung ist gerade nicht verfügbar. Nutze deine E-Mail.",
      network: "Keine Verbindung. Prüfe dein Internet und versuche es erneut.",
      generic: "Etwas ist schiefgelaufen. Bitte versuche es erneut.",
    },
  },
  toast: {
    success: "Danke! Du bist auf der Early-Access-Liste.",
    error: "Etwas ist schiefgelaufen. Bitte versuche es erneut.",
  },
  footer: {
    brandAlt: `${siteConfig.name}`,
    stores: [
      { label: "App Store", href: storeLinks.appStore, icon: "assets/ic_baseline-apple.svg" },
      { label: "Google Play", href: storeLinks.googlePlay, icon: "assets/material-icon-theme_google.svg" },
    ],
    socials: footerSocials,
    columns: [
      {
        title: "Produkt",
        links: [
          { label: "Warum Fluxo", href: "#why" },
          { label: "Funktionen", href: "#features" },
          { label: "Preise", href: "#pricing" },
          { label: "FAQ", href: "#faq" },
          { label: "Download", href: "/de/download/" },
          { label: "Karteikarten-Generator", href: localeConfig.de.generator },
          { label: "Unregelmäßige Verben Englisch", href: localeConfig.de.englishVerbs },
          { label: "App Store", href: storeLinks.appStore },
          { label: "Google Play", href: storeLinks.googlePlay },
        ],
      },
      {
        title: "Unternehmen",
        links: [
          { label: "Über uns", href: "/de/about/" },
          { label: "Kontakt", href: "/support/" },
          { label: "Datenschutz", href: "/privacy/" },
          { label: "Cookie-Richtlinie", href: "/cookies/" },
          { label: "Nutzungsbedingungen", href: "/terms/" },
          { label: "Rückerstattungsrichtlinie", href: "/refund/" },
        ],
      },
      {
        title: "Wissens-Hub",
        links: [
          { label: "Wie behältst du, was du lernst?", href: "/de/blog/how-to-remember-what-you-learn/" },
          { label: "Wie lernen, ohne zu vergessen?", href: "/de/blog/how-to-learn-without-forgetting/" },
          { label: "Die beste Lernroutine", href: "/de/blog/best-study-routine/" },
          { label: "Das zweite Gehirn fürs Lernen", href: "/de/blog/the-second-brain-for-learning/" },
          { label: "Wie verfolgst du deinen Lernfortschritt?", href: "/de/blog/how-to-track-learning-progress/" },
          { label: "Der beste Weg, neue Vokabeln zu lernen", href: "/de/blog/best-way-to-learn-new-vocabulary/" },
          { label: "Wie lernen neben einem Vollzeitjob?", href: "/de/blog/how-to-study-while-working-full-time/" },
        ],
      },
    ],
    consentPreferences: "Cookie-Einstellungen",
    copyright: `© 2026 ${siteConfig.name}. Alle Rechte vorbehalten`,
  },
  structuredData: {
    description:
      "Fluxo ist eine Lern-App, die strukturierte Wissensräume, KI-Zusammenfassungen und verteiltes Wiederholen kombiniert, um passives Lesen in aktives Langzeitgedächtnis zu verwandeln.",
    searchUrlTemplate: "/de/blog/?q={search_term_string}",
    organization: {
      logoPath: "/assets/logo-fluxo.png",
      sameAs: brandProfiles,
    },
    software: {
      category: "EducationalApplication",
      operatingSystem: "Web, iOS, Android",
      offers: [
        { name: "Free", price: "0", priceCurrency: "USD", description: "Perfekt für den Einstieg in Fluxo — 3 Wissensräume, 300 Notizen, 50 Fotos & Dateien, Importe und 400 KI-Credits pro Monat." },
        { name: "Boost (monatlich)", price: "9.99", priceCurrency: "USD", description: "Unbegrenzte Wissensräume und Notizen, bis zu 10.000 Fotos & Dateien und 25× mehr KI. 7 Tage kostenlos." },
        { name: "Boost (jährlich)", price: "95.99", priceCurrency: "USD", description: "Boost mit jährlicher Abrechnung — 8,00 $/Monat, 20 % gespart. 7 Tage kostenlos." },
      ],
    },
  },
  blog: {
    metaTitle: `${siteConfig.name} Blog — Lernwissenschaft & verteiltes Wiederholen`,
    metaDescription:
      "Praktische, forschungsbasierte Anleitungen: effektiv lernen, Gelesenes behalten und dauerhaftes Wissen mit verteiltem Wiederholen aufbauen.",
    subtitle:
      "Forschungsbasierte Anleitungen zu Lernen, Behalten und verteiltem Wiederholen.",
    ui: {
      title: "Besser lernen.",
      subtitle:
        "Forschungsbasierte Anleitungen: effektiv lernen, Gelesenes behalten und Notizen in bleibendes Wissen verwandeln — vom Team hinter Fluxo.",
      breadcrumbHome: "Startseite",
      breadcrumbBlog: "Blog",
      tableOfContents: "Inhaltsverzeichnis",
      searchPlaceholder: "Artikel suchen…",
      searchAriaLabel: "Artikel suchen",
      featuredTag: "Empfohlen",
      articleSingular: "Artikel",
      articlePlural: "Artikel",
      countSuffix: "Artikel",
      matchedFor: "für",
      readMoreLabel: "Artikel lesen",
      emptyTitle: "Keine Artikel gefunden",
      emptyBody: "Nichts passt zu deiner Suche. Versuch einen anderen Begriff.",
      emptyClear: "Suche zurücksetzen",
    },
  },
};

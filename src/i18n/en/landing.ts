import type { LandingContent } from "@site/data/locales";
import { brandProfiles, footerSocials } from "@site/config/brand-profiles";
import { siteConfig } from "@kit/config/site";
import { storeLinks, webAppLinks } from "@site/config/stores";
import { localeConfig } from "@site/config/locales";

export const landing: LandingContent = {
  key: "en",
  lang: "en",
  path: "/",
  ogLocale: "en_US",
  ogLocaleAlternate: "uk_UA",
  meta: {
    title: `${siteConfig.name} — Notes to Flashcards & Spaced Repetition App`,
    description:
      "Fluxo turns passive reading into long-term memory with knowledge spaces, AI summaries and spaced repetition. Learn quickly and remember what you learn.",
    ogTitle: `${siteConfig.name} — Learn quickly, remember forever`,
    ogDescription:
      "Capture what you study, structure custom knowledge nodes, and let spaced repetition lock ideas in your brain.",
    twitterTitle: `${siteConfig.name} — Learn quickly, remember forever`,
    twitterDescription:
      "Knowledge spaces, AI summaries, and spaced repetition that turn reading into lasting memory.",
  },
  header: {
    homeAria: `${siteConfig.name} home`,
    nav: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "Blog", href: "/blog/" },
      { label: "About us", href: "/about/" },
    ],
    languageAria: "Change language",
    cta: { label: "Get started", href: "#cta", clarityEvent: "header_cta_click" },
    signIn: { label: "Log in", href: webAppLinks.signIn, clarityEvent: "header_sign_in_click" },
  },
  hero: {
    titleHtml: `Learn quickly. Keep <span class="hero-keyword">knowledge</span> fresh forever`,
    text:
      "Stop just scrolling past summaries. Fluxo captures what you study, structures custom knowledge nodes, and schedules active repetitions to lock ideas in your brain.",
    primaryCta: { label: "Get started", href: "#cta", clarityEvent: "hero_primary_click" },
    secondaryCta: { label: "How it works", href: "#features", clarityEvent: "hero_how_it_works" },
    imageAlt: "Fluxo in action",
  },
  why: {
    titleHtml: `AI can read everything for you, but learning happens in your <span class="hero-keyword">mind</span>`,
    cards: [
      {
        title: "Save everything, remember nothing?",
        desc:
          "Notes and bookmarks, but without structured review they are rarely revisited. Knowledge needs repetition to turn into memory.",
        image: "assets/card-1.png",
        imageAlt: "Save everything, remember nothing?",
      },
      {
        title: "AI is fast. Your memory is not?",
        desc:
          "Having instant access to information doesn't mean understanding it. Learning requires time, repetition, and consistent engagement.",
        image: "assets/card-2.png",
        imageAlt: "AI is fast. Your memory is not?",
      },
      {
        title: "Endless summaries, no retention?",
        desc:
          "You summarize everything but remember nothing after a week. True learning requires active call-and-response.",
        image: "assets/card-3.png",
        imageAlt: "Endless summaries, no retention?",
      },
    ],
  },
  features: {
    titleHtml: `<span class="hero-keyword">Fluxo</span> doesn't replace your brain. It trains it`,
    aiBadge: "AI support",
    streakHtml: `4 day<br/>streak`,
    catAlt: "Fluxo cat",
    leftCards: [
      {
        title: "Learning spaces",
        desc:
          "Create a space for any topic — English, design, history, code. Your knowledge, organized the way your brain works.",
        bg: "#E0E1FF",
        imageBg: "#F1F1FF",
        sticker: "purple",
        icon: "assets/tree-structure.svg",
        iconAlt: "Learning spaces",
        image: "assets/Learning_spaces.png",
        imageAlt: "Learning spaces interface",
      },
      {
        title: "Summaries Your way",
        desc:
          "Write your own or use an AI template. Either way, you capture what matters — in your words, on your terms.",
        bg: "#FEFFC2",
        imageBg: "#FFFEE0",
        sticker: "yellow",
        icon: "assets/pencil-line.svg",
        iconAlt: "Summaries",
        image: "assets/summaries _your_way.png",
        imageAlt: "Summaries interface",
      },
    ],
    rightCards: [
      {
        title: "Smart repetition & progress",
        desc:
          "Fluxo reminds you to review at the exact right moment. See your streaks, retention scores, and real growth — learning feels less like work when you can see it working.",
        bg: "#D5FFB7",
        imageBg: "#EAFFDA",
        sticker: "green",
        icon: "assets/trend-up.svg",
        iconAlt: "Smart repetition",
        image: "assets/smart_repetition.png",
        imageAlt: "Smart repetition interface",
      },
      {
        title: "Works everywhere",
        desc:
          "iOS, Android, web, desktop. Fully synced, always up to date. Works offline — keep learning anywhere, and your updates sync automatically when the connection returns.",
        bg: "#E0F2FF",
        imageBg: "#F0F8FF",
        sticker: "blue",
        icon: "assets/arrows-clockwise.svg",
        iconAlt: "Works everywhere",
        image: "assets/works_everywhere.png",
        imageAlt: "Works everywhere interface",
      },
    ],
    cta: { label: "Get started", href: "#cta", clarityEvent: "features_cta_click" },
  },
  pricing: {
    titleHtml: `Simple pricing tiers<br/>Find your pace`,
    cards: [
      {
        name: "Free",
        amount: "$0",
        period: "",
        description: "Perfect for getting started with Fluxo",
        featured: false,
        features: [
          { text: "3 Knowledge Spaces & 300 notes", included: true },
          { text: "50 photos & files in your notes", included: true },
          { text: "Voice to text", included: true },
          { text: "Import PDF, Word, Excel, Markdown & HTML (up to 10 MB)", included: true },
          { text: "400 AI credits a month", included: true },
          { text: "Practice sessions & quizzes", included: true },
          { text: "Sync across all devices", included: true },
        ],
        cta: { label: "Start Free", href: "#cta", clarityEvent: "pricing_free_click", variant: "secondary" },
      },
      {
        name: "Boost",
        amount: "$9.99",
        period: "/ month",
        description: "Unlock your full learning potential",
        featured: true,
        tag: { src: "assets/boost-tag.png", alt: "Boost" },
        mascot: { src: "assets/cat-boost.png", alt: "Fluxo cat in star-shaped Boost glasses" },
        billing: {
          ariaLabel: "Billing period",
          defaultPlan: "monthly",
          monthly: { label: "Monthly", amount: "$9.99", period: "/ month", note: "Billed monthly" },
          yearly: { label: "Yearly", amount: "$95.99", period: "/ year", note: "Just $8.00/month", saveLabel: "−20%" },
        },
        features: [
          { text: "Unlimited Knowledge Spaces & notes", included: true },
          { text: "Up to 10,000 photos & files", included: true },
          { text: "25× more AI: 10,000 credits a month for quizzes, flashcards, summaries & Ask Fluxo", included: true },
          { text: "Make Fluxo yours: new mascot accessories & styles", included: true },
        ],
        cta: { label: "Start 7 days free", href: "#cta", clarityEvent: "pricing_boost_click", variant: "primary" },
        footnote: "7 days free, then billed. Cancel anytime.",
      },
    ],
  },
  faq: {
    titleHtml: "Questions you might have",
    items: [
      {
        question: "What exactly is Fluxo?",
        answer:
          "Fluxo is a learning app that helps you truly remember what you study. It combines structured knowledge spaces, AI-powered summaries, and spaced repetition to turn passive reading into active long-term memory.",
      },
      {
        question: "Is Fluxo only for students?",
        answer:
          "No. Fluxo is for anyone who wants to learn something new — whether you're studying for exams, picking up a new skill at work, or exploring a hobby. If you want to remember what you read, Fluxo is for you.",
      },
      {
        question: "How does Fluxo help me learn faster and stay consistent?",
        answer:
          `You set your own schedule – how much time per week and which topics matter to you. Fluxo takes care of the rest: it reminds you when it's time to review and gives you the shortest path from "open the app" to "done." No deciding what to study, no planning. Depending on your topic, Fluxo automatically creates a quiz, flashcards, or a summary to re-read – so every session feels different and you never repeat the same format twice.`,
      },
      {
        question: "Can I use it offline or on my phone?",
        answer:
          "Yes. Fluxo offers offline access on mobile apps for iOS and Android. Whether you're commuting or in a no-WiFi zone, your notes and reviews are always available. When you reconnect, everything syncs automatically.",
      },
      {
        question: "Is Fluxo free?",
        answer:
          "Yes. The free plan includes 3 Knowledge Spaces, note editor, spaced repetition reviews, and cross-device sync. Need more? Boost unlocks unlimited Spaces and notes, up to 10,000 photos and files, and 25× more AI.",
      },
    ],
  },
  cta: {
    titleHtml: `Ready to actually<br/><strong>remember</strong> what you learn?`,
    placeholder: "Enter your email",
    submit: { label: "Get the app", href: "#", clarityEvent: "signup_submit" },
  },
  modal: {
    title: "Get Fluxo on your phone",
    description: "Choose your platform to download the app.",
    closeAria: "Close",
    downloadOn: "Download on the",
    appStoreLabel: "App Store",
    googlePlayLabel: "Google Play",
  },
  webAppAuth: {
    signIn: {
      title: "Welcome back",
      subtitle: "Your notes are right where you left them",
      submit: "Sign in",
      apple: "Sign in with Apple",
      google: "Sign in with Google",
      switchPrompt: "Don't have an account?",
      switchAction: "Sign up",
    },
    signUp: {
      title: "Create your account",
      subtitle: "Your notes stay safe and follow you to every device",
      submit: "Create account",
      apple: "Continue with Apple",
      google: "Continue with Google",
      switchPrompt: "Already have an account?",
      switchAction: "Sign in",
    },
    saveSubtitle: "Keep this result in Fluxo, and it reminds you to review it tomorrow",
    or: "or",
    email: "Email",
    password: "Password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    close: "Close",
    legal: "By continuing, you agree to our {terms} and accept our {privacy}.",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    problems: {
      emailInvalid: "Enter a valid email",
      passwordShort: "Use at least 8 characters",
    },
    failures: {
      invalidCredentials: "Wrong email or password",
      emailTaken: "This email already has an account. Sign in instead.",
      otherSignIn: "This email signs in with Apple or Google. Use that button above.",
      rateLimited: "Too many attempts. Wait a minute and try again.",
      unavailable: "This sign-in is not available right now. Use email instead.",
      network: "No connection. Check your internet and try again.",
      generic: "Something went wrong. Please try again.",
    },
  },
  toast: {
    success: "Thanks! You're on the early-access list.",
    error: "Something went wrong. Please try again.",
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
        title: "Product",
        links: [
          { label: "Why Fluxo", href: "#why" },
          { label: "Features", href: "#features" },
          { label: "Pricing", href: "#pricing" },
          { label: "FAQs", href: "#faq" },
          { label: "Download", href: "/download/" },
          { label: "Notes to flashcards", href: localeConfig.en.generator },
          { label: "App Store", href: storeLinks.appStore },
          { label: "Google Play", href: storeLinks.googlePlay },
        ],
      },
      {
        title: "Company",
        links: [
          { label: "About Us", href: "/about/" },
          { label: "Contact", href: "/support/" },
          { label: "Privacy Policy", href: "/privacy/" },
          { label: "Cookie Policy", href: "/cookies/" },
          { label: "Terms of Service", href: "/terms/" },
          { label: "Refund Policy", href: "/refund/" },
        ],
      },
      {
        title: "Knowledge Hub",
        links: [
          { label: "How to remember what you learn?", href: "/blog/how-to-remember-what-you-learn/" },
          { label: "How to learn without forgetting?", href: "/blog/how-to-learn-without-forgetting/" },
          { label: "Best study routine", href: "/blog/best-study-routine/" },
          { label: "The second brain for learning", href: "/blog/the-second-brain-for-learning/" },
          { label: "How to track learning progress?", href: "/blog/how-to-track-learning-progress/" },
          { label: "Best way to learn new vocabulary", href: "/blog/best-way-to-learn-new-vocabulary/" },
          { label: "How to study while working full time?", href: "/blog/how-to-study-while-working-full-time/" },
        ],
      },
    ],
    consentPreferences: "Cookie Preferences",
    copyright: `© 2026 ${siteConfig.name} all rights reserved`,
  },
  structuredData: {
    description:
      "Fluxo is a learning app that combines structured knowledge spaces, AI summaries, and spaced repetition to turn passive reading into active long-term memory.",
    searchUrlTemplate: "/blog/?q={search_term_string}",
    organization: {
      logoPath: "/assets/logo-fluxo.png",
      sameAs: brandProfiles,
    },
    software: {
      category: "EducationalApplication",
      operatingSystem: "Web, iOS, Android",
      offers: [
        { name: "Free", price: "0", priceCurrency: "USD", description: "Perfect for getting started with Fluxo — 3 knowledge spaces, 300 notes, 50 photos and files, imports, and 400 AI credits a month." },
        { name: "Boost (monthly)", price: "9.99", priceCurrency: "USD", description: "Unlimited Knowledge Spaces and notes, up to 10,000 photos and files, and 25× more AI. 7 days free." },
        { name: "Boost (yearly)", price: "95.99", priceCurrency: "USD", description: "Boost billed yearly — $8.00/month, save 20%. 7 days free." },
      ],
    },
  },
  blog: {
    metaTitle: `${siteConfig.name} Blog — Study science & spaced repetition`,
    metaDescription:
      "Practical, research-backed guides on how to study effectively, remember what you read, and build durable knowledge with spaced repetition.",
    subtitle:
      "Research-backed guides on studying, retention, and spaced repetition.",
    ui: {
      title: "Learning, better.",
      subtitle:
        "Research-backed guides on how to study, remember what you read, and turn notes into knowledge that sticks — from the team building Fluxo.",
      breadcrumbHome: "Home",
      breadcrumbBlog: "Blog",
      tableOfContents: "Table of contents",
      searchPlaceholder: "Search articles…",
      searchAriaLabel: "Search articles",
      featuredTag: "Featured",
      articleSingular: "article",
      articlePlural: "articles",
      countSuffix: "articles",
      matchedFor: "for",
      readMoreLabel: "Read article",
      emptyTitle: "No articles found",
      emptyBody: "Nothing matches your search yet. Try another term.",
      emptyClear: "Clear search",
    },
  },
};

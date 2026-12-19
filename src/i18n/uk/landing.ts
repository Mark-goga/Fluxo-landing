import type { LandingContent } from "@site/data/locales";
import { brandProfiles, footerSocials } from "@site/config/brand-profiles";
import { officialPath, subjectPath } from "@site/data/tools/nmt-subjects-uk";
import { officialYears } from "@site/data/nmt-official";
import { siteConfig } from "@kit/config/site";
import { storeLinks, webAppLinks } from "@site/config/stores";
import { toolPaths } from "@site/data/tools/shared-uk";

const nmtFooterLinks = [
  { label: "Скільки днів до НМТ-2027", href: toolPaths.hub },
  { label: "Підготовка до НМТ з історії України", href: toolPaths.history },
  { label: "Тести НМТ з історії України", href: toolPaths.tests },
  ...officialYears("history").slice(0, 1).map((year) => ({ label: `НМТ-${year} з історії: завдання з відповідями`, href: officialPath("history", year) })),
  { label: "Підготовка до НМТ з української мови", href: subjectPath("ukrainian") },
  { label: "Підготовка до НМТ з математики", href: subjectPath("math") },
  { label: "Підготовка до НМТ з англійської мови", href: subjectPath("english") },
  { label: "Дати з історії України", href: toolPaths.dates },
  { label: "Персоналії з історії України", href: toolPaths.persons },
  { label: "Наголоси НМТ", href: toolPaths.stress },
  { label: "Формули НМТ з математики", href: toolPaths.formulas },
  { label: "Генератор тестів і флеш-карток", href: toolPaths.generator },
];

export const landing: LandingContent = {
  key: "uk",
  lang: "uk",
  path: "/uk/",
  ogLocale: "uk_UA",
  ogLocaleAlternate: "en_US",
  meta: {
    title: `${siteConfig.name} — нотатки у флеш-картки з інтервальним повторенням`,
    description:
      "Fluxo перетворює читання на довготривалу пам'ять: простори знань, ШІ-конспекти та інтервальне повторення. Вчись швидко й пам'ятай вивчене.",
    ogTitle: `${siteConfig.name} — Вчись швидко, пам'ятай завжди`,
    ogDescription:
      "Фіксуй те, що вивчаєш, структуруй власні вузли знань, а інтервальне повторення закріпить ідеї в пам'яті.",
    twitterTitle: `${siteConfig.name} — Вчись швидко, пам'ятай завжди`,
    twitterDescription:
      "Простори знань, ШІ-конспекти та інтервальне повторення, що перетворюють читання на стійку пам'ять.",
  },
  header: {
    homeAria: `${siteConfig.name} home`,
    nav: [
      { label: "Можливості", href: "#features" },
      { label: "Тарифи", href: "#pricing" },
      { label: "НМТ", href: toolPaths.hub },
      { label: "Блог", href: "/uk/blog/" },
      { label: "Про нас", href: "/uk/about/" },
    ],
    languageAria: "Змінити мову",
    cta: { label: "Почати", href: "#cta", clarityEvent: "header_cta_click" },
    signIn: { label: "Увійти", href: webAppLinks.signIn, clarityEvent: "header_sign_in_click" },
  },
  hero: {
    titleHtml: `Вчись швидко. Тримай <span class="hero-keyword">знання</span> свіжими назавжди`,
    text:
      "Досить просто гортати чужі конспекти. Fluxo фіксує те, що ти вивчаєш, структурує власні вузли знань і планує активні повторення, щоб закріпити ідеї в твоєму мозку.",
    primaryCta: { label: "Почати безкоштовно", href: "#cta", clarityEvent: "hero_primary_click" },
    secondaryCta: { label: "Як це працює", href: "#features", clarityEvent: "hero_how_it_works" },
    imageAlt: "Fluxo у дії",
  },
  why: {
    titleHtml: `ШІ може прочитати все за тебе, але навчання відбувається у твоїй <span class="hero-keyword">голові</span>`,
    cards: [
      {
        title: "Зберігаєш усе, не пам'ятаєш нічого?",
        desc:
          "Нотатки й закладки, але без структурованого повторення до них рідко повертаються. Знанням потрібне повторення, щоб стати пам'яттю.",
        image: "assets/card-1.png",
        imageAlt: "Зберігаєш усе, не пам'ятаєш нічого?",
      },
      {
        title: "ШІ швидкий. Твоя пам'ять — ні?",
        desc:
          "Миттєвий доступ до інформації не означає її розуміння. Навчання потребує часу, повторення та постійної залученості.",
        image: "assets/card-2.png",
        imageAlt: "ШІ швидкий. Твоя пам'ять — ні?",
      },
      {
        title: "Безкінечні конспекти, нуль засвоєння?",
        desc:
          "Ти конспектуєш усе, але за тиждень нічого не пам'ятаєш. Справжнє навчання потребує активного «питання-відповідь».",
        image: "assets/card-3.png",
        imageAlt: "Безкінечні конспекти, нуль засвоєння?",
      },
    ],
  },
  features: {
    titleHtml: `<span class="hero-keyword">Fluxo</span> не замінює твій<br/>мозок. Він його тренує`,
    aiBadge: "Підтримка ШІ",
    streakHtml: `4 дні<br/>поспіль`,
    catAlt: "Котик Fluxo",
    leftCards: [
      {
        title: "Простори знань",
        desc:
          "Створи простір для будь-якої теми — англійська, дизайн, історія, код. Твої знання, організовані так, як працює твій мозок.",
        bg: "#E0E1FF",
        imageBg: "#F1F1FF",
        sticker: "purple",
        icon: "assets/tree-structure.svg",
        iconAlt: "Простори знань",
        image: "assets/Learning_spaces.png",
        imageAlt: "Інтерфейс просторів знань",
      },
      {
        title: "Конспекти на твій лад",
        desc:
          "Пиши власні або використовуй ШІ-шаблон. У будь-якому разі ти фіксуєш головне — своїми словами, на своїх умовах.",
        bg: "#FEFFC2",
        imageBg: "#FFFEE0",
        sticker: "yellow",
        icon: "assets/pencil-line.svg",
        iconAlt: "Конспекти",
        image: "assets/summaries _your_way.png",
        imageAlt: "Інтерфейс конспектів",
      },
    ],
    rightCards: [
      {
        title: "Розумне повторення та прогрес",
        desc:
          "Fluxo нагадає повторити саме в потрібний момент. Дивись свої серії, показники запам'ятовування та реальний ріст — навчання менше схоже на роботу, коли видно, що воно працює.",
        bg: "#D5FFB7",
        imageBg: "#EAFFDA",
        sticker: "green",
        icon: "assets/trend-up.svg",
        iconAlt: "Розумне повторення",
        image: "assets/smart_repetition.png",
        imageAlt: "Інтерфейс повторення",
      },
      {
        title: "Працює всюди",
        desc:
          "iOS, Android, веб, десктоп. Повна синхронізація, завжди актуально. Працює офлайн — навчайся будь-де, усі оновлення синхронізуються автоматично, щойно з'явиться зв'язок.",
        bg: "#E0F2FF",
        sticker: "blue",
        icon: "assets/arrows-clockwise.svg",
        iconAlt: "Працює всюди",
        imageBg: "#F0F8FF",
        image: "assets/works_everywhere.png",
        imageAlt: "Інтерфейс синхронізації",
      },
    ],
    cta: { label: "Почати безкоштовно", href: "#cta", clarityEvent: "features_cta_click" },
  },
  pricing: {
    titleHtml: `Прості тарифи<br/>Обери свій темп`,
    cards: [
      {
        name: "Безкоштовно",
        amount: "$0",
        period: "/ назавжди",
        featured: false,
        features: [
          { text: "3 простори знань і 300 нотаток", included: true },
          { text: "50 фото й файлів у нотатках", included: true },
          { text: "Голос у текст", included: true },
          { text: "Імпорт PDF, Word, Excel, Markdown і HTML (до 10 МБ)", included: true },
          { text: "400 ШІ-кредитів на місяць", included: true },
          { text: "Тренування та квізи", included: true },
          { text: "Синхронізація на всіх пристроях", included: true },
        ],
        cta: { label: "Почати безкоштовно", href: "#cta", clarityEvent: "pricing_free_click", variant: "secondary" },
      },
      {
        name: "Boost",
        amount: "$9.99",
        period: "/ місяць",
        description: "Розкрий свій повний потенціал у навчанні",
        featured: true,
        tag: { src: "assets/boost-tag.png", alt: "Boost" },
        mascot: { src: "assets/cat-boost.png", alt: "Котик Fluxo в окулярах-зірочках Boost" },
        billing: {
          ariaLabel: "Період оплати",
          defaultPlan: "monthly",
          monthly: { label: "Щомісяця", amount: "$9.99", period: "/ місяць", note: "Оплата щомісяця" },
          yearly: { label: "Щороку", amount: "$95.99", period: "/ рік", note: "Лише $8.00/місяць", saveLabel: "−20%" },
        },
        features: [
          { text: "Необмежені простори знань і нотатки", included: true },
          { text: "До 10 000 фото й файлів", included: true },
          { text: "У 25 разів більше ШІ: 10 000 кредитів на місяць на квізи, картки, конспекти та Ask Fluxo", included: true },
          { text: "Зроби Fluxo своїм: нові аксесуари й стилі маскота", included: true },
        ],
        cta: { label: "7 днів безкоштовно", href: "#cta", clarityEvent: "pricing_boost_click", variant: "primary" },
        footnote: "7 днів безкоштовно, далі за тарифом. Скасувати можна будь-коли.",
      },
    ],
  },
  faq: {
    titleHtml: "Питання, які можуть виникнути",
    items: [
      {
        question: "Що таке Fluxo?",
        answer:
          "Fluxo — це застосунок для навчання, який допомагає по-справжньому запам'ятовувати вивчене. Він поєднує структуровані простори знань, ШІ-конспекти та інтервальне повторення, щоб перетворити пасивне читання на активну довготривалу пам'ять.",
      },
      {
        question: "Fluxo лише для студентів?",
        answer:
          "Ні. Fluxo для всіх, хто хоче вчити щось нове — готуєшся до іспитів, опановуєш новий навик на роботі чи захопився хобі. Якщо хочеш пам'ятати прочитане — Fluxo для тебе.",
      },
      {
        question: "Як Fluxo допомагає вчитися швидше й не кидати?",
        answer:
          `Ти задаєш власний графік — скільки часу на тиждень і які теми важливі. Решту бере на себе Fluxo: нагадує, коли час повторити, і дає найкоротший шлях від «відкрив застосунок» до «готово». Не треба вирішувати, що вчити, чи планувати. Залежно від теми Fluxo автоматично створює квіз, картки або конспект для перечитування — тож кожна сесія інша, і ти ніколи не повторюєш той самий формат двічі.`,
      },
      {
        question: "Чи можна користуватися офлайн або на телефоні?",
        answer:
          "Так. Fluxo дає офлайн-доступ у мобільних застосунках для iOS та Android. У дорозі чи там, де немає Wi-Fi, твої нотатки й повторення завжди під рукою. Щойно з'явиться зв'язок — усе синхронізується автоматично.",
      },
      {
        question: "Fluxo безкоштовний?",
        answer:
          "Так. Безкоштовний план включає 3 простори знань, редактор нотаток, інтервальні повторення та синхронізацію між пристроями. Потрібно більше? Boost відкриває необмежені простори й нотатки, до 10 000 фото й файлів і у 25 разів більше ШІ.",
      },
    ],
  },
  cta: {
    titleHtml: `Готовий справді<br/><strong>пам'ятати</strong> те, що вивчаєш?`,
    placeholder: "Введіть ваш email",
    submit: { label: "Завантажити застосунок", href: "#", clarityEvent: "signup_submit" },
  },
  modal: {
    title: "Отримайте Fluxo на телефон",
    description: "Оберіть платформу, щоб завантажити застосунок.",
    closeAria: "Закрити",
    downloadOn: "Завантажити з",
    appStoreLabel: "App Store",
    googlePlayLabel: "Google Play",
  },
  webAppAuth: {
    signIn: {
      title: "З поверненням",
      subtitle: "Ваші нотатки там, де ви їх залишили",
      submit: "Увійти",
      apple: "Увійти з Apple",
      google: "Увійти з Google",
      switchPrompt: "Немає акаунта?",
      switchAction: "Зареєструватися",
    },
    signUp: {
      title: "Створіть акаунт",
      subtitle: "Ваші нотатки в безпеці й доступні на кожному пристрої",
      submit: "Створити акаунт",
      apple: "Продовжити з Apple",
      google: "Продовжити з Google",
      switchPrompt: "Вже маєте акаунт?",
      switchAction: "Увійти",
    },
    saveSubtitle: "Збережіть цей результат у Fluxo — він нагадає повторити його завтра",
    or: "або",
    email: "Email",
    password: "Пароль",
    showPassword: "Показати пароль",
    hidePassword: "Сховати пароль",
    close: "Закрити",
    legal: "Продовжуючи, ви погоджуєтеся з нашими {terms} і приймаєте нашу {privacy}.",
    terms: "Умовами використання",
    privacy: "Політику конфіденційності",
    problems: {
      emailInvalid: "Введіть коректний email",
      passwordShort: "Щонайменше 8 символів",
    },
    failures: {
      invalidCredentials: "Неправильний email або пароль",
      emailTaken: "Цей email уже має акаунт. Увійдіть у нього.",
      otherSignIn: "Цей email входить через Apple або Google. Скористайтеся кнопкою вище.",
      rateLimited: "Забагато спроб. Зачекайте хвилину й спробуйте ще раз.",
      unavailable: "Цей спосіб входу зараз недоступний. Увійдіть через email.",
      network: "Немає з’єднання. Перевірте інтернет і спробуйте ще раз.",
      generic: "Щось пішло не так. Спробуйте ще раз.",
    },
  },
  toast: {
    success: "Дякуємо! Ти у списку раннього доступу.",
    error: "Щось пішло не так. Спробуй ще раз.",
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
        title: "Продукт",
        links: [
          { label: "Чому Fluxo", href: "#why" },
          { label: "Можливості", href: "#features" },
          { label: "Тарифи", href: "#pricing" },
          { label: "Питання", href: "#faq" },
          { label: "Завантажити", href: "/uk/download/" },
          { label: "App Store", href: storeLinks.appStore },
          { label: "Google Play", href: storeLinks.googlePlay },
        ],
      },
      {
        title: "Компанія",
        links: [
          { label: "Про нас", href: "/uk/about/" },
          { label: "Блог", href: "/uk/blog/" },
          { label: "Контакти", href: "/support/" },
          { label: "Політика конфіденційності", href: "/privacy/" },
          { label: "Політика cookie", href: "/cookies/" },
          { label: "Умови використання", href: "/terms/" },
          { label: "Політика повернення коштів", href: "/refund/" },
        ],
      },
      {
        title: "База знань",
        links: [
          { label: "Як запам'ятати те, що вивчаєш?", href: "/uk/blog/how-to-remember-what-you-learn/" },
          { label: "Як вчитися й не забувати?", href: "/uk/blog/how-to-learn-without-forgetting/" },
          { label: "Найкращий розклад навчання", href: "/uk/blog/best-study-routine/" },
          { label: "Другий мозок для навчання", href: "/uk/blog/the-second-brain-for-learning/" },
          { label: "Як відстежувати прогрес навчання?", href: "/uk/blog/how-to-track-learning-progress/" },
          { label: "Найкращий спосіб вчити нові слова", href: "/uk/blog/best-way-to-learn-new-vocabulary/" },
          { label: "Як вчитися, працюючи на повну ставку?", href: "/uk/blog/how-to-study-while-working-full-time/" },
        ],
      },
      ...(nmtFooterLinks.length ? [{ title: "НМТ-2027", links: nmtFooterLinks }] : []),
    ],
    consentPreferences: "Налаштування cookie",
    copyright: `© 2026 ${siteConfig.name}. Усі права захищені`,
  },
  structuredData: {
    description:
      "Fluxo — застосунок для навчання, що поєднує структуровані простори знань, ШІ-конспекти та інтервальне повторення, перетворюючи пасивне читання на активну довготривалу пам'ять.",
    searchUrlTemplate: "/uk/blog/?q={search_term_string}",
    organization: {
      logoPath: "/assets/logo-fluxo.png",
      sameAs: brandProfiles,
    },
    software: {
      category: "EducationalApplication",
      operatingSystem: "Web, iOS, Android",
      offers: [
        { name: "Безкоштовно", price: "0", priceCurrency: "USD", description: "Ідеально, щоб почати з Fluxo — 3 простори знань, 300 нотаток, 50 фото й файлів, імпорт і 400 ШІ-кредитів на місяць." },
        { name: "Boost (щомісяця)", price: "9.99", priceCurrency: "USD", description: "Необмежені простори знань і нотатки, до 10 000 фото й файлів і у 25 разів більше ШІ. 7 днів безкоштовно." },
        { name: "Boost (щороку)", price: "95.99", priceCurrency: "USD", description: "Boost з оплатою за рік — $8.00/місяць, економія 20%. 7 днів безкоштовно." },
      ],
    },
  },
  blog: {
    metaTitle: `Блог ${siteConfig.name} — наука навчання та інтервальне повторення`,
    metaDescription:
      "Практичні гайди на основі досліджень: як ефективно вчитися, запам'ятовувати прочитане та будувати міцні знання через інтервальне повторення.",
    subtitle:
      "Гайди на основі досліджень про навчання, запам'ятовування та інтервальне повторення.",
    ui: {
      title: "Вчитися краще.",
      subtitle:
        "Гайди на основі досліджень: як вчитися, запам'ятовувати прочитане та перетворювати нотатки на знання, що залишаються — від команди Fluxo.",
      breadcrumbHome: "Головна",
      breadcrumbBlog: "Блог",
      tableOfContents: "Зміст",
      searchPlaceholder: "Пошук статей…",
      searchAriaLabel: "Пошук статей",
      featuredTag: "Рекомендовано",
      articleSingular: "стаття",
      articlePlural: "статей",
      countSuffix: "статей",
      matchedFor: "за запитом",
      readMoreLabel: "Читати статтю",
      emptyTitle: "Нічого не знайдено",
      emptyBody: "Немає статей за цим запитом. Спробуйте інший.",
      emptyClear: "Очистити пошук",
    },
  },
};

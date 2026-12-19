import type { LandingContent } from "@site/data/locales";
import { brandProfiles, footerSocials } from "@site/config/brand-profiles";
import { siteConfig } from "@kit/config/site";
import { localeConfig } from "@site/config/locales";
import { storeLinks, webAppLinks } from "@site/config/stores";

export const landing: LandingContent = {
  key: "es",
  lang: "es",
  path: "/es/",
  ogLocale: "es_ES",
  ogLocaleAlternate: "en_US",
  meta: {
    title: `${siteConfig.name} — de apuntes a flashcards con repetición espaciada`,
    description:
      "Fluxo convierte la lectura en memoria a largo plazo con espacios de conocimiento, resúmenes con IA y repetición espaciada. Aprende rápido y no olvides.",
    ogTitle: `${siteConfig.name} — Aprende rápido, recuerda para siempre`,
    ogDescription:
      "Captura lo que estudias, estructura tus propios nodos de conocimiento y deja que la repetición espaciada fije las ideas en tu cerebro.",
    twitterTitle: `${siteConfig.name} — Aprende rápido, recuerda para siempre`,
    twitterDescription:
      "Espacios de conocimiento, resúmenes con IA y repetición espaciada que convierten la lectura en memoria duradera.",
  },
  header: {
    homeAria: `Inicio de ${siteConfig.name}`,
    nav: [
      { label: "Funciones", href: "#features" },
      { label: "Precios", href: "#pricing" },
      { label: "Blog", href: "/es/blog/" },
      { label: "Sobre nosotros", href: "/es/about/" },
    ],
    languageAria: "Cambiar idioma",
    cta: { label: "Empieza ahora", href: "#cta", clarityEvent: "header_cta_click" },
    signIn: { label: "Iniciar sesión", href: webAppLinks.signIn, clarityEvent: "header_sign_in_click" },
  },
  hero: {
    titleHtml: `Aprende rápido. Mantén tu <span class="hero-keyword">conocimiento</span> fresco para siempre`,
    text:
      "Deja de pasar de largo por los resúmenes. Fluxo captura lo que estudias, estructura tus propios nodos de conocimiento y programa repeticiones activas para fijar las ideas en tu cerebro.",
    primaryCta: { label: "Empieza ahora", href: "#cta", clarityEvent: "hero_primary_click" },
    secondaryCta: { label: "Cómo funciona", href: "#features", clarityEvent: "hero_how_it_works" },
    imageAlt: "Fluxo en acción",
  },
  why: {
    titleHtml: `La IA puede leerlo todo por ti, pero el aprendizaje ocurre en tu <span class="hero-keyword">mente</span>`,
    cards: [
      {
        title: "¿Lo guardas todo y no recuerdas nada?",
        desc:
          "Notas y marcadores, pero sin un repaso estructurado rara vez vuelves a ellos. El conocimiento necesita repetición para convertirse en memoria.",
        image: "assets/card-1.png",
        imageAlt: "¿Lo guardas todo y no recuerdas nada?",
      },
      {
        title: "La IA es rápida. ¿Tu memoria no?",
        desc:
          "Tener acceso instantáneo a la información no significa entenderla. Aprender requiere tiempo, repetición y constancia.",
        image: "assets/card-2.png",
        imageAlt: "La IA es rápida. ¿Tu memoria no?",
      },
      {
        title: "¿Resúmenes infinitos y nada de retención?",
        desc:
          "Resumes todo pero a la semana no recuerdas nada. El aprendizaje real necesita un «pregunta y respuesta» activo.",
        image: "assets/card-3.png",
        imageAlt: "¿Resúmenes infinitos y nada de retención?",
      },
    ],
  },
  features: {
    titleHtml: `<span class="hero-keyword">Fluxo</span> no reemplaza tu cerebro. Lo entrena`,
    aiBadge: "Asistencia de IA",
    streakHtml: `4 días<br/>seguidos`,
    catAlt: "Gato de Fluxo",
    leftCards: [
      {
        title: "Espacios de aprendizaje",
        desc:
          "Crea un espacio para cualquier tema: inglés, diseño, historia, código. Tu conocimiento, organizado como funciona tu cerebro.",
        bg: "#E0E1FF",
        imageBg: "#F1F1FF",
        sticker: "purple",
        icon: "assets/tree-structure.svg",
        iconAlt: "Espacios de aprendizaje",
        image: "assets/Learning_spaces.png",
        imageAlt: "Interfaz de espacios de aprendizaje",
      },
      {
        title: "Resúmenes a tu manera",
        desc:
          "Escríbelos tú o usa una plantilla de IA. En cualquier caso, capturas lo importante: con tus palabras, en tus términos.",
        bg: "#FEFFC2",
        imageBg: "#FFFEE0",
        sticker: "yellow",
        icon: "assets/pencil-line.svg",
        iconAlt: "Resúmenes",
        image: "assets/summaries _your_way.png",
        imageAlt: "Interfaz de resúmenes",
      },
    ],
    rightCards: [
      {
        title: "Repetición inteligente y progreso",
        desc:
          "Fluxo te recuerda repasar justo en el momento exacto. Mira tus rachas, tus niveles de retención y tu crecimiento real: aprender se siente menos como trabajo cuando ves que funciona.",
        bg: "#D5FFB7",
        imageBg: "#EAFFDA",
        sticker: "green",
        icon: "assets/trend-up.svg",
        iconAlt: "Repetición inteligente",
        image: "assets/smart_repetition.png",
        imageAlt: "Interfaz de repetición",
      },
      {
        title: "Funciona en todas partes",
        desc:
          "iOS, Android, web, escritorio. Totalmente sincronizado, siempre al día. Funciona sin conexión: sigue aprendiendo donde sea y todo se sincroniza automáticamente cuando vuelve la conexión.",
        bg: "#E0F2FF",
        imageBg: "#F0F8FF",
        sticker: "blue",
        icon: "assets/arrows-clockwise.svg",
        iconAlt: "Funciona en todas partes",
        image: "assets/works_everywhere.png",
        imageAlt: "Interfaz de sincronización",
      },
    ],
    cta: { label: "Empieza ahora", href: "#cta", clarityEvent: "features_cta_click" },
  },
  pricing: {
    titleHtml: `Planes simples<br/>Encuentra tu ritmo`,
    cards: [
      {
        name: "Gratis",
        amount: "$0",
        period: "",
        description: "Perfecto para empezar con Fluxo",
        featured: false,
        features: [
          { text: "3 espacios de conocimiento y 300 notas", included: true },
          { text: "50 fotos y archivos en tus notas", included: true },
          { text: "Voz a texto", included: true },
          { text: "Importa PDF, Word, Excel, Markdown y HTML (hasta 10 MB)", included: true },
          { text: "400 créditos de IA al mes", included: true },
          { text: "Sesiones de práctica y cuestionarios", included: true },
          { text: "Sincronización en todos los dispositivos", included: true },
        ],
        cta: { label: "Empezar gratis", href: "#cta", clarityEvent: "pricing_free_click", variant: "secondary" },
      },
      {
        name: "Boost",
        amount: "$9.99",
        period: "/ mes",
        description: "Desbloquea todo tu potencial de aprendizaje",
        featured: true,
        tag: { src: "assets/boost-tag.png", alt: "Boost" },
        mascot: { src: "assets/cat-boost.png", alt: "Gato de Fluxo con gafas de estrella Boost" },
        billing: {
          ariaLabel: "Periodo de facturación",
          defaultPlan: "monthly",
          monthly: { label: "Mensual", amount: "$9.99", period: "/ mes", note: "Facturación mensual" },
          yearly: { label: "Anual", amount: "$95.99", period: "/ año", note: "Solo $8.00/mes", saveLabel: "−20%" },
        },
        features: [
          { text: "Espacios de conocimiento y notas ilimitados", included: true },
          { text: "Hasta 10.000 fotos y archivos", included: true },
          { text: "25× más IA: 10.000 créditos al mes para cuestionarios, tarjetas, resúmenes y Ask Fluxo", included: true },
          { text: "Haz tuyo Fluxo: nuevos accesorios y estilos para la mascota", included: true },
        ],
        cta: { label: "Empieza 7 días gratis", href: "#cta", clarityEvent: "pricing_boost_click", variant: "primary" },
        footnote: "7 días gratis y luego se factura. Cancela cuando quieras.",
      },
    ],
  },
  faq: {
    titleHtml: "Preguntas que quizás tengas",
    items: [
      {
        question: "¿Qué es exactamente Fluxo?",
        answer:
          "Fluxo es una app de aprendizaje que te ayuda a recordar de verdad lo que estudias. Combina espacios de conocimiento estructurados, resúmenes con IA y repetición espaciada para convertir la lectura pasiva en memoria activa a largo plazo.",
      },
      {
        question: "¿Fluxo es solo para estudiantes?",
        answer:
          "No. Fluxo es para cualquiera que quiera aprender algo nuevo: ya sea que estudies para un examen, adquieras una habilidad para el trabajo o explores un hobby. Si quieres recordar lo que lees, Fluxo es para ti.",
      },
      {
        question: "¿Cómo me ayuda Fluxo a aprender más rápido y a ser constante?",
        answer:
          `Tú marcas tu propio ritmo: cuánto tiempo a la semana y qué temas te importan. Fluxo se encarga del resto: te recuerda cuándo toca repasar y te da el camino más corto desde «abrir la app» hasta «hecho». Sin decidir qué estudiar ni planificar. Según el tema, Fluxo crea automáticamente un cuestionario, tarjetas o un resumen para releer, así cada sesión se siente distinta y nunca repites el mismo formato dos veces.`,
      },
      {
        question: "¿Puedo usarlo sin conexión o en el móvil?",
        answer:
          "Sí. Fluxo ofrece acceso sin conexión en las apps móviles para iOS y Android. Estés de camino o en una zona sin WiFi, tus notas y repasos están siempre disponibles. Cuando vuelves a conectarte, todo se sincroniza automáticamente.",
      },
      {
        question: "¿Fluxo es gratis?",
        answer:
          "Sí. El plan gratuito incluye 3 espacios de conocimiento, editor de notas, repasos con repetición espaciada y sincronización entre dispositivos. ¿Necesitas más? Boost desbloquea espacios y notas ilimitados, hasta 10.000 fotos y archivos y 25× más IA.",
      },
    ],
  },
  cta: {
    titleHtml: `¿Listo para recordar de verdad<br/>lo que <strong>aprendes</strong>?`,
    placeholder: "Introduce tu email",
    submit: { label: "Descarga la app", href: "#", clarityEvent: "signup_submit" },
  },
  modal: {
    title: "Obtén Fluxo en tu teléfono",
    description: "Elige tu plataforma para descargar la app.",
    closeAria: "Cerrar",
    downloadOn: "Descárgalo en",
    appStoreLabel: "App Store",
    googlePlayLabel: "Google Play",
  },
  webAppAuth: {
    signIn: {
      title: "Bienvenido de nuevo",
      subtitle: "Tus notas siguen donde las dejaste",
      submit: "Iniciar sesión",
      apple: "Iniciar sesión con Apple",
      google: "Iniciar sesión con Google",
      switchPrompt: "¿No tienes cuenta?",
      switchAction: "Regístrate",
    },
    signUp: {
      title: "Crea tu cuenta",
      subtitle: "Tus notas quedan a salvo y te acompañan en todos tus dispositivos",
      submit: "Crear cuenta",
      apple: "Continuar con Apple",
      google: "Continuar con Google",
      switchPrompt: "¿Ya tienes cuenta?",
      switchAction: "Inicia sesión",
    },
    saveSubtitle: "Guarda este resultado en Fluxo y te recordará repasarlo mañana",
    or: "o",
    email: "Correo electrónico",
    password: "Contraseña",
    showPassword: "Mostrar contraseña",
    hidePassword: "Ocultar contraseña",
    close: "Cerrar",
    legal: "Al continuar, aceptas nuestros {terms} y nuestra {privacy}.",
    terms: "Términos del servicio",
    privacy: "Política de privacidad",
    problems: {
      emailInvalid: "Introduce un correo válido",
      passwordShort: "Usa al menos 8 caracteres",
    },
    failures: {
      invalidCredentials: "Correo o contraseña incorrectos",
      emailTaken: "Este correo ya tiene una cuenta. Inicia sesión.",
      otherSignIn: "Este correo inicia sesión con Apple o Google. Usa ese botón de arriba.",
      rateLimited: "Demasiados intentos. Espera un minuto y vuelve a intentarlo.",
      unavailable: "Este inicio de sesión no está disponible ahora. Usa tu correo.",
      network: "Sin conexión. Revisa tu internet y vuelve a intentarlo.",
      generic: "Algo salió mal. Vuelve a intentarlo.",
    },
  },
  toast: {
    success: "¡Gracias! Estás en la lista de acceso anticipado.",
    error: "Algo salió mal. Inténtalo de nuevo.",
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
        title: "Producto",
        links: [
          { label: "Por qué Fluxo", href: "#why" },
          { label: "Funciones", href: "#features" },
          { label: "Precios", href: "#pricing" },
          { label: "Preguntas frecuentes", href: "#faq" },
          { label: "Descargar", href: "/es/download/" },
          { label: "Generador de flashcards", href: localeConfig.es.generator },
          { label: "Verbos irregulares en inglés", href: localeConfig.es.englishVerbs },
          { label: "App Store", href: storeLinks.appStore },
          { label: "Google Play", href: storeLinks.googlePlay },
        ],
      },
      {
        title: "Empresa",
        links: [
          { label: "Sobre nosotros", href: "/es/about/" },
          { label: "Contacto", href: "/support/" },
          { label: "Política de privacidad", href: "/privacy/" },
          { label: "Política de cookies", href: "/cookies/" },
          { label: "Términos del servicio", href: "/terms/" },
          { label: "Política de reembolso", href: "/refund/" },
        ],
      },
      {
        title: "Centro de conocimiento",
        links: [
          { label: "¿Cómo recordar lo que aprendes?", href: "/es/blog/how-to-remember-what-you-learn/" },
          { label: "¿Cómo aprender sin olvidar?", href: "/es/blog/how-to-learn-without-forgetting/" },
          { label: "La mejor rutina de estudio", href: "/es/blog/best-study-routine/" },
          { label: "El segundo cerebro para aprender", href: "/es/blog/the-second-brain-for-learning/" },
          { label: "¿Cómo medir tu progreso de aprendizaje?", href: "/es/blog/how-to-track-learning-progress/" },
          { label: "La mejor forma de aprender vocabulario", href: "/es/blog/best-way-to-learn-new-vocabulary/" },
          { label: "¿Cómo estudiar trabajando a tiempo completo?", href: "/es/blog/how-to-study-while-working-full-time/" },
        ],
      },
    ],
    consentPreferences: "Preferencias de cookies",
    copyright: `© 2026 ${siteConfig.name}. Todos los derechos reservados`,
  },
  structuredData: {
    description:
      "Fluxo es una app de aprendizaje que combina espacios de conocimiento estructurados, resúmenes con IA y repetición espaciada para convertir la lectura pasiva en memoria activa a largo plazo.",
    searchUrlTemplate: "/es/blog/?q={search_term_string}",
    organization: {
      logoPath: "/assets/logo-fluxo.png",
      sameAs: brandProfiles,
    },
    software: {
      category: "EducationalApplication",
      operatingSystem: "Web, iOS, Android",
      offers: [
        { name: "Free", price: "0", priceCurrency: "USD", description: "Perfecto para empezar con Fluxo — 3 espacios de conocimiento, 300 notas, 50 fotos y archivos, importaciones y 400 créditos de IA al mes." },
        { name: "Boost (mensual)", price: "9.99", priceCurrency: "USD", description: "Espacios y notas ilimitados, hasta 10.000 fotos y archivos y 25× más IA. 7 días gratis." },
        { name: "Boost (anual)", price: "95.99", priceCurrency: "USD", description: "Boost con pago anual — $8.00/mes, ahorra un 20%. 7 días gratis." },
      ],
    },
  },
  blog: {
    metaTitle: `Blog ${siteConfig.name} — cómo estudiar y repetición espaciada`,
    metaDescription:
      "Guías prácticas basadas en investigación: cómo estudiar de forma efectiva, recordar lo que lees y construir conocimiento duradero con repetición espaciada.",
    subtitle:
      "Guías basadas en investigación sobre estudio, retención y repetición espaciada.",
    ui: {
      title: "Aprender, mejor.",
      subtitle:
        "Guías basadas en investigación sobre cómo estudiar, recordar lo que lees y convertir apuntes en conocimiento que perdura — del equipo detrás de Fluxo.",
      breadcrumbHome: "Inicio",
      breadcrumbBlog: "Blog",
      tableOfContents: "Tabla de contenidos",
      searchPlaceholder: "Buscar artículos…",
      searchAriaLabel: "Buscar artículos",
      featuredTag: "Destacado",
      articleSingular: "artículo",
      articlePlural: "artículos",
      countSuffix: "artículos",
      matchedFor: "para",
      readMoreLabel: "Leer artículo",
      emptyTitle: "No se encontraron artículos",
      emptyBody: "Nada coincide con tu búsqueda todavía. Prueba otro término.",
      emptyClear: "Limpiar búsqueda",
    },
  },
};

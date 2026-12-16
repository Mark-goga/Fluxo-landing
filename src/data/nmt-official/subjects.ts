// Every NMT subject the site carries official tests for. The order is the order on the hub page.
export const NMT_SUBJECTS = [
  "history",
  "ukrainian",
  "math",
  "english",
  "literature",
  "biology",
  "geography",
  "physics",
  "chemistry",
  "german",
  "french",
  "spanish",
] as const;

export type NmtSubject = (typeof NMT_SUBJECTS)[number];

// How the site names a subject: its URL part under /uk/nmt/, its name and "з <subject>" for
// phrases like "тест з біології". `textual` subjects read well as plain text (their task text
// goes into a picture's alt text); formulas in math, physics and chemistry do not.
export type SubjectNames = { slug: string; name: string; of: string; textual: boolean };

export const SUBJECT_NAMES: Record<NmtSubject, SubjectNames> = {
  history: { slug: "istoriia-ukrainy", name: "Історія України", of: "з історії України", textual: true },
  ukrainian: { slug: "ukrainska-mova", name: "Українська мова", of: "з української мови", textual: true },
  math: { slug: "matematyka", name: "Математика", of: "з математики", textual: false },
  english: { slug: "anhliiska-mova", name: "Англійська мова", of: "з англійської мови", textual: true },
  literature: { slug: "ukrainska-literatura", name: "Українська література", of: "з української літератури", textual: true },
  biology: { slug: "biolohiia", name: "Біологія", of: "з біології", textual: true },
  geography: { slug: "heohrafiia", name: "Географія", of: "з географії", textual: true },
  physics: { slug: "fizyka", name: "Фізика", of: "з фізики", textual: false },
  chemistry: { slug: "khimiia", name: "Хімія", of: "з хімії", textual: false },
  german: { slug: "nimetska-mova", name: "Німецька мова", of: "з німецької мови", textual: true },
  french: { slug: "frantsuzka-mova", name: "Французька мова", of: "з французької мови", textual: true },
  spanish: { slug: "ispanska-mova", name: "Іспанська мова", of: "з іспанської мови", textual: true },
};

export const subjectBySlug = (slug: string): NmtSubject | undefined => NMT_SUBJECTS.find((subject) => SUBJECT_NAMES[subject].slug === slug);

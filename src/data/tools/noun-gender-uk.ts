// The noun gender page: every word of the deck by the rule that gives its gender, with an adjective
// that shows it. The genitives and the notes are from the dictionary of the Ukrainian language (СУМ)
// on slovnyk.ua. The gender itself stays in the deck; noun-gender.test.ts compares the two.
import type { NounGroup } from "@site/lib/tools/noun-gender";

export const DICTIONARY_SEARCH = "https://slovnyk.ua/index.php?swrd=";

export const nounGenderCopyUk = {
  searchLabel: "У якому слові сумніваєшся?",
  placeholder: "Наприклад, кенгуру",
  sentence: "{word} — іменник {gender} роду: {phrase}.",
  genitive: "Родовий відмінок: {x}.",
  genders: { "чоловічий рід": "чоловічого", "жіночий рід": "жіночого", "середній рід": "середнього" } as Record<string, string>,
  more: "Інші слова за цим правилом",
  notFound: "Слова «{x}» серед цих 40 немає, тож перевір його в",
  dictionaryLink: "Словнику української мови на slovnyk.ua",
  title: "Якого роду слово: усі 40 іменників за правилами",
  text: "Тут 40 слів, згрупованих за правилами. Біля кожного — приклад із прикметником, який показує рід.",
  // The words people search for most (Search Console, December 2026).
  popular: ["кенгуру", "кашне", "путь", "тюль", "нежить", "шампунь"],
};

export const nounGroupsUk: NounGroup[] = [
  {
    key: "soft-m",
    title: "Чоловічий рід: у родовому -у, -ю, -а, -я",
    rule: "Якщо іменник закінчується на приголосний, а в родовому відмінку має -у, -ю, -а або -я (болю, тюлю, лебедя), він чоловічого роду.",
    words: [
      { word: "біль", phrase: "сильний біль", genitive: "болю" },
      { word: "нежить", phrase: "сильний нежить", genitive: "нежитю" },
      { word: "тюль", phrase: "білий тюль", genitive: "тюлю" },
      { word: "шампунь", phrase: "дитячий шампунь", genitive: "шампуню" },
      { word: "ячмінь", phrase: "озимий ячмінь", genitive: "ячменю" },
      { word: "полин", phrase: "гіркий полин", genitive: "полину" },
      { word: "лебідь", phrase: "білий лебідь", genitive: "лебедя" },
      { word: "ступінь", phrase: "науковий ступінь", genitive: "ступеня" },
      { word: "степ", phrase: "широкий степ", genitive: "степу" },
      { word: "розпач", phrase: "глибокий розпач", genitive: "розпачу" },
    ],
  },
  {
    key: "soft-f",
    title: "Жіночий рід: у родовому відмінку -і",
    rule: "Якщо іменник закінчується на приголосний, а в родовому відмінку має -і (путі, тіні, вуалі), він жіночого роду.",
    words: [
      { word: "шинель", phrase: "сіра шинель", genitive: "шинелі" },
      { word: "розкіш", phrase: "справжня розкіш", genitive: "розкоші" },
      { word: "путь", phrase: "далека путь", genitive: "путі", note: "Форму чоловічого роду («далекий путь») словник позначає як застарілу." },
      { word: "сіль", phrase: "морська сіль", genitive: "солі" },
      { word: "тінь", phrase: "густа тінь", genitive: "тіні" },
      { word: "подорож", phrase: "цікава подорож", genitive: "подорожі" },
      { word: "бандероль", phrase: "важка бандероль", genitive: "бандеролі" },
      { word: "вуаль", phrase: "прозора вуаль", genitive: "вуалі", note: "Словник подає також чоловічий рід, але з позначкою «рідко»." },
      { word: "медаль", phrase: "золота медаль", genitive: "медалі" },
      { word: "гусінь", phrase: "зелена гусінь", genitive: "гусені" },
    ],
  },
  {
    key: "animals",
    title: "Невідмінювані назви тварин: чоловічий рід",
    rule: "Невідмінювані назви тварин зазвичай чоловічого роду. Якщо з контексту зрозуміло, що це самиця, можна узгоджувати в жіночому роді.",
    words: [
      { word: "кенгуру", phrase: "великий кенгуру", note: "Словник української мови подає чоловічий і жіночий рід." },
      { word: "шимпанзе", phrase: "молодий шимпанзе" },
      { word: "поні", phrase: "маленький поні" },
      { word: "какаду", phrase: "гомінкий какаду" },
    ],
  },
  {
    key: "people",
    title: "Невідмінювані назви людей: рід за статтю",
    rule: "Рід невідмінюваної назви людини залежить від статі: портьє й рефері — чоловічого роду, леді та міс — жіночого.",
    words: [
      { word: "портьє", phrase: "ввічливий портьє" },
      { word: "рефері", phrase: "суворий рефері" },
      { word: "леді", phrase: "поважна леді" },
      { word: "міс", phrase: "юна міс" },
    ],
  },
  {
    key: "generic",
    title: "Рід за загальною назвою",
    rule: "Деякі невідмінювані іменники мають рід загальної назви: кольрабі — це капуста, салямі — ковбаса, цеце — муха, тому всі три жіночого роду.",
    words: [
      { word: "кольрабі", phrase: "соковита кольрабі" },
      { word: "салямі", phrase: "копчена салямі" },
      { word: "цеце", phrase: "небезпечна цеце" },
    ],
  },
  {
    key: "things",
    title: "Невідмінювані назви предметів і понять: середній рід",
    rule: "Невідмінювані слова іншомовного походження, що називають предмети й поняття, зазвичай належать до середнього роду.",
    words: [
      { word: "кашне", phrase: "тепле кашне" },
      { word: "кафе", phrase: "затишне кафе" },
      { word: "таксі", phrase: "жовте таксі" },
      { word: "меню", phrase: "святкове меню" },
      { word: "бра", phrase: "настінне бра" },
      { word: "есе", phrase: "коротке есе" },
      { word: "кіно", phrase: "українське кіно" },
      { word: "ательє", phrase: "швейне ательє" },
      { word: "хобі", phrase: "нове хобі" },
    ],
  },
];

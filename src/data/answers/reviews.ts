import type { StoreReview } from "@kit/lib/pages/answer-page";

// Reviews people left in the App Store, word for word, checked on 2026-12-22. Only a review anyone
// can open at `href` belongs here, never one we wrote or shortened.
const items: readonly StoreReview[] = [
  {
    title: "Pleasure to use! Very well done app",
    text: "The mascot is so cute!",
    lang: "en",
    author: "Veronikala",
    date: "2026-11-12",
    rating: 5,
  },
  {
    title: "Дуже свіжо, гарно і зручно!",
    text: "В захваті від візуалу, дуже зручна навігація, цікава ідея",
    lang: "uk",
    author: "Victory_2121",
    date: "2026-11-12",
    rating: 5,
  },
];

export const storeReviews = {
  href: "https://apps.apple.com/ua/app/id6825772359?see-all=reviews",
  items,
};

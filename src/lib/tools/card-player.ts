// The flashcard stack on tool and deck pages. "Remember" takes a card out of the round,
// "forgot" puts it back a few cards later, so a round ends with every card remembered once.
// With a save key the round of every scope (a topic, or all cards) survives a reload.
// The card's big line is fitted to the card: a date like "IV–III тис. до н. е." shrinks until
// it fits, a short year keeps the full size.
import { z } from "zod";
import { savedState } from "./saved";

export type PlayableCard = {
  key: string;
  kicker: string;
  front: string;
  hint: string;
  back: string;
  backSub: string;
};

type Options = {
  onDone?: () => void;
  save?: string;
};

const AGAIN_AFTER = 3;
const LEAVE_MS = 220;
const MIN_FONT_PX = 15;
const ALL = "all";

const savedCardsSchema = z.object({
  scope: z.string(),
  rounds: z.record(z.string(), z.object({ queue: z.array(z.string()), remembered: z.number().int().min(0) })),
});

const part = <T extends HTMLElement>(root: HTMLElement, name: string): T => {
  const element = root.querySelector<T>(`[data-fs="${name}"]`);
  if (!element) throw new Error(`card part "${name}" is missing`);
  return element;
};

const overflows = (face: HTMLElement) => face.scrollHeight > face.clientHeight + 1 || face.scrollWidth > face.clientWidth + 1;

// Largest font size (up to the one CSS gives) at which `face` shows `text` without overflow.
const fitText = (text: HTMLElement, face: HTMLElement) => {
  text.style.fontSize = "";
  if (!overflows(face)) return;
  let low = MIN_FONT_PX;
  let high = parseFloat(getComputedStyle(text).fontSize);
  while (high - low > 0.5) {
    const middle = (low + high) / 2;
    text.style.fontSize = `${middle}px`;
    if (overflows(face)) high = middle;
    else low = middle;
  }
  text.style.fontSize = `${low}px`;
};

export const mountCards = (root: HTMLElement, options: Options = {}) => {
  const parts = {
    card: part<HTMLButtonElement>(root, "card"),
    kicker: part(root, "kicker"),
    kickerBack: part(root, "kicker-back"),
    front: part(root, "front"),
    hint: part(root, "hint"),
    back: part(root, "back"),
    backSub: part(root, "back-sub"),
    index: part(root, "index"),
    total: part(root, "total"),
    forgot: part<HTMLButtonElement>(root, "forgot"),
    remember: part<HTMLButtonElement>(root, "remember"),
    play: part(root, "play"),
    done: part(root, "done"),
    restart: part<HTMLButtonElement>(root, "restart"),
  };
  const faces = {
    front: parts.front.closest<HTMLElement>(".fs-face"),
    back: parts.back.closest<HTMLElement>(".fs-face"),
  };
  const fitTarget = parts.front.closest<HTMLElement>(".fs-main") ?? parts.front;
  const store = options.save ? savedState(`cards:${options.save}`, savedCardsSchema) : null;

  let cards: PlayableCard[] = [];
  let queue: PlayableCard[] = [];
  let remembered = 0;
  let scope = ALL;

  // A short year is the card's picture and gets the big size; a span or a phrase starts smaller,
  // so "IV–III тис. до н. е." reads as a date, not as a poster.
  const lengthOf = (text: string) => (text.length <= 5 ? "short" : text.length <= 11 && !/\s/.test(text) ? "medium" : "long");

  const fit = () => {
    fitTarget.dataset.len = lengthOf(parts.front.textContent?.trim() ?? "");
    if (faces.front) fitText(fitTarget, faces.front);
    if (faces.back) fitText(parts.back, faces.back);
  };

  const persist = () => {
    if (!store) return;
    const saved = store.read();
    store.write({
      scope,
      rounds: { ...(saved?.rounds ?? {}), [scope]: { queue: queue.map((card) => card.key), remembered } },
    });
  };

  const bar = root.querySelector<HTMLElement>('[data-fs="bar"]');
  const tap = root.querySelector<HTMLElement>('[data-fs="tap"]');

  const render = () => {
    const current = queue[0];
    if (bar) bar.style.width = `${(Math.min(remembered + 1, cards.length) / Math.max(1, cards.length)) * 100}%`;
    parts.play.hidden = !current;
    parts.done.hidden = Boolean(current);
    parts.total.textContent = String(cards.length);
    parts.index.textContent = String(Math.min(remembered + 1, cards.length));
    if (!current) return;
    parts.kicker.innerHTML = current.kicker;
    parts.kickerBack.innerHTML = current.kicker;
    parts.front.innerHTML = current.front;
    parts.hint.innerHTML = current.hint;
    if (tap) tap.innerHTML = current.hint;
    parts.back.innerHTML = current.back;
    parts.backSub.innerHTML = current.backSub;
    parts.backSub.hidden = current.backSub === "";
    fit();
  };

  const move = (known: boolean) => {
    const [current, ...rest] = queue;
    if (!current) return;
    parts.card.classList.remove("is-flipped");
    parts.card.classList.add("is-leaving");
    window.setTimeout(() => {
      if (known) {
        queue = rest;
        remembered += 1;
      } else {
        queue = [...rest.slice(0, AGAIN_AFTER), current, ...rest.slice(AGAIN_AFTER)];
      }
      render();
      persist();
      parts.card.classList.remove("is-leaving");
      if (queue.length === 0) options.onDone?.();
    }, LEAVE_MS);
  };

  parts.card.addEventListener("click", () => parts.card.classList.toggle("is-flipped"));
  parts.forgot.addEventListener("click", () => move(false));
  parts.remember.addEventListener("click", () => move(true));
  parts.restart.addEventListener("click", () => {
    queue = [...cards];
    remembered = 0;
    render();
    persist();
  });

  const stack = parts.card.parentElement;
  if (stack && "ResizeObserver" in window) new ResizeObserver(() => queue[0] && fit()).observe(stack);
  void document.fonts?.ready.then(() => queue[0] && fit());

  return {
    // The scope the visitor had open last time, to restore the topic switch.
    savedScope(): string | null {
      return store?.read()?.scope ?? null;
    },
    load(next: PlayableCard[], nextScope: string = ALL) {
      cards = next;
      scope = nextScope;
      const round = store?.read()?.rounds[scope];
      const byKey = new Map(next.map((card) => [card.key, card]));
      const restored = round?.queue.map((key) => byKey.get(key));
      if (round && restored && restored.every(Boolean) && round.remembered + restored.length === next.length) {
        queue = restored as PlayableCard[];
        remembered = round.remembered;
      } else {
        queue = [...next];
        remembered = 0;
      }
      parts.card.classList.remove("is-flipped");
      render();
      persist();
    },
  };
};

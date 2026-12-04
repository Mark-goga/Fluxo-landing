// Pictures inside test tasks: maps, sources, portraits and photos of monuments, as the official
// NMT tasks carry them. Width and height are required so the page does not jump while a picture
// loads; alt is required because a task must stay answerable for a screen reader.
import { escapeHtml } from "./html";

export type QuizMedia = { src: string; alt: string; width: number; height: number; caption?: string; small?: { src: string; width: number } };

export type MediaVariant = "task" | "option";

// How wide the picture is drawn: a task picture up to the column, an option one as a thumbnail.
const SIZES: Record<MediaVariant, (media: QuizMedia) => string> = {
  task: (media) => `(max-width: 640px) 92vw, ${Math.min(media.width, 640)}px`,
  option: () => "(max-width: 640px) 45vw, 240px",
};

// The attributes of the <img>, for script-built HTML and Astro markup alike. Pictures load only
// when they come near the screen.
export const imageAttributes = (media: QuizMedia, variant: MediaVariant) => ({
  src: media.src,
  alt: media.alt,
  width: media.width,
  height: media.height,
  loading: "lazy" as const,
  decoding: "async" as const,
  ...(media.small ? { srcset: `${media.small.src} ${media.small.width}w, ${media.src} ${media.width}w`, sizes: SIZES[variant](media) } : {}),
});

export const mediaHtml = (media: QuizMedia, variant: MediaVariant = "task"): string => {
  const caption = media.caption ? `<figcaption>${escapeHtml(media.caption)}</figcaption>` : "";
  const attributes = Object.entries(imageAttributes(media, variant))
    .map(([name, value]) => `${name}="${escapeHtml(String(value))}"`)
    .join(" ");
  return `<figure class="qp-media qp-media--${variant}"><img ${attributes}>${caption}</figure>`;
};

// An option or a matching row: text, a picture, or a picture with a label under it.
export const choiceHtml = (choice: { text?: string; media?: QuizMedia }): string =>
  [choice.media ? mediaHtml(choice.media, "option") : "", choice.text ? `<span>${escapeHtml(choice.text)}</span>` : ""].join("");

export const hasMedia = (html: string): boolean => html.includes("qp-media");

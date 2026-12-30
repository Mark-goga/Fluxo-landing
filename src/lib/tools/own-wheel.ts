// The site's smooth scroll (Lenis) takes every wheel event. A box with more to scroll keeps its
// own; a box where everything fits leaves the wheel to the page.
export const ownWheel = (box: HTMLElement): void => {
  box.toggleAttribute("data-lenis-prevent", box.scrollHeight > box.clientHeight + 1);
};

// A kind such as "Колода · Історія" is shown as separate tags, never with the dot.
export const tagParts = (label: string): string[] => label.split(" · ");

;

// "{used}/{limit} використано" → "1/3 використано".
export const usedLabel = (template: string, used: number, limit: number): string =>
  template.replace("{used}", String(used)).replace("{limit}", String(limit));

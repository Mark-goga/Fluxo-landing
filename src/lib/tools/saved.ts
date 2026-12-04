// What a visitor did on a tool page survives a reload: answers in a test, the card round, the
// chosen topic, a draft in the generator. Everything lives in localStorage, never on a server.
// A stored value is parsed with its schema on the way back; a value that no longer fits (the
// page changed, the visitor edited it, another version wrote it) is dropped, not trusted.
import type { z } from "zod";

const PREFIX = "fluxo:tools:v1:";

export type Saved<T> = {
  read(): T | null;
  write(value: T): void;
  clear(): void;
};

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

// Safari's private mode, a full quota and a disabled storage all throw; the page keeps working
// without memory in those cases.
const browserStore = (): Store | null => {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
};

export const savedState = <S extends z.ZodType>(key: string, schema: S, store: Store | null = browserStore()): Saved<z.infer<S>> => {
  const name = `${PREFIX}${key}`;
  return {
    read() {
      try {
        const raw = store?.getItem(name);
        if (!raw) return null;
        const parsed = schema.safeParse(JSON.parse(raw));
        if (parsed.success) return parsed.data;
        store?.removeItem(name);
        return null;
      } catch {
        return null;
      }
    },
    write(value) {
      try {
        store?.setItem(name, JSON.stringify(value));
      } catch {
        // Out of quota or blocked: the visitor loses only the memory, not the page.
      }
    },
    clear() {
      try {
        store?.removeItem(name);
      } catch {
        // Same as write.
      }
    },
  };
};

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { z } from "zod";
import { savedState } from "./saved";

const memoryStore = () => {
  const items = new Map<string, string>();
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
};

const schema = z.object({ index: z.number().int(), picks: z.array(z.number()) });

describe("saved state", () => {
  it("returns what was written, under a namespaced key", () => {
    const store = memoryStore();
    const saved = savedState("quiz:a", schema, store);
    saved.write({ index: 3, picks: [1, 2] });
    assert.deepEqual(saved.read(), { index: 3, picks: [1, 2] });
    assert.deepEqual([...store.items.keys()], ["fluxo:tools:v1:quiz:a"]);
  });

  it("drops a stored value that no longer fits the schema", () => {
    const store = memoryStore();
    store.setItem("fluxo:tools:v1:quiz:a", JSON.stringify({ index: "3" }));
    assert.equal(savedState("quiz:a", schema, store).read(), null);
    assert.equal(store.items.size, 0);
  });

  it("treats broken JSON and a missing value as nothing saved", () => {
    const store = memoryStore();
    store.setItem("fluxo:tools:v1:quiz:a", "{");
    assert.equal(savedState("quiz:a", schema, store).read(), null);
    assert.equal(savedState("quiz:b", schema, store).read(), null);
  });

  it("keeps working when the storage throws (private mode, full quota) or is missing", () => {
    const failing = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    const saved = savedState("quiz:a", schema, failing);
    assert.doesNotThrow(() => saved.write({ index: 1, picks: [] }));
    assert.equal(saved.read(), null);
    assert.doesNotThrow(() => saved.clear());
    assert.equal(savedState("quiz:a", schema, null).read(), null);
  });

  it("clears only its own key", () => {
    const store = memoryStore();
    savedState("quiz:a", schema, store).write({ index: 1, picks: [] });
    savedState("quiz:b", schema, store).write({ index: 2, picks: [] });
    savedState("quiz:a", schema, store).clear();
    assert.deepEqual([...store.items.keys()], ["fluxo:tools:v1:quiz:b"]);
  });
});

import { loadDictionary, type Mode } from "./core/dictionary";
import { flip } from "./core/engine";

self.onmessage = async ({ data }: MessageEvent<{ id: number; text: string; mode: Mode }>) => {
  const { id, text, mode } = data;
  try {
    if (!Number.isSafeInteger(id) || typeof text !== "string" || !text.trim() || text.length > 10000 || !["word", "sentence"].includes(mode)) {
      throw new Error("Invalid translation request");
    }
    const dictionary = await loadDictionary();
    self.postMessage({ id, result: flip(text, mode, dictionary) });
  } catch (error) {
    self.postMessage({ id, error: error instanceof Error ? error.message : "Language tools unavailable" });
  }
};

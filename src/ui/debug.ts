import { loadDictionary, type Mode } from "../core/dictionary.ts";
import { flip } from "../core/engine.ts";

const form = document.querySelector<HTMLFormElement>("#debugForm")!;
const input = document.querySelector<HTMLTextAreaElement>("#debugInput")!;
const mode = document.querySelector<HTMLSelectElement>("#debugMode")!;
const button = document.querySelector<HTMLButtonElement>("#debugRun")!;
const status = document.querySelector<HTMLParagraphElement>("#debugStatus")!;
const resultSection = document.querySelector<HTMLElement>("#debugResult")!;
const setText = (id: string, text: string) => { document.getElementById(id)!.textContent = text; };
const confidenceLabels = { high: "tinggi", medium: "sedang — kurang yakin, periksa konteks", low: "rendah — kurang yakin" };

function rows(id: string, data: string[][]): void {
  document.getElementById(id)!.replaceChildren(...data.map((values) => {
    const row = document.createElement("tr");
    for (const value of values) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    return row;
  }));
}

form.addEventListener("input", () => { resultSection.hidden = true; status.textContent = ""; });
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = input.value;
  const selectedMode = mode.value as Mode;
  resultSection.hidden = true;
  button.disabled = true;
  status.textContent = "Memuat kamus dan memeriksa aturan…";
  try {
    const dictionary = await loadDictionary();
    if (input.value !== text || mode.value !== selectedMode) { status.textContent = "Teks berubah. Jalankan pemeriksaan kembali."; return; }
    const result = flip(text, selectedMode, dictionary, { debug: true });
    setText("debugOutput", result.parts.map((part) => part.text).join(""));
    setText("debugConfidence", `Keyakinan: ${confidenceLabels[result.confidence ?? "low"]}. Nilai ini berasal dari aturan, bukan peluang statistik.`);
    const alternatives = [...new Set([...(result.alternatives ?? []), ...(result.choices ?? []).map((choice) => choice.label)])];
    setText("debugAlternatives", alternatives.length ? `Alternatif: ${alternatives.join(", ")}. Pilih sesuai konteks.` : "Tidak ada alternatif yang terdaftar.");
    setText("debugNote", result.note);
    rows("debugChanges", (result.replacements ?? []).map((item) => [item.original || "(disisipkan)", item.replacement || "(dihapus)", item.source]));
    rows("debugDecisions", (result.decisions ?? []).map((item) => [item.word, item.action, item.detail]));
    setText("debugJson", JSON.stringify(result, null, 2));
    resultSection.hidden = false;
    status.textContent = `${result.changed} bagian diubah. Pemeriksaan selesai.`;
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : "Pemeriksaan gagal. Teks Anda tetap tersimpan di kotak input.";
  } finally {
    button.disabled = false;
  }
});

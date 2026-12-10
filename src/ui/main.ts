import "./style.css";
import type { Mode } from "../core/dictionary";
import type { FlipResult } from "../core/engine";

const byId = <T extends Element>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element #${id}`);
  return element as unknown as T;
};

const source = byId<HTMLTextAreaElement>("source");
const outputText = byId<HTMLParagraphElement>("outputText");
const emptyState = byId<HTMLElement>("emptyState");
const charCount = byId<HTMLElement>("charCount");
const flipCount = byId<HTMLElement>("flipCount");
const copyButton = byId<HTMLButtonElement>("copy");
const swapButton = byId<HTMLButtonElement>("swap");
const flipButton = byId<HTMLButtonElement>("flip");
const clearButton = byId<HTMLButtonElement>("clear");
const toast = byId<HTMLElement>("toast");
const modeHint = byId<HTMLElement>("modeHint");
const resultNote = byId<HTMLElement>("resultNote");
const choices = byId<HTMLElement>("choices");
const cancelButton = byId<HTMLButtonElement>("cancel");
const inputError = byId<HTMLElement>("inputError");
const status = byId<HTMLElement>("status");
const segments = Array.from(document.querySelectorAll<HTMLButtonElement>(".segment"));

let mode: Mode = "word";
let toastTimer: number | undefined;
let currentResult = "";
let revision = 0;
let worker: Worker | undefined;
let requestTimer: number | undefined;
let requestStarted = 0;
const flipLabel = flipButton.querySelector("span")!;

function showError(message = "Could not load the language tools. Check your connection and try again. Your text is still here."): void {
  flipCount.textContent = "Language tools unavailable";
  resultNote.textContent = message;
  resultNote.hidden = false;
  status.textContent = message;
}

function getWorker(): Worker {
  if (worker) return worker;
  const current = new Worker(new URL("../worker.ts", import.meta.url), { type: "module" });
  worker = current;
  current.onmessage = ({ data }: MessageEvent<{ id: number; result?: FlipResult; error?: string }>) => {
    if (current !== worker || data.id !== revision) return;
    if (data.result) displayResult(data.result);
    else showError();
    finishLoading();
  };
  current.onerror = (event) => {
    event.preventDefault();
    if (current !== worker) return;
    current.terminate();
    worker = undefined;
    if (flipButton.hasAttribute("aria-busy")) {
      showError();
      finishLoading();
    }
  };
  return worker;
}

function finishLoading(): void {
  window.clearTimeout(requestTimer);
  flipButton.disabled = !source.value.trim();
  flipButton.removeAttribute("aria-busy");
  flipLabel.textContent = "Flip my text";
  cancelButton.hidden = true;
}

function showToast(message: string): void {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.textContent = "";
    toast.classList.remove("is-visible");
  }, 2000);
}

function resetResult(): void {
  revision += 1;
  window.clearTimeout(requestTimer);
  if (flipButton.hasAttribute("aria-busy")) {
    worker?.terminate();
    worker = undefined;
  }
  currentResult = "";
  outputText.hidden = true;
  outputText.textContent = "";
  emptyState.hidden = false;
  flipCount.textContent = "Waiting for your words";
  resultNote.hidden = true;
  resultNote.textContent = "";
  choices.replaceChildren();
  choices.hidden = true;
  inputError.hidden = true;
  source.removeAttribute("aria-invalid");
  status.textContent = "";
  copyButton.disabled = true;
  swapButton.disabled = true;
  flipButton.disabled = !source.value.trim();
  flipButton.removeAttribute("aria-busy");
  flipLabel.textContent = "Flip my text";
  cancelButton.hidden = true;
  clearButton.disabled = source.value.length === 0;
  charCount.textContent = `${source.value.length.toLocaleString("en-US")} / 10,000`;
}

function render(): void {
  const value = source.value;
  if (!value.trim()) return resetResult();
  if (flipButton.hasAttribute("aria-busy")) return;
  resetResult();
  if (value.length > 10000) {
    inputError.textContent = "Use 10,000 characters or fewer. Your text has not been removed.";
    inputError.hidden = false;
    source.setAttribute("aria-invalid", "true");
    return;
  }
  const request = revision;
  flipButton.disabled = true;
  flipButton.setAttribute("aria-busy", "true");
  requestStarted = performance.now();
  flipLabel.textContent = "Processing…";
  cancelButton.hidden = false;
  flipCount.textContent = "Processing in your browser…";
  status.textContent = "Processing. Language tools download on first use. You can cancel.";
  requestTimer = window.setTimeout(() => {
    revision += 1;
    worker?.terminate();
    worker = undefined;
    showError("Processing took too long. Try a shorter passage or check your connection. Your text is still here.");
    finishLoading();
  }, 30000);
  try {
    getWorker().postMessage({ id: request, text: value, mode });
  } catch {
    showError();
    finishLoading();
  }
}

function displayResult(result: FlipResult): void {
  currentResult = result.parts.map((part) => part.text).join("");
  const nodes = result.parts.map((part) => {
    if (!part.reason) return document.createTextNode(part.text);
    const mark = document.createElement("mark");
    mark.className = "needs-review";
    mark.title = part.reason;
    mark.textContent = part.text;
    return mark;
  });
  emptyState.hidden = true;
  outputText.hidden = false;
  outputText.replaceChildren(...nodes);
  const unit = mode === "word" ? "word" : "sentence";
  const held = result.parts.filter((part) => part.reason).length;
  const counts = [
    ["antonym", "antonym substitution"], ["negation", "negation change"], ["quantifier", "quantifier change"],
  ].flatMap(([method, label]) => {
    const count = result.parts.filter((part) => part.method === method).length;
    return count ? [`${count} ${label}${count === 1 ? "" : "s"}`] : [];
  });
  flipCount.textContent = result.changed ? `${result.changed} ${unit}${result.changed === 1 ? "" : "s"} changed${held ? ` · ${held} unchanged` : ""}` : "No automatic change";
  resultNote.textContent = result.note;
  if (counts.length) resultNote.textContent = `${counts.join(" · ")}. ${result.note}`;
  resultNote.hidden = false;
  copyButton.disabled = result.changed === 0;
  swapButton.disabled = result.changed === 0;
  for (const choice of result.choices ?? []) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-button";
    button.textContent = choice.label;
    button.setAttribute("aria-label", `Use ${choice.label} as the opposite`);
    button.addEventListener("click", () => {
      currentResult = choice.text;
      outputText.textContent = choice.text;
      for (const sibling of choices.querySelectorAll("button")) sibling.setAttribute("aria-pressed", String(sibling === button));
      flipCount.textContent = "Opposite selected";
      resultNote.textContent = "You selected this dictionary sense. Check that it fits your intended meaning.";
      copyButton.disabled = false;
      swapButton.disabled = false;
      status.textContent = `Selected: ${choice.text}`;
    });
    button.setAttribute("aria-pressed", "false");
    choices.append(button);
  }
  choices.hidden = !result.choices?.length;
  status.textContent = `${flipCount.textContent}. ${result.choices?.length ? "Choose an opposite below the result." : "Review the result below."}`;
  if (performance.now() - requestStarted > 1000) status.textContent += " Processing complete.";
}

async function copyResult(): Promise<void> {
  if (!currentResult) return;
  try {
    await navigator.clipboard.writeText(currentResult);
    showToast("Copied to clipboard");
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(outputText);
    selection?.removeAllRanges();
    selection?.addRange(range);
    showToast("Copy unavailable. Select the result and copy it manually.");
  }
}

function setMode(nextMode: Mode): void {
  mode = nextMode;
  for (const button of segments) {
    const active = button.dataset.mode === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  }
  source.placeholder = mode === "word" ? "A word, like happy…" : "A sentence, like This is a good idea…";
  modeHint.textContent = mode === "word"
    ? "English antonyms. Multiple meanings are flagged."
    : "English beta: one main clause per sentence. Review every suggestion; unsupported text stays unchanged.";
  resetResult();
}

for (const segment of segments) {
  segment.addEventListener("click", () => {
    setMode(segment.dataset.mode === "sentence" ? "sentence" : "word");
  });
}

source.addEventListener("input", resetResult);
source.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    render();
  }
});
flipButton.addEventListener("click", render);
cancelButton.addEventListener("click", () => {
  resetResult();
  flipCount.textContent = "Processing cancelled";
  status.textContent = "Processing cancelled. Your text is still here.";
  source.focus();
});
clearButton.addEventListener("click", () => {
  source.value = "";
  resetResult();
  source.focus();
});
copyButton.addEventListener("click", () => void copyResult());

swapButton.addEventListener("click", () => {
  if (!currentResult) return;
  if (currentResult.length > source.maxLength) {
    showToast("Result exceeds the input limit. Copy it instead.");
    return;
  }
  const previous = source.value;
  source.value = currentResult;
  resetResult();
  currentResult = previous;
  emptyState.hidden = true;
  outputText.hidden = false;
  outputText.textContent = currentResult;
  flipCount.textContent = "Sides swapped";
  copyButton.disabled = false;
  swapButton.disabled = false;
  source.focus();
  showToast("Sides swapped");
});

document.querySelector(".guide-link")!.addEventListener("click", () => {
  document.querySelector<HTMLDetailsElement>(".guide details")!.open = true;
});
resetResult();

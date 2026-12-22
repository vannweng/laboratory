import { wordFamilies } from "./word-families.mjs?v=root-origins-1";

const $ = (id) => document.getElementById(id);
const compact = Boolean($("today-root"));
const levelSelect = $("root-level");
const levelKey = "life-lab-word-family-level";
const keptKey = "life-lab-kept-root-words";
const validWords = new Set(wordFamilies.flatMap((entry) => entry.slice(4)));
const levels = ["all", "A1", "A2"];
const prefixEntries = new Set(["un", "re", "dis", "inter", "tele", "super"]);
const kindLabels = { r: "字根", p: "字首", s: "字尾" };
const dateFormat = new Intl.DateTimeFormat("zh-TW", { timeZone: "UTC", month: "long", day: "numeric" });
const day = 86400000;
const speech = window.speechSynthesis;
let date = new Date();
let offset = 0;
let reveal = false;
let recallReveal = false;
let midnightTimer;

let savedLevel = "all";
try {
  const level = localStorage.getItem(levelKey);
  if (levels.includes(level)) savedLevel = level;
} catch {
  // Use the default level when storage is unavailable.
}
if (levelSelect) levelSelect.value = savedLevel;

function civilDay() {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / day;
}

function readKeptWords() {
  try {
    const stored = JSON.parse(localStorage.getItem(keptKey));
    return Object.fromEntries(Object.entries(stored ?? {}).filter(([key, value]) =>
      Number.isInteger(Number(key)) && validWords.has(value)));
  } catch {
    return {};
  }
}

let keptWords = readKeptWords();
$("word-recall-eye")?.append($("root-reveal").querySelector("svg").cloneNode(true));

function renderWordRecall() {
  if (!$("word-recall")) return;
  const value = keptWords[civilDay() - 1];
  $("word-recall").hidden = !value;
  if (!value) return;
  const [word, meaning] = value.split("|");
  $("word-recall-word").textContent = word;
  $("word-recall-meaning").textContent = recallReveal ? meaning : "";
  $("word-recall-meaning").hidden = !recallReveal;
  const eye = $("word-recall-eye");
  eye.setAttribute("aria-pressed", String(recallReveal));
  const label = recallReveal ? "隱藏昨天單字的中文" : "顯示昨天單字的中文";
  eye.setAttribute("aria-label", label);
  eye.title = label;
}

function updateWordBookmarks() {
  const selected = keptWords[civilDay()];
  for (const button of $("root-words").querySelectorAll(".root-keep-word")) {
    button.setAttribute("aria-pressed", String(button.dataset.value === selected));
  }
}

function toggleKeptWord(value, word) {
  const today = civilDay();
  const next = readKeptWords();
  const removing = next[today] === value;
  if (removing) delete next[today];
  else next[today] = value;

  try {
    localStorage.setItem(keptKey, JSON.stringify(next));
  } catch {
    $("root-status").textContent = "無法儲存單字，請確認瀏覽器允許儲存。";
    return;
  }

  keptWords = next;
  updateWordBookmarks();
  $("root-status").textContent = removing ? "已取消保留。" : "已留下 " + word + "，明天回想。";
}

function wordNode(value, base, kind) {
  const [word, meaning, example] = value.split("|");
  const row = document.createElement("li");
  const dictionary = document.createElement("a");
  dictionary.className = "root-word";
  dictionary.lang = "en";
  dictionary.href = "https://dictionary.cambridge.org/dictionary/english-chinese-traditional/" + encodeURIComponent(word.toLowerCase());
  dictionary.target = "_blank";
  dictionary.rel = "noopener noreferrer";

  const lower = word.toLowerCase();
  const index = kind === "s" ? lower.lastIndexOf(base) : lower.indexOf(base);
  if (index < 0) {
    dictionary.textContent = word;
  } else {
    const highlight = document.createElement("mark");
    highlight.textContent = word.slice(index, index + base.length);
    dictionary.append(word.slice(0, index), highlight, word.slice(index + base.length));
  }

  const translation = document.createElement("span");
  translation.className = "root-meaning muted";
  translation.textContent = compact || reveal ? meaning : "想一想？";

  const info = document.createElement("div");
  info.append(dictionary, translation);
  if (!compact) {
    const sentence = document.createElement("p");
    sentence.className = "root-example muted";
    sentence.lang = "en";
    sentence.textContent = example;
    info.append(sentence);
  }
  const speak = $("root-speaker").content.firstElementChild.cloneNode(true);
  speak.setAttribute("aria-label", "聽 " + word + " 的發音");
  speak.addEventListener("click", () => {
    if (!speech || !window.SpeechSynthesisUtterance) {
      window.open(dictionary.href, "_blank", "noopener,noreferrer");
      return;
    }
    speech.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    $("root-status").textContent = "";
    utterance.onerror = ({ error }) => {
      if (error !== "canceled" && error !== "interrupted") {
        $("root-status").textContent = "目前無法播放發音，可以點單字到字典聽。";
      }
    };
    speech.speak(utterance);
  });
  const actions = document.createElement("div");
  actions.className = "root-word-actions";
  if (!compact && offset === 0) {
    const keep = $("root-keep-word").content.firstElementChild.cloneNode(true);
    keep.dataset.value = value;
    keep.setAttribute("aria-label", "留下 " + word);
    keep.addEventListener("click", () => toggleKeptWord(value, word));
    actions.append(keep);
  }
  actions.append(speak);
  row.append(info, actions);
  return row;
}

function render() {
  const level = levelSelect?.value ?? savedLevel;
  const pool = level === "all" ? wordFamilies : wordFamilies.filter((item) => item[2] === level);
  const localDay = civilDay() + offset;
  const [base, kind, , origin, ...words] = pool[((localDay % pool.length) + pool.length) % pool.length];

  $("root-title").textContent = kind === "p" ? base + "-" : kind === "s" ? "-" + base : base;
  $("root-words").replaceChildren(...words.map((word) => wordNode(word, base, kind)));
  if (compact) return;

  const shownDate = new Date(localDay * day);
  $("root-date").dateTime = shownDate.toISOString().slice(0, 10);
  $("root-date").textContent = dateFormat.format(shownDate);
  $("root-kind").textContent = kindLabels[kind];
  const entry = kind === "s" ? "-" + base : prefixEntries.has(base) ? base + "-" : base;
  const originLink = $("root-origin");
  originLink.textContent = origin;
  originLink.href = "https://www.etymonline.com/word/" + encodeURIComponent(entry);
  originLink.setAttribute("aria-label", origin + "。查看詞源");
  updateWordBookmarks();
  $("root-reveal").setAttribute("aria-pressed", String(reveal));
  const revealLabel = reveal ? "隱藏中文" : "顯示中文";
  $("root-reveal").setAttribute("aria-label", revealLabel);
  $("root-reveal").title = revealLabel;
  $("root-today").disabled = offset === 0;
}

function showGroup(next) {
  offset = next;
  reveal = false;
  $("root-status").textContent = "";
  render();
}

function watchDate() {
  const now = new Date();
  if (date.toDateString() !== now.toDateString()) {
    date = now;
    keptWords = readKeptWords();
    recallReveal = false;
    renderWordRecall();
    showGroup(0);
  }
  clearTimeout(midnightTimer);
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  midnightTimer = setTimeout(watchDate, nextMidnight - now + 50);
}

$("word-recall-eye")?.addEventListener("click", () => {
  recallReveal = !recallReveal;
  renderWordRecall();
});
window.addEventListener("storage", (event) => {
  if (event.key !== keptKey && event.key !== null) return;
  keptWords = readKeptWords();
  updateWordBookmarks();
  renderWordRecall();
});

$("root-prev")?.addEventListener("click", () => showGroup(offset - 1));
$("root-next")?.addEventListener("click", () => showGroup(offset + 1));
$("root-today")?.addEventListener("click", () => {
  showGroup(0);
  $("root-next").focus();
});
$("root-reveal")?.addEventListener("click", () => {
  reveal = !reveal;
  render();
});
levelSelect?.addEventListener("change", (event) => {
  try {
    localStorage.setItem(levelKey, event.target.value);
  } catch {
    // The choice still applies until this page is closed.
  }
  showGroup(0);
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) watchDate();
});
window.addEventListener("pageshow", watchDate);
window.addEventListener("pagehide", () => {
  clearTimeout(midnightTimer);
  speech?.cancel();
});
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch((error) => console.warn("PWA", error));
}
render();
renderWordRecall();
watchDate();

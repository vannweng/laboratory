import { wordFamilies } from "./word-families.mjs?v=root-origins-1";

const $ = (id) => document.getElementById(id);
const levelKey = "life-lab-word-family-level";
const levels = ["all", "A1", "A2"];
const prefixEntries = new Set(["un", "re", "dis", "inter", "tele", "super"]);
const kindLabels = { r: "字根", p: "字首", s: "字尾" };
const dateFormat = new Intl.DateTimeFormat("zh-TW", { timeZone: "UTC", month: "long", day: "numeric" });
const day = 86400000;
const speech = window.speechSynthesis;
let date = new Date();
let offset = 0;
let reveal = false;
let midnightTimer;

try {
  const level = localStorage.getItem(levelKey);
  if (levels.includes(level)) $("root-level").value = level;
} catch {
  // The level picker still works for this visit.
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
  translation.textContent = reveal ? meaning : "想一想？";
  const sentence = document.createElement("p");
  sentence.className = "root-example muted";
  sentence.lang = "en";
  sentence.textContent = example;

  const info = document.createElement("div");
  info.append(dictionary, translation, sentence);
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
  row.append(info, speak);
  return row;
}

function render() {
  const level = $("root-level").value;
  const pool = level === "all" ? wordFamilies : wordFamilies.filter((item) => item[2] === level);
  const localDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / day + offset;
  const shownDate = new Date(localDay * day);
  const [base, kind, , origin, ...words] = pool[((localDay % pool.length) + pool.length) % pool.length];

  $("root-date").dateTime = shownDate.toISOString().slice(0, 10);
  $("root-date").textContent = dateFormat.format(shownDate);
  $("root-kind").textContent = kindLabels[kind];
  $("root-title").textContent = kind === "p" ? base + "-" : kind === "s" ? "-" + base : base;
  const entry = kind === "s" ? "-" + base : prefixEntries.has(base) ? base + "-" : base;
  const originLink = $("root-origin");
  originLink.textContent = origin;
  originLink.href = "https://www.etymonline.com/word/" + encodeURIComponent(entry);
  originLink.setAttribute("aria-label", origin + "。查看詞源");
  $("root-words").replaceChildren(...words.map((word) => wordNode(word, base, kind)));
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
    showGroup(0);
  }
  clearTimeout(midnightTimer);
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  midnightTimer = setTimeout(watchDate, nextMidnight - now + 50);
}

$("root-prev").addEventListener("click", () => showGroup(offset - 1));
$("root-next").addEventListener("click", () => showGroup(offset + 1));
$("root-today").addEventListener("click", () => {
  showGroup(0);
  $("root-next").focus();
});
$("root-reveal").addEventListener("click", () => {
  reveal = !reveal;
  render();
});
$("root-level").addEventListener("change", (event) => {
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
watchDate();

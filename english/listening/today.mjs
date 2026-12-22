import { todayNumber, wordPlan, followPlan, recallPlan } from "./plan.mjs?v=review-1";

const $ = id => document.getElementById(id);
const day = todayNumber();
const key = "life-lab-word-practice";
function read(name) {
  try { return JSON.parse(localStorage.getItem(name)) ?? {}; }
  catch { return {}; }
}

const clips = read("line-by-line-v1");
const saved = Array.isArray(clips.saved) ? clips.saved.filter(c => Array.isArray(c?.markers)) : [];
const recall = recallPlan(saved, clips.recall);
const state = read(key);
const history = state.history ?? {};
const savedPlan = state.day === day && Array.isArray(state.plan) ? state.plan : [];
const completed = savedPlan.slice(0, state.index || 0);
let index = completed.length;
let plan;

function refreshPlan(previous) {
  const known = wordPlan(day, read("life-lab-kept-root-words"), history);
  const knownByName = new Map(known.map(word => [word.name, word]));
  const words = new Map(completed.map(word => [word.name, word]));
  for (const word of [...previous, ...known]) {
    if (words.size >= 3) break;
    if (knownByName.has(word.name) && !words.has(word.name)) {
      words.set(word.name, knownByName.get(word.name));
    }
  }
  plan = [...words.values()];
}
refreshPlan(savedPlan.slice(index));

function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ day, plan, index, history }));
  } catch {
    $("error").textContent = "這次進度只能暫存，請允許瀏覽器儲存資料。";
  }
}

const hasSentence = !!(recall.entry || recall.result);
const pending = hasSentence && !recall.result;
$("today-date").textContent = new Intl.DateTimeFormat("zh-TW", { month:"long", day:"numeric" }).format(new Date());
$("sentence-score").textContent = hasSentence ? (pending ? "0 / 1" : "1 / 1") : "先存片段";
if (!hasSentence) $("sentence-task").href = "./video.html";
if (recall.result) {
  $("sentence-task").removeAttribute("href");
  $("sentence-task").classList.add("done");
}
const extra = followPlan(saved, clips.daily).entries;
if (!extra.length || extra.every(entry => entry.done)) {
  $("extra").href = "./video.html";
  $("extra").textContent = saved.length ? "自由練習影片" : "新增影片片段";
} else $("extra").textContent = "跟讀 " + extra.length + " 句";

function overview() {
  const hasWords = plan.length > 0;
  const wordsDone = hasWords && index === plan.length;
  const total = Number(hasSentence) + Number(hasWords);
  const finished = total > 0 && !pending && (!hasWords || wordsDone);
  $("overview").hidden = false;
  $("quiz").hidden = true;
  $("today-root").hidden = false;
  $("word-task").disabled = !hasWords || wordsDone;
  $("word-task").classList.toggle("done", wordsDone);
  $("word-score").textContent = hasWords ? index + " / " + plan.length : "尚無舊單字";
  $("total").textContent = total ? (Number(!!recall.result) + Number(wordsDone)) + " / " + total : "";
  $("finished").hidden = !finished;
  $("begin").hidden = !pending && (!hasWords || wordsDone);
  $("begin").textContent = index || recall.result ? "繼續複習" : "開始複習";
}

function reveal(show) {
  const [, meaning, example] = plan[index].value.split("|");
  $("eye").setAttribute("aria-pressed", String(show));
  $("eye").setAttribute("aria-label", show ? "隱藏中文" : "顯示中文");
  $("meaning").textContent = show ? meaning : "";
  $("example").textContent = show ? example : "";
  document.querySelector(".answers").hidden = !show;
}

function practice() {
  if (index >= plan.length) return overview();
  save();
  $("overview").hidden = true;
  $("quiz").hidden = false;
  $("today-root").hidden = true;
  $("count").textContent = (index + 1) + " / " + plan.length;
  $("word").textContent = plan[index].value.split("|")[0];
  reveal(false);
  $("word").focus();
}

function answer(forgot) {
  if (todayNumber() !== day) return location.replace("./");
  history[plan[index].name] = { day, forgot };
  completed.push(plan[index]);
  index++;
  save();
  if (index < plan.length) return practice();
  overview();
  (pending ? $("begin") : $("extra")).focus();
}

$("eye").onclick = () => reveal($("eye").getAttribute("aria-pressed") !== "true");
$("again").onclick = () => answer(true);
$("got").onclick = () => answer(false);
$("back").onclick = () => { overview(); $("word-task").focus(); };
$("word-task").onclick = practice;
document.addEventListener("kept-words-changed", () => {
  refreshPlan(plan.slice(index));
  overview();
});
$("begin").onclick = () => pending ? $("sentence-task").click() : practice();
overview();
if (new URLSearchParams(location.search).has("words")) {
  window.history.replaceState(null, "", "./");
  practice();
}
window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && todayNumber() !== day) location.reload();
});
const midnight = new Date();
midnight.setHours(24,0,0,0);
setTimeout(() => location.reload(), midnight - Date.now() + 100);

let installPrompt;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  $("install").hidden = false;
});
$("install").addEventListener("click", () => {
  installPrompt?.prompt();
  installPrompt = undefined;
  $("install").hidden = true;
});
window.addEventListener("appinstalled", () => { $("install").hidden = true; });
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch((error) => console.warn("PWA", error));
}

"use strict";

const DEMO_ID = "ri2uKTpw4lQ";
const STORAGE_KEY = "line-by-line-v1";
const MIN_SPAN = 0.5;
const SHOW_TRANSCRIPTS = false;
const LEVELS = ["A0", "A1", "A2"];
const savedDate = new Intl.DateTimeFormat("zh-TW", { dateStyle: "medium", timeStyle: "short", hour12: false });
const $ = (id) => document.getElementById(id);
const rateButtons = [...document.querySelectorAll("[data-rate]")];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const round = (seconds) => Math.round(seconds * 10) / 10;

function videoId(input) {
  try {
    const url = new URL(input.trim());
    if (!["https:", "http:"].includes(url.protocol)) return null;
    const path = url.pathname.split("/").filter(Boolean);
    let id;
    if (url.hostname === "youtu.be") {
      id = path[0];
    } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"].includes(url.hostname)) {
      if (path[0] === "watch") id = url.searchParams.get("v");
      if (["shorts", "embed", "live"].includes(path[0])) id = path[1];
    }
    return /^[\w-]{11}$/.test(id ?? "") ? id : null;
  } catch {
    return null;
  }
}

function newClip(id) {
  return { video: id, title: id === DEMO_ID ? "日常作息" : "", start: 0, end: 60, markers: [], transcripts: {}, completed: [], reviewedDays: {}, level: "", savedAt: null, rate: 1 };
}

function keepTranscripts(markers, transcripts) {
  return Object.fromEntries(markers.flatMap((end) => {
    const text = transcripts?.[end];
    return typeof text === "string" && text.trim() ? [[end, text]] : [];
  }));
}

function sentenceKey(start, markers, index) {
  return (markers[index - 1] ?? start) + ":" + markers[index];
}

function keepCompleted(start, markers, completed) {
  if (!Array.isArray(completed)) return [];
  return markers
    .map((_, index) => sentenceKey(start, markers, index))
    .filter((key) => completed.includes(key));
}

function keepReviewedDays(completed, days) {
  return Object.fromEntries(completed.flatMap((key) =>
    Number.isInteger(days?.[key]) ? [[key, days[key]]] : []));
}

function restoreClip(value) {
  if (!value || !/^[\w-]{11}$/.test(value.video ?? "") ||
      !Number.isFinite(value.start) || !Number.isFinite(value.end) ||
      value.start < 0 || value.end - value.start < MIN_SPAN || !Array.isArray(value.markers)) return null;
  const markers = [...new Set(value.markers)]
    .filter((mark) => Number.isFinite(mark) && mark > value.start && mark <= value.end)
    .sort((a, b) => a - b);
  const completed = keepCompleted(value.start, markers, value.completed);
  return {
    ...value,
    title: typeof value.title === "string" ? value.title : "",
    rate: [0.5, 0.75, 1].includes(value.rate) ? value.rate : 1,
    markers,
    transcripts: keepTranscripts(markers, value.transcripts),
    completed,
    reviewedDays: keepReviewedDays(completed, value.reviewedDays),
    level: LEVELS.includes(value.level) ? value.level : "",
    savedAt: Number.isFinite(value.savedAt) && Math.abs(value.savedAt) <= 8.64e15 ? value.savedAt : null,
    end: markers.at(-1) ?? value.end,
  };
}

function restore() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      draft: restoreClip(data?.draft) ?? newClip(DEMO_ID),
      daily: data?.daily,
      recall: data?.recall,
      saved: Array.isArray(data?.saved) ? data.saved.map(restoreClip).filter(Boolean) : [],
    };
  } catch {
    return { draft: newClip(DEMO_ID), saved: [] };
  }
}

const workspace = restore();
let clip = workspace.draft;
let saved = workspace.saved;
let daily = workspace.daily;
let recall = workspace.recall;
let recalling = false;
let recallPlayed = false;
let practiceDraft = null;
let practiceSentence = null;
let player;
let connection = 0;
let youtubeApi;
let ready = false;
let duration = 0;
let rate = 1;
let availableRates = [];
let selected = null;
let playback = null;
let repeatSentence = false;
let lastTime = 0;
let isScrubbing = false;
let restoreRate = true;
let installPrompt;
let libraryLevel = "";

function persist() {
  clip.completed = keepCompleted(clip.start, clip.markers, clip.completed);
  clip.reviewedDays = keepReviewedDays(clip.completed, clip.reviewedDays);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ draft: practiceDraft ?? clip, saved, daily, recall }));
    return true;
  } catch {
    return false;
  }
}

function todayNumber() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}

function withCompletion(item, key, checked) {
  const completed = checked
    ? [...new Set([...item.completed, key])]
    : item.completed.filter((entry) => entry !== key);
  const reviewedDays = { ...item.reviewedDays };
  if (checked) reviewedDays[key] = todayNumber();
  else delete reviewedDays[key];
  return { ...item, completed, reviewedDays };
}

function setCompletion(key, checked) {
  clip = withCompletion(clip, key, checked);
  renderSentenceProgress();
  const previousSaved = saved;
  saved = saved.map((item) => item.id === clip.id && keepCompleted(item.start, item.markers, [key]).length
    ? withCompletion(item, key, checked)
    : item);

  if (!persist()) {
    saved = previousSaved;
    $("save-status").textContent = "無法儲存背誦進度。請確認瀏覽器允許儲存資料。";
  } else {
    $("save-status").textContent = "";
  }
}

function feedback(message = "") {
  $("feedback").textContent = message;
}

function timestamp(seconds, fraction = false) {
  const ticks = Math.max(0, Math.round(seconds * 10));
  const minutes = Math.floor(ticks / 600);
  const wholeSeconds = Math.floor(ticks / 10) % 60;
  const text = String(minutes).padStart(2, "0") + ":" + String(wholeSeconds).padStart(2, "0");
  return fraction ? text + "." + ticks % 10 : text;
}

function rangeText(start, end) {
  return timestamp(start, true) + " – " + timestamp(end, true);
}

function renderRates() {
  for (const button of rateButtons) {
    const value = Number(button.dataset.rate);
    button.disabled = !ready || !availableRates.includes(value);
    button.setAttribute("aria-pressed", String(value === rate));
  }
}

function nextSentenceEnd() {
  if (selected === null) return undefined;
  return clip.markers.find((end, index) => end > selected &&
    (!$("only-unmemorized").checked || !clip.completed.includes(sentenceKey(clip.start, clip.markers, index))));
}

function renderSentenceProgress() {
  $("sentence-count").textContent = clip.completed.length + "/" + clip.markers.length + " 句";
  $("next").disabled = !ready || nextSentenceEnd() === undefined;
}

function renderControls() {
  $("seek").disabled = !ready || !clip.markers.length;
  $("play-clip").disabled = !ready || !clip.markers.length;
  $("daily-play").disabled = !ready || !practiceSentence || duration < practiceSentence.end;
  $("save").disabled = !clip.markers.length;
  $("clip-level").disabled = !clip.markers.length;
  $("save").textContent = clip.id ? "更新片段" : "儲存片段";
  $("mark").disabled = !ready || duration < MIN_SPAN;
  $("set-start").disabled = !ready || duration < MIN_SPAN;
  for (const button of $("sentences").querySelectorAll(".sentence-play")) {
    button.disabled = !ready;
  }
  $("repeat").disabled = !ready || !clip.markers.length;
  $("replay").disabled = !ready || selected === null;
  renderSentenceProgress();
  renderRates();
}

function renderPosition(time) {
  if (isScrubbing) return;
  lastTime = time;
  $("position").value = ready ? timestamp(time, true) : "—";
  const position = clamp(time, clip.start, clip.end);
  $("seek").value = position;
  $("seek").setAttribute("aria-valuetext", timestamp(position, true));
  const progress = 100 * (position - clip.start) / (clip.end - clip.start);
  $("progress").style.width = progress + "%";
}

function renderSelection() {
  for (const button of $("sentences").querySelectorAll(".sentence-play")) {
    const active = Number(button.dataset.end) === selected;
    button.setAttribute("aria-current", String(active));
  }
  renderControls();
}

function sentenceTranscript(end, index) {
  const details = document.createElement("details");
  details.className = "sentence-transcript";

  const summary = document.createElement("summary");
  const field = document.createElement("textarea");
  field.rows = 3;
  field.lang = "en";
  field.placeholder = "貼上或輸入英文";
  field.setAttribute("aria-label", "第 " + (index + 1) + " 句英文逐字稿");

  const text = document.createElement("p");
  text.className = "transcript-text";
  text.lang = "en";

  const edit = document.createElement("button");
  edit.type = "button";
  const body = document.createElement("div");
  body.className = "transcript-body";
  body.append(text, field, edit);
  details.append(summary, body);

  let editing = !clip.transcripts[end]?.trim();

  function update() {
    const value = clip.transcripts[end] ?? "";
    text.textContent = value;
    text.hidden = editing || !value.trim();
    field.hidden = !editing;
    edit.textContent = editing ? "完成" : "修改";
    summary.textContent = details.open ? "隱藏這句" : value.trim() ? "顯示這句" : "加入逐字稿";
    summary.setAttribute("aria-label", summary.textContent + "（第 " + (index + 1) + " 句）");
  }

  field.value = clip.transcripts[end] ?? "";
  field.addEventListener("input", () => {
    if (field.value.trim()) clip.transcripts[end] = field.value;
    else delete clip.transcripts[end];
    $("save-status").textContent = persist() ? "" : "目前無法保留草稿，請確認瀏覽器允許儲存資料。";
  });
  edit.addEventListener("click", () => {
    editing = !editing;
    update();
    if (editing) field.focus();
  });
  details.addEventListener("toggle", () => {
    if (details.open) {
      selected = end;
      renderSelection();
    } else {
      editing = !clip.transcripts[end]?.trim();
    }
    update();
  });
  update();
  return details;
}

function renderClip() {
  $("clip-duration").textContent = clip.markers.length ? round(clip.end - clip.start) + " 秒" : "尚未標記句尾";
  $("timeline-range").textContent = clip.markers.length ? rangeText(clip.start, clip.end) : timestamp(clip.start, true) + " 開始";
  $("clip-scrubber").hidden = !clip.markers.length;
  $("clip-guide").hidden = clip.markers.length > 0;
  $("save-status").textContent = "";
  $("clip-level").value = clip.level;
  $("seek").min = clip.start;
  $("seek").max = clip.end;
  $("unmemorized-option").hidden = clip.markers.length === 0;
  $("empty").hidden = clip.markers.length > 0;
  $("sentence-actions").hidden = clip.markers.length === 0;
  const ticks = [];
  const sentences = [];
  clip.markers.forEach((end, index) => {
    const start = clip.markers[index - 1] ?? clip.start;
    const tick = document.createElement("span");
    tick.className = "tick";
    tick.style.left = "calc(" + 100 * (end - clip.start) / (clip.end - clip.start) + "% - 1px)";
    ticks.push(tick);

    const row = document.createElement("li");
    row.className = "sentence-row";
    const play = document.createElement("button");
    play.type = "button";
    play.className = "sentence-play";
    play.dataset.end = end;
    play.textContent = "第 " + (index + 1) + " 句";
    const time = document.createElement("span");
    time.className = "clock";
    time.textContent = rangeText(start, end);
    play.append(time);
    play.addEventListener("click", () => playSentence(end));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "移除第 " + (index + 1) + " 句的句尾");
    remove.addEventListener("click", () => {
      if (playback) player?.pauseVideo();
      playback = null;
      clip.markers = clip.markers.filter((marker) => marker !== end);
      delete clip.transcripts[end];
      clip.end = clip.markers.at(-1) ?? round(clip.start + MIN_SPAN);
      if (selected === end) selected = clip.markers[Math.min(index, clip.markers.length - 1)] ?? null;
      persist();
      renderClip();
      const remaining = $("sentences").children;
      (remaining[Math.min(index, remaining.length - 1)]?.querySelector(".remove") ?? $("mark")).focus();
      feedback("已移除句尾 " + timestamp(end, true));
    });
    const controls = document.createElement("div");
    controls.className = "sentence-row-controls";
    const check = document.createElement("input");
    check.type = "checkbox";
    const key = sentenceKey(clip.start, clip.markers, index);
    check.checked = clip.completed.includes(key);
    check.setAttribute("aria-label", "第 " + (index + 1) + " 句已背誦");
    check.addEventListener("change", () => setCompletion(key, check.checked));
    const checkTarget = document.createElement("label");
    checkTarget.className = "sentence-check";
    checkTarget.append(check);
    controls.append(checkTarget, play, remove);
    row.append(controls);
    if (SHOW_TRANSCRIPTS) row.append(sentenceTranscript(end, index));
    sentences.push(row);
  });
  $("timeline-markers").replaceChildren(...ticks);
  $("sentences").replaceChildren(...sentences);
  renderPosition(lastTime);
  renderSelection();
}

function setPlayerMessage(message, retry = false) {
  $("player-status").textContent = message;
  $("player-message").hidden = !message;
  $("retry").hidden = !retry;
}

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApi) return youtubeApi;
  youtubeApi = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const finish = (error) => {
      clearTimeout(timeout);
      if (error) {
        script.remove();
        reject(error);
      } else {
        resolve(window.YT);
      }
    };
    const timeout = setTimeout(() => finish(new Error("timeout")), 12000);
    window.onYouTubeIframeAPIReady = () => finish();
    script.onerror = () => finish(new Error("network"));
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.append(script);
  }).catch((error) => {
    youtubeApi = undefined;
    throw error;
  });
  return youtubeApi;
}

function updateMedia(target) {
  const seconds = target.getDuration();
  if (Number.isFinite(seconds) && seconds > 0) {
    duration = Math.floor(seconds * 10) / 10;
    if (duration >= MIN_SPAN && clip.end > duration) {
      clip.end = duration;
      clip.start = Math.min(clip.start, round(clip.end - MIN_SPAN));
      clip.markers = clip.markers.filter((mark) => mark > clip.start && mark <= clip.end);
      clip.transcripts = keepTranscripts(clip.markers, clip.transcripts);
      if (!clip.markers.includes(selected)) selected = null;
      persist();
      renderClip();
    }
  }
  const title = target.getIframe().title;
  if (title && !["YouTube video player", "YouTube 影片播放器"].includes(title) && title !== clip.title) {
    clip.title = title;
    persist();
  }
  availableRates = target.getAvailablePlaybackRates() ?? [];
  rate = target.getPlaybackRate();
  if (restoreRate && availableRates.includes(clip.rate)) {
    restoreRate = false;
    if (clip.rate !== rate) target.setPlaybackRate(clip.rate);
  }
  renderControls();
}

async function connect() {
  const request = ++connection;
  ready = false;
  playback = null;
  duration = 0;
  rate = 1;
  restoreRate = true;
  availableRates = [];
  player?.destroy();
  player = undefined;
  const mount = document.createElement("div");
  mount.id = "player-host";
  $("player-host")?.remove();
  $("video-frame").prepend(mount);
  setPlayerMessage("正在連線至 YouTube…");
  renderPosition(0);
  renderControls();

  const fail = (message) => {
    if (request !== connection) return;
    ready = false;
    playback = null;
    setPlayerMessage(message, true);
    renderPosition(0);
    renderControls();
  };
  try {
    const YT = await loadYouTubeApi();
    if (request !== connection) return;
    const timeout = setTimeout(() => fail("YouTube 播放器連線逾時。"), 15000);
    const iframe = document.createElement("iframe");
    const params = new URLSearchParams({
      enablejsapi: "1",
      origin: window.location.origin,
      playsinline: "1",
      rel: "0",
      start: String(Math.floor(clip.start)),
    });
    iframe.id = "player-host";
    iframe.title = "YouTube 影片播放器";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.src = "https://www.youtube.com/embed/" + clip.video + "?" + params;
    mount.replaceWith(iframe);
    player = new YT.Player(iframe, {
      events: {
        onReady({ target }) {
          clearTimeout(timeout);
          if (request !== connection) return;
          ready = true;
          updateMedia(target);
          renderPosition(target.getCurrentTime() || clip.start);
          setPlayerMessage("");
        },
        onStateChange({ target, data }) {
          if (!ready || request !== connection) return;
          updateMedia(target);
          if (data === YT.PlayerState.ENDED) playback = null;
        },
        onPlaybackRateChange({ data }) {
          if (!ready || request !== connection) return;
          rate = data;
          if (rateButtons.some((button) => Number(button.dataset.rate) === rate)) {
            clip.rate = rate;
            persist();
          }
          renderRates();
        },
        onAutoplayBlocked() {
          if (request === connection) feedback("請按影片上的播放鍵開始。");
        },
        onError({ data }) {
          clearTimeout(timeout);
          if ([100, 101, 150].includes(data)) {
            fail("這支影片目前無法嵌入播放。請在 YouTube 開啟，或載入另一支影片。");
          } else {
            fail("無法載入 YouTube 影片。請重新連線或在 YouTube 開啟。");
          }
        },
      },
    });
  } catch {
    fail("無法連線至 YouTube。請確認網路連線後再試。");
  }
}

function playRange(start, end, sentence = false) {
  if (!ready) return;
  playback = { start, end, sentence, seeking: true };
  player.seekTo(start, true);
  player.playVideo();
  renderPosition(start);
}

function playSentence(end) {
  const index = clip.markers.indexOf(end);
  if (index < 0 || !ready) return;
  selected = end;
  playRange(clip.markers[index - 1] ?? clip.start, end, true);
  renderSelection();
  feedback();
}

function watchPosition() {
  if (!ready) return;
  const time = player.getCurrentTime();
  if (!Number.isFinite(time)) return;
  if (playback && player.getPlayerState() === 1) {
    if (playback.seeking && time >= playback.start - 0.25 && time < playback.end) {
      playback.seeking = false;
    }
    if (!playback.seeking && time >= playback.end) {
      if (playback.sentence && repeatSentence) {
        playback.seeking = true;
        player.seekTo(playback.start, true);
      } else {
        playback = null;
        player.pauseVideo();
      }
    }
  }
  renderPosition(time);
}

function setStart() {
  if (!ready) return;
  const current = player.getCurrentTime();
  if (!Number.isFinite(current)) return;
  clip.start = clamp(round(current), 0, round(duration - MIN_SPAN));
  const previousCount = clip.markers.length;
  clip.markers = clip.markers.filter((mark) => mark >= clip.start + MIN_SPAN);
  clip.transcripts = keepTranscripts(clip.markers, clip.transcripts);
  clip.end = clip.markers.at(-1) ?? round(clip.start + MIN_SPAN);
  selected = null;
  playback = null;
  persist();
  renderClip();
  const removed = previousCount - clip.markers.length;
  feedback("已從 " + timestamp(clip.start, true) + " 開始。" +
    (removed ? "已移除起點之前的 " + removed + " 個句尾。" : ""));
}

function markSentence() {
  if (!ready) return;
  const time = round(player.getCurrentTime());
  if (time <= clip.start || time > duration) {
    feedback("請在開始時間之後標記句尾。");
    return;
  }
  if ([clip.start, ...clip.markers].some((point) => Math.abs(point - time) < MIN_SPAN)) {
    feedback("句尾離起點或其他句尾太近。");
    return;
  }
  clip.markers.push(time);
  clip.markers.sort((a, b) => a - b);
  clip.end = clip.markers.at(-1);
  selected = time;
  persist();
  renderClip();
  feedback("已標記句尾 " + timestamp(time, true));
}

function updateVideoUrlField() {
  $("clear-video-url").hidden = !$("video-url").value;
  $("url-error").hidden = true;
  $("video-url").removeAttribute("aria-invalid");
}

function openClip(next) {
  clip = { ...next, markers: [...next.markers], transcripts: { ...next.transcripts }, completed: [...next.completed], reviewedDays: { ...next.reviewedDays } };
  selected = clip.markers[0] ?? null;
  $("video-url").value = "https://youtu.be/" + clip.video;
  $("watch-link").href = "https://www.youtube.com/watch?v=" + clip.video;
  updateVideoUrlField();
  feedback();
  persist();
  connect();
  renderClip();
}

function dailyDate() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
}

function buildDailyPlan() {
  const date = dailyDate();
  const entries = saved.flatMap((item) => item.id ? item.markers.map((end, index) => ({
    id: item.id,
    start: item.markers[index - 1] ?? item.start,
    end,
    done: item.completed.includes(sentenceKey(item.start, item.markers, index)),
  })) : []);
  const matches = (left, right) => left.id === right?.id && left.start === right.start && left.end === right.end;
  const previous = daily?.date === date && Array.isArray(daily.entries) ? daily.entries.slice(0, 3) : [];
  const plan = previous.map((entry) => entries.find((candidate) => matches(candidate, entry))).filter(Boolean);
  for (const entry of entries) {
    if (plan.length >= 3) break;
    if (!entry.done && !plan.some((candidate) => matches(candidate, entry))) plan.push(entry);
  }
  daily = { date, entries: plan };
}

function buildRecallPlan() {
  const date = dailyDate();
  if (recall?.date === date && recall.result) return;
  const day = todayNumber();
  const candidates = saved.flatMap((item) => item.id ? item.markers.flatMap((end, index) => {
    const key = sentenceKey(item.start, item.markers, index);
    const last = item.reviewedDays[key] ?? -Infinity;
    return item.completed.includes(key) && last < day
      ? [{ id: item.id, start: item.markers[index - 1] ?? item.start, end, last }]
      : [];
  }) : []);
  const previous = recall?.date === date ? recall.entry : null;
  const candidate = candidates.find(({ id, start, end }) =>
    id === previous?.id && start === previous.start && end === previous.end)
    ?? candidates.sort((left, right) => left.last === right.last ? 0 : left.last - right.last)[0];
  recall = { date, entry: candidate ? { id: candidate.id, start: candidate.start, end: candidate.end } : null };
}

function renderDaily() {
  if (recalling) {
    $("daily-heading").textContent = "隔天回想 1 句";
    $("daily-progress").textContent = recall.result ? "1/1" : "0/1";
    practiceSentence = recall.result ? null : recall.entry;
  } else {
    const completed = daily.entries.filter((entry) => entry.done).length;
    $("daily-heading").textContent = "今天練 3 句";
    $("daily-progress").textContent = completed + "/" + daily.entries.length;
    practiceSentence = daily.entries.find((entry) => !entry.done) ?? null;
  }
  $("daily-play").textContent = recalling ? "播放確認" : "重播這句";
  $("daily-done").textContent = recalling ? "記得" : "完成這句";
  $("daily-done").hidden = !practiceSentence || (recalling && !recallPlayed);
  $("recall-forgot").hidden = !practiceSentence || !recalling || !recallPlayed;
  $("daily-play").hidden = !practiceSentence;
  if (!practiceSentence) {
    $("daily-sentence").textContent = recalling && recall.result === "forgot"
      ? "已標回未背，可從已存片段再練。"
      : recalling ? "今天回想完成。" : "今天練完了。";
    return;
  }
  const item = saved.find(({ id }) => id === practiceSentence.id);
  if (clip.id !== item.id || clip === practiceDraft) openClip(item);
  const description = (item.title || "YouTube 影片") + " · " +
    rangeText(practiceSentence.start, practiceSentence.end);
  $("daily-sentence").textContent = recalling && !recallPlayed
    ? "先試著唸出這一句。 " + description
    : description;
  renderControls();
}

function setDailyView(active) {
  for (const id of ["daily-entry", "open-library", "video-form", "clip-panel", "sentence-panel", "play-clip"]) {
    $(id).hidden = active;
  }
  $("daily-panel").hidden = !active;
}

function startDaily() {
  buildDailyPlan();
  if (!daily.entries.length) {
    $("daily-notice").textContent = saved.length
      ? "已存片段都背完了。"
      : "先儲存一段有標記句尾的影片。";
    return;
  }
  enterPractice(false);
}

function startRecall() {
  buildRecallPlan();
  if (!recall.entry && !recall.result) {
    $("daily-notice").textContent = "目前沒有可回想的句子，今天背完的句子明天就能回想。";
    return;
  }
  enterPractice(true);
}

function enterPractice(useRecall) {
  recalling = useRecall;
  recallPlayed = false;
  $("daily-notice").textContent = "";
  $("daily-error").textContent = "";
  practiceDraft = clip;
  if (ready) player.pauseVideo();
  playback = null;
  setDailyView(true);
  persist();
  renderDaily();
  $("daily-heading").focus();
}

function finishDailySentence(checked) {
  if (!practiceSentence || (recalling && !recallPlayed)) return;
  const entry = practiceSentence;
  const key = entry.start + ":" + entry.end;
  const previousSaved = saved;
  const previousDraft = practiceDraft;
  const previousRecall = recall;
  saved = saved.map((item) => item.id === entry.id ? withCompletion(item, key, checked) : item);
  if (practiceDraft.id === entry.id &&
      keepCompleted(practiceDraft.start, practiceDraft.markers, [key]).length) {
    practiceDraft = withCompletion(practiceDraft, key, checked);
  }
  if (recalling) recall = { ...recall, result: checked ? "remembered" : "forgot" };
  else entry.done = true;

  if (!persist()) {
    if (recalling) recall = previousRecall;
    else entry.done = false;
    saved = previousSaved;
    practiceDraft = previousDraft;
    $("daily-error").textContent = "無法儲存背誦進度，請再試一次。";
    return;
  }
  if (ready) player.pauseVideo();
  playback = null;
  $("daily-error").textContent = "";
  renderDaily();
  (practiceSentence && !$("daily-play").disabled ? $("daily-play") : $("daily-heading")).focus();
}

function exitDaily() {
  const draft = practiceDraft;
  practiceDraft = null;
  practiceSentence = null;
  setDailyView(false);
  openClip(draft);
  $(recalling ? "start-recall" : "start-daily").focus();
}

function saveClip() {
  const previous = clip.id;
  const previousSavedAt = clip.savedAt;
  const id = previous ?? globalThis.crypto.randomUUID();
  const entry = {
    ...clip,
    id,
    savedAt: Date.now(),
    markers: [...clip.markers],
    transcripts: { ...clip.transcripts },
    completed: [...clip.completed],
    reviewedDays: { ...clip.reviewedDays },
  };
  const previousSaved = saved;
  saved = [entry, ...saved.filter((item) => item.id !== id)];
  clip.id = id;
  clip.savedAt = entry.savedAt;
  if (!persist()) {
    clip.id = previous;
    clip.savedAt = previousSavedAt;
    saved = previousSaved;
    $("save-status").textContent = "無法儲存片段。請確認瀏覽器允許此網站儲存資料。";
    return;
  }
  renderControls();
  $("save-status").textContent = previous ? "片段已更新。" : "已儲存，可從上方「已存片段」開啟。";
}

function deleteSavedClip(item, index) {
  const title = item.title || "YouTube 影片";
  if (!window.confirm("刪除「" + title + "」的已存片段（" + rangeText(item.start, item.end) + "）？")) return;

  const previousSaved = saved;
  const previousClip = clip;
  saved = saved.filter(({ id }) => id !== item.id);
  const active = clip.id === item.id;
  if (active) clip = { ...clip, id: undefined, savedAt: null };

  if (!persist()) {
    saved = previousSaved;
    clip = previousClip;
    $("library-status").textContent = "無法刪除片段。請確認瀏覽器允許儲存資料。";
    return;
  }
  if (active) {
    renderControls();
    $("save-status").textContent = "";
  }

  renderLibrary();
  $("library-status").textContent = "已刪除片段。";
  const remaining = $("saved-clips").querySelectorAll(".saved-open");
  (remaining[Math.min(index, remaining.length - 1)] ??
    $("library-filters").querySelector('[aria-pressed="true"]')).focus();
}

function renderLibrary() {
  const items = libraryLevel ? saved.filter((item) => item.level === libraryLevel) : saved;
  $("library-empty").hidden = items.length > 0;
  $("library-empty").textContent = libraryLevel
    ? "這個程度還沒有已存片段。"
    : "還沒有已存片段。標記至少一句後，就可以儲存。";
  for (const button of $("library-filters").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.level === libraryLevel));
  }
  const rows = items.map((item, index) => {
    const row = document.createElement("li");
    row.className = "saved-row";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "saved-open";
    const thumbnail = document.createElement("img");
    thumbnail.src = "https://i.ytimg.com/vi/" + item.video + "/mqdefault.jpg";
    thumbnail.alt = "";
    thumbnail.loading = "lazy";
    const details = document.createElement("span");
    details.className = "saved-details";
    const title = document.createElement("strong");
    title.textContent = item.title || "YouTube 影片";
    details.append(title);
    const meta = document.createElement("span");
    meta.className = "muted clock";
    meta.textContent = rangeText(item.start, item.end);
    const count = document.createElement("span");
    count.className = "saved-count";
    count.textContent = "已背 " + item.completed.length + "／" + item.markers.length + " 句";
    const summary = document.createElement("span");
    summary.className = "saved-summary";
    summary.append(count);
    if (item.level) {
      const level = document.createElement("span");
      level.className = "saved-level";
      level.textContent = item.level;
      summary.append(level);
    }
    details.append(meta, summary);
    if (item.savedAt !== null) {
      const time = document.createElement("time");
      time.className = "saved-date muted";
      time.dateTime = new Date(item.savedAt).toISOString();
      time.textContent = "存檔 " + savedDate.format(item.savedAt);
      details.append(time);
    }
    button.append(thumbnail, details);
    button.addEventListener("click", () => {
      $("library").close();
      openClip(item);
    });
    const remove = $("delete-saved-template").content.firstElementChild.cloneNode(true);
    remove.setAttribute("aria-label", "刪除 " + title.textContent + "（" + meta.textContent + "）");
    remove.addEventListener("click", () => deleteSavedClip(item, index));
    row.append(button, remove);
    return row;
  });
  $("saved-clips").replaceChildren(...rows);
}

function openLibrary() {
  libraryLevel = "";
  $("library-status").textContent = "";
  renderLibrary();
  $("library").showModal();
}

$("clip-level").addEventListener("change", () => {
  clip.level = $("clip-level").value;
  $("save-status").textContent = persist() ? "" : "目前無法保留草稿，請確認瀏覽器允許儲存資料。";
});

for (const button of $("library-filters").querySelectorAll("button")) {
  button.addEventListener("click", () => {
    libraryLevel = button.dataset.level;
    $("library-status").textContent = "";
    renderLibrary();
  });
}

$("video-url").addEventListener("input", updateVideoUrlField);
$("clear-video-url").addEventListener("click", () => {
  $("video-url").value = "";
  $("video-url").focus();
  updateVideoUrlField();
});

$("video-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const id = videoId($("video-url").value);
  if (id) {
    openClip(newClip(id));
  } else {
    $("url-error").hidden = false;
    $("url-error").textContent = "請輸入有效的 YouTube 影片連結。";
    $("video-url").setAttribute("aria-invalid", "true");
    $("video-url").focus();
  }
});

$("seek").addEventListener("input", () => {
  isScrubbing = true;
  const time = Number($("seek").value);
  $("seek").setAttribute("aria-valuetext", timestamp(time, true));
  $("position").value = timestamp(time, true);
  $("progress").style.width = 100 * (time - clip.start) / (clip.end - clip.start) + "%";
});
$("seek").addEventListener("change", () => {
  isScrubbing = false;
  playback = null;
  if (ready) player.seekTo(Number($("seek").value), true);
});
$("seek").addEventListener("blur", () => { isScrubbing = false; });

$("set-start").addEventListener("click", setStart);
for (const button of rateButtons) {
  button.addEventListener("click", () => {
    restoreRate = false;
    player.setPlaybackRate(Number(button.dataset.rate));
  });
}
$("play-clip").addEventListener("click", () => {
  selected = null;
  playRange(clip.start, clip.end);
  renderSelection();
  feedback();
});
$("mark").addEventListener("click", markSentence);
$("repeat").addEventListener("click", () => {
  repeatSentence = !repeatSentence;
  $("repeat").setAttribute("aria-pressed", String(repeatSentence));
  if (repeatSentence) {
    const current = player.getCurrentTime();
    const end = selected ?? clip.markers.find((mark) => mark > current) ?? clip.markers[0];
    playSentence(end);
  }
});
$("replay").addEventListener("click", () => playSentence(selected));
$("only-unmemorized").addEventListener("change", renderSentenceProgress);
$("next").addEventListener("click", () => {
  const end = nextSentenceEnd();
  if (end !== undefined) playSentence(end);
});
$("retry").addEventListener("click", connect);
$("start-daily").addEventListener("click", startDaily);
$("start-recall").addEventListener("click", startRecall);
$("daily-play").addEventListener("click", () => {
  if (!practiceSentence) return;
  playRange(practiceSentence.start, practiceSentence.end);
  if (recalling && !recallPlayed) {
    recallPlayed = true;
    renderDaily();
  }
});
$("daily-done").addEventListener("click", () => finishDailySentence(true));
$("recall-forgot").addEventListener("click", () => finishDailySentence(false));
$("daily-exit").addEventListener("click", exitDaily);
$("save").addEventListener("click", saveClip);
$("open-library").addEventListener("click", openLibrary);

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

openClip(clip);
setInterval(watchPosition, 75);

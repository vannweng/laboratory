import { wordFamilies } from "./word-families.mjs?v=root-origins-1";

export function todayNumber(now = new Date()) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}

export function dailyDate(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
}

const words = new Map();
for (const group of wordFamilies) {
  for (const value of group.slice(4)) words.set(value.split("|")[0].toLowerCase(), value);
}

export function wordPlan(day, kept, history) {
  const known = new Map();
  for (const [name, record] of Object.entries(history)) {
    if (words.has(name) && Number.isInteger(record?.day) && record.day <= day) known.set(name, record);
  }
  for (const [date, value] of Object.entries(kept)) {
    const name = typeof value === "string" && value.split("|")[0].toLowerCase();
    if (+date > day || !words.has(name)) continue;
    const last = known.get(name);
    if (!last || last.day < Number(date)) {
      known.set(name, { day: Number(date), kept: true });
    }
  }
  const priority = record => record.kept && record.day === day - 1 ? 0 : record.forgot ? 1 : 2;
  return [...known]
    .sort(([, a], [, b]) => priority(a) - priority(b) || a.day - b.day)
    .map(([name]) => ({ name, value: words.get(name) }));
}

export function recallPlan(saved, recall) {
  const date = dailyDate();
  if (recall?.date === date && recall.result) return recall;
  const day = todayNumber();
  const candidates = saved.flatMap(item => item.id ? item.markers.map((end, index) => {
    const start = item.markers[index - 1] ?? item.start;
    const key = start + ":" + end;
    const last = item.reviewedDays?.[key] ?? -Infinity;
    const memorized = item.completed?.includes(key);
    const priority = memorized ? (last < day ? 0 : 1) : 2;
    return { id: item.id, start, end, last, priority };
  }) : []);
  const previous = recall?.date === date ? recall.entry : null;
  const existing = candidates.find(({ id, start, end }) =>
    id === previous?.id && start === previous.start && end === previous.end);
  if (existing) return recall;
  const candidate = candidates.sort((left, right) => left.priority - right.priority ||
      (left.last === right.last ? 0 : left.last - right.last))[0];
  return { date, entry: candidate ? { id: candidate.id, start: candidate.start, end: candidate.end } : null };
}

export function followPlan(saved, daily) {
  const date = dailyDate();
  const entries = saved.flatMap((item) => item.id ? item.markers.map((end, index) => ({
    id: item.id,
    start: item.markers[index - 1] ?? item.start,
    end,
    done: item.completed?.includes((item.markers[index - 1] ?? item.start) + ":" + end),
  })) : []);
  const matches = (left, right) => left.id === right?.id && left.start === right.start && left.end === right.end;
  const previous = daily?.date === date && Array.isArray(daily.entries) ? daily.entries.slice(0, 3) : [];
  const plan = previous.map((entry) => {
    const current = entries.find(candidate => matches(candidate, entry));
    return current && { ...current, done: entry.done || current.done };
  }).filter(Boolean);
  for (const entry of entries) {
    if (plan.length >= 3) break;
    if (!entry.done && !plan.some((candidate) => matches(candidate, entry))) plan.push(entry);
  }
  return { date, entries: plan };
}

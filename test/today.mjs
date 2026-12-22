import { test } from "node:test";
import assert from "node:assert/strict";
import { wordPlan, todayNumber, recallPlan, followPlan } from "../english/listening/plan.mjs";

import { wordFamilies } from "../english/listening/word-families.mjs";

test("review uses only studied or bookmarked words and keeps forgotten words ahead", () => {
  const [a,b,c] = wordFamilies[0].slice(4);
  assert.deepEqual(wordPlan(100, {}, {}), []);
  const history = { sun: {day:20}, sunny: {day:90,forgot:true} };
  const plan = wordPlan(101, {100:c}, history);
  assert.deepEqual(plan.map(w => w.value), [c,b,a]);
  assert.deepEqual(wordPlan(101, {}, {sun: {day:101}}).map(w => w.value), [a]);
});

test("follow-along persists independently of memorization and recall falls back to saved sentences", () => {
  const item = {id:1,start:0,markers:[3,6],completed:[]};
  const daily = followPlan([item]);
  daily.entries[0].done = true;
  assert.ok(followPlan([item],daily).entries[0].done);
  assert.equal(recallPlan([item]).entry.end,3);
  item.completed.push("0:3");
  item.reviewedDays = {"0:3":todayNumber()};
  assert.equal(recallPlan([item]).entry.end,3);
  item.completed.push("3:6");
  item.reviewedDays["3:6"] = todayNumber() - 1;
  assert.equal(recallPlan([item]).entry.end,6);
  assert.equal(recallPlan([]).entry,null);
});
